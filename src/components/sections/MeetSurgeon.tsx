import {
  Activity,
  ArrowRight,
  Award,
  CircleCheck,
  CircleDot,
  HeartPulse,
  ScanEye,
  Stethoscope,
} from "lucide-react";
import Image from "next/image";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { Pill } from "@/components/ui/Pill";
import { StatsCard } from "@/components/ui/StatsCard";
import { PORTRAIT, SITE } from "@/lib/constants";
import { getSiteSettings } from "@/lib/queries";
import { Section } from "./Section";

const checklist = [
  "Award-winning sclera-fixated IOL technique",
  "Advanced corneal transplants: DMEK, DSEK, DALK",
  "No-injection, stitch-less cataract surgery",
  "Personal care at every follow-up visit",
];

/** In the order of the stats in the site settings. */
const statIcons = [Award, Activity, ScanEye, CircleDot];

export async function getStats() {
  const settings = await getSiteSettings();
  return (settings?.stats ?? [])
    .slice(0, statIcons.length)
    .map(({ label, value, suffix }, index) => ({
      icon: statIcons[index]!,
      value: <CountUp value={`${value}${suffix}`} />,
      label,
    }));
}

export async function MeetSurgeon() {
  const stats = await getStats();

  return (
    <Section aria-labelledby="surgeon-title" className="bg-canvas">
      <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-11 xl:grid-cols-[430px_minmax(0,1fr)_400px]">
        <Reveal>
          <Portrait />
        </Reveal>

        <Reveal stagger className="flex flex-col items-start">
          <Pill icon={HeartPulse}>Meet your surgeon</Pill>
          <h2 id="surgeon-title" className="mt-3 lg:mt-3.5 xl:text-[2.1875rem]">
            Skilled hands, trusted by thousands of patients
          </h2>
          <p className="mt-3.5 text-ink/85">
            {SITE.name} is a senior eye surgeon super-specialised in premium
            cataract surgery, corneal diseases and corneal transplantation, a
            recognised teacher, and committed to community eye care.
          </p>
          <ul className="mt-5 space-y-3">
            {checklist.map((item) => (
              <li key={item} className="flex gap-2.5 font-medium text-navy-900">
                <CircleCheck
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-primary-500"
                />
                {item}
              </li>
            ))}
          </ul>
          <Button
            variant="outline"
            href="/about"
            trailingIcon={ArrowRight}
            className="mt-6 max-sm:w-full"
          >
            Read full profile
          </Button>
        </Reveal>

        {stats.length > 0 && (
          <Reveal className="md:col-span-2 xl:col-span-1">
            <StatsCard stats={stats} />
          </Reveal>
        )}
      </div>
    </Section>
  );
}

/** Photo, cut out, over rings that echo the eye in the hero. */
export function Portrait() {
  return (
    <div className="relative isolate aspect-4/5 overflow-hidden rounded-2xl bg-linear-160 from-primary-50 via-primary-200 to-primary-500">
      <svg
        aria-hidden
        viewBox="0 0 430 537"
        className="absolute inset-0 size-full fill-none stroke-white/60"
      >
        <circle cx="215" cy="200" r="150" className="fill-white/40" />
        <circle cx="215" cy="200" r="190" />
        <circle
          cx="215"
          cy="200"
          r="232"
          strokeWidth="10"
          strokeDasharray="1.5 9"
        />
        <circle cx="215" cy="200" r="280" />
      </svg>
      <div className="absolute inset-x-0 top-[13%] bottom-0">
        <Image
          src={PORTRAIT.src}
          alt={PORTRAIT.alt}
          fill
          sizes="(min-width: 1280px) 430px, (min-width: 768px) 50vw, 100vw"
          className="object-cover object-bottom"
        />
      </div>
      <div className="absolute inset-x-4.5 bottom-4.5 flex items-center gap-3 rounded-lg bg-white p-3.5 shadow-float">
        <IconTile icon={Stethoscope} />
        <div>
          <p className="font-heading font-bold text-navy-900">{SITE.name}</p>
          <p className="text-small text-muted">
            {SITE.title} · Cornea & Cataract
          </p>
        </div>
      </div>
    </div>
  );
}
