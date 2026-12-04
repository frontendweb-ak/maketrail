import { type Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

const catalogQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  categorySlug: z.string().trim().min(1).max(140).optional(),
  technology: z.string().trim().min(1).max(60).optional(),
  limit: z.number().int().min(1).max(50).default(20),
  afterListingId: z.string().uuid().optional(),
}).strict();

const publicContentSchema = z.object({
  summary: z.string().max(300).optional(),
  problemUseCase: z.string().max(2_000).optional(),
  audience: z.string().max(500).optional(),
  description: z.string().max(8_000).optional(),
  technologyTags: z.array(z.string().min(1).max(60)).max(30).optional(),
  supportedEnvironments: z.array(z.string().min(1).max(120)).max(30).optional(),
  dependencies: z.array(z.string().min(1).max(180)).max(50).optional(),
  prerequisites: z.string().max(2_000).optional(),
  limitations: z.string().max(2_000).optional(),
  demoUrl: z.string().url().refine((value) => value.startsWith("https://")).optional(),
  documentationUrl: z.string().url().refine((value) => value.startsWith("https://")).optional(),
  licenseName: z.string().max(160).optional(),
  licenseUrl: z.string().url().refine((value) => value.startsWith("https://")).optional(),
  priceModel: z.enum(["FREE", "FIXED_PRICE", "QUOTE_REQUIRED", "UNDISCLOSED"]).optional(),
  priceAmount: z.number().finite().nonnegative().optional(),
  currency: z.string().regex(/^[A-Z]{3}$/).optional(),
  deliveryMethod: z.string().max(500).optional(),
  supportScope: z.string().max(1_000).optional(),
  maintenanceStatus: z.string().max(300).optional(),
}).strip();

function toPublicContent(value: unknown): Record<string, unknown> {
  const parsed = publicContentSchema.safeParse(value);
  return parsed.success ? parsed.data : {};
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
} satisfies Prisma.ListingWhereInput;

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

  const conditions: Prisma.ListingWhereInput[] = [publicEligibilityWhere];

  if (input.categorySlug) {
    conditions.push({ category: { slug: input.categorySlug, isActive: true } });
  }

  if (input.technology) {
    conditions.push({
      currentPublishedRevision: {
        is: {
          status: "APPROVED",
          submission: { is: { status: "APPROVED" } },
          publications: { some: { unpublishedAt: null } },
          content: { path: ["technologyTags"], array_contains: [input.technology] },
        },
      },
    });
  }

  if (input.q) {
    conditions.push({
      OR: [
        { product: { name: { contains: input.q, mode: "insensitive" } } },
        { product: { creatorProfile: { publicName: { contains: input.q, mode: "insensitive" } } } },
      ],
    });
  }

  const rows = await db.listing.findMany({
    where: { AND: conditions },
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
            select: { publicName: true },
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
     },
    category: row.category,
    version: revision.productVersion,
    content,
     acceptsInquiries: row.acceptsInquiries,
  };
}
