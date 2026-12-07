import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CircleDot,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { EyeHero } from "@/components/eye/EyeHero";
import { AppointmentPanel } from "@/components/forms/AppointmentPanel";
import { HeroMotion } from "@/components/motion/HeroMotion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { IconTile } from "@/components/ui/IconTile";
import { Pill } from "@/components/ui/Pill";
import { BOOK_HREF, CONTACT } from "@/lib/constants";
import { telHref } from "@/lib/utils";

const stats = [
  { icon: Activity, value: "30,000+", label: "Cataract surgeries" },
  { icon: CircleDot, value: "1,500+", label: "Corneal transplants" },
  { icon: ShieldCheck, value: "No-injection", label: "Cataract surgery" },
];

/**
 * Stacked on phones and tablets. From `lg` the eye moves beside the copy, and
 * from `xl` there's room for the booking form as well.
 */
export function Hero() {
  return (
    <HeroMotion
      data-hero
      aria-labelledby="hero-title"
      className="isolate overflow-x-clip bg-hero pt-6 pb-20 lg:pt-[57px] lg:pb-[131px]"
    >
      {/* The outer rows centre the copy, which is split in two so that the eye
          can come between the halves on small screens. */}
      <Container className="grid grid-cols-[minmax(0,1fr)] lg:min-h-[588px] lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:grid-rows-[1fr_auto_auto_1fr] xl:grid-cols-[400px_minmax(0,1fr)_360px] min-[84rem]:grid-cols-[440px_minmax(0,1fr)_360px]">
        <div className="relative z-10 max-lg:text-center lg:row-start-2">
          <div data-hero-item>
            <Pill icon={BadgeCheck}>15+ years · 45,000+ eye surgeries</Pill>
          </div>
          <h1 id="hero-title" className="mt-4 text-navy-900 lg:mt-5">
            <span data-hero-item className="block">
              Clear Vision,{" "}
            </span>
            <span
              data-hero-item
              className="-mb-1 block bg-linear-to-r from-primary-500 to-primary-700 bg-clip-text pb-1 text-transparent"
            >
              Expert Care
            </span>
          </h1>
          <p
            data-hero-item
            className="mt-4 max-w-[34rem] text-lead text-pretty text-ink/80 max-lg:mx-auto max-lg:text-balance lg:mt-5"
          >
            Premium cataract surgery, corneal transplants, keratoconus and LASIK
            care from a senior eye surgeon, now at four clinics across Uttar
            Pradesh.
          </p>
        </div>

        <EyeHero className="mt-12 self-center sm:max-lg:mt-16 lg:col-start-2 lg:row-span-full lg:mt-0 xl:pr-4 min-[84rem]:pr-0" />

        <div className="relative z-10 mt-2 lg:row-start-3 lg:mt-[30px]">
          <div
            data-hero-cta
            data-hero-item
            className="flex gap-2.5 max-sm:*:px-3.5 sm:gap-3 sm:max-lg:justify-center"
          >
            <Button
              href={BOOK_HREF}
              trailingIcon={ArrowRight}
              className="max-sm:grow max-sm:gap-2 max-[23rem]:[&>svg]:hidden"
            >
              Book Appointment
            </Button>
            <Button
              variant="outline"
              icon={Phone}
              href={telHref(CONTACT.phone)}
            >
              Call Now
            </Button>
          </div>
          <ul
            data-hero-item
            className="mt-5 grid grid-cols-3 max-lg:divide-x max-lg:divide-line max-lg:rounded-xl max-lg:border max-lg:border-white max-lg:bg-white/80 max-lg:py-4 max-lg:shadow-card sm:max-lg:mx-auto sm:max-lg:max-w-lg lg:mt-[34px] lg:flex lg:justify-between lg:gap-4 min-[84rem]:justify-start min-[84rem]:gap-[22px]"
          >
            {stats.map(({ icon, value, label }) => (
              <li
                key={value}
                className="flex flex-col items-center gap-2 px-1 text-center lg:flex-row lg:items-start lg:gap-2.5 lg:px-0 lg:text-left"
              >
                <IconTile icon={icon} tone="white" size="sm" />
                <span>
                  <span className="block font-heading text-[15px] leading-5 font-bold whitespace-nowrap text-navy-900">
                    {value}
                  </span>
                  <span className="block max-w-20 text-small leading-[17px] text-muted max-lg:mx-auto lg:text-[12.5px]">
                    {label}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-hero-panel
          className="relative z-10 hidden self-center xl:col-start-3 xl:row-span-full xl:block"
        >
          <AppointmentPanel />
        </div>
      </Container>
    </HeroMotion>
  );
}
