export type PrincipalKind = "VISITOR" | "BUYER" | "CREATOR" | "REVIEWER" | "PUBLISHER" | "SUPPORT" | "ADMIN";

export interface Principal {
  userId: string | null;
  kind: PrincipalKind;
  capabilities: readonly string[];
}

export interface InquiryAccessResource {
  buyerId: string;
  routedCreatorId: string | null;
  assignedSupportId: string | null;
}

export interface ListingAccessResource {
  creatorId: string;
  assignedReviewerId: string | null;
  currentRevisionId: string;
  approvedRevisionId: string | null;
  suspended: boolean;
}

const hasCapability = (principal: Principal, capability: string): boolean =>
  principal.capabilities.includes(capability);

export function canReadInquiry(principal: Principal, inquiry: InquiryAccessResource): boolean {
  if (!principal.userId) return false;

  if (principal.kind === "BUYER") return principal.userId === inquiry.buyerId;

  if (principal.kind === "CREATOR") {
    return (
      principal.userId === inquiry.routedCreatorId &&
      hasCapability(principal, "creator.respond_to_routed_inquiry")
    );
  }

  if (principal.kind === "SUPPORT") {
    return (
      principal.userId === inquiry.assignedSupportId &&
      hasCapability(principal, "support.handle_assigned_case")
    );
  }

  return false;
}

export function canReadBuyerContact(principal: Principal, buyerId: string): boolean {
  // Contact data is never disclosed to creators/reviewers/publishers.
  // Buyer can access their own account data; support needs a separately
  // authorized, purpose-bound access path which is not part of this baseline.
  return principal.kind === "BUYER" && principal.userId === buyerId;
}

export function canReviewListing(
  principal: Principal,
  listing: ListingAccessResource,
  hasConflict: boolean,
): boolean {
  return (
    principal.kind === "REVIEWER" &&
    principal.userId !== null &&
    principal.userId === listing.assignedReviewerId &&
    principal.userId !== listing.creatorId &&
    !hasConflict &&
    hasCapability(principal, "reviewer.review_assigned_submission")
  );
}

export function canPublishListing(
  principal: Principal,
  listing: ListingAccessResource,
  hasConflict: boolean,
): boolean {
  return (
    principal.kind === "PUBLISHER" &&
    principal.userId !== null &&
    principal.userId !== listing.creatorId &&
    !hasConflict &&
    !listing.suspended &&
    listing.approvedRevisionId !== null &&
    listing.approvedRevisionId === listing.currentRevisionId &&
    hasCapability(principal, "publisher.publish_approved_revision")
  );
}
