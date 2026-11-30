import { useCallback, useEffect, useRef, useState } from "react";
import { toErrorMessage } from "../api/http";
import { useTranslation } from "react-i18next";
import { getRoomDevices } from "../api/deviceApi";
import type {
  DeviceReadingHistory,
  DeviceStateUpdateDto,
  DeviceStatusUpdateDto,
  RoomDevice,
  SensorReadingPoint,
  SensorReadingUpdateDto,
} from "../types/devices/DeviceDto";
import { DeviceType } from "../types/devices/DeviceDto";
import { DeviceHubConnection } from "../api/deviceHub";

const MAX_HISTORY_POINTS = 2400;

interface RoomDeviceState {
  devices: RoomDevice[] | undefined;
  readingHistory: DeviceReadingHistory;
  loading: boolean;
  error: string | null;
}

type RoomDeviceStates = Record<string, RoomDeviceState>;

const emptyState = (): RoomDeviceState => ({
  devices: undefined,
  readingHistory: {},
  loading: true,
  error: null,
});

function appendPoint(
  history: DeviceReadingHistory,
  deviceId: string,
  point: SensorReadingPoint,
): DeviceReadingHistory {
  const current = history[deviceId] ?? [];
  const last = current[current.length - 1];

  if (last && point.timestamp.getTime() < last.timestamp.getTime()) {
    return history;
  }

  if (last && point.timestamp.getTime() === last.timestamp.getTime()) {
    const updated = [...current];
    updated[updated.length - 1] = point;
    return { ...history, [deviceId]: updated };
  }

  return {
    ...history,
    [deviceId]: [...current, point].slice(-MAX_HISTORY_POINTS),
  };
}

function mergeSnapshot(current: RoomDeviceState, snapshot: RoomDevice[]): RoomDeviceState {
  const liveDevices = new Map((current.devices ?? []).map((device) => [device.deviceId, device]));
  const devices = snapshot.map((device) => {
    const liveDevice = liveDevices.get(device.deviceId);
    return liveDevice && liveDevice.lastSeenAt > device.lastSeenAt ? liveDevice : device;
  });

  const readingHistory = snapshot.reduce((history, device) => {
    if (device.deviceType !== DeviceType.Sensor || !device.lastReading) return history;
    return appendPoint(history, device.deviceId, {
      timestamp: device.lastSeenAt,
      data: device.lastReading,
    });
  }, current.readingHistory);

  return { devices, readingHistory, loading: false, error: null };
}

export function useRoomDevices(roomId: string | undefined) {
  const { t } = useTranslation();
  const [rooms, setRooms] = useState<RoomDeviceStates>({});
  const currentRoom = roomId ? rooms[roomId] : undefined;
  const devices = currentRoom?.devices;
  const readingHistory = currentRoom?.readingHistory ?? {};
  const loading = currentRoom?.loading ?? true;
  const error = currentRoom?.error ?? null;

  const updateRoomState = useCallback(
    (update: (current: RoomDeviceState) => RoomDeviceState) => {
      if (!roomId) return;
      setRooms((current) => ({
        ...current,
        [roomId]: update(current[roomId] ?? emptyState()),
      }));
    },
    [roomId],
  );

  useEffect(() => {
    if (!roomId) return;

    let ignore = false;
    getRoomDevices(roomId)
      .then((snapshot) => {
        if (ignore) return;
        setRooms((current) => ({
          ...current,
          [roomId]: mergeSnapshot(current[roomId] ?? emptyState(), snapshot),
        }));
      })
      .catch((err) => {
        if (ignore) return;
        setRooms((current) => {
          const state = current[roomId] ?? emptyState();
          return {
            ...current,
            [roomId]: { ...state, loading: false, error: toErrorMessage(err, t) },
          };
        });
      });

    return () => {
      ignore = true;
    };
  }, [roomId, t]);

  const refresh = useCallback(async () => {
    if (!roomId) return;
    updateRoomState((current) => ({ ...current, loading: true, error: null }));
    try {
      const snapshot = await getRoomDevices(roomId);
      setRooms((current) => ({
        ...current,
        [roomId]: mergeSnapshot(current[roomId] ?? emptyState(), snapshot),
      }));
    } catch (err) {
      setRooms((current) => {
        const state = current[roomId] ?? emptyState();
        return {
          ...current,
          [roomId]: { ...state, loading: false, error: toErrorMessage(err, t) },
        };
      });
    }
  }, [roomId, t, updateRoomState]);

  const refreshRef = useRef(refresh);
  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    if (!roomId) return;

    const connection = new DeviceHubConnection();

    const handleStatus = (update: DeviceStatusUpdateDto) => {
      const lastSeenAt = new Date(update.lastSeenAt);
      updateRoomState((current) => ({
        ...current,
        devices: current.devices?.map((device) =>
          device.deviceId === update.deviceId
            ? { ...device, isOnline: update.isOnline, lastSeenAt }
            : device,
        ),
      }));
    };

    const handleReading = (update: SensorReadingUpdateDto) => {
      const timestamp = new Date(update.timestamp);
      updateRoomState((current) => ({
        ...current,
        devices: current.devices?.map((device) =>
          device.deviceId === update.deviceId
            ? { ...device, lastReading: update.data, lastSeenAt: timestamp }
            : device,
        ),
        readingHistory: appendPoint(current.readingHistory, update.deviceId, {
          timestamp,
          data: update.data,
        }),
      }));
    };

    const handleState = (update: DeviceStateUpdateDto) => {
      const lastSeenAt = new Date(update.lastSeenAt);
      updateRoomState((current) => ({
        ...current,
        devices: current.devices?.map((device) =>
          device.deviceId === update.deviceId
            ? {
                ...device,
                isOnline: update.isOnline,
                lastSeenAt,
                outletsState: update.outletsState,
              }
            : device,
        ),
      }));
    };

    connection.onStatusChanged(handleStatus);
    connection.onReadingReceived(handleReading);
    connection.onStateChanged(handleState);
    connection.onReconnected(() => {
      connection
        .joinRoom(roomId)
        .catch((err) => console.error("Failed to rejoin the devices room", err));
      refreshRef.current();
    });

    let disposed = false;
    const startTimer = window.setTimeout(() => {
      connection
        .start()
        .then(() => {
          if (!disposed) return connection.joinRoom(roomId);
        })
        .catch((err) => {
          if (!disposed) console.error("Failed to connect to the devices hub", err);
        });
    }, 0);

    return () => {
      disposed = true;
      window.clearTimeout(startTimer);
      connection.offStatusChanged(handleStatus);
      connection.offReadingReceived(handleReading);
      connection.offStateChanged(handleState);
      connection.stop();
    };
  }, [roomId, updateRoomState]);

  return { devices, readingHistory, loading, error, refresh };
}
