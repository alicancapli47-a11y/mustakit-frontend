import { NextResponse } from "next/server";
import { readOykuStore, writeOykuStore } from "@/lib/oyku/store";
import { ArtCourse } from "@/types/oyku";

const ACCENTS = [
  "from-rose-600 to-pink-800",
  "from-indigo-700 to-slate-900",
  "from-amber-600 to-orange-800",
  "from-teal-600 to-emerald-800",
  "from-purple-700 to-fuchsia-900",
];

export async function POST(req: Request) {
  const body = await req.json();
  const store = readOykuStore();
  const nextNum = 101 + store.courses.length + Math.floor(Math.random() * 10);

  const course: ArtCourse = {
    id: `course-${Date.now()}`,
    code: body.code?.trim() || `OS-${nextNum}`,
    title: body.title?.trim() || "Yeni Sanat Programı",
    category: body.category || "Müzik",
    ageGroup: body.ageGroup?.trim() || "6 Yaş ve Üzeri",
    levels:
      Array.isArray(body.levels) && body.levels.length > 0
        ? body.levels
        : ["Başlangıç (Sıfırdan)", "Orta Seviye"],
    format: body.format?.trim() || "Birebir veya Küçük Grup",
    schedule: body.schedule?.trim() || "Hafta içi & Hafta sonu",
    certification: body.certification?.trim() || "Katılım & Seviye Sertifikası",
    branches: ["İstanbul (Üsküdar)", "Edirne Merkez"],
    trialAvailable: true,
    highlights:
      typeof body.highlights === "string"
        ? body.highlights
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : ["Ücretsiz Tanışma Dersi", "Seviyeye Özel Müfredat"],
    description:
      body.description?.trim() ||
      "AI asistan tarafından öğrenci ve velilere anında önerilmeye hazır program.",
    status: "Kayıt Açık",
    instructor: body.instructor?.trim() || "Bölüm Eğitmenleri",
    accentColor: ACCENTS[store.courses.length % ACCENTS.length],
  };

  store.courses.unshift(course);
  writeOykuStore(store);
  return NextResponse.json({ course, store });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const { id, status } = body;
  const store = readOykuStore();
  const course = store.courses.find((c) => c.id === id);
  if (!course) {
    return NextResponse.json({ error: "Ders bulunamadı" }, { status: 404 });
  }
  if (status) course.status = status;
  writeOykuStore(store);
  return NextResponse.json({ course, store });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const store = readOykuStore();
  store.courses = store.courses.filter((c) => c.id !== id);
  writeOykuStore(store);
  return NextResponse.json({ store });
}
