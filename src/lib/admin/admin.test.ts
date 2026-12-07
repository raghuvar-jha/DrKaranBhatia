import { describe, expect, it } from "vitest";
import { appointmentQuery } from "./appointment-query";
import { toCsv } from "./csv";
import { filterSchema, loginSchema, safeNext } from "./validators";

describe("appointmentQuery", () => {
  it("finds everything without filters", () => {
    expect(appointmentQuery({})).toEqual({});
  });

  it("includes both ends of the dates", () => {
    expect(appointmentQuery({ from: "2026-12-01", to: "2026-12-07" })).toEqual({
      $and: [
        {
          preferredDate: {
            $gte: new Date("2026-12-01T00:00Z"),
            $lte: new Date("2026-12-07T00:00Z"),
          },
        },
      ],
    });
  });

  it("finds numbers however they're written", () => {
    for (const search of ["98765 43210", "+91 98765-43210", "09876543210"]) {
      expect(appointmentQuery({}, search)).toEqual({
        $and: [{ phone: { $regex: "9876543210" } }],
      });
    }
    expect(appointmentQuery({}, "9198")).toEqual({
      $and: [{ phone: { $regex: "9198" } }],
    });
  });

  it("takes names literally", () => {
    expect(appointmentQuery({}, "a.*(b")).toEqual({
      $and: [{ name: { $regex: "a\\.\\*\\(b", $options: "i" } }],
    });
  });
});

describe("filterSchema", () => {
  it("ignores nonsense", () => {
    expect(
      filterSchema.parse({
        status: { $ne: "" },
        clinic: ["a", "b"],
        from: "yesterday",
        to: "2026-12-07",
      }),
    ).toEqual({ to: "2026-12-07" });
  });
});

describe("toCsv", () => {
  it("quotes what needs it", () => {
    expect(toCsv([["a,b", 'say "hi"', "x\ny", 3, null]])).toBe(
      '\uFEFF"a,b","say ""hi""","x\ny",3,\r\n',
    );
  });

  it("disarms formulas", () => {
    for (const text of ["=1+1", "+1", "-1", "@SUM(A1)", " =1"]) {
      expect(toCsv([[text]])).toBe(`\uFEFF'${text}\r\n`);
    }
  });
});

describe("signing in", () => {
  it("only goes to the admin afterwards", () => {
    expect(safeNext("/admin/appointments?status=new")).toBe(
      "/admin/appointments?status=new",
    );
    for (const next of [
      "//evil.example",
      "/administrator",
      "https://x",
      null,
    ]) {
      expect(safeNext(next)).toBe("/admin/appointments");
    }
  });

  it("doesn't mind how the email is typed", () => {
    expect(
      loginSchema.parse({ email: " Staff@Example.com ", password: "x" }).email,
    ).toBe("staff@example.com");
  });
});
