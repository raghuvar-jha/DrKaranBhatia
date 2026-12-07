import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import services from "@/data/services.json";
import { OLD_PAGES } from "./redirects";

describe("OLD_PAGES", () => {
  it.each(Object.entries(OLD_PAGES))("%s goes to a page", (from, to) => {
    const service = /^\/services\/(.+)/.exec(to)?.[1];
    if (service) expect(services.map(({ slug }) => slug)).toContain(service);
    else expect(existsSync(`src/app/(site)${to}/page.tsx`)).toBe(true);
    // Or the new page could never be reached.
    expect(Object.values(OLD_PAGES)).not.toContain(from);
  });
});
