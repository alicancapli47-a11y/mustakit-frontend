import { NextResponse } from "next/server";
import { readStore, resetStore } from "@/lib/chatbot/store";

export async function GET() {
  const store = readStore();
  return NextResponse.json(store);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body?.action === "reset") {
    const fresh = resetStore();
    return NextResponse.json(fresh);
  }
  return NextResponse.json({ error: "Geçersiz işlem" }, { status: 400 });
}

