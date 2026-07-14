import { NextResponse } from "next/server";
import { getEurUsdQuote } from "@/lib/providers/fx";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getEurUsdQuote();
  return NextResponse.json(data);
}
