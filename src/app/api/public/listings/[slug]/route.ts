import { NextResponse } from "next/server";
import { prisma } from "@/infra/database/prisma";
import {
  getPublicListingBySlug,
  PublicListingQueryError,
} from "@/modules/listing/application/public-listings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const listing = await getPublicListingBySlug(prisma, slug);

    if (!listing) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "This product is unavailable." } },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json({ listing }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof PublicListingQueryError) {
      return NextResponse.json(
        { error: { code: error.code, message: "The product reference is invalid." } },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "The product is temporarily unavailable." } },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
