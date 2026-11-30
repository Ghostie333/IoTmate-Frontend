import { useState } from "react";
import { useTranslation } from "react-i18next";
import { createRoom } from "../../api/roomApi";
import { toErrorMessage } from "../../api/http";
import { Icon } from "../../components/Icon";
import type { CreateRoomDto } from "../../types/rooms/CreateRoomDto";
import { getBrowserTimeZone, TIME_ZONE_GROUPS } from "../../utils/timeZones";

interface NewRoomFormProps {
  onRoomCreated: () => void;
  onClose: () => void;
}

const inputClass = "w-full rounded-xl border border-[#dce5dc] bg-white px-3.5 py-3 text-sm text-[#20332a] placeholder:text-[#9aa59c] outline-none transition focus:border-[#5a9272] focus:ring-4 focus:ring-[#5a9272]/10";

export default function NewRoomForm({ onRoomCreated, onClose }: NewRoomFormProps) {
  const { t } = useTranslation();
  const [roomForm, setRoomForm] = useState<CreateRoomDto>(() => ({
    name: "",
    timeZoneId: getBrowserTimeZone(),
  }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await createRoom({ ...roomForm, name: roomForm.name.trim(), timeZoneId: roomForm.timeZoneId.trim() });
      setRoomForm({ name: "", timeZoneId: getBrowserTimeZone() });
      await onRoomCreated();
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
            <Icon name="rooms" size={19} />
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.035em] text-[#20332a]">{t("rooms.new_room")}</h2>
          <p className="mt-1 text-sm leading-6 text-[#748078]">{t("rooms.createDescription")}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="rounded-lg p-2 text-[#7b877e] transition hover:bg-[#f1f4f1] hover:text-[#20332a]">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("rooms.room_name")}</label>
          <input
            autoFocus
            id="name"
            name="name"
            value={roomForm.name}
            onChange={(event) => setRoomForm((current) => ({ ...current, name: event.target.value }))}
            placeholder={t("rooms.roomNamePlaceholder")}
            className={inputClass}
            maxLength={64}
            required
          />
        </div>
        <div>
          <label htmlFor="timeZoneId" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("rooms.timezone")}</label>
          <select
            id="timeZoneId"
            name="timeZoneId"
            value={roomForm.timeZoneId}
            onChange={(event) => setRoomForm((current) => ({ ...current, timeZoneId: event.target.value }))}
            className={inputClass}
            required
          >
            <option value="" disabled>{t("rooms.selectTimeZone")}</option>
            {TIME_ZONE_GROUPS.map((group) => (
              <optgroup key={group.region} label={t(`rooms.timeZoneRegions.${group.region}`, { defaultValue: group.region })}>
                {group.zones.map((timeZoneId) => (
                  <option key={timeZoneId} value={timeZoneId}>{timeZoneId}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <p className="mt-1.5 text-xs leading-5 text-[#849087]">{t("rooms.timeZoneHint")}</p>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-[#ecd9d3] bg-[#fff7f4] px-3.5 py-3 text-sm text-[#9a4e3e]">{error}</p>}

      <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#edf0ed] pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#65736a] transition hover:bg-[#f3f6f3]">{t("common.cancel")}</button>
        <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650] disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? t("rooms.saving") : t("rooms.create_room_submit")}
        </button>
      </div>
    </form>
  );
}
