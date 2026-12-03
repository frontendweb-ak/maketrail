import { Prisma, type InquiryStatus, type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { decideInquiryTransition } from "../domain/inquiry";

const createInquiryInputSchema = z.object({
  listingSlug: z.string().trim().min(1).max(180),
  message: z.string().trim().min(1).max(10_000),
  intendedUse: z.string().trim().max(1_000).nullable().optional(),
  stackVersion: z.string().trim().max(300).nullable().optional(),
  timeline: z.string().trim().max(100).nullable().optional(),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
}).strict();

export type CreateInquiryInput = z.infer<typeof createInquiryInputSchema>;

export class CreateInquiryError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "BUYER_UNAVAILABLE"
      | "LISTING_UNAVAILABLE"
      | "SELF_INQUIRY"
      | "CREATOR_UNAVAILABLE"
      | "IDEMPOTENCY_KEY_REUSED",
  ) {
    super(code);
    this.name = "CreateInquiryError";
  }
}

const inquiryResultInclude = {
  listing: { select: { slug: true } },
  messages: {
    orderBy: { createdAt: "asc" as const },
    take: 1,
  },
} as const;

type InquiryResult = {
  id: string;
  status: InquiryStatus;
  createdAt: Date;
  created: boolean;
};

const isUniqueConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === "P2002";

function assertSameIdempotentRequest(
  existing: {
    listing: { slug: string };
    messages: Array<{ body: string }>;
    intendedUse: string | null;
    stackVersion: string | null;
    timeline: string | null;
  },
  input: CreateInquiryInput,
): void {
  const sameRequest =
    existing.listing.slug === input.listingSlug &&
    existing.messages[0]?.body === input.message &&
    existing.intendedUse === (input.intendedUse || null) &&
    existing.stackVersion === (input.stackVersion || null) &&
    existing.timeline === (input.timeline || null);

  if (!sameRequest) throw new CreateInquiryError("IDEMPOTENCY_KEY_REUSED");
}

/**
 * Creates the inquiry, its initial buyer message, routing transition and audit
 * event in one serializable transaction. The buyer ID must come from the
 * authenticated server-side principal, never directly from request payload.
 */
export async function createInquiry(
  db: PrismaClient,
  authenticatedBuyerId: string,
  untrustedInput: unknown,
): Promise<InquiryResult> {
  const buyerId = z.string().uuid().safeParse(authenticatedBuyerId);
  const parsed = createInquiryInputSchema.safeParse(untrustedInput);
  if (!buyerId.success || !parsed.success) throw new CreateInquiryError("INVALID_INPUT");

  const input = parsed.data;
  const now = new Date();

  const findExisting = async (client: PrismaClient | Prisma.TransactionClient) => {
    if (!input.idempotencyKey) return null;

    return client.inquiry.findUnique({
      where: {
        buyerId_idempotencyKey: {
          buyerId: buyerId.data,
          idempotencyKey: input.idempotencyKey,
        },
      },
      include: inquiryResultInclude,
    });
  };

  const toResult = (inquiry: {
    id: string;
    status: InquiryStatus;
    createdAt: Date;
  }, created: boolean): InquiryResult => ({
    id: inquiry.id,
    status: inquiry.status,
    createdAt: inquiry.createdAt,
    created,
  });

  try {
    return await db.$transaction(async (tx) => {
      // Account status is checked before idempotent replay as well as creation.
      // A suspended/closed buyer must not retrieve prior inquiry data by replaying
      // a previously valid idempotency key.
      const buyer = await tx.user.findUnique({ where: { id: buyerId.data } });
      if (!buyer || buyer.status !== "ACTIVE") {
        throw new CreateInquiryError("BUYER_UNAVAILABLE");
      }

      const existing = await findExisting(tx);
      if (existing) {
        assertSameIdempotentRequest(existing, input);
        return toResult(existing, false);
      }

      const listing = await tx.listing.findUnique({
        where: { slug: input.listingSlug },
        include: {
          category: true,
          product: {
            include: {
              creatorProfile: {
                include: { user: true },
              },
            },
          },
          currentPublishedRevision: {
            include: { productVersion: true },
          },
        },
      });

      if (
        !listing ||
        listing.status !== "PUBLISHED" ||
        !listing.acceptsInquiries ||
        listing.suspendedAt !== null ||
        !listing.category.isActive ||
        !listing.currentPublishedRevision ||
        listing.currentPublishedRevision.status !== "APPROVED"
      ) {
        throw new CreateInquiryError("LISTING_UNAVAILABLE");
      }

      const creatorProfile = listing.product.creatorProfile;
      const creator = creatorProfile.user;

      if (creator.id === buyer.id) {
        throw new CreateInquiryError("SELF_INQUIRY");
      }

      if (creator.status !== "ACTIVE" || creatorProfile.status !== "ACTIVE") {
        throw new CreateInquiryError("CREATOR_UNAVAILABLE");
      }

      const activeCreatorGrants = await tx.capabilityGrant.findMany({
        where: {
          userId: creator.id,
          capability: {
            in: [
              "CREATOR_MANAGE_OWN_LISTING",
              "CREATOR_RESPOND_TO_ROUTED_INQUIRY",
            ],
          },
          revokedAt: null,
          AND: [{
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: now } },
            ],
          }],
          OR: [
            { scopeType: "PLATFORM", scopeId: null },
            { scopeType: "CREATOR_PROFILE", scopeId: creatorProfile.id },
            { scopeType: "LISTING", scopeId: listing.id },
          ],
        },
        select: { capability: true },
      });

      const grantedCapabilities = new Set(activeCreatorGrants.map((grant) => grant.capability));
      const creatorCanRespond =
        grantedCapabilities.has("CREATOR_MANAGE_OWN_LISTING") &&
        grantedCapabilities.has("CREATOR_RESPOND_TO_ROUTED_INQUIRY");

      const transition = decideInquiryTransition(
        {
          id: "new-inquiry",
          buyerId: buyer.id,
          routedCreatorId: creator.id,
          assignedSupportId: null,
          status: "SUBMITTED",
          listingAcceptsInquiries: listing.acceptsInquiries && listing.status === "PUBLISHED",
          creatorCanRespond,
        },
        {
          actor: { id: "system", type: "SYSTEM" },
          action: "ROUTE_TO_CREATOR",
          expectedStatus: "SUBMITTED",
        },
      );

      if (!transition.allowed) {
        throw new CreateInquiryError(
          transition.code === "LISTING_UNAVAILABLE" || transition.code === "ROUTING_UNAVAILABLE"
            ? "CREATOR_UNAVAILABLE"
            : "LISTING_UNAVAILABLE",
        );
      }

      const inquiry = await tx.inquiry.create({
        data: {
          buyerId: buyer.id,
          listingId: listing.id,
          listingRevisionId: listing.currentPublishedRevision.id,
          routedCreatorUserId: creator.id,
          status: transition.nextStatus,
          buyerDisplayNameSnapshot: buyer.displayName?.trim() || "Buyer",
          productNameSnapshot: listing.product.name,
          productVersionSnapshot: listing.currentPublishedRevision.productVersion?.versionLabel ?? null,
          intendedUse: input.intendedUse || null,
          stackVersion: input.stackVersion || null,
          timeline: input.timeline || null,
          idempotencyKey: input.idempotencyKey,
          messages: {
            create: {
              authorUserId: buyer.id,
              authorType: "BUYER",
              body: input.message,
            },
          },
          transitions: {
            create: {
              fromStatus: "SUBMITTED",
              toStatus: transition.nextStatus,
              action: "ROUTE_TO_CREATOR",
              actorType: "SYSTEM",
            },
          },
        },
        include: inquiryResultInclude,
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: buyer.id,
          action: "INQUIRY_CREATED",
          resourceType: "INQUIRY",
          resourceId: inquiry.id,
          metadata: {
            listingId: listing.id,
            listingRevisionId: listing.currentPublishedRevision.id,
            routedCreatorUserId: creator.id,
          },
        },
      });

      return toResult(inquiry, true);
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  } catch (error) {
    if (input.idempotencyKey && isUniqueConstraintError(error)) {
      // A concurrent request may have won the unique-key race. Re-check account
      // status outside the rolled-back transaction before returning its result.
      const buyer = await db.user.findUnique({
        where: { id: buyerId.data },
        select: { status: true },
      });
      if (!buyer || buyer.status !== "ACTIVE") {
        throw new CreateInquiryError("BUYER_UNAVAILABLE");
      }

      const existing = await findExisting(db);
      if (existing) {
        assertSameIdempotentRequest(existing, input);
        return toResult(existing, false);
      }
    }

    throw error;
  }
}
