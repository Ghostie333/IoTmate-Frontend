import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { registerUser } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";
import { Icon } from "../components/Icon";
import type { RegisterUserDto } from "../types/users/RegisterUserDto";

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [formData, setFormData] = useState<RegisterUserDto>({
    userName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError(t("auth.passwordMismatch"));
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerUser(formData);
      if (!result.succeeded) {
        setError(result.errors.join(" ") || t("auth.registrationFailed"));
        return;
      }

      await refresh();
      navigate("/rooms", { replace: true });
    } catch {
      setError(t("errors.unexpectedError"));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-[#dce5dc] bg-white px-3.5 py-3 text-sm text-[#20332a] placeholder:text-[#9aa59c] outline-none transition focus:border-[#5a9272] focus:ring-4 focus:ring-[#5a9272]/10";

  return (
    <div className="mx-auto grid min-h-[calc(100vh-180px)] max-w-5xl items-center gap-8 py-8 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
      <section className="hidden max-w-xl lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#698275]">{t("auth.eyebrow")}</p>
        <h1 className="mt-4 text-5xl font-semibold leading-[1.08] tracking-[-0.06em] text-[#17241f]">{t("auth.registerTitle")}</h1>
        <p className="mt-5 max-w-md text-base leading-7 text-[#6c7970]">{t("auth.registerDescription")}</p>
        <div className="mt-8 flex items-center gap-3 text-sm text-[#65756a]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2eee5] text-[#987345]"><Icon name="activity" size={18} /></span>
          {t("auth.privateHome")}
        </div>
      </section>

      <section className="mx-auto w-full max-w-md rounded-[24px] border border-[#e1e8e1] bg-white p-6 shadow-[0_16px_50px_rgba(27,48,38,0.07)] sm:p-9">
        <div className="mb-7 lg:hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#698275]">{t("auth.eyebrow")}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-[#17241f]">{t("auth.registerTitle")}</h1>
        </div>
        <div className="mb-7 hidden lg:block">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-[#20332a]">{t("auth.startHere")}</h2>
          <p className="mt-1 text-sm text-[#7b877e]">{t("auth.createAccountDescription")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="userName" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("auth.userName")}</label>
            <input id="userName" type="text" name="userName" value={formData.userName} onChange={handleChange} autoComplete="username" className={inputClass} required />
          </div>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("auth.email")}</label>
            <input id="email" type="email" name="email" value={formData.email} onChange={handleChange} autoComplete="email" placeholder="jan@example.com" className={inputClass} required />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("auth.password")}</label>
            <input id="password" type="password" name="password" value={formData.password} onChange={handleChange} autoComplete="new-password" className={inputClass} required />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("auth.confirmPassword")}</label>
            <input id="confirmPassword" type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} autoComplete="new-password" className={inputClass} required />
          </div>
          <p className="text-xs leading-5 text-[#849087]">{t("auth.passwordRequirements")}</p>
          {error && <p role="alert" className="rounded-xl border border-[#ecd9d3] bg-[#fff7f4] px-3.5 py-3 text-sm text-[#9a4e3e]">{error}</p>}
          <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174f40] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#206650] disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? t("auth.creatingAccount") : t("auth.registerBtn")}
            {!submitting && <Icon name="arrow-right" size={16} />}
          </button>
        </form>

        <p className="mt-6 border-t border-[#edf0ed] pt-5 text-center text-sm text-[#748078]">
          {t("auth.haveAccount")} <Link to="/login" className="font-semibold text-[#28634d] hover:underline">{t("auth.loginBtn")}</Link>
        </p>
      </section>
    </div>
  );
}
