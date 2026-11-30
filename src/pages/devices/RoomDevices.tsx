import { useState } from "react";
import { useTranslation } from "react-i18next";
import { deleteDeviceFromRoom } from "../../api/deviceApi";
import { toErrorMessage } from "../../api/http";
import { Icon } from "../../components/Icon";
import Modal from "../../components/Modal";
import SensorHistoryChart from "../../components/SensorHistoryChart";
import { useRoomDevices } from "../../hooks/useRoomDevices";
import {
  DeviceType,
  DeviceTypeKey,
  ReadingLabelKey,
  ReadingUnit,
  type RoomDevice,
  type SensorReadingPoint,
} from "../../types/devices/DeviceDto";
import AddDeviceToRoomForm from "./AddDeviceToRoomForm";
import UpdateDeviceForm from "./UpdateDeviceForm";

function formatLastSeen(value: Date, language: string) {
  if (Number.isNaN(value.getTime())) return "—";
  return new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

function SensorReadingSummary({ device }: { device: RoomDevice }) {
  const { t, i18n } = useTranslation();
  const readings = Object.entries(device.lastReading ?? {});

  if (readings.length === 0) {
    return (
      <div className="rounded-xl bg-[#f7f9f6] px-4 py-3 text-sm text-[#849087]">
        {t("devices.waitingForReading")}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {readings.map(([field, value]) => (
        <div key={field} className="rounded-xl bg-[#f7f9f6] px-4 py-3">
          <p className="text-xs font-medium text-[#78847c]">
            {t(ReadingLabelKey[field] ?? field)}
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-[-0.05em] text-[#21372b]">
            {Number(value).toLocaleString(i18n.language, { maximumFractionDigits: 1 })}
            <span className="ml-1 text-sm font-medium text-[#748178]">{ReadingUnit[field] ?? ""}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

function DeviceStatus({ device }: { device: RoomDevice }) {
  const { t } = useTranslation();

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${device.isOnline ? "bg-[#e7f2e9] text-[#35724f]" : "bg-[#f0f2ef] text-[#77837a]"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${device.isOnline ? "bg-[#4b9468]" : "bg-[#a3ada5]"}`} />
      {device.isOnline ? t("devices.online") : t("devices.offline")}
    </span>
  );
}

function RelayState({ outletsState }: { outletsState: boolean[] | null }) {
  const { t } = useTranslation();

  if (!outletsState?.length) {
    return <p className="rounded-xl bg-[#f7f9f6] px-4 py-3 text-sm text-[#849087]">{t("devices.waitingForState")}</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {outletsState.map((isOn, index) => (
        <div key={index} className={`rounded-xl border px-3 py-3 ${isOn ? "border-[#d5e6d9] bg-[#f0f7f1]" : "border-[#e7ebe7] bg-[#f7f9f6]"}`}>
          <p className="text-[11px] font-medium text-[#7b877e]">{t("devices.outletNumber", { number: index + 1 })}</p>
          <p className={`mt-1 text-sm font-semibold ${isOn ? "text-[#35724f]" : "text-[#737f76]"}`}>
            {isOn ? t("devices.outletOn") : t("devices.outletOff")}
          </p>
        </div>
      ))}
    </div>
  );
}

function DeviceCard({
  device,
  history,
  onEdit,
  onRemove,
}: {
  device: RoomDevice;
  history: SensorReadingPoint[];
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { t, i18n } = useTranslation();
  const isSensor = device.deviceType === DeviceType.Sensor;

  return (
    <article className="overflow-hidden rounded-2xl border border-[#e1e8e1] bg-white shadow-[0_2px_8px_rgba(27,48,38,0.025)]">
      <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${isSensor ? "bg-[#f5eee7] text-[#9b6845]" : "bg-[#eaf2ed] text-[#28634d]"}`}>
            <Icon name={isSensor ? "sensor" : "rooms"} size={20} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold tracking-[-0.025em] text-[#20332a]">{device.name}</h3>
              <DeviceStatus device={device} />
            </div>
            <p className="mt-1 truncate font-mono text-[11px] text-[#87938a]">{device.deviceId}</p>
          </div>
        </div>
        <span className="hidden rounded-lg border border-[#e5ebe5] px-2.5 py-1 text-[11px] font-medium text-[#748178] sm:inline-flex">
          {t(DeviceTypeKey[device.deviceType])}
        </span>
      </div>

      <div className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
        {isSensor ? (
          <>
            <SensorReadingSummary device={device} />
            <SensorHistoryChart points={history} />
          </>
        ) : (
          <RelayState outletsState={device.outletsState} />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0ed] bg-[#fcfdfb] px-5 py-3.5 sm:px-6">
        <p className="text-xs text-[#87938a]">
          {t("devices.lastSeen", { time: formatLastSeen(device.lastSeenAt, i18n.language) })}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#52645a] transition hover:bg-[#edf3ee] hover:text-[#245d45]"
          >
            <Icon name="edit" size={14} />
            {t("devices.edit")}
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#936352] transition hover:bg-[#fbefea] hover:text-[#9d4f39]"
          >
            <Icon name="trash" size={14} />
            {t("devices.removeFromRoom")}
          </button>
        </div>
      </div>
    </article>
  );
}

export function RoomDevices({ roomId }: { roomId: string | undefined }) {
  const { t } = useTranslation();
  const { devices, readingHistory, loading, error, refresh } = useRoomDevices(roomId);
  const [formOpen, setFormOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<RoomDevice | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!roomId) return null;

  const onlineCount = devices?.filter((device) => device.isOnline).length ?? 0;
  const sensorCount = devices?.filter((device) => device.deviceType === DeviceType.Sensor).length ?? 0;

  const handleRemove = async (device: RoomDevice) => {
    if (!window.confirm(t("devices.confirmRemove", { name: device.name }))) return;

    setActionError(null);
    try {
      await deleteDeviceFromRoom(roomId, device.deviceId);
      await refresh();
    } catch (err) {
      setActionError(toErrorMessage(err, t));
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#849087]">{t("devices.sectionEyebrow")}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#20332a]">{t("devices.title")}</h2>
            <span className="rounded-full border border-[#e0e7e0] bg-white px-2.5 py-1 text-xs font-semibold text-[#68766e]">{devices?.length ?? 0}</span>
          </div>
          <p className="mt-1 text-sm text-[#748078]">{t("devices.sectionDescription")}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#758178]">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#e0e7e0] bg-white px-3 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4b9468]" />
            {t("devices.onlineCount", { count: onlineCount })}
          </span>
          <span className="hidden rounded-lg border border-[#e0e7e0] bg-white px-3 py-2 sm:inline-flex">
            {t("devices.sensorCount", { count: sensorCount })}
          </span>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650]"
          >
            <Icon name="plus" size={16} />
            {t("devices.addDevice")}
          </button>
        </div>
      </div>

      {actionError && (
        <div role="alert" className="rounded-xl border border-[#ead8d2] bg-[#fff9f7] px-4 py-3 text-sm text-[#9a4e3e]">{actionError}</div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)}>
        <AddDeviceToRoomForm roomId={roomId} onDeviceAdded={refresh} onClose={() => setFormOpen(false)} />
      </Modal>
      <Modal open={editingDevice !== null} onClose={() => setEditingDevice(null)}>
        {editingDevice && (
          <UpdateDeviceForm device={editingDevice} onUpdated={refresh} onClose={() => setEditingDevice(null)} />
        )}
      </Modal>

      {loading && !devices ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {[0, 1].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-[#e8ede8]" />)}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[#ead8d2] bg-white p-6 text-sm text-[#9a4e3e]">
          <p>{error}</p>
          <button type="button" onClick={refresh} className="mt-3 font-semibold underline underline-offset-4">{t("common.tryAgain")}</button>
        </div>
      ) : devices?.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cbd8cd] bg-white/70 px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf2ed] text-[#28634d]">
            <Icon name="sensor" size={22} />
          </span>
          <h3 className="mt-4 text-base font-semibold text-[#25372d]">{t("devices.emptyTitle")}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#728078]">{t("devices.emptyDescription")}</p>
          <button type="button" onClick={() => setFormOpen(true)} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650]">
            <Icon name="plus" size={16} />
            {t("devices.addDevice")}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 2xl:grid-cols-2">
          {devices?.map((device) => (
            <DeviceCard
              key={device.deviceId}
              device={device}
              history={readingHistory[device.deviceId] ?? []}
              onEdit={() => setEditingDevice(device)}
              onRemove={() => void handleRemove(device)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
