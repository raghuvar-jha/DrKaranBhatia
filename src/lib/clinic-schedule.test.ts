import { describe, expect, it } from "vitest";
import { scheduleRows } from "./clinic-schedule";

const day = (day: number, ...hours: [start: string, end: string][]) => ({
  day,
  sessions: hours.map(([start, end]) => ({ start, end })),
});

describe("scheduleRows", () => {
  it("groups days with the same hours", () => {
    const short = [
      ["09:00", "10:30"],
      ["14:30", "16:00"],
    ] as [string, string][];
    const long = [["10:00", "16:00"]] as [string, string][];
    expect(
      scheduleRows({
        schedule: [day(1, ...short), day(2, ...long), day(3, ...short)],
      }),
    ).toEqual([
      { label: "Mon · Wed", value: "9:00–10:30 AM · 2:30–4:00 PM" },
      { label: "Tue", value: "10:00 AM–4:00 PM" },
    ]);
  });

  it("gets noon and midnight right", () => {
    expect(
      scheduleRows({ schedule: [day(0, ["00:30", "12:00"])] })[0]!.value,
    ).toBe("12:30 AM–12:00 PM");
  });

  it("shows how often a clinic is visited instead", () => {
    expect(
      scheduleRows({
        schedule: [],
        visitFrequency: "Once a month — call to confirm",
      }),
    ).toEqual([
      { label: "Visits", value: "Once a month" },
      { label: "Next date", value: "Call to confirm" },
    ]);
    expect(scheduleRows({ schedule: [] })).toEqual([
      { label: "Visits", value: "Call to confirm" },
    ]);
  });
});
