import type { PrismaClient } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRequestPrincipalProvider } from "./request-principal";

const findUnique = vi.fn();
const readVerifiedIdentity = vi.fn();
const db = {
  externalIdentity: { findUnique },
} as unknown as PrismaClient;

describe("createRequestPrincipalProvider", () => {
  beforeEach(() => {
    findUnique.mockReset();
    readVerifiedIdentity.mockReset();
  });

  it("resolves the principal from the verified session identity", async () => {
    readVerifiedIdentity.mockResolvedValue({
      issuer: "https://identity.example",
      subject: "subject-1",
    });
    findUnique.mockResolvedValue({
      user: { id: "user-1", status: "ACTIVE", grantsReceived: [] },
    });

    const provider = createRequestPrincipalProvider(db, { readVerifiedIdentity });
    await expect(provider.getPrincipal()).resolves.toEqual({
      userId: "user-1",
      roles: ["BUYER"],
      capabilities: [],
    });
    expect(readVerifiedIdentity).toHaveBeenCalledOnce();
    expect(findUnique).toHaveBeenCalledOnce();
  });

  it("returns visitor when no verified session exists", async () => {
    readVerifiedIdentity.mockResolvedValue(null);
    const provider = createRequestPrincipalProvider(db, { readVerifiedIdentity });

    await expect(provider.getPrincipal()).resolves.toEqual({
      userId: null,
      roles: ["VISITOR"],
      capabilities: [],
    });
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("does not swallow session verification failures", async () => {
    readVerifiedIdentity.mockRejectedValue(new Error("session verification failed"));
    const provider = createRequestPrincipalProvider(db, { readVerifiedIdentity });

    await expect(provider.getPrincipal()).rejects.toThrow("session verification failed");
    expect(findUnique).not.toHaveBeenCalled();
  });
});
