import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import {
  getPublicListingBySlug,
  listPublicListings,
} from "./public-listings";

describe("public listing read models", () => {
  it("rejects malformed catalog filters before querying", async () => {
    const findMany = vi.fn();
    const db = { listing: { findMany } } as unknown as PrismaClient;

    await expect(listPublicListings(db, {
      limit: 500,
      creatorUserId: "forged",
    })).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(findMany).not.toHaveBeenCalled();
  });

  it("rejects malformed public slugs before querying", async () => {
    const findFirst = vi.fn();
    const db = { listing: { findFirst } } as unknown as PrismaClient;

    await expect(getPublicListingBySlug(db, "../private-draft"))
      .rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(findFirst).not.toHaveBeenCalled();
  });

  it("returns the same unavailable result for an unknown or non-public slug", async () => {
    const findFirst = vi.fn().mockResolvedValue(null);
    const db = { listing: { findFirst } } as unknown as PrismaClient;

    await expect(getPublicListingBySlug(db, "not-public-product")).resolves.toBeNull();
    expect(findFirst).toHaveBeenCalledOnce();
  });

  it("does not accept caller-supplied publication or identity state", async () => {
    const findMany = vi.fn();
    const db = { listing: { findMany } } as unknown as PrismaClient;

    await expect(listPublicListings(db, {
      status: "PUBLISHED",
      creatorId: "forged",
      includePrivate: true,
    })).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(findMany).not.toHaveBeenCalled();
  });
});

  describe("public response projection", () => {
    it("projects only allow-listed fields from the current published revision", async () => {
      const findMany = vi.fn().mockResolvedValue([{
        id: "listing-1",
        slug: "public-tool",
        product: {
          name: "Public Tool",
          creatorProfile: { publicName: "Creator" },
        },
        category: { name: "Developer Tools", slug: "developer-tools" },
        currentPublishedRevision: {
          id: "revision-1",
          content: {
            summary: "A useful tool",
            technologyTags: ["TypeScript"],
            privateReviewerNote: "must not leak",
            rightsEvidence: ["private-reference"],
          },
          productVersion: { versionLabel: "1.0.0" },
        },
      }]);
      const db = { listing: { findMany } } as unknown as PrismaClient;

      const result = await listPublicListings(db);

      expect(result.items[0]).toEqual({
        id: "listing-1",
        slug: "public-tool",
        name: "Public Tool",
        creatorName: "Creator",
        category: { name: "Developer Tools", slug: "developer-tools" },
        summary: "A useful tool",
        problemUseCase: null,
        technologyTags: ["TypeScript"],
        priceModel: null,
        priceAmount: null,
        currency: null,
        versionLabel: "1.0.0",
      });
      expect(JSON.stringify(result)).not.toContain("privateReviewerNote");
      expect(JSON.stringify(result)).not.toContain("private-reference");
      expect(findMany.mock.calls[0][0].where.AND[0]).toMatchObject({
        status: "PUBLISHED",
        suspendedAt: null,
        currentPublishedRevision: {
          is: {
            status: "APPROVED",
            submission: { is: { status: "APPROVED" } },
            publications: { some: { unpublishedAt: null } },
          },
        },
      });
    });

    it("does not expose private creator, rights, reviewer or audit fields on detail", async () => {
      const findFirst = vi.fn().mockResolvedValue({
        id: "listing-1",
        slug: "public-tool",
        product: {
          name: "Public Tool",
          creatorProfile: {
            publicName: "Creator",
            privateEmail: "private@example.test",
          },
        },
        category: { name: "Developer Tools", slug: "developer-tools" },
        currentPublishedRevision: {
          id: "revision-1",
          revisionNumber: 2,
          submittedAt: new Date("2026-12-01T00:00:00.000Z"),
          content: {
            description: "Public description",
            internalReviewNote: "must not leak",
            rightsDeclaration: "private declaration",
          },
          productVersion: { versionLabel: "2.0.0", releaseNotes: "Public release notes" },
        },
        acceptsInquiries: true,
        rightsEvidence: [{ referenceUrl: "https://private.example.test" }],
        auditEvents: [{ action: "INTERNAL" }],
      });
      const db = { listing: { findFirst } } as unknown as PrismaClient;

      const result = await getPublicListingBySlug(db, "public-tool");

      expect(result).toMatchObject({
        id: "listing-1",
        slug: "public-tool",
        name: "Public Tool",
        creator: { publicName: "Creator" },
        version: { versionLabel: "2.0.0", releaseNotes: "Public release notes" },
        content: { description: "Public description" },
        acceptsInquiries: true,
      });
      expect(JSON.stringify(result)).not.toContain("private@example.test");
      expect(JSON.stringify(result)).not.toContain("internalReviewNote");
      expect(JSON.stringify(result)).not.toContain("private declaration");
      expect(JSON.stringify(result)).not.toContain("private.example.test");
    });
  });
});
