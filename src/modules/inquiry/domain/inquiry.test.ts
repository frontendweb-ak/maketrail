import { describe, expect, it } from "vitest";
import { decideInquiryTransition, type InquirySnapshot } from "./inquiry";

const baseInquiry: InquirySnapshot = {
  id: "inq_1",
  buyerId: "buyer_1",
  routedCreatorId: "creator_1",
  assignedSupportId: "support_1",
  status: "AWAITING_CREATOR",
  listingAcceptsInquiries: true,
  creatorCanRespond: true,
};

describe("decideInquiryTransition", () => {
  it("moves a routed creator response to awaiting buyer", () => {
    expect(decideInquiryTransition(baseInquiry, {
      actor: { id: "creator_1", type: "CREATOR" },
      action: "CREATOR_REPLY",
      expectedStatus: "AWAITING_CREATOR",
    })).toEqual({ allowed: true, nextStatus: "AWAITING_BUYER" });
  });

  it("denies a creator who is not the current routed creator", () => {
    expect(decideInquiryTransition(baseInquiry, {
      actor: { id: "creator_2", type: "CREATOR" },
      action: "CREATOR_REPLY",
      expectedStatus: "AWAITING_CREATOR",
    })).toEqual({ allowed: false, code: "ACTOR_NOT_AUTHORIZED" });
  });

  it("rejects stale transitions", () => {
    expect(decideInquiryTransition(baseInquiry, {
      actor: { id: "creator_1", type: "CREATOR" },
      action: "CREATOR_REPLY",
      expectedStatus: "AWAITING_BUYER",
    })).toEqual({ allowed: false, code: "STALE_STATE" });
  });

  it("requires a safe reason for creator decline", () => {
    expect(decideInquiryTransition(baseInquiry, {
      actor: { id: "creator_1", type: "CREATOR" },
      action: "CREATOR_DECLINE",
      expectedStatus: "AWAITING_CREATOR",
    })).toEqual({ allowed: false, code: "REASON_REQUIRED" });
  });

  it("closes on creator decline with a reason", () => {
    expect(decideInquiryTransition(baseInquiry, {
      actor: { id: "creator_1", type: "CREATOR" },
      action: "CREATOR_DECLINE",
      expectedStatus: "AWAITING_CREATOR",
      reason: "Outside supported scope",
    })).toEqual({ allowed: true, nextStatus: "CLOSED" });
  });

  it("denies creator actions after the current creator capability is revoked", () => {
    expect(decideInquiryTransition({ ...baseInquiry, creatorCanRespond: false }, {
      actor: { id: "creator_1", type: "CREATOR" },
      action: "CREATOR_DECLINE",
      expectedStatus: "AWAITING_CREATOR",
      reason: "Outside supported scope",
    })).toEqual({ allowed: false, code: "ACTOR_NOT_AUTHORIZED" });
  });

  it("withdrawn inquiries cannot be reopened", () => {
    expect(decideInquiryTransition({ ...baseInquiry, status: "WITHDRAWN" }, {
      actor: { id: "support_1", type: "SUPPORT" },
      action: "SUPPORT_REOPEN",
      expectedStatus: "WITHDRAWN",
      reason: "Reopen request",
    })).toEqual({ allowed: false, code: "TERMINAL_STATE" });
  });

  it("routes a buyer reply to operator review when creator/listing authority is no longer valid", () => {
    expect(decideInquiryTransition({ ...baseInquiry, status: "AWAITING_BUYER", listingAcceptsInquiries: false }, {
      actor: { id: "buyer_1", type: "BUYER" },
      action: "BUYER_REPLY",
      expectedStatus: "AWAITING_BUYER",
    })).toEqual({ allowed: true, nextStatus: "NEEDS_OPERATOR_REVIEW" });
  });
});
