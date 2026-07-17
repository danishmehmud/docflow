import { describe, it, expect } from "vitest";
import {
  createDocumentSchema,
  updateDocumentSchema,
  shareDocumentSchema,
} from "@/lib/validators";

describe("createDocumentSchema", () => {
  it("validates a valid document creation payload", () => {
    const result = createDocumentSchema.safeParse({
      ownerId: "user_123",
      title: "My Document",
    });
    expect(result.success).toBe(true);
  });

  it("requires ownerId", () => {
    const result = createDocumentSchema.safeParse({
      title: "My Document",
    });
    expect(result.success).toBe(false);
  });

  it("allows missing title (optional)", () => {
    const result = createDocumentSchema.safeParse({
      ownerId: "user_123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty ownerId", () => {
    const result = createDocumentSchema.safeParse({
      ownerId: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects title exceeding 255 characters", () => {
    const result = createDocumentSchema.safeParse({
      ownerId: "user_123",
      title: "a".repeat(256),
    });
    expect(result.success).toBe(false);
  });

  it("accepts content as JSON", () => {
    const result = createDocumentSchema.safeParse({
      ownerId: "user_123",
      content: { type: "doc", content: [] },
    });
    expect(result.success).toBe(true);
  });
});

describe("updateDocumentSchema", () => {
  it("validates title update", () => {
    const result = updateDocumentSchema.safeParse({
      title: "Updated Title",
    });
    expect(result.success).toBe(true);
  });

  it("validates content update", () => {
    const result = updateDocumentSchema.safeParse({
      content: { type: "doc", content: [{ type: "paragraph" }] },
    });
    expect(result.success).toBe(true);
  });

  it("validates empty update (both optional)", () => {
    const result = updateDocumentSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("rejects empty title string", () => {
    const result = updateDocumentSchema.safeParse({
      title: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("shareDocumentSchema", () => {
  it("validates sharing with edit permission", () => {
    const result = shareDocumentSchema.safeParse({
      userId: "user_456",
      permission: "edit",
    });
    expect(result.success).toBe(true);
  });

  it("validates sharing with view permission", () => {
    const result = shareDocumentSchema.safeParse({
      userId: "user_456",
      permission: "view",
    });
    expect(result.success).toBe(true);
  });

  it("allows missing permission (defaults to edit)", () => {
    const result = shareDocumentSchema.safeParse({
      userId: "user_456",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid permission", () => {
    const result = shareDocumentSchema.safeParse({
      userId: "user_456",
      permission: "admin",
    });
    expect(result.success).toBe(false);
  });

  it("requires userId", () => {
    const result = shareDocumentSchema.safeParse({
      permission: "edit",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty userId", () => {
    const result = shareDocumentSchema.safeParse({
      userId: "",
      permission: "edit",
    });
    expect(result.success).toBe(false);
  });
});
