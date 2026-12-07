import {
  Activity,
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Calendar,
  CalendarCheck,
  CircleDot,
  Clock,
  Droplets,
  Eye,
  Gauge,
  Glasses,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  ScanEye,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { notFound } from "next/navigation";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { AwardCard, AwardLogosCard } from "@/components/ui/AwardCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { ClinicCard } from "@/components/ui/ClinicCard";
import { Container } from "@/components/ui/Container";
import { IconTile } from "@/components/ui/IconTile";
import { Input } from "@/components/ui/Input";
import { Pill } from "@/components/ui/Pill";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Select } from "@/components/ui/Select";
import { StatsCard } from "@/components/ui/StatsCard";
import { TestimonialCard } from "@/components/ui/TestimonialCard";
import { Textarea } from "@/components/ui/Textarea";
import { TextLink } from "@/components/ui/TextLink";

const clinicOptions = [
  { value: "manaktala", label: "Manaktala Eye & Maternity Home, Meerut" },
  { value: "drishti", label: "Drishti Eye Foundation, Meerut" },
  { value: "swarn-jyoti", label: "Swarn Jyoti Eye Hospital, Lucknow" },
  { value: "sri-sai", label: "Sri Sai Netralaya, Gorakhpur" },
];

const slotOptions = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
];

// Demo data from docs/CONTENT.md; the real pages read from the database.
const monthlyVisit = [
  { label: "Visits", value: "Once a month" },
  { label: "Next date", value: "Call to confirm" },
];

const clinics = [
  {
    name: "Manaktala Eye & Maternity Home",
    city: "Meerut",
    address: "110 Arya Nagar, Sardhana Rd, Kanker Khera, Meerut Cantt",
    phone: "9456040399",
    isPrimary: true,
    schedule: [
      { label: "Mon · Wed · Fri", value: "9:00–10:30 AM · 2:30–4:00 PM" },
      { label: "Tue · Thu · Sat", value: "10:00 AM–4:00 PM" },
    ],
  },
  {
    name: "Drishti Eye Foundation",
    city: "Meerut",
    address: "3rd Floor, near Bacha Park, Meerut",
    phone: "9456040499",
    schedule: [{ label: "Mon · Wed · Fri", value: "10:30 AM–2:00 PM" }],
  },
  {
    name: "Swarn Jyoti Eye Hospital",
    city: "Lucknow",
    address: "A 1/22, First Floor, Aliganj Square, Sector B, Aliganj",
    phone: "7311123465",
    schedule: monthlyVisit,
  },
  {
    name: "Sri Sai Netralaya",
    city: "Gorakhpur",
    address: "Tagore Town, 10 Number Boring, Sonauli Rd",
    phone: "7081231047",
    schedule: monthlyVisit,
  },
];

function Section({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={className}>
      <Container className="py-10">
        <p className="mb-5 border-b border-line pb-2 text-small font-semibold text-muted">
          {title}
        </p>
        {children}
      </Container>
    </section>
  );
}

export default function UiPlaygroundPage() {
  // The layout check alone would still ship this page's markup in the payload.
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <Container className="pt-10">
        <h1 className="text-h2">UI components</h1>
      </Container>

      <Section title="Button · primary, outline, small, disabled, as link">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Button trailingIcon={ArrowRight}>Book Appointment</Button>
          <Button variant="outline" icon={Phone} href="tel:+919456040399">
            Call Now
          </Button>
          <Button size="sm" icon={Phone}>
            Small
          </Button>
          <Button size="sm" variant="outline">
            Small outline
          </Button>
          <Button disabled>Disabled</Button>
          <Button variant="outline" href="/dev/ui" trailingIcon={ArrowRight}>
            Internal link
          </Button>
          <TextLink href="/dev/ui">Text link</TextLink>
        </div>
      </Section>

      <Section title="Button · white, glass (on teal)">
        <div className="flex flex-col gap-3 rounded-2xl bg-band p-6 sm:flex-row sm:flex-wrap sm:items-center lg:p-12">
          <IconTile icon={CalendarCheck} tone="glass" size="xl" />
          <Button variant="white" icon={CalendarCheck}>
            Book Appointment
          </Button>
          <Button variant="glass" icon={Phone} href="tel:+919456040399">
            +91 94560 40399
          </Button>
          <Button variant="glass" icon={MessageCircle}>
            WhatsApp
          </Button>
        </div>
      </Section>

      <Section title="Pill">
        <div className="flex flex-wrap gap-3">
          <Pill icon={BadgeCheck} className="bg-transparent">
            15+ years · 45,000+ eye surgeries
          </Pill>
          <Pill icon={Sparkles}>Specialities</Pill>
          <Pill>No icon</Pill>
        </div>
      </Section>

      <Section title="IconTile · md, sm, lg · teal, white, award">
        <div className="flex flex-wrap items-center gap-3">
          {[ScanEye, CircleDot, Eye, Glasses, Droplets, Gauge].map(
            (icon, index) => (
              <IconTile key={index} icon={icon} />
            ),
          )}
          <IconTile icon={CircleDot} size="sm" />
          <IconTile icon={Activity} size="sm" tone="white" />
          <IconTile icon={Award} size="lg" tone="award" />
        </div>
      </Section>

      <Section title="Fields · hidden labels (hero form)" className="bg-hero">
        <form
          aria-label="Compact form demo"
          className="w-full max-w-[360px] rounded-xl border border-line bg-white p-6 shadow-float"
        >
          <div className="grid gap-2.5">
            <Input
              label="Full name"
              hideLabel
              icon={User}
              placeholder="Full name"
              autoComplete="name"
            />
            <Input
              label="Mobile number"
              hideLabel
              icon={Phone}
              placeholder="Mobile number"
              type="tel"
              autoComplete="tel"
            />
            <Select
              label="Select clinic"
              hideLabel
              icon={Building2}
              placeholder="Select clinic"
              options={clinicOptions}
            />
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Input label="Date" hideLabel icon={Calendar} type="date" />
              <Select
                label="Slot"
                hideLabel
                icon={Clock}
                placeholder="Slot"
                options={slotOptions}
              />
            </div>
            <Checkbox
              defaultChecked
              label={
                <>
                  I agree to be contacted about my appointment.{" "}
                  <a href="/privacy-policy" className="underline">
                    Privacy Policy
                  </a>
                </>
              }
            />
            <Button trailingIcon={ArrowRight}>Request Appointment</Button>
          </div>
        </form>
      </Section>

      <Section title="Fields · visible labels, no icon, errors, disabled">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Input label="Full name" required placeholder="Full name" />
          <Input
            label="Mobile number"
            icon={Phone}
            required
            defaultValue="12345"
            error="Enter a 10-digit mobile number"
          />
          <Input label="Email" disabled defaultValue="Disabled" />
          <Select
            label="Clinic"
            icon={Building2}
            placeholder="Select clinic"
            options={clinicOptions}
            error="Choose a clinic"
          />
          <Select
            label="Slot"
            icon={Clock}
            options={slotOptions}
            defaultValue="afternoon"
          />
          <Input label="Date" icon={Calendar} type="date" />
          <Textarea
            label="Message"
            icon={MessageSquare}
            placeholder="Anything we should know?"
          />
          <Textarea
            label="Message"
            defaultValue="Too long"
            error="Keep it under 500 characters"
          />
          <div>
            <Checkbox label="Unchecked" />
            <Checkbox label="Checked" defaultChecked className="lg:mt-2" />
            <Checkbox label="Disabled" disabled className="lg:mt-2" />
            <Checkbox
              label="With an error"
              error="Please agree to continue"
              className="lg:mt-2"
            />
          </div>
        </div>
      </Section>

      <Section title="SectionHeading">
        <SectionHeading
          eyebrow="Specialities"
          eyebrowIcon={Sparkles}
          title="Our Services"
          action={{ href: "/dev/ui", label: "View all services" }}
        />
        <SectionHeading title="Title only" className="mb-0 md:mb-0" />
      </Section>

      <Section title="Card · plain, interactive">
        <div className="grid gap-5 sm:grid-cols-2">
          <Card className="p-6">
            <h3>Plain card</h3>
            <p className="mt-1 text-small text-muted">No hover effect</p>
          </Card>
          <Card interactive className="p-6">
            <h3>Interactive card</h3>
            <p className="mt-1 text-small text-muted">Lifts on hover</p>
          </Card>
        </div>
      </Section>

      <Section title="StatsCard" className="bg-canvas">
        <StatsCard
          className="max-w-[400px]"
          stats={[
            {
              icon: Award,
              value: "15+",
              label: "Years of clinical\nexpertise",
            },
            {
              icon: Activity,
              value: "45,000+",
              label: "Successful eye\nsurgeries",
            },
            { icon: ScanEye, value: "30,000+", label: "Cataract\nsurgeries" },
            {
              icon: CircleDot,
              value: "1,500+",
              label: "Corneal transplant\nprocedures",
            },
          ]}
        />
      </Section>

      <Section title="TestimonialCard">
        <SectionHeading
          eyebrow="Patient stories"
          eyebrowIcon={Users}
          title="What Our Patients Say"
          action={{ href: "/dev/ui", label: "Read more stories" }}
        />
        {/* TODO(content): real quotes need patient consent. */}
        <div className="grid gap-[22px] lg:grid-cols-3">
          {["LASIK", "Cataract surgery", "Cornea transplant"].map(
            (treatment, index) => (
              <TestimonialCard
                key={treatment}
                name="Patient name"
                rating={5 - index}
                quote="Sample review text goes here. Replace it with a real, consented patient quote from the current Happy Patients page."
                treatment={treatment}
                city="Meerut"
              />
            ),
          )}
        </div>
      </Section>

      <Section title="ClinicCard · main clinic first" className="bg-canvas">
        <SectionHeading
          eyebrow="Visit us"
          eyebrowIcon={MapPin}
          title="Our Clinics"
          lead="Choose the clinic nearest to you. Lucknow and Gorakhpur visits are monthly, so please call to confirm the date."
          action={{ href: "/dev/ui", label: "All clinic details" }}
        />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {clinics.map((clinic) => (
            <ClinicCard key={clinic.name} {...clinic} />
          ))}
        </div>
      </Section>

      <Section title="AwardCard · with and without description, logos">
        <div className="grid gap-[22px] lg:grid-cols-[1fr_1fr_1.1fr]">
          {/* TODO(content): awarding body and year for both awards. */}
          <AwardCard title="Dr. Samir Kumar Ghosh Endowment ACOIN Oration Award" />
          <AwardCard
            title="AIOS IJO Silver Award"
            description="For the sclera-fixated IOL surgical technique."
          />
          {/* TODO(content): confirm the role for each organisation. */}
          <AwardLogosCard
            logos={[
              { name: "ACOIN", role: "Role TBC" },
              { name: "AIOS", role: "Role TBC" },
              { name: "IJO", role: "Role TBC" },
            ]}
          />
        </div>
      </Section>

      <Section
        title="Motion · Reveal (reload at the top, then scroll here)"
        className="bg-canvas"
      >
        <Reveal>
          <SectionHeading
            eyebrow="Reveal"
            eyebrowIcon={Sparkles}
            title="Fades up as one block"
          />
        </Reveal>
        <Reveal stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {["One", "Two", "Three", "Four"].map((label) => (
            <Card key={label} interactive className="p-6">
              <h3>Staggered {label.toLowerCase()}</h3>
              <p className="mt-1 text-small text-muted">
                Hover still lifts the card afterwards
              </p>
            </Card>
          ))}
        </Reveal>
      </Section>

      <Section title="Motion · CountUp">
        <StatsCard
          className="max-w-[400px]"
          stats={[
            {
              icon: Award,
              value: <CountUp value="15+" />,
              label: "Years of clinical\nexpertise",
            },
            {
              icon: Activity,
              value: <CountUp value="45,000+" />,
              label: "Successful eye\nsurgeries",
            },
            {
              icon: ScanEye,
              value: <CountUp value="30,000+" />,
              label: "Cataract\nsurgeries",
            },
            {
              icon: CircleDot,
              value: <CountUp value="1,500+" />,
              label: "Corneal transplant\nprocedures",
            },
          ]}
        />
        <p className="mt-6 flex flex-wrap gap-x-8 font-heading text-stat text-primary-500">
          <CountUp value="Sample 1,00,000" />
          <CountUp value="12.5 mm" />
          <CountUp value="No number" />
        </p>
      </Section>
    </>
  );
}
