export type EyeCapability = "3d" | "static";

export function decideEyeCapability(device: {
  webgl: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  /** Gigabytes. Safari and Firefox don't report it. */
  deviceMemory: number | undefined;
}): EyeCapability {
  if (!device.webgl || device.reducedMotion || device.saveData) return "static";
  if (device.deviceMemory !== undefined && device.deviceMemory <= 2) {
    return "static";
  }
  return "3d";
}
