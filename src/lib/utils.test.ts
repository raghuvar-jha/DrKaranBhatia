import { describe, expect, it } from "vitest";
import { cn, isActivePath, telHref, whatsappHref } from "./utils";

describe("cn", () => {
  it("joins conditional classes and lets the last conflict win", () => {
    expect(cn("p-2", false && "hidden", "p-4")).toBe("p-4");
  });

  it("keeps a custom text size alongside a text colour", () => {
    expect(cn("text-h2", "text-primary-500")).toBe("text-h2 text-primary-500");
    expect(cn("text-body", "text-small")).toBe("text-small");
  });

  it("treats custom shadows as shadow sizes", () => {
    expect(cn("shadow-card", "shadow-float")).toBe("shadow-float");
  });
});

describe("telHref", () => {
  it.each([
    ["9456040399", "tel:+919456040399"],
    ["+91 94560 40399", "tel:+919456040399"],
    ["0121-2631335", "tel:+911212631335"],
    ["9156040399", "tel:+919156040399"],
  ])("%s", (phone, expected) => {
    expect(telHref(phone)).toBe(expected);
  });
});

describe("whatsappHref", () => {
  it("builds a wa.me link with the country code", () => {
    expect(whatsappHref("+91 94560 40399")).toBe("https://wa.me/919456040399");
  });
});

describe("isActivePath", () => {
  it("matches a page and the pages below it", () => {
    expect(isActivePath("/services", "/services")).toBe(true);
    expect(isActivePath("/services/glaucoma", "/services")).toBe(true);
    expect(isActivePath("/services-old", "/services")).toBe(false);
  });

  it("matches home exactly", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/about", "/")).toBe(false);
  });
});
