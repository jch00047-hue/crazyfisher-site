import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/index.js";

const app = createApp();

let accessToken = "";

describe("auth", () => {
  it("rejects bad credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test-admin@example.com", password: "wrong-password-123" });
    expect(res.status).toBe(401);
  });

  it("logs in admin", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test-admin@example.com", password: "test-password-123" });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    accessToken = res.body.accessToken;
  });
});

describe("subscribers", () => {
  it("validates email", async () => {
    const res = await request(app)
      .post("/api/public/subscribers")
      .send({ email: "not-an-email" });
    expect(res.status).toBe(400);
  });

  it("creates a subscriber", async () => {
    const res = await request(app)
      .post("/api/public/subscribers")
      .send({ email: "fan@example.com" });
    expect([200, 201]).toContain(res.status);
    expect(res.body.email).toBe("fan@example.com");
  });

  it("is idempotent on duplicate email", async () => {
    const a = await request(app)
      .post("/api/public/subscribers")
      .send({ email: "dup@example.com" });
    const b = await request(app)
      .post("/api/public/subscribers")
      .send({ email: "dup@example.com" });
    expect([200, 201]).toContain(a.status);
    expect([200, 201]).toContain(b.status);
    expect(a.body.id).toBe(b.body.id);
  });
});

describe("products + shop toggle", () => {
  beforeAll(async () => {
    if (!accessToken) {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "test-admin@example.com", password: "test-password-123" });
      accessToken = res.body.accessToken;
    }
  });

  it("creates a product and lists it publicly", async () => {
    const res = await request(app)
      .post("/api/admin/products")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        name: "Test Hat",
        category: "cap",
        imageUrl: "/uploads/test.svg",
        order: 99,
        inStock: true,
      });
    expect(res.status).toBe(201);
    const list = await request(app).get("/api/public/products");
    expect(list.status).toBe(200);
    expect(list.body.find((p: any) => p.name === "Test Hat")).toBeTruthy();
  });

  it("shop toggle changes public response", async () => {
    const before = await request(app).get("/api/public/shop");
    expect(before.body.isLive).toBe(false);

    const update = await request(app)
      .put("/api/admin/shop")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        isLive: true,
        primaryUrl: "https://crazyfisher.fourthwall.com",
        ctaLabel: "Shop All Merch",
      });
    expect(update.status).toBe(200);
    expect(update.body.isLive).toBe(true);

    const after = await request(app).get("/api/public/shop");
    expect(after.body.isLive).toBe(true);
    expect(after.body.primaryUrl).toContain("fourthwall");
  });
});
