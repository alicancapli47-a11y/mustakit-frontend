import { NextResponse } from "next/server";
import { readOykuStore, writeOykuStore } from "@/lib/oyku/store";

export async function PATCH(req: Request) {
  const body = await req.json();
  const { id, status, handoffActive } = body;
  const store = readOykuStore();
  const lead = store.leads.find((l) => l.id === id);
  if (!lead) {
    return NextResponse.json({ error: "Aday bulunamadı" }, { status: 404 });
  }
  if (status) lead.status = status;
  if (typeof handoffActive === "boolean") lead.handoffActive = handoffActive;
  lead.updatedAt = new Date().toISOString();
  writeOykuStore(store);
  return NextResponse.json({ lead, store });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const store = readOykuStore();
  store.leads = store.leads.filter((l) => l.id !== id);
  writeOykuStore(store);
  return NextResponse.json({ store });
}
