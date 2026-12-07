import Image from "next/image";
import { cn } from "@/lib/utils";
import type { EyeCanvasProps } from "./EyeCanvas";
import { EyeStage } from "./EyeStage";

// Centres relative to the eye's, for a 400px eye.
const dots = [
  { x: -186, y: -176, className: "bg-primary-400 ring-primary-400/25" },
  { x: -57, y: 254, className: "bg-primary-200 ring-primary-200/25" },
  { x: 205, y: -65, className: "bg-primary-400 ring-primary-400/25" },
];

const percent = (offset: number) => `${50 + (offset / 400) * 100}%`;

type EyeOptions = Pick<EyeCanvasProps, "iris" | "lids">;

/**
 * The eye on its rings. Works on the server: the poster is in the HTML and
 * EyeStage upgrades it to 3D later.
 *
 * The rings are wider than the eye and run past the wrapper, so the section
 * around it needs `overflow-x-clip`. Mark it `data-hero` as well: the eye looks
 * down as that scrolls away.
 */
export function EyeHero({
  className,
  ...options
}: { className?: string } & EyeOptions) {
  return (
    <EyeStage
      className={className}
      {...options}
      backdrop={<Backdrop />}
      poster={
        <Image
          src="/images/eye-poster.webp"
          alt="Illustration of a human eye"
          fill
          preload
          draggable={false}
          sizes="(min-width: 1024px) 400px, (min-width: 486px) 340px, 70vw"
        />
      }
    />
  );
}

/** Rings, glowing dots and shadow. */
function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* Halo */}
      <span className="absolute -inset-[22%] rounded-full bg-radial from-white from-45% to-transparent to-70%" />
      {/* Smaller on phones, where the rings have to fit the screen. */}
      <div className="absolute inset-0 max-lg:scale-88">
        <svg
          viewBox="-310 -310 620 620"
          fill="none"
          className="absolute top-1/2 left-1/2 size-[155%] max-w-none -translate-1/2"
        >
          <circle
            data-eye-ring="solid"
            pathLength={1}
            r="215"
            className="stroke-primary-500/30"
          />
          <circle
            data-eye-ring="solid"
            pathLength={1}
            r="305"
            className="stroke-primary-200/50"
          />
        </svg>
        {/* On its own, so that it spins on the GPU: a shape spinning inside an
            SVG is repainted every frame, which makes phones stutter. */}
        <svg
          viewBox="-310 -310 620 620"
          fill="none"
          className="absolute top-1/2 left-1/2 size-[155%] max-w-none -translate-1/2 motion-safe:animate-[spin_90s_linear_infinite]"
        >
          <circle
            data-eye-ring="dashed"
            r="260"
            strokeDasharray="4 4"
            className="stroke-primary-500/30"
          />
        </svg>
        <div className="absolute inset-0 motion-safe:animate-[spin_60s_linear_infinite]">
          {dots.map(({ x, y, className }) => (
            <span
              key={x}
              data-eye-dot
              className={cn(
                "absolute size-2 -translate-1/2 rounded-full ring-5",
                className,
              )}
              style={{ left: percent(x), top: percent(y) }}
            />
          ))}
        </div>
      </div>
      {/* The eyeball's glow, then its shadow on the ground. */}
      <span className="absolute inset-[6.5%] rounded-full shadow-eye" />
      <span className="absolute top-[94%] left-[12%] h-[9%] w-[76%] rounded-[50%] bg-navy-900/25 blur-xl" />
    </div>
  );
}
