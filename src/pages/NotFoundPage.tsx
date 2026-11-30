import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "../components/Icon";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
      <span className="font-mono text-6xl font-semibold tracking-[-0.08em] text-[#c3d1c5]">404</span>
      <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#20332a]">{t("errors.pageNotFound")}</h1>
      <p className="mt-2 text-sm text-[#748078]">{t("errors.pageNotFoundDescription")}</p>
      <Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650]">
        <Icon name="arrow-left" size={16} />
        {t("nav.overview")}
      </Link>
    </section>
  );
}
