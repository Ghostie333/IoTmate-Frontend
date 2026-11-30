import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { logoutUser } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";
import { Icon } from "./Icon";

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, isAuthenticated, refresh } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      await refresh();
      setLoggingOut(false);
      navigate("/login");
    }
  };

  const isEnglish = i18n.language.toLowerCase().startsWith("en");
  const navClass = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      active
        ? "bg-[#eaf2ed] text-[#175b48]"
        : "text-[#647169] hover:bg-[#f1f4f1] hover:text-[#20352b]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2e8e3] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
        <Link to="/" className="group flex shrink-0 items-center gap-3" aria-label="IoTmate">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#174f40] text-white shadow-sm transition group-hover:bg-[#206650]">
            <Icon name="home" size={19} />
          </span>
          <span className="text-[17px] font-semibold tracking-[-0.04em] text-[#17241f]">
            IoTmate
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex" aria-label={t("nav.mainNavigation")}>
          {isAuthenticated && (
            <>
              <Link to="/" className={navClass(pathname === "/")}>
                <Icon name="grid" size={16} />
                {t("nav.overview")}
              </Link>
              <Link
                to="/rooms"
                className={navClass(pathname.startsWith("/rooms"))}
              >
                <Icon name="rooms" size={16} />
                {t("nav.rooms")}
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center rounded-lg border border-[#e3e9e4] p-0.5">
            <button
              type="button"
              onClick={() => i18n.changeLanguage("pl")}
              aria-label={t("nav.polish")}
              aria-pressed={!isEnglish}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                !isEnglish ? "bg-[#174f40] text-white" : "text-[#68766e] hover:bg-[#f1f4f1]"
              }`}
            >
              PL
            </button>
            <button
              type="button"
              onClick={() => i18n.changeLanguage("en")}
              aria-label={t("nav.english")}
              aria-pressed={isEnglish}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                isEnglish ? "bg-[#174f40] text-white" : "text-[#68766e] hover:bg-[#f1f4f1]"
              }`}
            >
              EN
            </button>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-2 border-l border-[#e3e9e4] pl-2 sm:pl-3">
              <span className="hidden max-w-32 truncate text-sm font-medium text-[#425249] md:block">
                {user?.userName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-2 rounded-lg border border-[#e1e8e2] px-3 py-2 text-sm font-medium text-[#526158] transition hover:border-[#d3dfd5] hover:bg-[#f7f9f6] disabled:opacity-60"
              >
                <Icon name="logout" size={16} />
                <span className="hidden sm:inline">
                  {loggingOut ? t("nav.loggingOut") : t("nav.logout")}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1 border-l border-[#e3e9e4] pl-2 sm:pl-3">
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#526158] transition hover:bg-[#f3f6f3]"
              >
                {t("nav.login")}
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#174f40] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#206650]"
              >
                {t("nav.register")}
              </Link>
            </div>
          )}
        </div>
      </div>
      {isAuthenticated && (
        <nav className="flex gap-2 border-t border-[#edf0ed] px-4 py-2 sm:hidden">
          <Link to="/" className={navClass(pathname === "/")}>
            <Icon name="grid" size={16} />
            {t("nav.overview")}
          </Link>
          <Link to="/rooms" className={navClass(pathname.startsWith("/rooms"))}>
            <Icon name="rooms" size={16} />
            {t("nav.rooms")}
          </Link>
        </nav>
      )}
    </header>
  );
}
