import { expect, it } from "vitest";
import { createMemoryLimiter } from "./rate-limit";

it("allows so many per window, per visitor", () => {
  const isAllowed = createMemoryLimiter(2, 1000);
  expect(isAllowed("a", 0)).toBe(true);
  expect(isAllowed("a", 500)).toBe(true);
  expect(isAllowed("a", 900)).toBe(false);
  expect(isAllowed("b", 900)).toBe(true);
  expect(isAllowed("a", 1001)).toBe(true);
});
