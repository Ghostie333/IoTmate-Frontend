const fallbackTimeZones = [
  "Africa/Cairo",
  "America/Los_Angeles",
  "America/New_York",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Europe/Berlin",
  "Europe/London",
  "Europe/Warsaw",
  "Pacific/Auckland",
  "UTC",
];

const supportedTimeZones =
  typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("timeZone")
    : fallbackTimeZones;

export const TIME_ZONE_IDS = [...new Set([...supportedTimeZones, "UTC"])].sort((a, b) =>
  a.localeCompare(b),
);

export const TIME_ZONE_GROUPS = TIME_ZONE_IDS.reduce<Array<{ region: string; zones: string[] }>>(
  (groups, timeZoneId) => {
    const region = timeZoneId.includes("/") ? timeZoneId.split("/")[0] : "Other";
    const existing = groups.find((group) => group.region === region);

    if (existing) {
      existing.zones.push(timeZoneId);
    } else {
      groups.push({ region, zones: [timeZoneId] });
    }

    return groups;
  },
  [],
);

export function getBrowserTimeZone(): string {
  const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return TIME_ZONE_IDS.includes(browserTimeZone) ? browserTimeZone : "Europe/Warsaw";
}
