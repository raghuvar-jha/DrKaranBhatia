import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  appointmentSchema,
  appointmentSchemaFor,
  bookingWindow,
  indianMobileSchema,
  isClinicOpenOn,
  testimonialSchema,
  todayInIndia,
} from "./validators";

describe("indianMobileSchema", () => {
  it.each([
    "9456040399",
    "94560 40399",
    "+91 94560 40399",
    "+91-94560-40399",
    "0091 9456040399",
    "919456040399",
    "09456040399",
    " (+91) 94560.40399 ",
  ])("normalises %s", (input) => {
    expect(indianMobileSchema.parse(input)).toBe("9456040399");
  });

  it("keeps a 10-digit number that itself starts with 91", () => {
    expect(indianMobileSchema.parse("9156040399")).toBe("9156040399");
  });

  it.each([
    "",
    "12345",
    "5456040399", // must start 6–9
    "94560403999",
    "+1 9456040399",
    "0121-2631335", // landline
    "call9456040399",
  ])("rejects %j", (input) => {
    expect(indianMobileSchema.safeParse(input).success).toBe(false);
  });
});

describe("dates", () => {
  it("uses the date in India", () => {
    // 01:30 on the 8th in India is still the 7th in UTC.
    expect(todayInIndia(new Date("2026-12-07T20:00:00Z"))).toBe("2026-12-08");
  });

  it("opens the booking window for 60 days", () => {
    expect(bookingWindow(new Date("2026-12-07T06:00:00Z"))).toEqual({
      min: "2026-12-07",
      max: "2027-02-05",
    });
  });

  it("checks the clinic's weekdays", () => {
    const monWedFri = [{ day: 1 }, { day: 3 }, { day: 5 }];
    expect(isClinicOpenOn("2026-12-07", monWedFri)).toBe(true); // Monday
    expect(isClinicOpenOn("2026-12-08", monWedFri)).toBe(false);
  });

  it("allows any day for a clinic visited monthly", () => {
    expect(isClinicOpenOn("2026-12-08", [])).toBe(true);
  });
});

describe("appointmentSchema", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-07T06:00:00Z") });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const valid = {
    name: " Test Patient ",
    phone: "+91 94560 40399",
    email: "",
    age: "",
    clinic: "manaktala",
    service: "",
    preferredDate: "2026-12-07",
    preferredSlot: "",
    message: "",
    consent: true,
    source: "hero-form",
  };

  const fails = (changes: object, field: string) => {
    const result = appointmentSchema.safeParse({ ...valid, ...changes });
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([field]);
  };

  it("normalises a form with the optional fields left empty", () => {
    const result = appointmentSchema.parse(valid);
    expect(result).toMatchObject({
      name: "Test Patient",
      phone: "9456040399",
      service: null,
    });
    expect(result.email).toBeUndefined();
    expect(result.age).toBeUndefined();
    expect(result.preferredSlot).toBeUndefined();
  });

  it("treats a missing service as undecided", () => {
    const { service, ...rest } = valid;
    expect(service).toBe("");
    expect(appointmentSchema.parse(rest).service).toBeNull();
  });

  it("converts the age", () => {
    expect(appointmentSchema.parse({ ...valid, age: "45" }).age).toBe(45);
  });

  it("rejects invalid fields", () => {
    fails({ consent: false }, "consent");
    fails({ clinic: "" }, "clinic");
    fails({ service: "Not a slug" }, "service");
    fails({ age: "121" }, "age");
    fails({ preferredDate: "" }, "preferredDate");
    fails({ preferredDate: "2026-02-30" }, "preferredDate");
    fails({ preferredDate: "2026-12-06" }, "preferredDate");
    fails({ preferredDate: "2027-02-06" }, "preferredDate");
    fails({ message: "x".repeat(501) }, "message");
  });

  it("checks the clinic and its days", () => {
    const schema = appointmentSchemaFor([
      { slug: "manaktala", schedule: [{ day: 1 }] },
      { slug: "monthly", schedule: [] },
    ]);
    const field = (changes: object) =>
      schema.safeParse({ ...valid, ...changes }).error?.issues[0]?.path[0];

    expect(field({})).toBeUndefined();
    expect(field({ preferredDate: "2026-12-08" })).toBe("preferredDate");
    expect(
      field({ clinic: "monthly", preferredDate: "2026-12-08" }),
    ).toBeUndefined();
    expect(field({ clinic: "elsewhere" })).toBe("clinic");
  });

  it("drops fields a visitor shouldn't set", () => {
    const result = appointmentSchema.parse({ ...valid, status: "confirmed" });
    expect(result).not.toHaveProperty("status");
  });
});

describe("testimonialSchema", () => {
  const testimonial = { name: "Test", rating: 5, quote: "Test" };

  it("can't be published without consent", () => {
    const parse = (consentOnFile: boolean, isPublished: boolean) =>
      testimonialSchema.safeParse({
        ...testimonial,
        consentOnFile,
        isPublished,
      }).success;
    expect(parse(false, true)).toBe(false);
    expect(parse(false, false)).toBe(true);
    expect(parse(true, true)).toBe(true);
  });
});
