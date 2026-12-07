import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, type Crumb } from "@/lib/seo";

/** `crumbs` leaves out Home and ends with the current page. */
export function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  const all = [{ label: "Home", href: "/" }, ...crumbs];

  return (
    <nav aria-label="Breadcrumb">
      <JsonLd data={breadcrumbJsonLd(all)} />
      <ol className="flex flex-wrap items-center gap-x-1.5 text-small text-muted">
        {all.map(({ label, href }, index) => {
          const isCurrent = index === all.length - 1;
          return (
            <li key={href} className="flex items-center gap-1.5">
              {index > 0 && <ChevronRight aria-hidden className="size-3.5" />}
              {isCurrent ? (
                <span aria-current="page" className="text-navy-900">
                  {label}
                </span>
              ) : (
                <Link
                  href={href}
                  className="flex min-h-12 min-w-8 items-center hover:text-primary-600 lg:min-h-8"
                >
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
