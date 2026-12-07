import { describe, expect, it } from "vitest";
import { createQualityMonitor } from "./quality-monitor";

/** Feeds `count` frames and returns the actions asked for. */
function run(
  sample: ReturnType<typeof createQualityMonitor>,
  milliseconds: number,
  count: number,
) {
  return Array.from({ length: count }, () => sample(milliseconds)).filter(
    Boolean,
  );
}

describe("createQualityMonitor", () => {
  it("leaves a smooth eye alone", () => {
    expect(run(createQualityMonitor(), 17, 2000)).toEqual([]);
  });

  it("reduces quality after 2s of slow frames, then gives up", () => {
    const sample = createQualityMonitor();
    expect(run(sample, 40, 59)).toEqual([]); // 10 to warm up, 49 × 40ms
    expect(run(sample, 40, 1)).toEqual(["reduce"]);
    expect(run(sample, 80, 34)).toEqual([]); // 10 to warm up, 24 × 80ms
    expect(run(sample, 80, 1)).toEqual(["give-up"]);
  });

  it("doesn't give up at 30 frames a second", () => {
    expect(run(createQualityMonitor(), 34, 5000)).toEqual(["reduce"]);
  });

  it("stays at reduced quality when that helps", () => {
    const sample = createQualityMonitor();
    expect(run(sample, 40, 60)).toEqual(["reduce"]);
    expect(run(sample, 17, 2000)).toEqual([]);
  });

  it("ignores slow start-up frames and a single hiccup", () => {
    const sample = createQualityMonitor();
    expect(run(sample, 200, 10)).toEqual([]);
    expect(run(sample, 3000, 1)).toEqual([]);
    expect(run(sample, 17, 500)).toEqual([]);
  });
});
