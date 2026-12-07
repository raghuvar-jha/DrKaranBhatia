import { describe, expect, it } from "vitest";
import { easePose } from "./pose";

const start = () => ({ yaw: 0, pitch: 0, pupil: 1, lid: 0 });
const target = { yaw: 0.5, pitch: -0.4, pupil: 1.2, lid: 1 };

describe("easePose", () => {
  it("covers 8% of the distance in a 60fps frame", () => {
    const pose = start();
    easePose(pose, target, 1 / 60);
    expect(pose.yaw).toBeCloseTo(0.04);
    expect(pose.pitch).toBeCloseTo(-0.032);
  });

  it("moves at the same speed at 30 and 120 fps", () => {
    const slow = start();
    const fast = start();
    for (let i = 0; i < 15; i++) easePose(slow, target, 1 / 30);
    for (let i = 0; i < 60; i++) easePose(fast, target, 1 / 120);
    expect(slow.yaw).toBeCloseTo(fast.yaw, 5);
  });

  it("arrives exactly, then reports that it has stopped", () => {
    const pose = start();
    let frames = 0;
    while (easePose(pose, target, 1 / 60)) frames++;
    expect(pose).toEqual(target);
    expect(frames).toBeLessThan(120);
    expect(easePose(pose, target, 1 / 60)).toBe(false);
  });
});
