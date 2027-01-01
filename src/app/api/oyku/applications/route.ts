import { NextResponse } from "next/server";
import { readOykuStore, writeOykuStore } from "@/lib/oyku/store";

export async function PATCH(req: Request) {
  const body = await req.json();
  const { id, status } = body;
  const store = readOykuStore();
  const app = store.applications.find((a) => a.id === id);
  if (!app) {
    return NextResponse.json({ error: "Başvuru bulunamadı" }, { status: 404 });
  }
  if (status) app.status = status;
  writeOykuStore(store);
  return NextResponse.json({ application: app, store });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const store = readOykuStore();
  store.applications = store.applications.filter((a) => a.id !== id);
  writeOykuStore(store);
  return NextResponse.json({ store });
}
