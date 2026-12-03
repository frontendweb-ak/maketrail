import type { PrismaClient } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resolvePrincipal } from "./resolve-principal";

const findUnique = vi.fn();
const db = {
  externalIdentity: { findUnique },
} as unknown as PrismaClient;

describe("resolvePrincipal", () => {
  beforeEach(() => findUnique.mockReset());

  it("returns a visitor when no verified identity is supplied", async () => {
    await expect(resolvePrincipal(db, null)).resolves.toEqual({
      userId: null,
      roles: ["VISITOR"],
      capabilities: [],
    });
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("returns a visitor for an unknown external identity", async () => {
    findUnique.mockResolvedValue(null);
    await expect(resolvePrincipal(db, {
      issuer: "https://identity.example",
      subject: "subject-1",
    })).resolves.toEqual({
      userId: null,
      roles: ["VISITOR"],
      capabilities: [],
    });
  });

  it("does not authorize suspended or closed accounts", async () => {
    findUnique.mockResolvedValue({
      user: { id: "user-1", status: "SUSPENDED", grantsReceived: [] },
    });
    const principal = await resolvePrincipal(db, {
      issuer: "https://identity.example",
      subject: "subject-1",
    });
    expect(principal.userId).toBeNull();
    expect(principal.roles).toEqual(["VISITOR"]);
  });

  it("derives buyer and privileged roles only from active platform grants", async () => {
    findUnique.mockResolvedValue({
      user: {
        id: "user-1",
        status: "ACTIVE",
        grantsReceived: [
          { capability: "REVIEWER_REVIEW_ASSIGNED_SUBMISSION" },
          { capability: "PUBLISHER_PUBLISH_APPROVED_REVISION" },
          { capability: "SUPPORT_HANDLE_ASSIGNED_CASE" },
        ],
      },
    });

    await expect(resolvePrincipal(db, {
      issuer: "https://identity.example",
      subject: "subject-1",
    })).resolves.toEqual({
      userId: "user-1",
      roles: ["BUYER", "REVIEWER", "PUBLISHER", "SUPPORT"],
      capabilities: [
        "reviewer.review_assigned_submission",
        "publisher.publish_approved_revision",
        "support.handle_assigned_case",
      ],
    });

    expect(findUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        issuer_subject: {
          issuer: "https://identity.example",
          subject: "subject-1",
        },
      },
      select: expect.objectContaining({
        user: expect.objectContaining({
          select: expect.objectContaining({
            grantsReceived: expect.objectContaining({
              where: expect.objectContaining({
                scopeType: "PLATFORM",
                scopeId: null,
                revokedAt: null,
              }),
            }),
          }),
        }),
      }),
    }));
  });

  it("keeps operations capabilities separate from broad roles", async () => {
    findUnique.mockResolvedValue({
      user: {
        id: "user-1",
        status: "ACTIVE",
        grantsReceived: [
          { capability: "OPERATIONS_ASSIGN_LISTING_REVIEWER" },
          { capability: "OPERATIONS_SUSPEND_OR_RESTORE_LISTING" },
          { capability: "ACCESS_GRANT_OR_REVOKE_CAPABILITY" },
          { capability: "ADMIN_EMERGENCY_ACCESS" },
        ],
      },
    });

    await expect(resolvePrincipal(db, {
      issuer: "https://identity.example",
      subject: "subject-1",
    })).resolves.toEqual({
      userId: "user-1",
      roles: ["BUYER"],
      capabilities: [
        "operations.assign_listing_reviewer",
        "operations.suspend_or_restore_listing",
        "access.grant_or_revoke_capability",
        "admin.emergency_access",
      ],
    });
  });

  it("rejects malformed identity values without querying the database", async () => {
    await expect(resolvePrincipal(db, {
      issuer: "  ",
      subject: "subject-1",
    })).resolves.toMatchObject({ userId: null, roles: ["VISITOR"] });
    expect(findUnique).not.toHaveBeenCalled();
  });
});
