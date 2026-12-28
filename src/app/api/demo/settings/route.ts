import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/chatbot/store";

export async function PUT(req: Request) {
  const body = await req.json();
  const store = readStore();
  store.settings = {
    ...store.settings,
    ...body,
  };
  writeStore(store);
  return NextResponse.json({ settings: store.settings, store });
}

