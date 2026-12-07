import { expect, it } from "vitest";
import { appointmentEmail } from "./email";

it("has what staff need, and no patient details in the subject", () => {
  const { subject, text } = appointmentEmail({
    appointment: {
      name: "Test\nPatient",
      phone: "9876543210",
      clinic: "manaktala",
      service: null,
      preferredDate: "2026-12-14",
      consent: true,
      source: "book-page",
    },
    clinic: "Test Clinic, Meerut",
    service: "Not sure / General check-up",
  });
  expect(text).toContain("Name: Test Patient");
  expect(text).toContain("https://wa.me/919876543210");
  expect(subject).toContain("14 December 2026");
  expect(subject).not.toContain("Patient");
});
