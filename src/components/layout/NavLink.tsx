"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ComponentProps } from "react";
import { isActivePath } from "@/lib/utils";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Other sections that should also mark this link as active. */
  alsoActiveFor?: string[];
};

/**
 * Link that sets `aria-current` on the active page or section; style it with
 * `aria-[current]:`. usePathname() suspends on dynamic routes that aren't
 * prerendered, so the plain link is the fallback.
 */
export function NavLink({ alsoActiveFor, ...props }: NavLinkProps) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <ActiveLink alsoActiveFor={alsoActiveFor} {...props} />
    </Suspense>
  );
}

function ActiveLink({ alsoActiveFor = [], ...props }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = [props.href, ...alsoActiveFor].some((href) =>
    isActivePath(pathname, href),
  );
  const current = pathname === props.href ? "page" : isActive || undefined;

  return <Link aria-current={current} {...props} />;
}
