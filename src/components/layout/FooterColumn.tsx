"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import type { NavLinkItem } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Link column that collapses into an accordion below `md`. */
export function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: NavLinkItem[];
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-b border-white/10 md:border-0">
      <h2 className="text-[15.5px] leading-6 font-bold tracking-normal text-white">
        <span className="hidden md:block">{title}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
          className="flex min-h-14 w-full items-center justify-between md:hidden"
        >
          {title}
          <ChevronDown
            aria-hidden
            className={cn(
              "size-5 text-white/60 transition-transform motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
      </h2>
      <ul
        id={panelId}
        className={cn("pb-3 md:mt-2.5 md:block md:pb-0", !open && "hidden")}
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="flex min-h-12 items-center text-sm text-white/70 hover:text-white lg:min-h-0 lg:py-[5px]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
