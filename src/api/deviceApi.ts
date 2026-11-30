import type { RoomDevice, RoomDeviceResponse } from "../types/devices/DeviceDto";
import type { UpdateDeviceDto } from "../types/devices/UpdateDeviceDto";
import { http } from "./http";

export const getRoomDevices = async (roomId: string): Promise<RoomDevice[]> => {
  const devices = await http<RoomDeviceResponse[]>(`/rooms/${roomId}/devices`);
  return devices.map((device) => ({
    ...device,
    lastSeenAt: new Date(device.lastSeenAt),
  }));
};

export const addDeviceToRoom = (roomId: string, deviceId: string) =>
  http<void>(`/rooms/${roomId}/devices`, {
    method: "POST",
    body: JSON.stringify(deviceId),
  });

export const updateDevice = (deviceId: string, input: UpdateDeviceDto) =>
  http<void>(`/devices/${deviceId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });

export const deleteDeviceFromRoom = (roomId: string, deviceId: string) =>
  http<void>(`/rooms/${roomId}/devices`, {
    method: "DELETE",
    body: JSON.stringify(deviceId),
  });
