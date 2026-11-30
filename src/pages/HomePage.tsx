import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../hooks/useAuth";
import { useRooms } from "../hooks/useRooms";
import { Icon } from "../components/Icon";
import Modal from "../components/Modal";
import NewRoomForm from "./rooms/NewRoomForm";

function PublicHome() {
  const { t } = useTranslation();

  return (
    <div className="space-y-12 py-5 sm:py-12">
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce7dc] bg-white px-3 py-1.5 text-xs font-semibold tracking-wide text-[#386451]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4d8c6b]" />
            {t("home.eyebrow")}
          </div>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-[#17241f] sm:text-6xl">
            {t("home.headline")}
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#647169] sm:text-lg">
            {t("home.description")}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#174f40] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#206650]"
            >
              {t("home.start")}
              <Icon name="arrow-right" size={17} />
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-[#dce4dd] bg-white px-5 py-3 text-sm font-semibold text-[#405148] transition hover:bg-[#f8faf8]"
            >
              {t("nav.login")}
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#738078]">
            {["home.pointRooms", "home.pointReadings", "home.pointRules"].map((key) => (
              <span key={key} className="inline-flex items-center gap-2">
                <Icon name="check" size={15} className="text-[#43836a]" />
                {t(key)}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -left-5 top-14 h-36 w-36 rounded-full bg-[#e6eee6] blur-3xl" />
          <div className="relative rounded-[26px] border border-[#dfe7df] bg-white p-3 shadow-[0_24px_70px_rgba(27,48,38,0.12)]">
            <div className="rounded-[19px] bg-[#f7f8f5] p-5 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#e6ebe5] pb-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#859187]">
                    {t("home.previewLabel")}
                  </p>
                  <p className="mt-1 text-lg font-semibold tracking-[-0.03em] text-[#24352c]">
                    {t("home.previewRoom")}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#e7f2e9] px-3 py-1.5 text-xs font-semibold text-[#367451]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4c986a]" />
                  {t("devices.online")}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#e5ebe4] bg-white p-4">
                  <div className="flex items-center justify-between text-[#729080]">
                    <Icon name="sensor" size={18} />
                    <span className="text-[11px] font-medium">{t("devices.typeSensor")}</span>
                  </div>
                  <p className="mt-5 text-3xl font-semibold tracking-[-0.06em] text-[#1d3027]">
                    {t("home.previewTemperature")}
                  </p>
                  <p className="mt-1 text-xs text-[#87938b]">{t("devices.readingTemperature")}</p>
                </div>
                <div className="rounded-2xl border border-[#e5ebe4] bg-white p-4">
                  <div className="flex items-center justify-between text-[#a17b45]">
                    <Icon name="activity" size={18} />
                    <span className="text-[11px] font-medium">{t("home.previewLive")}</span>
                  </div>
                  <div className="mt-4 flex h-12 items-end gap-1.5" aria-hidden="true">
                    {[22, 33, 28, 47, 42, 63, 54, 74, 67, 87, 74, 96].map((height, index) => (
                      <span
                        key={index}
                        className="flex-1 rounded-t-sm bg-[#83a98f]"
                        style={{ height: `${height}%`, opacity: 0.45 + index * 0.045 }}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-[#87938b]">{t("home.previewTrend")}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl border border-[#e5ebe4] bg-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4eee3] text-[#946c39]">
                    <Icon name="rule" size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#2c3a32]">{t("home.previewRule")}</p>
                    <p className="text-xs text-[#87938b]">{t("home.previewRuleDetail")}</p>
                  </div>
                </div>
                <Icon name="arrow-right" size={17} className="text-[#97a199]" />
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-[#8a958d]">{t("home.previewDisclaimer")}</p>
        </div>
      </section>

      <section className="grid gap-4 border-t border-[#e1e7e1] pt-8 sm:grid-cols-3">
        {[
          ["01", "home.featureOneTitle", "home.featureOneText"],
          ["02", "home.featureTwoTitle", "home.featureTwoText"],
          ["03", "home.featureThreeTitle", "home.featureThreeText"],
        ].map(([number, title, description]) => (
          <article key={number} className="flex gap-4 py-3">
            <span className="font-mono text-xs text-[#8da196]">{number}</span>
            <div>
              <h2 className="text-sm font-semibold text-[#2b3c32]">{t(title)}</h2>
              <p className="mt-1.5 max-w-xs text-sm leading-6 text-[#748078]">{t(description)}</p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function AccountHome() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { rooms, loading, error, refresh } = useRooms();
  const [createOpen, setCreateOpen] = useState(false);
  const zones = new Set(rooms.map((room) => room.timeZoneId).filter(Boolean)).size;
  const date = new Intl.DateTimeFormat(i18n.language, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="space-y-9">
      <section className="flex flex-col justify-between gap-6 border-b border-[#dfe6df] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#698275]">
            {date}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-[#17241f] sm:text-4xl">
            {t("home.greeting", { name: user?.userName ?? "" })}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#69766e] sm:text-base">
            {t("home.dashboardDescription")}
          </p>
        </div>
        <Link
          to="/rooms"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174f40] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#206650]"
        >
          <Icon name="rooms" size={17} />
          {t("home.openRooms")}
        </Link>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <article className="flex items-center gap-4 rounded-2xl border border-[#e1e8e1] bg-white p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf2ed] text-[#28634d]">
            <Icon name="rooms" size={20} />
          </span>
          <div>
            <p className="text-sm text-[#738078]">{t("home.roomCount")}</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-[-0.04em] text-[#20332a]">
              {loading ? "—" : rooms.length}
            </p>
          </div>
        </article>
        <article className="flex items-center gap-4 rounded-2xl border border-[#e1e8e1] bg-white p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f2eee5] text-[#917042]">
            <Icon name="clock" size={20} />
          </span>
          <div>
            <p className="text-sm text-[#738078]">{t("home.timeZoneCount")}</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-[-0.04em] text-[#20332a]">
              {loading ? "—" : zones}
            </p>
          </div>
        </article>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#809087]">
              {t("home.yourSpace")}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.03em] text-[#20332a]">
              {t("rooms.your_rooms")}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dbe5dc] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#315d49] transition hover:bg-[#f7faf7]"
          >
            <Icon name="plus" size={17} />
            <span className="hidden sm:inline">{t("rooms.create_room")}</span>
          </button>
        </div>

        <Modal open={createOpen} onClose={() => setCreateOpen(false)}>
          <NewRoomForm onRoomCreated={refresh} onClose={() => setCreateOpen(false)} />
        </Modal>

        {error ? (
          <div className="rounded-2xl border border-[#ead8d2] bg-[#fff9f7] p-5 text-sm text-[#9a4e3e]">
            <p>{error}</p>
            <button type="button" onClick={refresh} className="mt-3 font-semibold underline underline-offset-4">
              {t("common.tryAgain")}
            </button>
          </div>
        ) : loading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-[#e8ede8]" />)}
          </div>
        ) : rooms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd8cd] bg-white/70 px-6 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf2ed] text-[#28634d]">
              <Icon name="rooms" size={22} />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-[#25372d]">{t("rooms.emptyTitle")}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#728078]">{t("rooms.emptyDescription")}</p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650]"
            >
              <Icon name="plus" size={16} />
              {t("rooms.create_room")}
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.slice(0, 6).map((room) => (
              <Link
                key={room.id}
                to={`/rooms/${room.id}`}
                className="group rounded-2xl border border-[#e1e8e1] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#c5d6c9] hover:shadow-[0_12px_30px_rgba(25,55,39,0.07)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f4ef] text-[#3d6c52]">
                    <Icon name="rooms" size={19} />
                  </span>
                  <Icon name="arrow-right" size={17} className="mt-1 text-[#a2aea5] transition group-hover:translate-x-1 group-hover:text-[#28634d]" />
                </div>
                <h3 className="mt-5 truncate text-lg font-semibold tracking-[-0.025em] text-[#24352c]">{room.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#78847c]">
                  <Icon name="clock" size={14} />
                  {room.timeZoneId}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function HomePage() {
  const { isAuthenticated, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return <div className="mx-auto max-w-3xl py-24 text-center text-sm text-[#77837b]">{t("common.loading")}</div>;
  }

  return isAuthenticated ? <AccountHome /> : <PublicHome />;
}
