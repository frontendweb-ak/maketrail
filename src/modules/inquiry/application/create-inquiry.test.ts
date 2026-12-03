import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { createInquiry, CreateInquiryError } from "./create-inquiry";

const unusedDatabase = {} as PrismaClient;

describe("createInquiry input boundary", () => {
  it("rejects a buyer identity that is not a server-authenticated UUID", async () => {
    await expect(
      createInquiry(unusedDatabase, "buyer-from-request", {
        listingSlug: "approved-listing",
        message: "I need more information",
      }),
    ).rejects.toMatchObject({
      code: "INVALID_INPUT",
    });
  });

  it("rejects an empty initial question before accessing persistence", async () => {
    await expect(
      createInquiry(unusedDatabase, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        listingSlug: "approved-listing",
        message: "   ",
      }),
    ).rejects.toBeInstanceOf(CreateInquiryError);
  });

  it("rejects fields outside the approved inquiry contract", async () => {
    await expect(
      createInquiry(unusedDatabase, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        listingSlug: "approved-listing",
        message: "Please contact me at buyer@example.test",
        budget: 5000,
        phone: "+910000000000",
      }),
    ).rejects.toMatchObject({
      code: "INVALID_INPUT",
    });
  });
});


describe("createInquiry idempotency authorization", () => {
  it("does not replay an existing inquiry for a suspended buyer", async () => {
    const tx = {
      user: {
        findUnique: vi.fn().mockResolvedValue({ status: "SUSPENDED" }),
      },
      inquiry: {
        findUnique: vi.fn(),
      },
    };

    const db = {
      $transaction: vi.fn(async (callback: (client: typeof tx) => Promise<unknown>) =>
        callback(tx),
      ),
    } as unknown as PrismaClient;

    await expect(
      createInquiry(db, "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10", {
        listingSlug: "approved-listing",
        message: "I need more information",
        idempotencyKey: "retry-key-123",
      }),
    ).rejects.toMatchObject({
      code: "BUYER_UNAVAILABLE",
    });

    expect(tx.user.findUnique).toHaveBeenCalledOnce();
    expect(tx.inquiry.findUnique).not.toHaveBeenCalled();
  });
});
