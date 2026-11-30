import { useState } from "react";
import { useTranslation } from "react-i18next";
import { deleteRule } from "../../api/ruleApi";
import { toErrorMessage } from "../../api/http";
import { Icon } from "../../components/Icon";
import Modal from "../../components/Modal";
import { useRoomRules } from "../../hooks/useRoomRules";
import { DAY_INDEXES, DAY_LABEL_KEYS } from "../../utils/daysOfWeek";
import {
  RuleActionKey,
  RuleOperationKey,
  RuleType,
  RuleTypeKey,
  type RuleDto,
} from "../../types/rules/RuleDto";
import { CreateRuleForm } from "./CreateRuleForm";
import { UpdateRuleForm } from "./UpdateRuleForm";

function RuleDetails({ rule }: { rule: RuleDto }) {
  const { t } = useTranslation();
  const selectedDays = rule.daysOfWeek?.flatMap((enabled, index) =>
    enabled ? [t(DAY_LABEL_KEYS[DAY_INDEXES[index]])] : [],
  ) ?? [];

  if (rule.ruleType === RuleType.Reading) {
    const operation = rule.operation == null ? "—" : RuleOperationKey[rule.operation];
    const action = rule.action == null ? t("common.none") : t(RuleActionKey[rule.action]);
    return (
      <div className="flex flex-wrap items-center gap-2 text-sm text-[#66746b]">
        <span className="rounded-lg bg-[#f3f6f2] px-2.5 py-1 font-mono text-xs">{rule.sensorFieldName ?? "—"} {operation} {rule.sensorRuleValue ?? "—"}</span>
        <span aria-hidden="true">→</span>
        <span>{rule.targetDeviceId ?? "—"}{rule.targetOutletNumber ? ` · ${t("rules.outletShort", { number: rule.targetOutletNumber })}` : ""}</span>
        {rule.action != null && <span className="rounded-full bg-[#f4eee3] px-2.5 py-1 text-xs font-semibold text-[#8b673b]">{action}</span>}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-[#66746b]">
      <span className="rounded-lg bg-[#f3f6f2] px-2.5 py-1 font-mono text-xs">
        {String(rule.timeHour ?? 0).padStart(2, "0")}:{String(rule.timeMinute ?? 0).padStart(2, "0")}
      </span>
      <span>{selectedDays.length ? selectedDays.join(" · ") : t("rules.noDays")}</span>
      {rule.action != null && <span className="rounded-full bg-[#f4eee3] px-2.5 py-1 text-xs font-semibold text-[#8b673b]">{t(RuleActionKey[rule.action])}</span>}
      {rule.targetDeviceId && <span>{rule.targetDeviceId}{rule.targetOutletNumber ? ` · ${t("rules.outletShort", { number: rule.targetOutletNumber })}` : ""}</span>}
    </div>
  );
}

export function RoomRules({ roomId }: { roomId: string | undefined }) {
  const { t } = useTranslation();
  const { rules, loading, error, refresh } = useRoomRules(roomId);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RuleDto | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!roomId) return null;

  const handleDelete = async (rule: RuleDto) => {
    if (!window.confirm(t("rules.confirmDelete", { name: rule.name }))) return;
    setActionError(null);
    try {
      await deleteRule(roomId, rule.id);
      await refresh();
    } catch (err) {
      setActionError(toErrorMessage(err, t));
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-4 border-t border-[#e1e7e1] pt-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#849087]">{t("rules.sectionEyebrow")}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-[#20332a]">{t("rules.title")}</h2>
            <span className="rounded-full border border-[#e0e7e0] bg-white px-2.5 py-1 text-xs font-semibold text-[#68766e]">{rules?.length ?? 0}</span>
          </div>
          <p className="mt-1 text-sm text-[#748078]">{t("rules.sectionDescription")}</p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d8e3d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#315d49] transition hover:bg-[#f7faf7]">
          <Icon name="plus" size={16} />
          {t("rules.addRule")}
        </button>
      </div>

      {actionError && <div role="alert" className="rounded-xl border border-[#ead8d2] bg-[#fff9f7] px-4 py-3 text-sm text-[#9a4e3e]">{actionError}</div>}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)}>
        <CreateRuleForm roomId={roomId} onRuleCreated={refresh} onClose={() => setCreateOpen(false)} />
      </Modal>
      <Modal open={editingRule !== null} onClose={() => setEditingRule(null)}>
        {editingRule && <UpdateRuleForm roomId={roomId} rule={editingRule} onUpdated={refresh} onClose={() => setEditingRule(null)} />}
      </Modal>

      {loading && !rules ? (
        <div className="h-36 animate-pulse rounded-2xl bg-[#e8ede8]" />
      ) : error ? (
        <div className="rounded-2xl border border-[#ead8d2] bg-white p-5 text-sm text-[#9a4e3e]">
          <p>{error}</p>
          <button type="button" onClick={refresh} className="mt-3 font-semibold underline underline-offset-4">{t("common.tryAgain")}</button>
        </div>
      ) : rules?.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d7e1d7] bg-white/70 px-5 py-8 text-sm text-[#7b877e]">
          <p className="font-medium text-[#526158]">{t("rules.noRulesInRoom")}</p>
          <p className="mt-1">{t("rules.emptyDescription")}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#edf0ed] overflow-hidden rounded-2xl border border-[#e1e8e1] bg-white">
          {rules?.map((rule) => (
            <article key={rule.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex min-w-0 items-start gap-3">
                <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${rule.ruleType === RuleType.Reading ? "bg-[#f5eee7] text-[#9b6845]" : "bg-[#edf1f5] text-[#5b7085]"}`}>
                  <Icon name={rule.ruleType === RuleType.Reading ? "sensor" : "clock"} size={17} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-[#25372d]">{rule.name}</h3>
                    <span className="rounded-full bg-[#f3f6f2] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#718078]">{t(RuleTypeKey[rule.ruleType])}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${rule.isEnabled ? "bg-[#e7f2e9] text-[#35724f]" : "bg-[#f0f2ef] text-[#77837a]"}`}>
                      {rule.isEnabled ? t("rules.enabled") : t("rules.disabled")}
                    </span>
                  </div>
                  <div className="mt-2"><RuleDetails rule={rule} /></div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                <button type="button" onClick={() => setEditingRule(rule)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#52645a] transition hover:bg-[#edf3ee] hover:text-[#245d45]">
                  <Icon name="edit" size={14} />{t("rules.edit")}
                </button>
                <button type="button" onClick={() => void handleDelete(rule)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#936352] transition hover:bg-[#fbefea] hover:text-[#9d4f39]">
                  <Icon name="trash" size={14} />{t("rules.delete")}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
