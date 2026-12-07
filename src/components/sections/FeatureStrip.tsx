import { CircleDot, Glasses, MapPin, ScanEye } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";

const features = [
  {
    icon: ScanEye,
    title: "Premium Cataract",
    text: "MICS, phaco & toric / premium lens options",
  },
  {
    icon: CircleDot,
    title: "Cornea Transplants",
    text: "PK, DSEK, DMEK & DALK procedures",
  },
  {
    icon: Glasses,
    title: "LASIK & ICL",
    text: "Contoura LASIK and phakic lens implants",
  },
  {
    icon: MapPin,
    title: "Across Uttar Pradesh",
    text: "Meerut, Lucknow & Gorakhpur clinics",
  },
];

/** Teal band that overlaps the bottom of the hero. */
export function FeatureStrip() {
  return (
    <section
      aria-label="Highlights"
      className="relative z-10 -mt-10 lg:-mt-[92px]"
    >
      <Container>
        <Reveal
          as="ul"
          className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl bg-linear-110 from-primary-500 to-primary-600 px-5 py-6 text-white shadow-float lg:grid-cols-4 lg:gap-0 lg:px-2.5 lg:py-[30px]"
        >
          {features.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-4 lg:border-l lg:border-white/25 lg:px-5 lg:first:border-transparent xl:pl-[29px]"
            >
              <Icon
                aria-hidden
                strokeWidth={1.75}
                className="size-8 shrink-0 lg:size-9"
              />
              <div>
                <h3 className="leading-6 text-white lg:text-[16.5px]">
                  {title}
                </h3>
                <p className="mt-0.5 max-w-[10.5rem] text-small leading-[18px] text-white/90">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
