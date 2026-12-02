export const INQUIRY_STATUSES = [
  "SUBMITTED",
  "AWAITING_CREATOR",
  "AWAITING_BUYER",
  "NEEDS_OPERATOR_REVIEW",
  "CLOSED",
  "WITHDRAWN",
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export type InquiryActorType = "BUYER" | "CREATOR" | "SUPPORT" | "SYSTEM";

export type InquiryAction =
  | "ROUTE_TO_CREATOR"
  | "ROUTE_TO_OPERATOR"
  | "CREATOR_REPLY"
  | "CREATOR_REQUEST_CLARIFICATION"
  | "CREATOR_DECLINE"
  | "BUYER_REPLY"
  | "BUYER_CLOSE"
  | "BUYER_WITHDRAW"
  | "SUPPORT_ROUTE_TO_CREATOR"
  | "SUPPORT_ROUTE_TO_BUYER"
  | "SUPPORT_CLOSE"
  | "SUPPORT_REOPEN";

export interface InquiryActor {
  id: string;
  type: InquiryActorType;
}

export interface InquirySnapshot {
  id: string;
  buyerId: string;
  routedCreatorId: string | null;
  assignedSupportId: string | null;
  status: InquiryStatus;
  listingAcceptsInquiries: boolean;
  creatorCanRespond: boolean;
}

export interface InquiryTransitionCommand {
  actor: InquiryActor;
  action: InquiryAction;
  expectedStatus: InquiryStatus;
  reason?: string;
}

export type TransitionDecision =
  | { allowed: true; nextStatus: InquiryStatus }
  | {
      allowed: false;
      code:
        | "STALE_STATE"
        | "ACTOR_NOT_AUTHORIZED"
        | "LISTING_UNAVAILABLE"
        | "ROUTING_UNAVAILABLE"
        | "REASON_REQUIRED"
        | "TERMINAL_STATE";
    };

const deny = (code: Extract<TransitionDecision, { allowed: false }>["code"]): TransitionDecision => ({
  allowed: false,
  code,
});

const allow = (nextStatus: InquiryStatus): TransitionDecision => ({ allowed: true, nextStatus });

/**
 * Pure policy function. Persistence, transaction boundaries, audit writes and
 * notification delivery belong to the application layer, not this domain rule.
 */
export function decideInquiryTransition(
  inquiry: InquirySnapshot,
  command: InquiryTransitionCommand,
): TransitionDecision {
  const { actor, action, expectedStatus, reason } = command;

  if (expectedStatus !== inquiry.status) return deny("STALE_STATE");

  if (inquiry.status === "WITHDRAWN") return deny("TERMINAL_STATE");

  switch (action) {
    case "ROUTE_TO_CREATOR":
      if (actor.type !== "SYSTEM" || inquiry.status !== "SUBMITTED") {
        return deny("ACTOR_NOT_AUTHORIZED");
      }
      if (!inquiry.listingAcceptsInquiries || !inquiry.creatorCanRespond) return deny("LISTING_UNAVAILABLE");
      if (!inquiry.routedCreatorId) return deny("ROUTING_UNAVAILABLE");
      return allow("AWAITING_CREATOR");

    case "ROUTE_TO_OPERATOR":
      if (actor.type !== "SYSTEM" || inquiry.status !== "SUBMITTED") {
        return deny("ACTOR_NOT_AUTHORIZED");
      }
      return allow("NEEDS_OPERATOR_REVIEW");

    case "CREATOR_REPLY":
    case "CREATOR_REQUEST_CLARIFICATION":
      if (
        actor.type !== "CREATOR" ||
        actor.id !== inquiry.routedCreatorId ||
        inquiry.status !== "AWAITING_CREATOR" ||
        !inquiry.creatorCanRespond
      ) return deny("ACTOR_NOT_AUTHORIZED");
      return allow("AWAITING_BUYER");

    case "CREATOR_DECLINE":
      if (
        actor.type !== "CREATOR" ||
        actor.id !== inquiry.routedCreatorId ||
        inquiry.status !== "AWAITING_CREATOR" ||
        !inquiry.creatorCanRespond
      ) return deny("ACTOR_NOT_AUTHORIZED");
      if (!reason?.trim()) return deny("REASON_REQUIRED");
      return allow("CLOSED");

    case "BUYER_REPLY":
      if (
        actor.type !== "BUYER" ||
        actor.id !== inquiry.buyerId ||
        inquiry.status !== "AWAITING_BUYER"
      ) return deny("ACTOR_NOT_AUTHORIZED");
      if (!inquiry.listingAcceptsInquiries || !inquiry.creatorCanRespond || !inquiry.routedCreatorId) {
        return allow("NEEDS_OPERATOR_REVIEW");
      }
      return allow("AWAITING_CREATOR");

    case "BUYER_CLOSE":
      if (
        actor.type !== "BUYER" ||
        actor.id !== inquiry.buyerId ||
        !["AWAITING_CREATOR", "AWAITING_BUYER"].includes(inquiry.status)
      ) return deny("ACTOR_NOT_AUTHORIZED");
      if (!reason?.trim()) return deny("REASON_REQUIRED");
      return allow("CLOSED");

    case "BUYER_WITHDRAW":
      if (
        actor.type !== "BUYER" ||
        actor.id !== inquiry.buyerId ||
        !["SUBMITTED", "AWAITING_CREATOR", "AWAITING_BUYER", "NEEDS_OPERATOR_REVIEW"].includes(inquiry.status)
      ) return deny("ACTOR_NOT_AUTHORIZED");
      return allow("WITHDRAWN");

    case "SUPPORT_ROUTE_TO_CREATOR":
      if (
        actor.type !== "SUPPORT" ||
        actor.id !== inquiry.assignedSupportId ||
        inquiry.status !== "NEEDS_OPERATOR_REVIEW"
      ) return deny("ACTOR_NOT_AUTHORIZED");
      if (!inquiry.listingAcceptsInquiries || !inquiry.creatorCanRespond) return deny("LISTING_UNAVAILABLE");
      if (!inquiry.routedCreatorId) return deny("ROUTING_UNAVAILABLE");
      return allow("AWAITING_CREATOR");

    case "SUPPORT_ROUTE_TO_BUYER":
      if (
        actor.type !== "SUPPORT" ||
        actor.id !== inquiry.assignedSupportId ||
        inquiry.status !== "NEEDS_OPERATOR_REVIEW"
      ) return deny("ACTOR_NOT_AUTHORIZED");
      return allow("AWAITING_BUYER");

    case "SUPPORT_CLOSE":
      if (
        actor.type !== "SUPPORT" ||
        actor.id !== inquiry.assignedSupportId ||
        !["NEEDS_OPERATOR_REVIEW", "AWAITING_CREATOR", "AWAITING_BUYER"].includes(inquiry.status)
      ) return deny("ACTOR_NOT_AUTHORIZED");
      if (!reason?.trim()) return deny("REASON_REQUIRED");
      return allow("CLOSED");

    case "SUPPORT_REOPEN":
      if (
        actor.type !== "SUPPORT" ||
        actor.id !== inquiry.assignedSupportId ||
        inquiry.status !== "CLOSED"
      ) return deny("ACTOR_NOT_AUTHORIZED");
      if (!reason?.trim()) return deny("REASON_REQUIRED");
      return allow("NEEDS_OPERATOR_REVIEW");
  }
}
