import type { PrismaClient } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { respondToInquiry, RespondToInquiryError } from "./respond-to-inquiry";

const tx = {
  user: { findUnique: vi.fn() },
  inquiry: { findUnique: vi.fn(), updateMany: vi.fn() },
  capabilityGrant: { findMany: vi.fn() },
  inquiryMessage: { create: vi.fn() },
  inquiryTransition: { create: vi.fn() },
  auditEvent: { create: vi.fn() },
};
const db = {
  $transaction: vi.fn(async (callback: (client: typeof tx) => unknown) => callback(tx)),
} as unknown as PrismaClient;

const creatorId = "10000000-0000-4000-8000-000000000001";
const inquiryId = "20000000-0000-4000-8000-000000000002";
const profileId = "30000000-0000-4000-8000-000000000003";
const listingId = "50000000-0000-4000-8000-000000000005";

function setup() {
  tx.user.findUnique.mockResolvedValue({
    id: creatorId,
    status: "ACTIVE",
    creatorProfile: { id: profileId, status: "ACTIVE" },
  });
  tx.inquiry.findUnique.mockResolvedValue({
    id: inquiryId,
    buyerId: "40000000-0000-4000-8000-000000000004",
    routedCreatorUserId: creatorId,
    assignedSupportUserId: null,
    status: "AWAITING_CREATOR",
    listing: {
      id: listingId,
      acceptsInquiries: true,
      status: "PUBLISHED",
      product: { creatorProfile: { id: profileId, userId: creatorId, status: "ACTIVE" } },
    },
  });
  tx.capabilityGrant.findMany.mockResolvedValue([{ capability: "CREATOR_RESPOND_TO_ROUTED_INQUIRY" }]);
  tx.inquiry.updateMany.mockResolvedValue({ count: 1 });
  tx.inquiryMessage.create.mockResolvedValue({ id: "message-1" });
  tx.inquiryTransition.create.mockResolvedValue({});
  tx.auditEvent.create.mockResolvedValue({});
}

describe("respondToInquiry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setup();
  });

  const input = {
    inquiryId,
    expectedStatus: "AWAITING_CREATOR",
    action: "CREATOR_REPLY",
    message: "The integration supports your stated runtime.",
  };

  it("records the response, transition and audit atomically", async () => {
    const result = await respondToInquiry(db, creatorId, input);
    expect(result).toMatchObject({
      inquiryId,
      status: "AWAITING_BUYER",
      messageId: "message-1",
    });
    expect(tx.inquiry.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: inquiryId, status: "AWAITING_CREATOR", routedCreatorUserId: creatorId },
      data: { status: "AWAITING_BUYER" },
    }));
    expect(tx.inquiryMessage.create).toHaveBeenCalledOnce();
    expect(tx.inquiryTransition.create).toHaveBeenCalledOnce();
    expect(tx.auditEvent.create).toHaveBeenCalledOnce();
  });

  it("limits response authorization to active grants for the exact creator and resource scopes", async () => {
    await respondToInquiry(db, creatorId, input);

    expect(tx.capabilityGrant.findMany).toHaveBeenCalledOnce();
    const query = tx.capabilityGrant.findMany.mock.calls[0]![0];
    expect(query.where).toMatchObject({
      userId: creatorId,
      capability: { in: ["CREATOR_RESPOND_TO_ROUTED_INQUIRY"] },
      revokedAt: null,
      OR: [
        { scopeType: "PLATFORM", scopeId: null },
        { scopeType: "CREATOR_PROFILE", scopeId: profileId },
        { scopeType: "LISTING", scopeId: listingId },
        { scopeType: "INQUIRY", scopeId: inquiryId },
      ],
    });
    expect(query.where.AND).toHaveLength(1);
    expect(query.where.AND[0]?.OR[0]).toEqual({ expiresAt: null });
    expect(query.where.AND[0]?.OR[1]?.expiresAt?.gt).toBeInstanceOf(Date);
    expect(query.select).toEqual({
      capability: true,
      scopeType: true,
      scopeId: true,
    });
  });

  it("rejects a creator who is not routed to the inquiry", async () => {
    tx.inquiry.findUnique.mockResolvedValue({
      id: inquiryId,
      buyerId: "40000000-0000-4000-8000-000000000004",
      routedCreatorUserId: "60000000-0000-4000-8000-000000000006",
      assignedSupportUserId: null,
      status: "AWAITING_CREATOR",
      listing: {
        id: listingId,
        acceptsInquiries: true,
        status: "PUBLISHED",
        product: { creatorProfile: { id: profileId, userId: creatorId, status: "ACTIVE" } },
      },
    });
    await expect(respondToInquiry(db, creatorId, input)).rejects.toMatchObject({
      code: "INQUIRY_NOT_ASSIGNED",
    });
    expect(tx.inquiryMessage.create).not.toHaveBeenCalled();
  });

  it("requires an active response capability grant", async () => {
    tx.capabilityGrant.findMany.mockResolvedValue([]);
    await expect(respondToInquiry(db, creatorId, input)).rejects.toBeInstanceOf(
      RespondToInquiryError,
    );
    expect(tx.inquiryMessage.create).not.toHaveBeenCalled();
  });

  it("rejects stale inquiry state without creating a message", async () => {
    tx.inquiry.findUnique.mockResolvedValue({
      id: inquiryId,
      buyerId: "40000000-0000-4000-8000-000000000004",
      routedCreatorUserId: creatorId,
      assignedSupportUserId: null,
      status: "CLOSED",
      listing: {
        id: listingId,
        acceptsInquiries: false,
        status: "UNPUBLISHED",
        product: { creatorProfile: { id: profileId, userId: creatorId, status: "ACTIVE" } },
      },
    });
    await expect(respondToInquiry(db, creatorId, input)).rejects.toMatchObject({
      code: "INQUIRY_STATE_CONFLICT",
    });
    expect(tx.inquiryMessage.create).not.toHaveBeenCalled();
  });
});
