import { NextResponse } from "next/server";
import { getLatestYields } from "@/lib/providers/yields";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getLatestYields();
  return NextResponse.json(data);
}
