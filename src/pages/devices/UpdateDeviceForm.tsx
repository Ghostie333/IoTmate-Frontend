import { useState } from "react";
import { updateDevice } from "../../api/deviceApi";
import type { RoomDevice } from "../../types/devices/DeviceDto";
import { toErrorMessage } from "../../api/http";
import { useTranslation } from "react-i18next";
import { Icon } from "../../components/Icon";

interface UpdateDeviceFormProps {
  device: RoomDevice;
  onUpdated: () => void | Promise<void>;
  onClose: () => void;
}

const inputClass = "w-full rounded-xl border border-[#dce5dc] bg-white px-3.5 py-3 text-sm text-[#20332a] placeholder:text-[#9aa59c] outline-none transition focus:border-[#5a9272] focus:ring-4 focus:ring-[#5a9272]/10";

export default function UpdateDeviceForm({ device, onUpdated, onClose }: UpdateDeviceFormProps) {
  const { t } = useTranslation();
  const [newName, setNewName] = useState(device.name);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await updateDevice(device.deviceId, { newName: newName.trim() });
      await onUpdated();
      onClose();
    } catch (err) {
      setError(toErrorMessage(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2eee5] text-[#916c3f]">
            <Icon name="edit" size={18} />
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.035em] text-[#20332a]">{t("devices.edit")}</h2>
          <p className="mt-1 font-mono text-xs text-[#87938a]">{device.deviceId}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="rounded-lg p-2 text-[#7b877e] transition hover:bg-[#f1f4f1] hover:text-[#20332a]">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="mt-6">
        <label htmlFor="newName" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("devices.name")}</label>
        <input id="newName" name="newName" value={newName} onChange={(event) => setNewName(event.target.value)} className={inputClass} required maxLength={64} autoFocus />
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-[#ecd9d3] bg-[#fff7f4] px-3.5 py-3 text-sm text-[#9a4e3e]">{error}</p>}

      <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#edf0ed] pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#65736a] transition hover:bg-[#f3f6f3]">{t("common.cancel")}</button>
        <button type="submit" disabled={submitting} className="rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650] disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? t("devices.saving") : t("devices.save")}
        </button>
      </div>
    </form>
  );
}
