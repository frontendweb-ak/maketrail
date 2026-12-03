import { describe, expect, it } from "vitest";
import {
  canCreateInquiry,
  canPublishListing,
  canReadBuyerContact,
  canReadPublicListing,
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

const publicListing = {
  creatorId: "creator_1",
  publishedRevisionId: "rev_1",
  creatorCapabilityActive: true,
  acceptsInquiries: true,
  suspended: false,
};

describe("resource authorization", () => {
  it("exposes only published, non-suspended listings", () => {
    expect(canReadPublicListing(publicListing)).toBe(true);
    expect(canReadPublicListing({ ...publicListing, publishedRevisionId: null })).toBe(false);
    expect(canReadPublicListing({ ...publicListing, suspended: true })).toBe(false);
  });

  it("allows authenticated buyers to inquire only about another eligible creator's listing", () => {
    expect(canCreateInquiry(buyer, publicListing)).toBe(true);
    expect(canCreateInquiry(buyer, { ...publicListing, acceptsInquiries: false })).toBe(false);
    expect(canCreateInquiry(buyer, { ...publicListing, creatorCapabilityActive: false })).toBe(false);
    expect(canCreateInquiry(buyer, { ...publicListing, creatorId: "buyer_1" })).toBe(false);
    expect(canCreateInquiry({ ...buyer, roles: [] }, publicListing)).toBe(false);
  });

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
    expect(canReadInquiry(
      { userId: "creator_1", roles: [], capabilities: [] },
      {
        buyerId: "buyer_1",
        routedCreatorId: "creator_1",
        assignedSupportId: null,
        creatorRespondCapabilityGranted: true,
      },
    )).toBe(true);
  });

  it("does not expose buyer contact data to a creator", () => {
    expect(canReadBuyerContact(creator, "buyer_1")).toBe(false);
    expect(canReadBuyerContact(buyer, "buyer_1")).toBe(true);
  });

  it("requires assigned reviewer, reviewable revision and no conflict", () => {
    expect(canReviewListing(reviewer, listing, false)).toBe(true);
    expect(canReviewListing(reviewer, { ...listing, reviewableRevisionId: null }, false)).toBe(false);
    expect(canReviewListing(reviewer, listing, true)).toBe(false);
    expect(canReviewListing({ ...reviewer, userId: "reviewer_2" }, listing, false)).toBe(false);
  });

  it("honors an explicitly verified listing-scoped reviewer grant without global role elevation", () => {
    expect(canReviewListing(
      { userId: "reviewer_1", roles: ["BUYER"], capabilities: [] },
      { ...listing, reviewerCapabilityGranted: true },
      false,
    )).toBe(true);
    expect(canReviewListing(
      { userId: "reviewer_1", roles: ["BUYER"], capabilities: [] },
      listing,
      false,
    )).toBe(false);
  });

  it("allows a multi-role operator to access only the currently assigned support case", () => {
    const multiRole: Principal = {
      userId: "support_1",
      roles: ["CREATOR", "SUPPORT"],
      capabilities: ["creator.respond_to_routed_inquiry", "support.handle_assigned_case"],
    };
    expect(canReadInquiry(multiRole, {
      buyerId: "buyer_1",
      routedCreatorId: "creator_1",
      assignedSupportId: "support_1",
    })).toBe(true);
    expect(canReadInquiry(
      { userId: "support_1", roles: ["BUYER"], capabilities: [] },
      {
        buyerId: "buyer_1",
        routedCreatorId: "creator_1",
        assignedSupportId: "support_1",
        supportHandleCapabilityGranted: true,
      },
    )).toBe(true);
  });

  it("publishes only the exact approved revision with a separate publisher capability", () => {
    expect(canPublishListing(publisher, listing, false)).toBe(true);
    expect(canPublishListing(reviewer, listing, false)).toBe(false);
    expect(canPublishListing(publisher, { ...listing, currentRevisionId: "rev_2" }, false)).toBe(false);
    expect(canPublishListing(publisher, { ...listing, suspended: true }, false)).toBe(false);
  });

  it("honors a verified listing-scoped publisher grant without global role elevation", () => {
    expect(canPublishListing(
      { userId: "publisher_1", roles: ["BUYER"], capabilities: [] },
      { ...listing, publisherCapabilityGranted: true },
      false,
    )).toBe(true);
  });
});
