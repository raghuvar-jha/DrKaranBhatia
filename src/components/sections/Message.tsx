import { EyeOff, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { CONTACT } from "@/lib/constants";
import { telHref } from "@/lib/utils";
import { Section } from "./Section";

type MessageProps = { title: string; text: string; children: ReactNode };

/** A whole page saying that something isn't there or didn't work. */
export function Message({ title, text, children }: MessageProps) {
  return (
    <Section aria-labelledby="message-title" className="bg-hero lg:py-32">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <IconTile icon={EyeOff} tone="white" size="xl" />
        <h1 id="message-title" className="mt-5 text-h2">
          {title}
        </h1>
        <p className="mt-3 text-lead text-muted">{text}</p>
        <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:flex-row">
          {children}
          <Button variant="outline" href={telHref(CONTACT.phone)} icon={Phone}>
            {CONTACT.phone}
          </Button>
        </div>
      </div>
    </Section>
  );
}
