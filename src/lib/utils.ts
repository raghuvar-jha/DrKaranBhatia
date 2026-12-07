import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge can't read globals.css. Without this it takes `text-h2` for a
// text colour and drops it when a real colour such as `text-ink` follows.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display", "h2", "h3", "stat", "lead", "body", "small", "pill"],
      shadow: ["card", "float", "teal", "eye"],
    },
  },
});

/** Joins class names; later Tailwind classes override conflicting earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Digits with country code for an Indian number, e.g. "94560 40399" or "0121-2631335". */
function indianDigits(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  const isInternational = digits.length === 12 && digits.startsWith("91");
  return isInternational ? digits : `91${digits}`;
}

export function telHref(phone: string) {
  return `tel:+${indianDigits(phone)}`;
}

export function whatsappHref(phone: string) {
  return `https://wa.me/${indianDigits(phone)}`;
}

/** True when `pathname` is `href` or a page below it. Home only matches itself. */
export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
