"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { NAV_ITEMS, type NavItem } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { NavLink } from "./NavLink";

const linkClasses =
  "relative flex h-20 items-center text-[15px] font-medium whitespace-nowrap text-navy-900 transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-full hover:text-primary-600 aria-[current]:text-primary-600 aria-[current]:after:bg-primary-500";

export function DesktopNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Main" className={className}>
      <ul className="flex items-center gap-[22px] min-[1360px]:gap-[30px]">
        {NAV_ITEMS.map((item) =>
          item.children ? (
            <NavDropdown key={item.href} item={item} links={item.children} />
          ) : (
            <li key={item.href}>
              <NavLink href={item.href} className={linkClasses}>
                {item.label}
              </NavLink>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

/**
 * The label is a link to the section; the chevron opens the menu for keyboard
 * and touch. A mouse opens it on hover.
 */
function NavDropdown({
  item,
  links,
}: {
  item: NavItem;
  links: NonNullable<NavItem["children"]>;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const hovered = useRef(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Keep focus in view when it was on a link that is about to be hidden.
      if (rootRef.current?.contains(document.activeElement)) {
        toggleRef.current?.focus();
      }
      setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <li
      ref={rootRef}
      className="relative flex items-center gap-0.5"
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        hovered.current = true;
        setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        hovered.current = false;
        setOpen(false);
      }}
      onBlur={(event) => {
        if (
          !hovered.current &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setOpen(false);
        }
      }}
    >
      <NavLink
        href={item.href}
        alsoActiveFor={links.map((link) => link.href)}
        className={linkClasses}
        onClick={() => setOpen(false)}
      >
        {item.label}
      </NavLink>
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${item.label} menu`}
        className="-mr-0.5 flex size-6 items-center justify-center rounded-sm text-muted hover:text-primary-600"
        // Hover has already opened it for a mouse, so a click shouldn't close it.
        onClick={() => setOpen((value) => hovered.current || !value)}
      >
        <ChevronDown
          aria-hidden
          className={cn(
            "size-[18px] transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      {/* The top padding bridges the gap, so the pointer doesn't leave the menu. */}
      <div
        id={menuId}
        hidden={!open}
        className="absolute top-full left-0 z-10 -ml-4 pt-2"
      >
        <ul className="min-w-56 rounded-lg border border-line bg-white p-2 shadow-float">
          {links.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-sm px-3 text-[14.5px] font-medium whitespace-nowrap text-ink hover:bg-primary-50 hover:text-primary-700"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
