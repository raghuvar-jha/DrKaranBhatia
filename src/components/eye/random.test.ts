import { describe, expect, it } from "vitest";
import { seededRandom } from "./random";

const take = (seed: number, count: number) => {
  const random = seededRandom(seed);
  return Array.from({ length: count }, random);
};

describe("seededRandom", () => {
  it("repeats for the same seed and differs for another", () => {
    expect(take(7, 50)).toEqual(take(7, 50));
    expect(take(7, 50)).not.toEqual(take(8, 50));
  });

  it("stays within [0, 1)", () => {
    expect(take(7, 5000).every((n) => n >= 0 && n < 1)).toBe(true);
  });
});
