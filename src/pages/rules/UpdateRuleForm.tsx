import { useState } from "react";
import { useTranslation } from "react-i18next";
import { updateRule } from "../../api/ruleApi";
import { toErrorMessage } from "../../api/http";
import { Icon } from "../../components/Icon";
import { useRoomDevices } from "../../hooks/useRoomDevices";
import {
  DeviceType,
  ReadingLabelKey,
  type RoomDevice,
} from "../../types/devices/DeviceDto";
import {
  RuleAction,
  RuleOperation,
  RuleType,
  type RuleDto,
} from "../../types/rules/RuleDto";
import type { UpdateRuleDto } from "../../types/rules/UpdateRuleDto";
import {
  DAY_INDEXES,
  DAY_LABEL_KEYS,
  fromApiDaysOfWeek,
  hasSelectedDay,
  setDay,
  type DayIndex,
} from "../../utils/daysOfWeek";

interface UpdateRuleFormProps {
  roomId: string;
  rule: RuleDto;
  onUpdated: () => void | Promise<void>;
  onClose: () => void;
}

const inputClass = "w-full rounded-xl border border-[#dce5dc] bg-white px-3.5 py-3 text-sm text-[#20332a] outline-none transition focus:border-[#5a9272] focus:ring-4 focus:ring-[#5a9272]/10 disabled:cursor-not-allowed disabled:bg-[#f4f6f3] disabled:text-[#96a198]";

function DeviceOptions({ devices, emptyLabel }: { devices: RoomDevice[]; emptyLabel: string }) {
  return <>{devices.map((device) => <option key={device.deviceId} value={device.deviceId}>{device.name} · {device.deviceId}</option>)}{devices.length === 0 && <option value="" disabled>{emptyLabel}</option>}</>;
}

export function UpdateRuleForm({ roomId, rule, onUpdated, onClose }: UpdateRuleFormProps) {
  const { t } = useTranslation();
  const { devices = [] } = useRoomDevices(roomId);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<UpdateRuleDto>({
    id: rule.id,
    name: rule.name,
    isEnabled: rule.isEnabled,
    targetDeviceId: rule.targetDeviceId ?? null,
    targetOutletNumber: rule.targetOutletNumber ?? null,
    action: rule.action ?? null,
    sourceDeviceId: rule.sourceDeviceId ?? null,
    sensorFieldName: rule.sensorFieldName ?? null,
    operation: rule.operation ?? null,
    sensorRuleValue: rule.sensorRuleValue ?? null,
    timeHour: rule.timeHour ?? null,
    timeMinute: rule.timeMinute ?? null,
    daysOfWeek: fromApiDaysOfWeek(rule.daysOfWeek),
  });

  const sourceDevices = devices.filter((device) => device.deviceType === DeviceType.Sensor);
  const targetDevices = devices.filter((device) => device.deviceType === DeviceType.PowerStrip);
  const selectedSource = sourceDevices.find((device) => device.deviceId === form.sourceDeviceId);
  const discoveredFields = Object.keys(selectedSource?.lastReading ?? {});
  const sensorFields = [...new Set([
    ...(discoveredFields.length > 0 ? discoveredFields : ["temperature", "humidity"]),
    ...(form.sensorFieldName ? [form.sensorFieldName] : []),
  ])];

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = event.target;
    if (type === "checkbox") {
      const checked = (event.target as HTMLInputElement).checked;
      setForm((current) => ({ ...current, [name]: checked }));
      return;
    }

    if (name === "sourceDeviceId") {
      const source = sourceDevices.find((device) => device.deviceId === value);
      const fields = Object.keys(source?.lastReading ?? {});
      setForm((current) => ({
        ...current,
        sourceDeviceId: value || null,
        sensorFieldName: (fields.length > 0 ? fields : ["temperature", "humidity"])[0] ?? null,
      }));
      return;
    }

    if (["action", "operation", "targetOutletNumber", "sensorRuleValue", "timeHour", "timeMinute"].includes(name)) {
      setForm((current) => ({
        ...current,
        [name]: value === "" ? null : Number(value),
      }));
      return;
    }

    setForm((current) => ({ ...current, [name]: value === "" ? null : value }));
  };

  const handleDayChange = (index: DayIndex, checked: boolean) => {
    setForm((current) => ({ ...current, daysOfWeek: setDay(current.daysOfWeek, index, checked) }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rule.ruleType === RuleType.Time && !hasSelectedDay(form.daysOfWeek)) {
      setError(t("rules.selectAtLeastOneDay"));
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await updateRule(roomId, rule.id, form);
      await onUpdated();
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
          <h2 className="mt-4 text-xl font-semibold tracking-[-0.035em] text-[#20332a]">{t("rules.editRule")}</h2>
          <p className="mt-1 text-sm text-[#748078]">{rule.name}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="rounded-lg p-2 text-[#7b877e] transition hover:bg-[#f1f4f1] hover:text-[#20332a]">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="mt-6 max-h-[58vh] space-y-5 overflow-y-auto pr-1">
        <div>
          <label htmlFor="rule-name" className="mb-2 block text-sm font-medium text-[#3d4d43]">{t("rules.columnName")}</label>
          <input id="rule-name" name="name" value={form.name} onChange={handleChange} required maxLength={80} className={inputClass} />
        </div>

        <label className="flex items-center justify-between rounded-xl border border-[#e2e8e2] bg-[#fafbf9] px-4 py-3">
          <span>
            <span className="block text-sm font-semibold text-[#35473c]">{t("rules.enabled")}</span>
            <span className="mt-0.5 block text-xs text-[#818d84]">{t("rules.enabledDescription")}</span>
          </span>
          <input type="checkbox" name="isEnabled" checked={form.isEnabled} onChange={handleChange} className="h-4 w-4 accent-[#28634d]" />
        </label>

        {rule.ruleType === RuleType.Time ? (
          <section className="space-y-4 rounded-2xl border border-[#e5ebe5] bg-[#fafbf9] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#35473c]">
              <Icon name="clock" size={16} className="text-[#8f7048]" />
              {t("rules.timeSchedule")}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="timeHour" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.timeHour")}</label>
                <input type="number" name="timeHour" id="timeHour" min="0" max="23" value={form.timeHour ?? ""} onChange={handleChange} className={inputClass} required />
              </div>
              <div>
                <label htmlFor="timeMinute" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.timeMinute")}</label>
                <input type="number" name="timeMinute" id="timeMinute" min="0" max="59" value={form.timeMinute ?? ""} onChange={handleChange} className={inputClass} required />
              </div>
            </div>
            <fieldset>
              <legend className="mb-2 text-xs font-medium text-[#68766d]">{t("rules.daysOfWeek")}</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DAY_INDEXES.map((index) => (
                  <label key={index} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e4eae4] bg-white px-2.5 py-2 text-xs text-[#536158]">
                    <input type="checkbox" checked={form.daysOfWeek[index]} onChange={(event) => handleDayChange(index, event.target.checked)} className="h-3.5 w-3.5 accent-[#28634d]" />
                    {t(DAY_LABEL_KEYS[index])}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        ) : (
          <section className="space-y-4 rounded-2xl border border-[#e5ebe5] bg-[#fafbf9] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#35473c]">
              <Icon name="sensor" size={16} className="text-[#9b6845]" />
              {t("rules.readingCondition")}
            </div>
            <div>
              <label htmlFor="sourceDeviceId" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.sourceDevice")}</label>
              <select name="sourceDeviceId" id="sourceDeviceId" value={form.sourceDeviceId ?? ""} onChange={handleChange} className={inputClass} required>
                <option value="">{t("common.selectDevice")}</option>
                <DeviceOptions devices={sourceDevices} emptyLabel={t("rules.noSensorsInRoom")} />
              </select>
            </div>
            <div>
              <label htmlFor="sensorFieldName" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.sensorFieldName")}</label>
              <select name="sensorFieldName" id="sensorFieldName" value={form.sensorFieldName ?? ""} onChange={handleChange} className={inputClass} required>
                <option value="">{t("common.select")}</option>
                {sensorFields.map((field) => (
                  <option key={field} value={field}>{t(ReadingLabelKey[field] ?? field)}</option>
                ))}
              </select>
              <p className="mt-1.5 text-xs leading-5 text-[#849087]">{t("rules.sensorFieldHint")}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="operation" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.operation")}</label>
                <select name="operation" id="operation" value={form.operation ?? ""} onChange={handleChange} className={inputClass} required>
                  <option value="">{t("common.select")}</option>
                  <option value={RuleOperation.GreaterThan}>&gt;</option>
                  <option value={RuleOperation.GreaterThanOrEqual}>&ge;</option>
                  <option value={RuleOperation.Equal}>=</option>
                  <option value={RuleOperation.LessThan}>&lt;</option>
                  <option value={RuleOperation.LessThanOrEqual}>&le;</option>
                </select>
              </div>
              <div>
                <label htmlFor="sensorRuleValue" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.sensorRuleValue")}</label>
                <input type="number" step="any" name="sensorRuleValue" id="sensorRuleValue" value={form.sensorRuleValue ?? ""} onChange={handleChange} className={inputClass} required />
              </div>
            </div>
          </section>
        )}

        <section className="space-y-4 rounded-2xl border border-[#e5ebe5] bg-[#fafbf9] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#35473c]">
            <Icon name="rooms" size={16} className="text-[#557c65]" />
            {t("rules.actionTarget")}
          </div>
          <div>
            <label htmlFor="targetDeviceId" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.targetDevice")}</label>
            <select name="targetDeviceId" id="targetDeviceId" value={form.targetDeviceId ?? ""} onChange={handleChange} className={inputClass} required>
              <option value="">{t("common.selectDevice")}</option>
              <DeviceOptions devices={targetDevices} emptyLabel={t("rules.noPowerStripsInRoom")} />
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="targetOutletNumber" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.targetOutletNumber")}</label>
              <input type="number" name="targetOutletNumber" id="targetOutletNumber" min="1" max="4" value={form.targetOutletNumber ?? ""} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="action" className="mb-1.5 block text-xs font-medium text-[#68766d]">{t("rules.action")}</label>
              <select name="action" id="action" value={form.action ?? ""} onChange={handleChange} className={inputClass} required>
                <option value="">{t("common.select")}</option>
                <option value={RuleAction.TurnOn}>{t("rules.actionTurnOn")}</option>
                <option value={RuleAction.TurnOff}>{t("rules.actionTurnOff")}</option>
              </select>
            </div>
          </div>
        </section>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-[#ecd9d3] bg-[#fff7f4] px-3.5 py-3 text-sm text-[#9a4e3e]">{error}</p>}
      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-[#edf0ed] pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#65736a] transition hover:bg-[#f3f6f3]">{t("common.cancel")}</button>
        <button type="submit" disabled={submitting} className="rounded-xl bg-[#174f40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#206650] disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? t("rules.saving") : t("rules.save")}
        </button>
      </div>
    </form>
  );
}
