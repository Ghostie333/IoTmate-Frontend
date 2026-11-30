import { useState } from "react";
import { addDeviceToRoom } from "../../api/deviceApi";
import { toErrorMessage } from "../../api/http";
import { useTranslation } from "react-i18next";
import { Icon } from "../../components/Icon";

interface AddDeviceToRoomFormProps {
  roomId: string;
  onDeviceAdded: () => void | Promise<void>;
  onClose: () => void;
}

const inputClass = "w-full rounded-xl border border-[#dce5dc] bg-white px-3.5 py-3 font-mono text-sm uppercase text-[#20332a] placeholder:normal-case placeholder:text-[#9aa59c] outline-none transition focus:border-[#5a9272] focus:ring-4 focus:ring-[#5a9272]/10";

export default function AddDeviceToRoomForm({ roomId, onDeviceAdded, onClose }: AddDeviceToRoomFormProps) {
  const { t } = useTranslation();
  const [deviceId, setDeviceId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedId = deviceId.replace(/[:-]/g, "").trim().toUpperCase();
    setSubmitting(true);
    setError(null);

    try {
      await addDeviceToRoom(roomId, normalizedId);
      await onDeviceAdded();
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
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf2ed] text-[#28634d]">
            <Icon name="plus" size={19} />
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.035em] text-[#20332a]">{t("devices.addDevice")}</h2>
          <p className="mt-1 text-sm leading-6 text-[#748078]">{t("devices.addDeviceDescription")}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="rounded-lg p-2 text-[#7b877e] transition hover:bg-[#f1f4f1] hover:text-[#20332a]">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="mt-6">
        <label htmlFor="deviceId" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("devices.deviceId")}</label>
        <input
          autoFocus
          id="deviceId"
          name="deviceId"
          value={deviceId}
          onChange={(event) => setDeviceId(event.target.value)}
          required
          maxLength={17}
          placeholder="E8:F6:0A:36:65:F0"
          className={inputClass}
        />
        <p className="mt-1.5 text-xs leading-5 text-[#849087]">{t("devices.deviceIdHint")}</p>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-[#ecd9d3] bg-[#fff7f4] px-3.5 py-3 text-sm text-[#9a4e3e]">{error}</p>}

      <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#edf0ed] pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#65736a] transition hover:bg-[#f3f6f3]">{t("common.cancel")}</button>
        <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650] disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? t("devices.adding") : t("devices.add")}
        </button>
      </div>
    </form>
  );
}
