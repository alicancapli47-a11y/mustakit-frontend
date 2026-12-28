import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/chatbot/store";
import { Property } from "@/types/chatbot";

const ACCENTS = [
  "from-emerald-600 to-teal-800",
  "from-blue-600 to-indigo-900",
  "from-slate-700 to-slate-900",
  "from-amber-600 to-orange-800",
  "from-violet-600 to-purple-900",
  "from-cyan-600 to-sky-900",
];

export async function POST(req: Request) {
  const body = await req.json();
  const store = readStore();

  const nextCodeNum = 101 + store.properties.length + Math.floor(Math.random() * 10);
  const newProp: Property = {
    id: `prop-${Date.now()}`,
    code: body.code?.trim() || `IST-${nextCodeNum}`,
    title: body.title?.trim() || "Yeni Portföy İlanı",
    type: body.type === "Kiralık" ? "Kiralık" : "Satılık",
    category: body.category || "Daire",
    city: body.city?.trim() || store.settings.city || "İstanbul",
    district: body.district?.trim() || "Kadıköy",
    neighborhood: body.neighborhood?.trim() || "Merkez",
    rooms: body.rooms?.trim() || "3+1",
    areaSqm: Number(body.areaSqm) || 120,
    floor: body.floor?.trim() || "3 / 6",
    buildingAge: Number(body.buildingAge) || 2,
    price: Number(body.price) || 9500000,
    creditEligible: Boolean(body.creditEligible),
    citizenshipEligible: Boolean(body.citizenshipEligible),
    monthlyRentEstimate: body.monthlyRentEstimate
      ? Number(body.monthlyRentEstimate)
      : undefined,
    features: Array.isArray(body.features)
      ? body.features
      : typeof body.features === "string"
        ? body.features
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : ["Kapalı Otopark", "Merkezi Konum"],
    description:
      body.description?.trim() ||
      "AI asistan tarafından müşterilere sunulmaya hazır aktif portföy.",
    status: "Aktif",
    advisorName: body.advisorName?.trim() || store.settings.advisorName,
    accentColor: ACCENTS[store.properties.length % ACCENTS.length],
  };

  store.properties.unshift(newProp);
  writeStore(store);
  return NextResponse.json({ property: newProp, store });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const { id, status, price } = body;
  const store = readStore();
  const prop = store.properties.find((p) => p.id === id);
  if (!prop) {
    return NextResponse.json({ error: "İlan bulunamadı" }, { status: 404 });
  }
  if (status) prop.status = status;
  if (price !== undefined) prop.price = Number(price);
  writeStore(store);
  return NextResponse.json({ property: prop, store });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const store = readStore();
  store.properties = store.properties.filter((p) => p.id !== id);
  writeStore(store);
  return NextResponse.json({ store });
}

