import { useState } from "react";
import { createRule } from "../../api/ruleApi";
import { RuleType } from "../../types/rules/RuleDto";
import { toErrorMessage } from "../../api/http";
import { useTranslation } from "react-i18next";
import type { CreateRuleDto } from "../../types/rules/CreateRuleDto";
import { Icon } from "../../components/Icon";

interface CreateRuleFormProps {
  roomId: string;
  onRuleCreated: () => void | Promise<void>;
  onClose: () => void;
}

const inputClass = "w-full rounded-xl border border-[#dce5dc] bg-white px-3.5 py-3 text-sm text-[#20332a] placeholder:text-[#9aa59c] outline-none transition focus:border-[#5a9272] focus:ring-4 focus:ring-[#5a9272]/10";

export function CreateRuleForm({ roomId, onRuleCreated, onClose }: CreateRuleFormProps) {
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<CreateRuleDto>({ name: "", ruleType: RuleType.Time });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await createRule(roomId, { ...form, name: form.name.trim() });
      await onRuleCreated();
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
            <Icon name="rule" size={19} />
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.035em] text-[#20332a]">{t("rules.addRule")}</h2>
          <p className="mt-1 text-sm leading-6 text-[#748078]">{t("rules.createDescription")}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="rounded-lg p-2 text-[#7b877e] transition hover:bg-[#f1f4f1] hover:text-[#20332a]">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="mt-6 space-y-5">
        <div className="rounded-xl border border-[#e7ece6] bg-[#f7f9f6] px-3.5 py-3 text-xs leading-5 text-[#748078]">
          {t("rules.createDetailsLater")}
        </div>
        <div>
          <label htmlFor="rule-name" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("rules.columnName")}</label>
          <input
            autoFocus
            id="rule-name"
            name="name"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            className={inputClass}
            maxLength={80}
            required
          />
        </div>
        <fieldset>
          <legend className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("rules.columnType")}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { value: RuleType.Time, icon: "clock" as const, title: t("rules.typeTime"), detail: t("rules.timeDescription") },
              { value: RuleType.Reading, icon: "sensor" as const, title: t("rules.typeReading"), detail: t("rules.readingDescription") },
            ].map((option) => {
              const selected = form.ruleType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setForm((current) => ({ ...current, ruleType: option.value }))}
                  className={`rounded-xl border p-4 text-left transition ${selected ? "border-[#73a184] bg-[#f1f7f1] ring-2 ring-[#73a184]/15" : "border-[#e1e8e1] bg-white hover:border-[#c5d6c9]"}`}
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${selected ? "bg-[#e2efe4] text-[#28634d]" : "bg-[#f3f5f2] text-[#748178]"}`}>
                    <Icon name={option.icon} size={17} />
                  </span>
                  <span className="mt-3 block text-sm font-semibold text-[#2b3c32]">{option.title}</span>
                  <span className="mt-1 block text-xs leading-5 text-[#7a867d]">{option.detail}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-[#ecd9d3] bg-[#fff7f4] px-3.5 py-3 text-sm text-[#9a4e3e]">{error}</p>}

      <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#edf0ed] pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#65736a] transition hover:bg-[#f3f6f3]">{t("common.cancel")}</button>
        <button type="submit" disabled={submitting} className="rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650] disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? t("rules.adding") : t("rules.add")}
        </button>
      </div>
    </form>
  );
}
