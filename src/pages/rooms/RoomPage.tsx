import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useRoom } from "../../hooks/useRoom";
import { RoomDevices } from "../devices/RoomDevices";
import { RoomRules } from "../rules/RoomRules";
import { Icon } from "../../components/Icon";

export default function RoomPage() {
  const { roomId } = useParams();
  const { t } = useTranslation();
  const { room, loading, error } = useRoom(roomId);

  if (loading) {
    return <div className="mx-auto max-w-3xl py-20 text-center text-sm text-[#77837b]">{t("common.loading")}</div>;
  }

  if (error || !room) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-[#ead8d2] bg-white p-7 text-center">
        <p className="text-sm text-[#9a4e3e]">{error ?? t("rooms.no_room_with_id")}</p>
        <Link to="/rooms" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#28634d] hover:underline">
          <Icon name="arrow-left" size={16} />
          {t("rooms.backToRooms")}
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-[#7b887f]">
        <Link to="/rooms" className="transition hover:text-[#28634d]">{t("nav.rooms")}</Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[#43554a]">{room.name}</span>
      </div>

      <header className="flex flex-col justify-between gap-5 border-b border-[#dfe6df] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#698275]">
            {t("rooms.roomLabel")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-[#17241f] sm:text-4xl">
            {room.name}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-[#69766e]">
            <Icon name="clock" size={15} />
            {room.timeZoneId}
          </p>
        </div>
        <div className="rounded-xl border border-[#e1e8e1] bg-white px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#88938b]">{t("rooms.roomId")}</p>
          <p className="mt-1 font-mono text-xs text-[#56645b]">{room.id}</p>
        </div>
      </header>

      <RoomDevices roomId={roomId} />
      <RoomRules roomId={roomId} />
    </div>
  );
}
