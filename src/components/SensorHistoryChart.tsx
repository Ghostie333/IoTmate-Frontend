import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { SensorReadingPoint } from "../types/devices/DeviceDto";
import { ReadingLabelKey, ReadingUnit } from "../types/devices/DeviceDto";

interface SensorHistoryChartProps {
  points: SensorReadingPoint[];
}

type RangeKey = "15m" | "60m" | "all";

const ranges: RangeKey[] = ["15m", "60m", "all"];

export default function SensorHistoryChart({ points }: SensorHistoryChartProps) {
  const { t, i18n } = useTranslation();
  const [selectedField, setSelectedField] = useState("temperature");
  const [selectedRange, setSelectedRange] = useState<RangeKey>("15m");

  const fields = useMemo(
    () => [...new Set(points.flatMap((point) => Object.keys(point.data)))],
    [points],
  );
  const activeField = fields.includes(selectedField) ? selectedField : fields[0];
  const unit = ReadingUnit[activeField] ?? "";
  const fieldLabel = activeField
    ? t(ReadingLabelKey[activeField] ?? activeField)
    : t("devices.sensorHistory");
  const color = activeField === "humidity" ? "#4f8068" : "#b16d4b";
  const rangeMs = selectedRange === "15m" ? 15 * 60_000 : selectedRange === "60m" ? 60 * 60_000 : null;

  const rangeEnd = points.reduce(
    (latest, point) => Math.max(latest, point.timestamp.getTime()),
    0,
  );
  const values = useMemo(() => {
    return points
      .map((point) => ({
        timestamp: point.timestamp,
        value: Number(point.data[activeField]),
      }))
      .filter(
        (point) =>
          Number.isFinite(point.value) &&
          !Number.isNaN(point.timestamp.getTime()) &&
          (rangeMs === null || point.timestamp.getTime() >= rangeEnd - rangeMs),
      )
      .sort((left, right) => left.timestamp.getTime() - right.timestamp.getTime());
  }, [activeField, points, rangeEnd, rangeMs]);

  if (fields.length === 0) {
    return (
      <section className="rounded-2xl border border-[#e4e9e4] bg-[#fafbf9] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#2c3b32]">{t("devices.sensorHistory")}</h3>
            <p className="mt-1 text-xs text-[#7d8981]">{t("devices.historyWaiting")}</p>
          </div>
          <span className="rounded-lg border border-[#e5ebe5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#748178]">
            {t("devices.liveSession")}
          </span>
        </div>
        <div className="mt-5 flex h-36 items-center justify-center rounded-xl border border-dashed border-[#dce4dc] text-sm text-[#8a958d]">
          {t("devices.noHistoryYet")}
        </div>
        <p className="mt-3 text-[11px] leading-5 text-[#8a958d]">{t("devices.historyLocalNote")}</p>
      </section>
    );
  }

  const width = 900;
  const height = 276;
  const plot = { left: 62, right: 18, top: 18, bottom: 42 };
  const plotWidth = width - plot.left - plot.right;
  const plotHeight = height - plot.top - plot.bottom;
  const minValue = values.length ? Math.min(...values.map((point) => point.value)) : 0;
  const maxValue = values.length ? Math.max(...values.map((point) => point.value)) : 1;
  const spread = maxValue - minValue;
  const padding = spread === 0 ? Math.max(Math.abs(maxValue) * 0.06, 0.5) : spread * 0.14;
  const yMin = minValue - padding;
  const yMax = maxValue + padding;
  const firstTime = values[0]?.timestamp.getTime() ?? 0;
  const lastTime = values[values.length - 1]?.timestamp.getTime() ?? firstTime;
  const timeSpan = Math.max(lastTime - firstTime, 1);
  const coordinates = values.map((point, index) => {
    const x = values.length === 1
      ? plot.left + plotWidth
      : plot.left + ((point.timestamp.getTime() - firstTime) / timeSpan) * plotWidth;
    const y = plot.top + ((yMax - point.value) / (yMax - yMin)) * plotHeight;
    return { ...point, x, y, key: `${point.timestamp.getTime()}-${index}` };
  });
  const linePath = coordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
  const areaPath = coordinates.length
    ? `${linePath} L ${coordinates[coordinates.length - 1].x.toFixed(2)} ${(plot.top + plotHeight).toFixed(2)} L ${coordinates[0].x.toFixed(2)} ${(plot.top + plotHeight).toFixed(2)} Z`
    : "";
  const latest = values[values.length - 1];
  const timeFormatter = new Intl.DateTimeFormat(i18n.language, { hour: "2-digit", minute: "2-digit" });

  return (
    <section className="rounded-2xl border border-[#e4e9e4] bg-[#fafbf9] p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#2c3b32]">{t("devices.sensorHistory")}</h3>
            <span className="rounded-md border border-[#e4ebe4] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#718078]">
              {t("devices.liveSession")}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#7d8981]">{fieldLabel}</p>
          <p className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-semibold tracking-[-0.05em] text-[#21372b]">
              {latest ? latest.value.toLocaleString(i18n.language, { maximumFractionDigits: 1 }) : "—"}
            </span>
            <span className="text-sm font-medium text-[#78847c]">{unit}</span>
            {latest && <span className="ml-2 text-xs text-[#8a958d]">{timeFormatter.format(latest.timestamp)}</span>}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-[#e0e7e0] bg-white p-1">
            {fields.map((field) => (
              <button
                key={field}
                type="button"
                aria-pressed={field === activeField}
                onClick={() => setSelectedField(field)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  field === activeField
                    ? "bg-[#eaf2ed] text-[#245d45]"
                    : "text-[#768279] hover:bg-[#f5f7f4]"
                }`}
              >
                {t(ReadingLabelKey[field] ?? field)}
              </button>
            ))}
          </div>
          <div className="flex rounded-lg border border-[#e0e7e0] bg-white p-1">
            {ranges.map((range) => (
              <button
                key={range}
                type="button"
                aria-pressed={range === selectedRange}
                onClick={() => setSelectedRange(range)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  range === selectedRange
                    ? "bg-[#eaf2ed] text-[#245d45]"
                    : "text-[#768279] hover:bg-[#f5f7f4]"
                }`}
              >
                {t(`devices.range.${range}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {values.length === 0 ? (
        <div className="mt-5 flex h-52 items-center justify-center rounded-xl border border-dashed border-[#dce4dc] text-sm text-[#8a958d]">
          {t("devices.noRangeData")}
        </div>
      ) : (
        <div className="mt-4 overflow-hidden">
          <svg
            role="img"
            aria-label={t("devices.chartAriaLabel", { metric: fieldLabel })}
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full overflow-visible"
          >
            {[0, 1, 2, 3].map((step) => {
              const y = plot.top + (plotHeight / 3) * step;
              const value = yMax - ((yMax - yMin) / 3) * step;
              return (
                <g key={step}>
                  <line x1={plot.left} x2={width - plot.right} y1={y} y2={y} stroke="#e6ebe5" strokeDasharray="3 5" />
                  <text x={plot.left - 10} y={y + 4} textAnchor="end" fill="#87938a" fontSize="11">
                    {value.toLocaleString(i18n.language, { maximumFractionDigits: 1 })}
                  </text>
                </g>
              );
            })}
            <path d={areaPath} fill={color} fillOpacity="0.08" />
            <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {coordinates.length > 0 && (
              <circle
                cx={coordinates[coordinates.length - 1].x}
                cy={coordinates[coordinates.length - 1].y}
                r="4.5"
                fill="white"
                stroke={color}
                strokeWidth="2.5"
              />
            )}
            <text x={plot.left} y={height - 10} textAnchor="start" fill="#87938a" fontSize="11">
              {values.length ? timeFormatter.format(values[0].timestamp) : ""}
            </text>
            <text x={width - plot.right} y={height - 10} textAnchor="end" fill="#87938a" fontSize="11">
              {latest ? timeFormatter.format(latest.timestamp) : ""}
            </text>
          </svg>
          <p className="mt-1 text-[11px] leading-5 text-[#8a958d]">{t("devices.historyLocalNote")}</p>
        </div>
      )}
    </section>
  );
}
