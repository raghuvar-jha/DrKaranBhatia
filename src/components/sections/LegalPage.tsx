import { FileClock } from "lucide-react";
import { Section } from "./Section";
import { PageHero } from "./PageHero";
import { Prose } from "@/components/ui/Prose";

type LegalPageProps = {
  label: string;
  href: string;
  intro: string;
  sections: { title: string; text: string }[];
};

/** TODO(content): remove the notice, and `robots` on the pages, once approved. */
export function LegalPage({ label, href, intro, sections }: LegalPageProps) {
  return (
    <>
      <PageHero label={label} href={href} title={label} lead={intro} />
      <Section aria-labelledby="page-title">
        <div className="max-w-[68ch]">
          <p
            role="note"
            className="flex gap-3 rounded-lg border border-award/40 bg-award-bg p-4 text-navy-900"
          >
            <FileClock aria-hidden className="size-5 shrink-0 text-award" />
            <span>
              <strong>Pending client approval.</strong> This is a draft and may
              change.
            </span>
          </p>
          {sections.map(({ title, text }) => (
            <section key={title} className="mt-9">
              <h2 className="mb-3 text-[1.375rem]">{title}</h2>
              <Prose>{text}</Prose>
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
