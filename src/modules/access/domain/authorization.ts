export type PrincipalKind = "VISITOR" | "BUYER" | "CREATOR" | "REVIEWER" | "PUBLISHER" | "SUPPORT" | "ADMIN";

export interface Principal {
  userId: string | null;
  roles: readonly PrincipalKind[];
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
  reviewableRevisionId: string | null;
  approvedRevisionId: string | null;
  suspended: boolean;
}

export interface PublicListingAccessResource {
  creatorId: string;
  publishedRevisionId: string | null;
  creatorCapabilityActive: boolean;
  acceptsInquiries: boolean;
  suspended: boolean;
}

const hasRole = (principal: Principal, role: PrincipalKind): boolean => principal.roles.includes(role);

const hasCapability = (principal: Principal, capability: string): boolean =>
  principal.capabilities.includes(capability);

export function canReadInquiry(principal: Principal, inquiry: InquiryAccessResource): boolean {
  if (!principal.userId) return false;

  if (hasRole(principal, "BUYER") && principal.userId === inquiry.buyerId) return true;

  if (
    hasRole(principal, "CREATOR") &&
    principal.userId === inquiry.routedCreatorId &&
    hasCapability(principal, "creator.respond_to_routed_inquiry")
  ) return true;

  if (
    hasRole(principal, "SUPPORT") &&
    principal.userId === inquiry.assignedSupportId &&
    hasCapability(principal, "support.handle_assigned_case")
  ) return true;

  return false;
}

export function canReadBuyerContact(principal: Principal, buyerId: string): boolean {
  // Contact data is never disclosed to creators/reviewers/publishers.
  // Buyer can access their own account data; support needs a separately
  // authorized, purpose-bound access path which is not part of this baseline.
  return hasRole(principal, "BUYER") && principal.userId === buyerId;
}

export function canReviewListing(
  principal: Principal,
  listing: ListingAccessResource,
  hasConflict: boolean,
): boolean {
  return (
    hasRole(principal, "REVIEWER") &&
    principal.userId !== null &&
    principal.userId === listing.assignedReviewerId &&
    listing.reviewableRevisionId !== null &&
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
    hasRole(principal, "PUBLISHER") &&
    principal.userId !== null &&
    principal.userId !== listing.creatorId &&
    !hasConflict &&
    !listing.suspended &&
    listing.approvedRevisionId !== null &&
    listing.approvedRevisionId === listing.currentRevisionId &&
    hasCapability(principal, "publisher.publish_approved_revision")
  );
}

export function canReadPublicListing(listing: PublicListingAccessResource): boolean {
  return listing.publishedRevisionId !== null && !listing.suspended;
}

export function canCreateInquiry(
  principal: Principal,
  listing: PublicListingAccessResource,
): boolean {
  return (
    hasRole(principal, "BUYER") &&
    principal.userId !== null &&
    principal.userId !== listing.creatorId &&
    listing.publishedRevisionId !== null &&
    listing.creatorCapabilityActive &&
    listing.acceptsInquiries &&
    !listing.suspended
  );
}
