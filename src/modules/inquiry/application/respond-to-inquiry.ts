import { Prisma, type InquiryStatus, type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { decideInquiryTransition } from "../domain/inquiry";

const respondSchema = z.object({
  inquiryId: z.string().uuid(),
  expectedStatus: z.enum(["AWAITING_CREATOR"]),
  action: z.enum(["CREATOR_REPLY", "CREATOR_REQUEST_CLARIFICATION"]),
  message: z.string().trim().min(1).max(10_000),
}).strict();

export class RespondToInquiryError extends Error {
  constructor(
    public readonly code:
      | "INVALID_INPUT"
      | "CREATOR_UNAVAILABLE"
      | "RESPONSE_PERMISSION_REQUIRED"
      | "INQUIRY_NOT_FOUND"
      | "INQUIRY_NOT_ASSIGNED"
      | "INQUIRY_NOT_RESPONDABLE"
      | "INQUIRY_STATE_CONFLICT",
  ) {
    super(code);
    this.name = "RespondToInquiryError";
  }
}

/**
 * Creator response is an authenticated, transactional inquiry transition.
 * The actor ID comes from the verified server principal, never the payload.
 */
export async function respondToInquiry(
  db: PrismaClient,
  authenticatedCreatorUserId: string,
  untrustedInput: unknown,
): Promise<{ inquiryId: string; status: InquiryStatus; messageId: string; createdAt: Date }> {
  const creatorId = z.string().uuid().safeParse(authenticatedCreatorUserId);
  const parsed = respondSchema.safeParse(untrustedInput);
  if (!creatorId.success || !parsed.success) {
    throw new RespondToInquiryError("INVALID_INPUT");
  }

  return db.$transaction(async (tx) => {
    const creator = await tx.user.findUnique({
      where: { id: creatorId.data },
      select: {
        id: true,
        status: true,
        creatorProfile: { select: { id: true, status: true } },
      },
    });
    if (
      !creator ||
      creator.status !== "ACTIVE" ||
      !creator.creatorProfile ||
      creator.creatorProfile.status !== "ACTIVE"
    ) {
      throw new RespondToInquiryError("CREATOR_UNAVAILABLE");
    }

    const inquiry = await tx.inquiry.findUnique({
      where: { id: parsed.data.inquiryId },
      include: {
        listing: {
          select: {
            id: true,
            acceptsInquiries: true,
            status: true,
            product: {
              select: {
                creatorProfile: { select: { id: true, userId: true, status: true } },
              },
            },
          },
        },
      },
    });
    if (!inquiry) throw new RespondToInquiryError("INQUIRY_NOT_FOUND");
    if (
      inquiry.routedCreatorUserId !== creator.id ||
      inquiry.listing.product.creatorProfile.userId !== creator.id ||
      inquiry.listing.product.creatorProfile.id !== creator.creatorProfile.id
    ) {
      throw new RespondToInquiryError("INQUIRY_NOT_ASSIGNED");
    }

    const now = new Date();
    const grant = await tx.capabilityGrant.findFirst({
      where: {
        userId: creator.id,
        capability: "CREATOR_RESPOND_TO_ROUTED_INQUIRY",
        revokedAt: null,
        AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }],
        OR: [
          { scopeType: "PLATFORM", scopeId: null },
          { scopeType: "CREATOR_PROFILE", scopeId: creator.creatorProfile.id },
          { scopeType: "LISTING", scopeId: inquiry.listing.id },
          { scopeType: "INQUIRY", scopeId: inquiry.id },
        ],
      },
      select: { id: true },
    });
    if (!grant) throw new RespondToInquiryError("RESPONSE_PERMISSION_REQUIRED");

    const decision = decideInquiryTransition(
      {
        id: inquiry.id,
        buyerId: inquiry.buyerId,
        routedCreatorId: inquiry.routedCreatorUserId,
        assignedSupportId: inquiry.assignedSupportUserId,
        status: inquiry.status,
        listingAcceptsInquiries:
          inquiry.listing.acceptsInquiries && inquiry.listing.status === "PUBLISHED",
        creatorCanRespond: true,
      },
      {
        actor: { id: creator.id, type: "CREATOR" },
        action: parsed.data.action,
        expectedStatus: parsed.data.expectedStatus,
      },
    );

    if (!decision.allowed) {
      throw new RespondToInquiryError(
        decision.code === "STALE_STATE" || decision.code === "TERMINAL_STATE"
          ? "INQUIRY_STATE_CONFLICT"
          : "INQUIRY_NOT_RESPONDABLE",
      );
    }

    const updated = await tx.inquiry.updateMany({
      where: {
        id: inquiry.id,
        status: parsed.data.expectedStatus,
        routedCreatorUserId: creator.id,
      },
      data: { status: decision.nextStatus },
    });
    if (updated.count !== 1) throw new RespondToInquiryError("INQUIRY_STATE_CONFLICT");

    const createdAt = new Date();
    const message = await tx.inquiryMessage.create({
      data: {
        inquiryId: inquiry.id,
        authorUserId: creator.id,
        authorType: "CREATOR",
        body: parsed.data.message,
        createdAt,
      },
      select: { id: true },
    });

    await tx.inquiryTransition.create({
      data: {
        inquiryId: inquiry.id,
        fromStatus: inquiry.status,
        toStatus: decision.nextStatus,
        action: parsed.data.action,
        actorUserId: creator.id,
        actorType: "CREATOR",
        createdAt,
      },
    });

    await tx.auditEvent.create({
      data: {
        actorUserId: creator.id,
        action: "INQUIRY_CREATOR_RESPONDED",
        resourceType: "INQUIRY",
        resourceId: inquiry.id,
        metadata: {
          messageId: message.id,
          action: parsed.data.action,
          fromStatus: inquiry.status,
          toStatus: decision.nextStatus,
        },
      },
    });

    return {
      inquiryId: inquiry.id,
      status: decision.nextStatus,
      messageId: message.id,
      createdAt,
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
}
