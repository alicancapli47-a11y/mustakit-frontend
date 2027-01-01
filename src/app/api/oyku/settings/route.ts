import { NextResponse } from "next/server";
import { readOykuStore, writeOykuStore } from "@/lib/oyku/store";

export async function PUT(req: Request) {
  const body = await req.json();
  const store = readOykuStore();
  store.settings = { ...store.settings, ...body };
  writeOykuStore(store);
  return NextResponse.json({ settings: store.settings, store });
}
