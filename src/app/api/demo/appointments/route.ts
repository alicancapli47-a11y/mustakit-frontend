import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/chatbot/store";
import { Appointment } from "@/types/chatbot";

export async function POST(req: Request) {
  const body = await req.json();
  const store = readStore();
  const prop = store.properties.find((p) => p.id === body.propertyId);

  const appt: Appointment = {
    id: `appt-${Date.now()}`,
    leadId: body.leadId || "",
    leadName: body.leadName || "Müşteri",
    leadPhone: body.leadPhone || "-",
    propertyId: prop?.id || "",
    propertyTitle: prop?.title || body.propertyTitle || "Portföy Gösterimi",
    propertyCode: prop?.code || "ÖZEL",
    dateText: body.dateText || "Yarın",
    timeText: body.timeText || "14:00",
    advisorName: body.advisorName || store.settings.advisorName,
    status: "Onaylandı",
    notes: body.notes || "",
    createdAt: new Date().toISOString(),
  };

  store.appointments.unshift(appt);
  writeStore(store);
  return NextResponse.json({ appointment: appt, store });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const { id, status } = body;
  const store = readStore();
  const appt = store.appointments.find((a) => a.id === id);
  if (!appt) {
    return NextResponse.json({ error: "Randevu bulunamadı" }, { status: 404 });
  }
  if (status) appt.status = status;
  writeStore(store);
  return NextResponse.json({ appointment: appt, store });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const store = readStore();
  store.appointments = store.appointments.filter((a) => a.id !== id);
  writeStore(store);
  return NextResponse.json({ store });
}

