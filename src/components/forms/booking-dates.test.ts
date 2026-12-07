import { expect, it } from "vitest";
import { maskPhone, nextOpenDates } from "./booking-dates";

it("finds the next open dates, from tomorrow", () => {
  // 7 December 2026 is a Monday.
  const schedule = [{ day: 1 }, { day: 3 }];
  expect(
    nextOpenDates("2026-12-07", schedule, 3).map(({ value }) => value),
  ).toEqual(["2026-12-09", "2026-12-14", "2026-12-16"]);
});

it("masks a phone number", () => {
  expect(maskPhone("9876543210")).toBe("98xxxxxx10");
});
