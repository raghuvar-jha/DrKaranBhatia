import { ChevronDown } from "lucide-react";

/** Questions that open to show their answers. Works without JavaScript. */
export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-white shadow-card">
      {items.map(({ q, a }) => (
        <details key={q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-semibold text-navy-900 hover:text-primary-600 [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown
              aria-hidden
              className="size-5 shrink-0 text-primary-500 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <p className="px-5 pb-5 whitespace-pre-line">{a}</p>
        </details>
      ))}
    </div>
  );
}
