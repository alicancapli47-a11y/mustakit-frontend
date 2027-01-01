import { NextResponse } from "next/server";
import { readOykuStore, resetOykuStore } from "@/lib/oyku/store";

export async function GET() {
  return NextResponse.json(readOykuStore());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body?.action === "reset") {
    return NextResponse.json(resetOykuStore());
  }
  return NextResponse.json({ error: "Geçersiz işlem" }, { status: 400 });
}
