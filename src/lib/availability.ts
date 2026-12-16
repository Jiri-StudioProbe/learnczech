/**
 * Teaching hours in several time zones (F4–F6).
 *
 * Hours are stored once, in the source zone (UK). Every other zone is worked
 * out from its IANA name with Intl, never from a hard-coded offset, so
 * daylight-saving changes are handled for whatever date is given.
 *
 * Pure functions with no imports, so they run in Node tests and at build time.
 */

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface AvailabilityConfig {
  sourceTimeZone: string;
  days: readonly Weekday[];
  start: string; // "HH:MM" in the source zone
  end: string; // "HH:MM" in the source zone
  displayZones: readonly { label: string; timeZone: string }[];
}

export interface Slot {
  day: Weekday; // weekday in the display zone (can differ for far-away zones)
  start: string; // "HH:MM"
  end: string; // "HH:MM"
}

export interface ZoneAvailability {
  label: string;
  timeZone: string;
  slots: Slot[];
}

const WEEKDAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const partsIn = (timeZone: string, instant: number) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    weekday: get("weekday") as Weekday,
  };
};

/** Offset of a zone from UTC at an instant, in milliseconds. */
const offsetAt = (timeZone: string, instant: number) => {
  const p = partsIn(timeZone, instant);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(instant / 60_000) * 60_000;
};

/** The instant at which a zone's wall clock shows the given date and time. */
export function zonedTimeToInstant(timeZone: string, year: number, month: number, day: number, time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  let instant = asUtc - offsetAt(timeZone, asUtc);
  const second = offsetAt(timeZone, instant);
  if (asUtc - second !== instant) instant = asUtc - second;
  return instant;
}

const formatTime = (timeZone: string, instant: number) => {
  const p = partsIn(timeZone, instant);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
};

/**
 * Teaching slots for the week containing `reference`, in every display zone.
 * `reference` decides which daylight-saving rules apply.
 */
export function weeklyAvailability(config: AvailabilityConfig, reference: Date = new Date()): ZoneAvailability[] {
  // Monday of the reference week, in the source zone
  const ref = partsIn(config.sourceTimeZone, reference.getTime());
  const refNoon = Date.UTC(ref.year, ref.month - 1, ref.day, 12);
  const mondayNoon = refNoon - WEEKDAYS.indexOf(ref.weekday) * 86_400_000;

  const sourceSlots = config.days.map((day) => {
    const date = new Date(mondayNoon + WEEKDAYS.indexOf(day) * 86_400_000);
    const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
    return {
      start: zonedTimeToInstant(config.sourceTimeZone, y, m, d, config.start),
      end: zonedTimeToInstant(config.sourceTimeZone, y, m, d, config.end),
    };
  });

  return config.displayZones.map(({ label, timeZone }) => ({
    label,
    timeZone,
    slots: sourceSlots.map(({ start, end }) => ({
      day: partsIn(timeZone, start).weekday,
      start: formatTime(timeZone, start),
      end: formatTime(timeZone, end),
    })),
  }));
}

export interface AvailabilityRow {
  /** Days this row covers, e.g. ["Mon", "Tue", "Wed", "Thu", "Fri"] */
  days: Weekday[];
  /** One "HH:MM–HH:MM" range per display zone, in displayZones order */
  ranges: { day: Weekday; start: string; end: string }[];
}

/**
 * Rows for a table with one column per zone. Days whose hours are the same
 * in every zone are merged into one row ("Mon–Fri").
 */
export function availabilityRows(zones: ZoneAvailability[]): AvailabilityRow[] {
  const count = zones[0]?.slots.length ?? 0;
  const rows: AvailabilityRow[] = [];
  const key = (i: number) => zones.map((z) => `${z.slots[i].start}-${z.slots[i].end}`).join("|");
  const sameDayEverywhere = (i: number) => zones.every((z) => z.slots[i].day === zones[0].slots[i].day);

  for (let i = 0; i < count; i++) {
    const last = rows.at(-1);
    const day = zones[0].slots[i].day;
    const consecutive = last && WEEKDAYS.indexOf(day) === WEEKDAYS.indexOf(last.days.at(-1)!) + 1;
    if (last && consecutive && sameDayEverywhere(i) && key(i) === key(i - 1)) {
      last.days.push(day);
    } else {
      rows.push({ days: [day], ranges: zones.map((z) => z.slots[i]) });
    }
  }
  return rows;
}

/** "Mon–Fri" for a run of days, or "Mon" for one */
export function formatDays(days: Weekday[]): string {
  if (days.length === 1) return days[0];
  return `${days[0]}–${days.at(-1)}`;
}
