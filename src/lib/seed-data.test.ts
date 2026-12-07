import { describe, expect, it } from "vitest";
import clinics from "@/data/clinics.json";
import services from "@/data/services.json";
import testimonials from "@/data/testimonials.json";
import { seedRecords } from "./seed-data";
import { clinicSchema, serviceSchema, testimonialSchema } from "./validators";

describe("seedRecords", () => {
  it("loads the clinics and services", () => {
    expect(seedRecords(clinicSchema, clinics)).toHaveLength(4);
    expect(seedRecords(serviceSchema, services)).toHaveLength(10);
  });

  it("never lets an unverified value through", () => {
    const all = [
      ...seedRecords(clinicSchema, clinics),
      ...seedRecords(serviceSchema, services),
    ];
    expect(JSON.stringify(all)).not.toContain("TODO_VERIFY");
  });

  it("leaves out testimonials without a quote and consent", () => {
    expect(seedRecords(testimonialSchema, testimonials)).toEqual([]);
  });
});
