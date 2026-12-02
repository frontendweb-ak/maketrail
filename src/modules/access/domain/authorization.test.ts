import { describe, expect, it } from "vitest";
import {
  canPublishListing,
  canReadBuyerContact,
  canReadInquiry,
  canReviewListing,
  type ListingAccessResource,
  type Principal,
} from "./authorization";

const buyer: Principal = { userId: "buyer_1", roles: ["BUYER"], capabilities: [] };
const creator: Principal = {
  userId: "creator_1",
  roles: ["CREATOR"],
  capabilities: ["creator.respond_to_routed_inquiry"],
};
const reviewer: Principal = {
  userId: "reviewer_1",
  roles: ["REVIEWER"],
  capabilities: ["reviewer.review_assigned_submission"],
};
const publisher: Principal = {
  userId: "publisher_1",
  roles: ["PUBLISHER"],
  capabilities: ["publisher.publish_approved_revision"],
};

const listing: ListingAccessResource = {
  creatorId: "creator_1",
  assignedReviewerId: "reviewer_1",
  currentRevisionId: "rev_1",
  reviewableRevisionId: "rev_1",
  approvedRevisionId: "rev_1",
  suspended: false,
};

describe("resource authorization", () => {
  it("allows a buyer to read only their own inquiry", () => {
    expect(canReadInquiry(buyer, {
      buyerId: "buyer_1",
      routedCreatorId: "creator_1",
      assignedSupportId: null,
    })).toBe(true);
    expect(canReadInquiry(buyer, {
      buyerId: "buyer_2",
      routedCreatorId: "creator_1",
      assignedSupportId: null,
    })).toBe(false);
  });

  it("allows only the current routed creator with the capability to read", () => {
    expect(canReadInquiry(creator, {
      buyerId: "buyer_1",
      routedCreatorId: "creator_1",
      assignedSupportId: null,
    })).toBe(true);
  });

  it("does not expose buyer contact data to a creator", () => {
    expect(canReadBuyerContact(creator, "buyer_1")).toBe(false);
    expect(canReadBuyerContact(buyer, "buyer_1")).toBe(true);
  });

  it("requires assigned reviewer, no conflict and explicit review capability", () => {
    expect(canReviewListing(reviewer, listing, false)).toBe(true);
    expect(canReviewListing(reviewer, listing, true)).toBe(false);
    expect(canReviewListing({ ...reviewer, userId: "reviewer_2" }, listing, false)).toBe(false);
  });

  it("publishes only the exact approved revision with a separate publisher capability", () => {
    expect(canPublishListing(publisher, listing, false)).toBe(true);
    expect(canPublishListing(reviewer, listing, false)).toBe(false);
    expect(canPublishListing(publisher, { ...listing, currentRevisionId: "rev_2" }, false)).toBe(false);
    expect(canPublishListing(publisher, { ...listing, suspended: true }, false)).toBe(false);
  });
});
