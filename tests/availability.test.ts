/**
 * Acceptance: 08:00–12:00 UK shows as 09:00–13:00 Prague and 10:00–14:00
 * Athens in both winter and summer, and changing the hours in config
 * updates every zone. Run with: npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { availabilityRows, weeklyAvailability, type AvailabilityConfig } from "../src/lib/availability.ts";

const config: AvailabilityConfig = {
  sourceTimeZone: "Europe/London",
  days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  start: "08:00",
  end: "12:00",
  displayZones: [
    { label: "UK", timeZone: "Europe/London" },
    { label: "Prague", timeZone: "Europe/Prague" },
    { label: "Athens", timeZone: "Europe/Athens" },
  ],
};

const summary = (cfg: AvailabilityConfig, date: string) =>
  availabilityRows(weeklyAvailability(cfg, new Date(date))).map((row) => ({
    days: row.days.join(","),
    ranges: row.ranges.map((r) => `${r.start}–${r.end}`),
  }));

for (const [season, date] of [
  ["January (GMT/CET/EET)", "2027-01-13T10:00:00Z"],
  ["July (BST/CEST/EEST)", "2027-07-14T10:00:00Z"],
]) {
  test(`default hours in ${season}`, () => {
    assert.deepEqual(summary(config, date), [
      { days: "Mon,Tue,Wed,Thu,Fri", ranges: ["08:00–12:00", "09:00–13:00", "10:00–14:00"] },
    ]);
  });
}

test("changing the hours in config updates every zone", () => {
  const later = { ...config, start: "11:00", end: "14:30" };
  for (const date of ["2027-01-13T10:00:00Z", "2027-07-14T10:00:00Z"]) {
    assert.deepEqual(summary(later, date)[0].ranges, ["11:00–14:30", "12:00–15:30", "13:00–16:30"]);
  }
});

test("changing the days in config is reflected", () => {
  const rows = summary({ ...config, days: ["Mon", "Wed", "Thu"] }, "2027-01-13T10:00:00Z");
  assert.deepEqual(rows.map((r) => r.days), ["Mon", "Wed,Thu"]);
});

test("zones with different daylight-saving dates use the right offset", () => {
  // 29 March 2027: UK is on BST but New York has been on EDT since 14 March
  const ny = { ...config, displayZones: [...config.displayZones, { label: "New York", timeZone: "America/New_York" }] };
  const [row] = availabilityRows(weeklyAvailability(ny, new Date("2027-03-31T10:00:00Z")));
  assert.equal(`${row.ranges[3].start}–${row.ranges[3].end}`, "03:00–07:00");
  const [winter] = availabilityRows(weeklyAvailability(ny, new Date("2027-01-13T10:00:00Z")));
  assert.equal(`${winter.ranges[3].start}–${winter.ranges[3].end}`, "03:00–07:00");
  // the week the US has changed but the UK hasn't (15–19 March 2027)
  const [gap] = availabilityRows(weeklyAvailability(ny, new Date("2027-03-17T10:00:00Z")));
  assert.equal(`${gap.ranges[3].start}–${gap.ranges[3].end}`, "04:00–08:00");
});
