import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db", () => ({ connectDb: vi.fn() }));
vi.mock("@/models/Feedback", () => ({ Feedback: { create } }));

const { POST } = await import("./route");

const valid = {
  name: "Test Patient",
  phone: "",
  email: "",
  rating: "4",
  message: "Friendly staff",
  consent: true,
};

let ip = 0;
const post = (body: unknown, from = `test-${ip++}`) =>
  POST(
    new Request("http://localhost/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-real-ip": from },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

describe("POST /api/feedback", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockReset().mockResolvedValue({ _id: "abc" });
  });

  it("saves the feedback, and nothing that isn't asked for", async () => {
    const response = await post({ ...valid, status: "read" });
    expect(response.status).toBe(201);
    expect(create).toHaveBeenCalledWith({
      name: "Test Patient",
      rating: 4,
      message: "Friendly staff",
      consent: true,
    });
  });

  it("lets people leave out the rating", async () => {
    expect((await post({ ...valid, rating: null })).status).toBe(201);
  });

  it("reports invalid fields", async () => {
    const response = await post({
      ...valid,
      phone: "123",
      rating: 6,
      message: "",
      consent: false,
    });
    expect(response.status).toBe(400);
    const { errors } = await response.json();
    expect(Object.keys(errors).sort()).toEqual([
      "consent",
      "message",
      "phone",
      "rating",
    ]);
    expect((await post("{")).status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("drops what bots send, without telling them", async () => {
    expect((await post({ ...valid, ref_note: "x" })).status).toBe(201);
    expect(create).not.toHaveBeenCalled();
  });

  it("stops at five requests", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await post(valid, "same")).status).toBe(201);
    }
    expect((await post(valid, "same")).status).toBe(429);
  });

  it("hides what went wrong", async () => {
    create.mockRejectedValue(new Error("E11000 secret"));
    const response = await post(valid);
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret");
  });
});
