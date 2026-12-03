import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infra/database/prisma";
import {
  listPublicListings,
  PublicListingQueryError,
} from "@/modules/listing/application/public-listings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const rawLimit = params.get("limit");
  const input = {
    ...(params.has("q") ? { q: params.get("q") } : {}),
    ...(params.has("category") ? { categorySlug: params.get("category") } : {}),
    ...(params.has("technology") ? { technology: params.get("technology") } : {}),
    ...(rawLimit !== null ? { limit: Number(rawLimit) } : {}),
    ...(params.has("after") ? { afterListingId: params.get("after") } : {}),
  };

  try {
    const result = await listPublicListings(prisma, input);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof PublicListingQueryError) {
      return NextResponse.json(
        { error: { code: error.code, message: "The catalog query is invalid." } },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "The catalog is temporarily unavailable." } },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
