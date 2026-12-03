import type { PrismaClient } from "@prisma/client";
import type { Principal } from "../domain/authorization";
import {
  resolvePrincipal,
  type VerifiedExternalIdentity,
} from "./resolve-principal";

/**
 * Server-side session adapter contract.
 *
 * Implementations must read the session from a server-controlled transport
 * (normally an HttpOnly, Secure, SameSite cookie), validate its integrity,
 * expiry and revocation, and return identity claims only after verification.
 * Never implement this contract using request-body, query-string, or
 * client-controlled role/capability values.
 *
 * This contract deliberately contains no provider SDK or cookie parsing.
 */
export interface VerifiedSessionReader {
  readVerifiedIdentity(): Promise<VerifiedExternalIdentity | null>;
}

/**
 * Creates the application boundary used by server routes/actions.
 *
 * A request handler calls getPrincipal() and passes the returned principal
 * into application use cases. The concrete session reader is supplied by
 * the selected identity-provider adapter; no provider is selected here.
 */
export function createRequestPrincipalProvider(
  db: PrismaClient,
  sessions: VerifiedSessionReader,
): { getPrincipal: () => Promise<Principal> } {
  return {
    async getPrincipal() {
      const identity = await sessions.readVerifiedIdentity();
      return resolvePrincipal(db, identity);
    },
  };
}
