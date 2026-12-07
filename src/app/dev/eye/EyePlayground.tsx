"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { INITIAL_POSE } from "@/components/eye/pose";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Select } from "@/components/ui/Select";

const EyeCanvas = dynamic(() => import("@/components/eye/EyeCanvas"), {
  ssr: false,
});

const sliders = [
  { key: "yaw", label: "Yaw (left / right)", min: -0.55, max: 0.55 },
  { key: "pitch", label: "Pitch (up / down)", min: -0.4, max: 0.4 },
  { key: "pupil", label: "Pupil size", min: 0.8, max: 1.2 },
  { key: "lid", label: "Eyelids", min: 0, max: 1 },
] as const;

export function EyePlayground() {
  const [pose, setPose] = useState(INITIAL_POSE);
  const [mobile, setMobile] = useState(false);
  const [brown, setBrown] = useState(false);
  const [lids, setLids] = useState<"skin" | "teal" | "none">("skin");
  const [failed, setFailed] = useState(false);

  return (
    <Container className="grid items-center gap-8 py-8 lg:grid-cols-[400px_1fr] lg:gap-16 lg:py-16">
      {/* scripts/render-eye-poster.ts takes its picture of this element. */}
      <div
        data-eye-playground
        className="relative mx-auto size-[min(86vw,340px)] lg:size-[400px]"
      >
        <EyeCanvas
          className="absolute inset-0"
          pose={pose}
          mobile={mobile}
          iris={brown ? "brown" : "teal"}
          lids={lids}
          onFail={() => setFailed(true)}
        />
        {failed && <p className="text-danger">3D isn&apos;t available</p>}
      </div>
      <div className="w-full max-w-md space-y-5">
        <h1 className="text-h2">3D eye</h1>
        {sliders.map(({ key, label, min, max }) => (
          <label key={key} className="block">
            <span className="flex justify-between font-medium">
              {label}
              <span className="text-muted">{pose[key].toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={0.01}
              value={pose[key]}
              onChange={(event) =>
                setPose({ ...pose, [key]: event.target.valueAsNumber })
              }
              className="h-12 w-full accent-primary-500"
            />
          </label>
        ))}
        <div className="flex flex-wrap gap-x-6">
          <label className="flex min-h-12 items-center gap-2">
            <input
              type="checkbox"
              checked={mobile}
              onChange={(event) => setMobile(event.target.checked)}
              className="size-5 accent-primary-500"
            />
            Mobile quality
          </label>
          <label className="flex min-h-12 items-center gap-2">
            <input
              type="checkbox"
              checked={brown}
              onChange={(event) => setBrown(event.target.checked)}
              className="size-5 accent-primary-500"
            />
            Brown iris
          </label>
        </div>
        <Select
          label="Blink"
          value={lids}
          onChange={(event) => setLids(event.target.value as typeof lids)}
          options={[
            { value: "skin", label: "Skin-tone lids" },
            { value: "teal", label: "Teal lids" },
            { value: "none", label: "No lids (squash)" },
          ]}
        />
        <Button variant="outline" onClick={() => setPose(INITIAL_POSE)}>
          Reset to the Home.jpg pose
        </Button>
      </div>
    </Container>
  );
}
