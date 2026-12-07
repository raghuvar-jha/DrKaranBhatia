import { describe, expect, it } from "vitest";
import { parseCountUp } from "./count-up";

describe("parseCountUp", () => {
  it.each([
    "45,000+",
    "15+",
    "1500",
    "₹1,500 onwards",
    "12.50 mm",
    "1,00,000+",
    "100,000+",
    "15, and counting",
  ])("ends on the original string: %s", (text) => {
    const parts = parseCountUp(text);
    expect(parts?.format(parts.target)).toBe(text);
  });

  it("keeps prefix, suffix and commas while counting", () => {
    const parts = parseCountUp("Over 45,000+");
    expect(parts).toMatchObject({
      prefix: "Over ",
      target: 45000,
      suffix: "+",
    });
    expect(parts?.format(0)).toBe("Over 0+");
    expect(parts?.format(1234.6)).toBe("Over 1,235+");
  });

  it("adds no commas when the original has none", () => {
    expect(parseCountUp("1500+")?.format(1200)).toBe("1200+");
  });

  it("returns null when there is no number", () => {
    expect(parseCountUp("No-injection")).toBeNull();
  });
});
