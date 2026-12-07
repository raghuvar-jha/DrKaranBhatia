import { Users } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SnapCarousel } from "@/components/ui/SnapCarousel";
import { TestimonialCard } from "@/components/ui/TestimonialCard";
import { TextLink } from "@/components/ui/TextLink";
import {
  getFeaturedTestimonials,
  getTestimonialsOrDrafts,
} from "@/lib/queries";
import { Section } from "./Section";

export async function Testimonials() {
  const featured = await getFeaturedTestimonials();
  const testimonials = (
    featured.length > 0 ? featured : await getTestimonialsOrDrafts()
  ).slice(0, 6);
  if (testimonials.length === 0) return null;

  return (
    <Section aria-labelledby="testimonials-title">
      <Reveal>
        <SectionHeading
          id="testimonials-title"
          eyebrow="Patient stories"
          eyebrowIcon={Users}
          title="What Our Patients Say"
          action={{ href: "/patient-stories", label: "Read more stories" }}
        />
      </Reveal>
      <SnapCarousel className="lg:grid-cols-3 lg:gap-[22px]">
        {testimonials.map((testimonial) => (
          <TestimonialCard
            key={testimonial.id}
            name={testimonial.name}
            quote={testimonial.quote}
            rating={testimonial.rating}
            treatment={testimonial.treatment}
            city={testimonial.city}
            photo={testimonial.photoUrl}
          />
        ))}
      </SnapCarousel>
      <TextLink href="/patient-stories" className="mt-3 md:hidden">
        Read more stories
      </TextLink>
    </Section>
  );
}
