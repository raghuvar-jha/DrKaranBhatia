import { CircleHelp, MessageSquareHeart } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { LazyFeedbackForm } from "@/components/forms/LazyFeedbackForm";
import { CtaBand } from "@/components/sections/CtaBand";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { Accordion } from "@/components/ui/Accordion";
import { ContentPlaceholder } from "@/components/ui/ContentPlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SITE } from "@/lib/constants";
import { getFaqs } from "@/lib/queries";
import { faqJsonLd } from "@/lib/seo";
import type { FaqData } from "@/lib/validators";

export const metadata: Metadata = {
  title: "FAQs & Feedback",
  description: `Common questions about appointments and eye care with ${SITE.name}, and a form to send us feedback.`,
  alternates: { canonical: "/faqs" },
};

const categories: { id: FaqData["category"]; title: string }[] = [
  { id: "appointments", title: "Appointments" },
  { id: "general", title: "General eye care" },
  { id: "cataract", title: "Cataract" },
  { id: "cornea", title: "Cornea & keratoconus" },
  { id: "lasik", title: "LASIK & glasses removal" },
];

export default async function FaqsPage() {
  const faqs = await getFaqs();
  const groups = categories
    .map((category) => ({
      ...category,
      items: faqs
        .filter((faq) => faq.category === category.id)
        .map(({ question, answer }) => ({ q: question, a: answer })),
    }))
    .filter(({ items }) => items.length > 0);
  const hasMedical = groups.some(({ id }) => id !== "appointments");

  return (
    <>
      {groups.length > 0 && (
        <JsonLd data={faqJsonLd(groups.flatMap(({ items }) => items))} />
      )}
      <PageHero
        label="FAQs"
        href="/faqs"
        eyebrow="Help"
        icon={CircleHelp}
        title="Frequently Asked Questions"
        lead="Can't find your answer? Call us or send a WhatsApp message."
      />
      <Section aria-label="Questions">
        <div className="mx-auto max-w-3xl space-y-10">
          {groups.map(({ id, title, items }) => (
            <section key={id} id={id}>
              <h2 className="mb-4 text-[1.375rem] lg:text-[1.625rem]">
                {title}
              </h2>
              <Accordion items={items} />
            </section>
          ))}
          {/* TODO(content): the doctor's approval of the medical answers in src/data/faqs.json. */}
          {!hasMedical && (
            <section>
              <h2 className="mb-4 text-[1.375rem] lg:text-[1.625rem]">
                Eye conditions & treatment
              </h2>
              <ContentPlaceholder what="Answers about eye conditions and treatment" />
            </section>
          )}
        </div>
      </Section>
      <Section
        id="feedback"
        aria-labelledby="feedback-title"
        className="bg-canvas"
      >
        <div className="mx-auto max-w-xl">
          <SectionHeading
            id="feedback-title"
            eyebrow="Feedback"
            eyebrowIcon={MessageSquareHeart}
            title="How was your visit?"
            lead="Only our team reads this. For anything urgent about your eyes, please call instead."
          />
          <div className="relative rounded-xl border border-line bg-white p-5 shadow-float md:p-8">
            <LazyFeedbackForm />
          </div>
        </div>
      </Section>
      <div className="bg-canvas">
        <CtaBand />
      </div>
    </>
  );
}
