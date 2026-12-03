import { describe, expect, it, vi } from "vitest";
import type { Prisma } from "@prisma/client";
import { findActiveCapabilities, findActiveCapabilityGrants, hasActiveCapability } from "./find-active-capabilities";

describe("active capability grant lookup", () => {
  it("filters by actor, requested capabilities, revocation, expiry and exact scopes", async () => {
    const findMany = vi.fn().mockResolvedValue([
      { capability: "REVIEWER_REVIEW_ASSIGNED_SUBMISSION", scopeType: "LISTING", scopeId: "listing-123" },
    ]);
    const tx = {
      capabilityGrant: { findMany },
    } as unknown as Prisma.TransactionClient;
    const now = new Date("2026-12-03T12:00:00.000Z");

    const result = await findActiveCapabilities(
      tx,
      "reviewer-user",
      ["REVIEWER_REVIEW_ASSIGNED_SUBMISSION"],
      [
        { scopeType: "PLATFORM", scopeId: null },
        { scopeType: "LISTING", scopeId: "listing-123" },
      ],
      now,
    );

    expect(result).toEqual(new Set(["REVIEWER_REVIEW_ASSIGNED_SUBMISSION"]));
    expect(findMany).toHaveBeenCalledWith({
      where: {
        userId: "reviewer-user",
        capability: { in: ["REVIEWER_REVIEW_ASSIGNED_SUBMISSION"] },
        revokedAt: null,
        AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
        OR: [
          { scopeType: "PLATFORM", scopeId: null },
          { scopeType: "LISTING", scopeId: "listing-123" },
        ],
      },
      select: { capability: true, scopeType: true, scopeId: true },
    });
  });

  it("preserves the exact resource scope on returned active grants", async () => {\n    const grant = { capability: "REVIEWER_REVIEW_ASSIGNED_SUBMISSION", scopeType: "LISTING", scopeId: "listing-123" };\n    const findMany = vi.fn().mockResolvedValue([grant]);\n    const tx = { capabilityGrant: { findMany } } as unknown as Prisma.TransactionClient;\n\n    await expect(findActiveCapabilityGrants(tx, "reviewer-user", ["REVIEWER_REVIEW_ASSIGNED_SUBMISSION"], [\n      { scopeType: "LISTING", scopeId: "listing-123" },\n    ])).resolves.toEqual([grant]);\n  });\n\n  it("fails closed without querying when no resource scopes are supplied", async () => {
    const findMany = vi.fn();
    const tx = { capabilityGrant: { findMany } } as unknown as Prisma.TransactionClient;

    await expect(findActiveCapabilities(
      tx,
      "user-123",
      ["PUBLISHER_PUBLISH_APPROVED_REVISION"],
      [],
    )).resolves.toEqual(new Set());
    expect(findMany).not.toHaveBeenCalled();
  });

  it("returns false when no matching active capability exists", async () => {
    const findMany = vi.fn().mockResolvedValue([]);
    const tx = { capabilityGrant: { findMany } } as unknown as Prisma.TransactionClient;

    await expect(hasActiveCapability(
      tx,
      "publisher-user",
      "PUBLISHER_PUBLISH_APPROVED_REVISION",
      [{ scopeType: "LISTING", scopeId: "listing-456" }],
    )).resolves.toBe(false);
  });
});
