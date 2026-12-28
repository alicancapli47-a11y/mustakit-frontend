import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/chatbot/store";

export async function PATCH(req: Request) {
  const body = await req.json();
  const { id, status, handoffActive, name, phone } = body;
  if (!id) {
    return NextResponse.json({ error: "Lead ID gerekli" }, { status: 400 });
  }

  const store = readStore();
  const lead = store.leads.find((l) => l.id === id);
  if (!lead) {
    return NextResponse.json({ error: "Lead bulunamadı" }, { status: 404 });
  }

  if (status) lead.status = status;
  if (typeof handoffActive === "boolean") lead.handoffActive = handoffActive;
  if (name) lead.name = name;
  if (phone) lead.phone = phone;
  lead.updatedAt = new Date().toISOString();

  writeStore(store);
  return NextResponse.json({ lead, store });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Lead ID gerekli" }, { status: 400 });
  }

  const store = readStore();
  store.leads = store.leads.filter((l) => l.id !== id);
  writeStore(store);
  return NextResponse.json({ store });
}

