import { describe, expect, it } from "vitest";
import { stripUnverified } from "./todo-verify";

describe("stripUnverified", () => {
  it("removes unverified values at any depth and reports them", () => {
    const { value, unverified } = stripUnverified({
      title: "LASIK",
      overview: "TODO_VERIFY",
      symptoms: ["TODO_VERIFY"],
      treatments: [{ name: "Contoura", description: "TODO_VERIFY" }],
      socials: { instagram: "TODO_VERIFY" },
      empty: [],
      order: 0,
    });
    expect(value).toEqual({
      title: "LASIK",
      treatments: [{ name: "Contoura" }],
      empty: [],
      order: 0,
    });
    expect(unverified).toEqual([
      "overview",
      "symptoms[0]",
      "treatments[0].description",
      "socials.instagram",
    ]);
  });
});
