import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@prisma/client";
import {
  getDeveloperToolsSubmissionMissingFields,
  getRevisionSubmissionBlocker,
  submitListing,
} from "./submit-listing";

const completeContent = {
  summary: "A reliable API testing toolkit",
  problemUseCase: "Test APIs without repetitive manual work",
  audience: "Backend and platform developers",
  description: "A detailed product description.",
  technologyTags: ["TypeScript", "API"],
  supportedEnvironments: ["Node.js 22", "Linux"],
  licenseName: "MIT",
  licenseUrl: "https://opensource.org/license/mit",
  priceModel: "FREE",
  deliveryMethod: "Download from the creator's official release page",
  supportScope: "Community support through the project issue tracker",
  maintenanceStatus: "Actively maintained",
};

describe("revision submission eligibility", () => {
  it("allows the first revision when it is the latest", () => {
    expect(getRevisionSubmissionBlocker({
      revisionId: "revision-1",
      revisionNumber: 1,
      latestRevisionId: "revision-1",
    })).toBeNull();
  });

  it("blocks a stale draft revision", () => {
    expect(getRevisionSubmissionBlocker({
      revisionId: "revision-1",
      revisionNumber: 1,
      latestRevisionId: "revision-2",
    })).toBe("REVISION_NOT_LATEST");
  });

  it("allows resubmission only after the immediately previous revision requested changes", () => {
    expect(getRevisionSubmissionBlocker({
      revisionId: "revision-2",
      revisionNumber: 2,
      latestRevisionId: "revision-2",
      previousRevisionStatus: "CHANGES_REQUESTED",
      previousSubmissionStatus: "CHANGES_REQUESTED",
    })).toBeNull();

    expect(getRevisionSubmissionBlocker({
      revisionId: "revision-2",
      revisionNumber: 2,
      latestRevisionId: "revision-2",
      previousRevisionStatus: "APPROVED",
      previousSubmissionStatus: "APPROVED",
    })).toBe("RESUBMISSION_NOT_ELIGIBLE");
  });
});

describe("Developer Tools listing submission readiness", () => {
  it("accepts a complete listing with a matching version", () => {
    expect(
      getDeveloperToolsSubmissionMissingFields(completeContent, true),
    ).toEqual([]);
  });

  it("returns field-level blockers for an incomplete listing", () => {
    expect(
      getDeveloperToolsSubmissionMissingFields(
        { ...completeContent, licenseUrl: "", technologyTags: [], priceModel: undefined },
        false,
      ),
    ).toEqual(
      expect.arrayContaining(["licenseUrl", "technologyTags", "priceModel", "versionLabel"]),
    );
  });

  it("requires amount and currency only for fixed-price listings", () => {
    expect(
      getDeveloperToolsSubmissionMissingFields(
        { ...completeContent, priceModel: "FIXED_PRICE" },
        true,
      ),
    ).toEqual(expect.arrayContaining(["priceAmount", "currency"]));

    expect(
      getDeveloperToolsSubmissionMissingFields(
        { ...completeContent, priceModel: "QUOTE_REQUIRED" },
        true,
      ),
    ).toEqual([]);
  });

  it("rejects an invalid principal and unapproved fields before persistence", async () => {
    const transaction = vi.fn();
    const db = { $transaction: transaction } as unknown as PrismaClient;

    await expect(
      submitListing(db, "not-a-user", {
        listingId: "7f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        revisionId: "2f2d8c7a-4c31-4c25-9a1d-7d1f1f6a9c10",
        expectedUpdatedAt: "2026-12-03T10:00:00.000Z",
        rightsDeclarationAccepted: true,
        creatorTermsAccepted: true,
        status: "PUBLISHED",
      }),
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });

    expect(transaction).not.toHaveBeenCalled();
  });
});
