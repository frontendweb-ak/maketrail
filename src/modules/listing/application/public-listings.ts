import { type PrismaClient } from "@prisma/client";
import { z } from "zod";

const catalogQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  categorySlug: z.string().trim().min(1).max(140).optional(),
  technology: z.string().trim().min(1).max(60).optional(),
  limit: z.number().int().min(1).max(50).default(20),
  afterListingId: z.string().uuid().optional(),
}).strict();

const publicContentKeys = [
  "summary",
  "problemUseCase",
  "audience",
  "description",
  "technologyTags",
  "supportedEnvironments",
  "dependencies",
  "prerequisites",
  "limitations",
  "demoUrl",
  "documentationUrl",
  "licenseName",
  "licenseUrl",
  "priceModel",
  "priceAmount",
  "currency",
  "deliveryMethod",
  "supportScope",
  "maintenanceStatus",
] as const;

function toPublicContent(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const source = value as Record<string, unknown>;
  return Object.fromEntries(
    publicContentKeys
      .filter((key) => source[key] !== undefined)
      .map((key) => [key, source[key]]),
  );
}

const publicEligibilityWhere = {
  status: "PUBLISHED" as const,
  suspendedAt: null,
  currentPublishedRevisionId: { not: null },
  category: { isActive: true },
  product: {
    creatorProfile: {
      status: "ACTIVE" as const,
      user: { status: "ACTIVE" as const },
    },
  },
  currentPublishedRevision: {
    is: {
      status: "APPROVED" as const,
      submission: { is: { status: "APPROVED" as const } },
      publications: { some: { unpublishedAt: null } },
    },
  },
};

export class PublicListingQueryError extends Error {
  constructor(public readonly code: "INVALID_INPUT") {
    super(code);
    this.name = "PublicListingQueryError";
  }
}

/** Public catalog read model. It never accepts identity/role filters from callers. */
export async function listPublicListings(db: PrismaClient, untrustedInput: unknown = {}) {
  const parsed = catalogQuerySchema.safeParse(untrustedInput);
  if (!parsed.success) throw new PublicListingQueryError("INVALID_INPUT");
  const input = parsed.data;

  const rows = await db.listing.findMany({
    where: {
      AND: [
        publicEligibilityWhere,
        ...(input.categorySlug ? [{ category: { slug: input.categorySlug, isActive: true } }] : []),
        ...(input.technology ? [{
          currentPublishedRevision: {
            is: {
              status: "APPROVED",
              submission: { is: { status: "APPROVED" } },
              publications: { some: { unpublishedAt: null } },
              content: { path: ["technologyTags"], array_contains: [input.technology] },
            },
          },
        }] : []),
        ...(input.q ? [{
          OR: [
            { product: { name: { contains: input.q, mode: "insensitive" } } },
            { product: { creatorProfile: { publicName: { contains: input.q, mode: "insensitive" } } },
          ],
        }] : []),
      ],
    },
    ...(input.afterListingId ? { cursor: { id: input.afterListingId }, skip: 1 } : {}),
    orderBy: { id: "desc" },
    take: input.limit + 1,
    select: {
      id: true,
      slug: true,
      product: {
        select: {
          name: true,
          creatorProfile: { select: { publicName: true } },
        },
      },
      category: { select: { name: true, slug: true } },
      currentPublishedRevision: {
        select: {
          id: true,
          content: true,
          productVersion: { select: { versionLabel: true } },
        },
      },
    },
  });

  const hasMore = rows.length > input.limit;
  const items = rows.slice(0, input.limit).flatMap((row) => {
    const revision = row.currentPublishedRevision;
    if (!revision) return [];
    const content = toPublicContent(revision.content);
    return [{
      id: row.id,
      slug: row.slug,
      name: row.product.name,
      creatorName: row.product.creatorProfile.publicName,
      category: row.category,
      summary: content.summary ?? null,
      problemUseCase: content.problemUseCase ?? null,
      technologyTags: content.technologyTags ?? [],
      priceModel: content.priceModel ?? null,
      priceAmount: content.priceAmount ?? null,
      currency: content.currency ?? null,
      versionLabel: revision.productVersion?.versionLabel ?? null,
    }];
  });

  return {
    items,
    nextCursor: hasMore && items.length > 0 ? items[items.length - 1].id : null,
  };
}

/** Public detail read model. Non-public and suspended slugs return the same null result. */
export async function getPublicListingBySlug(db: PrismaClient, untrustedSlug: unknown) {
  const parsed = z.string().trim().min(3).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).safeParse(untrustedSlug);
  if (!parsed.success) throw new PublicListingQueryError("INVALID_INPUT");

  const row = await db.listing.findFirst({
    where: { ...publicEligibilityWhere, slug: parsed.data },
    select: {
      id: true,
      slug: true,
      product: {
        select: {
          name: true,
          creatorProfile: {
            select: { publicName: true, biography: true },
          },
        },
      },
      category: { select: { name: true, slug: true } },
      currentPublishedRevision: {
        select: {
          id: true,
          revisionNumber: true,
          submittedAt: true,
          content: true,
          productVersion: {
            select: { versionLabel: true, releaseNotes: true },
          },
          submission: {
            select: {
              decisions: {
                where: { outcome: "APPROVE" },
                orderBy: { createdAt: "desc" },
                take: 1,
                select: { createdAt: true },
              },
            },
          },
        },
      },
      acceptsInquiries: true,
    },
  });

  if (!row?.currentPublishedRevision) return null;
  const revision = row.currentPublishedRevision;
  const content = toPublicContent(revision.content);
  return {
    id: row.id,
    slug: row.slug,
    name: row.product.name,
    creator: {
      publicName: row.product.creatorProfile.publicName,
      biography: row.product.creatorProfile.biography,
    },
    category: row.category,
    version: revision.productVersion,
    content,
    publicationReviewedAt: revision.submission?.decisions[0]?.createdAt ?? null,
    acceptsInquiries: row.acceptsInquiries,
  };
}
