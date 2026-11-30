import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useRooms } from "../../hooks/useRooms";
import NewRoomForm from "./NewRoomForm";
import Modal from "../../components/Modal";
import { Icon } from "../../components/Icon";

export default function RoomsPage() {
  const { t, i18n } = useTranslation();
  const { rooms, loading, error, refresh } = useRooms();
  const [formOpen, setFormOpen] = useState(false);
  const dateFormatter = new Intl.DateTimeFormat(i18n.language, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-5 border-b border-[#dfe6df] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#698275]">
            {t("rooms.eyebrow")}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-[#17241f] sm:text-4xl">
            {t("rooms.your_rooms")}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#69766e] sm:text-base">
            {t("rooms.pageDescription")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174f40] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#206650]"
        >
          <Icon name="plus" size={17} />
          {t("rooms.create_room")}
        </button>
      </header>

      <Modal open={formOpen} onClose={() => setFormOpen(false)}>
        <NewRoomForm onRoomCreated={refresh} onClose={() => setFormOpen(false)} />
      </Modal>

      {error ? (
        <section className="rounded-2xl border border-[#ead8d2] bg-[#fff9f7] p-5 text-sm text-[#9a4e3e]">
          <p>{error}</p>
          <button type="button" onClick={refresh} className="mt-3 font-semibold underline underline-offset-4">
            {t("common.tryAgain")}
          </button>
        </section>
      ) : loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => <div key={item} className="h-48 animate-pulse rounded-2xl bg-[#e8ede8]" />)}
        </div>
      ) : rooms.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#cbd8cd] bg-white/70 px-6 py-16 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf2ed] text-[#28634d]">
            <Icon name="rooms" size={22} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-[#25372d]">{t("rooms.emptyTitle")}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#728078]">{t("rooms.emptyDescription")}</p>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650]"
          >
            <Icon name="plus" size={16} />
            {t("rooms.create_room")}
          </button>
        </section>
      ) : (
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room, index) => (
            <Link
              key={room.id}
              to={`/rooms/${room.id}`}
              className="group relative overflow-hidden rounded-2xl border border-[#e1e8e1] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#c5d6c9] hover:shadow-[0_12px_30px_rgba(25,55,39,0.07)]"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${index % 3 === 0 ? "bg-[#3e7d5c]" : index % 3 === 1 ? "bg-[#bf9660]" : "bg-[#7a9a8b]"}`} />
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0f4ef] text-[#3d6c52]">
                  <Icon name="rooms" size={20} />
                </span>
                <Icon name="arrow-right" size={17} className="mt-1 text-[#a2aea5] transition group-hover:translate-x-1 group-hover:text-[#28634d]" />
              </div>
              <h2 className="mt-5 truncate text-xl font-semibold tracking-[-0.035em] text-[#24352c]">{room.name}</h2>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#edf0ed] pt-4 text-xs text-[#78847c]">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="clock" size={14} />
                  {room.timeZoneId}
                </span>
                <span>{t("rooms.createdShort", { date: dateFormatter.format(new Date(room.createdAt)) })}</span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
