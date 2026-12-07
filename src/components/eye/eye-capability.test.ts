import { describe, expect, it } from "vitest";
import { decideEyeCapability } from "./eye-capability";

const capable = {
  webgl: true,
  reducedMotion: false,
  saveData: false,
  deviceMemory: 4,
};

describe("decideEyeCapability", () => {
  it("is 3d on a capable device, or when memory isn't reported", () => {
    expect(decideEyeCapability(capable)).toBe("3d");
    expect(decideEyeCapability({ ...capable, deviceMemory: undefined })).toBe(
      "3d",
    );
  });

  it.each([
    { webgl: false },
    { reducedMotion: true },
    { saveData: true },
    { deviceMemory: 2 },
    { deviceMemory: 0.5 },
  ])("is static with %j", (limit) => {
    expect(decideEyeCapability({ ...capable, ...limit })).toBe("static");
  });
});
