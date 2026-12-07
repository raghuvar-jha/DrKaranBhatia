import { describe, expect, it } from "vitest";
import awards from "@/data/awards.json";
import clinics from "@/data/clinics.json";
import services from "@/data/services.json";
import { seedRecords } from "./seed-data";
import { breadcrumbJsonLd, faqJsonLd, homeJsonLd, openingHours } from "./seo";
import { awardSchema, clinicSchema, serviceSchema } from "./validators";

const graph = homeJsonLd({
  clinics: seedRecords(clinicSchema, clinics),
  services: seedRecords(serviceSchema, services),
  awards: seedRecords(awardSchema, awards),
})["@graph"] as Record<string, unknown>[];

const ofType = (type: string) =>
  graph.filter((node) => node["@type"] === type) as Record<string, unknown>[];

describe("homeJsonLd", () => {
  it("describes the doctor and all four clinics", () => {
    expect(ofType("Physician")).toHaveLength(1);
    expect(ofType("MedicalClinic")).toHaveLength(4);
  });

  it("links the doctor to clinics that exist", () => {
    const ids = ofType("MedicalClinic").map((clinic) => clinic["@id"]);
    const [physician] = ofType("Physician");
    expect(physician!.location).toEqual(ids.map((id) => ({ "@id": id })));
  });

  it("writes phone numbers and postcodes the standard way", () => {
    const [main] = ofType("MedicalClinic");
    expect(main).toMatchObject({
      telephone: "+919456040399",
      address: { addressLocality: "Meerut", postalCode: "250001" },
    });
  });

  it("gives hours only for clinics with a weekly schedule", () => {
    expect(
      ofType("MedicalClinic").map(
        (clinic) => "openingHoursSpecification" in clinic,
      ),
    ).toEqual([true, true, false, false]);
  });

  it("contains nothing unverified", () => {
    expect(JSON.stringify(graph)).not.toContain("TODO_VERIFY");
  });
});

describe("openingHours", () => {
  it("groups days by session", () => {
    const morning = { start: "09:00", end: "10:30" };
    const afternoon = { start: "14:30", end: "16:00" };
    expect(
      openingHours([
        { day: 1, sessions: [morning, afternoon] },
        { day: 3, sessions: [morning] },
      ]),
    ).toEqual([
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Wednesday"],
        opens: "09:00",
        closes: "10:30",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday"],
        opens: "14:30",
        closes: "16:00",
      },
    ]);
  });
});

it("describes breadcrumbs and FAQs", () => {
  expect(
    breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Services", href: "/services" },
    ]).itemListElement.map(({ position, name }) => [position, name]),
  ).toEqual([
    [1, "Home"],
    [2, "Services"],
  ]);
  expect(faqJsonLd([{ q: "Why?", a: "Because." }]).mainEntity).toEqual([
    {
      "@type": "Question",
      name: "Why?",
      acceptedAnswer: { "@type": "Answer", text: "Because." },
    },
  ]);
});
