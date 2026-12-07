import { beforeEach, describe, expect, it, vi } from "vitest";
import clinics from "@/data/clinics.json";
import services from "@/data/services.json";
import { seedRecords } from "@/lib/seed-data";
import { bookingWindow, clinicSchema, serviceSchema } from "@/lib/validators";

const create = vi.hoisted(() => vi.fn());
const sendEmail = vi.hoisted(() => vi.fn());

vi.mock("next/server", () => ({ after: (task: () => unknown) => task() }));
vi.mock("@/lib/db", () => ({ connectDb: vi.fn() }));
vi.mock("@/models/Appointment", () => ({ Appointment: { create } }));
vi.mock("@/lib/email", () => ({ sendAppointmentEmail: sendEmail }));
vi.mock("@/lib/queries", () => ({
  getClinics: async () => seedRecords(clinicSchema, clinics),
  getServices: async () => seedRecords(serviceSchema, services),
}));

const { POST } = await import("./route");

// Visited monthly, so any date will do.
const valid = {
  name: "Test Patient",
  phone: "98765 43210",
  clinic: "swarn-jyoti",
  service: "cataract-surgery",
  preferredDate: bookingWindow().max,
  consent: true,
  source: "book-page",
};

let ip = 0;
const post = (body: unknown, from = `test-${ip++}`) =>
  POST(
    new Request("http://localhost/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": from },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

describe("POST /api/appointments", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockReset().mockResolvedValue({ _id: "abc" });
    sendEmail.mockReset().mockResolvedValue(undefined);
  });

  it("saves the request and emails the clinic", async () => {
    const response = await post(valid);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, id: "abc" });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ phone: "9876543210", clinic: "seed-2" }),
    );
    expect(sendEmail).toHaveBeenCalledOnce();
  });

  it("reports invalid fields", async () => {
    const response = await post({ ...valid, phone: "123", consent: false });
    expect(response.status).toBe(400);
    const { ok, errors } = await response.json();
    expect(ok).toBe(false);
    expect(Object.keys(errors).sort()).toEqual(["consent", "phone"]);
    expect((await post({ ...valid, service: "nope" })).status).toBe(400);
    expect((await post("{")).status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("drops what bots send, without telling them", async () => {
    const response = await post({ ...valid, ref_note: "x" });
    expect(response.status).toBe(201);
    expect(create).not.toHaveBeenCalled();
  });

  it("stops at five requests", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await post(valid, "same")).status).toBe(201);
    }
    expect((await post(valid, "same")).status).toBe(429);
    expect(create).toHaveBeenCalledTimes(5);
  });

  it("hides what went wrong", async () => {
    create.mockRejectedValue(new Error("E11000 secret"));
    const response = await post(valid);
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret");
  });

  it("succeeds even if the email fails", async () => {
    sendEmail.mockRejectedValue(new Error("down"));
    expect((await post(valid)).status).toBe(201);
  });
});
