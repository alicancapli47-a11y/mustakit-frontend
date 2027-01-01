"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bot,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Flame,
  Globe,
  GraduationCap,
  Headphones,
  KeyRound,
  MapPin,
  MessageCircle,
  MessageSquare,
  MessageSquareText,
  Music,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Send,
  Settings,
  Snowflake,
  Sparkles,
  Sun,
  Target,
  Trash2,
  User,
  UserCheck,
  Users,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import {
  AcademySettings,
  ApplicationStatus,
  ArtCourse,
  ChatChannel,
  CourseCategory,
  CourseStatus,
  LeadTemperature,
  OykuStore,
  StudentLeadStatus,
} from "@/types/oyku";
import { formatClock, formatRelative } from "@/lib/chatbot/format";

type TabId = "simulator" | "crm" | "courses" | "applications" | "settings";

const SCENARIOS = [
  {
    label: "Çocuk Piyano & ABRSM (8 Yaş)",
    badge: "🎹",
    prompt:
      "Merhaba, 8 yaşındaki kızım için Üsküdar şubenizde sıfırdan piyano dersi arıyoruz. ABRSM sertifikası veriyor musunuz?",
  },
  {
    label: "Klasik Bale (5 Yaş Vaganova)",
    badge: "🩰",
    prompt:
      "Selam, 5 yaşındaki kızım için klasik bale başlangıç sınıfınız var mı? Hangi günler ve nasıl başvurabiliriz?",
  },
  {
    label: "Güzel Sanatlar & Konservatuvar",
    badge: "🎓",
    prompt:
      "İyi günler, 14 yaşındayım ve Güzel Sanatlar Lisesi yetenek sınavına hazırlanmak istiyorum. Seviye belirleme nasıl yapılıyor?",
  },
  {
    label: "Yetişkin Gitar & Akşam Dersi",
    badge: "🎸",
    prompt:
      "Merhaba, yetişkinim ve iş çıkışı sıfırdan gitar dersi almak istiyorum. Edirne Merkez şubesinde akşam saatleri uygun mu?",
  },
];

const PIPELINE_STATUSES: StudentLeadStatus[] = [
  "Yeni Talep",
  "Seviye Belirlendi",
  "Deneme Dersi Planlandı",
  "Kayıt Tamamlandı",
];

function renderBoldText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold text-slate-900">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export default function OykuSanatDemoPage() {
  const [store, setStore] = useState<OykuStore | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("simulator");
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [channelMode, setChannelMode] = useState<ChatChannel>("WhatsApp");
  const [inputText, setInputText] = useState("");
  const [advisorText, setAdvisorText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);

  // CRM filters
  const [filterTemp, setFilterTemp] = useState<"Tümü" | LeadTemperature>("Tümü");
  const [selectedCrmId, setSelectedCrmId] = useState<string | null>(null);

  // Course modal
  const [filterCat, setFilterCat] = useState<"Tümü" | CourseCategory>("Tümü");
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: "",
    category: "Müzik" as CourseCategory,
    ageGroup: "7 Yaş ve Üzeri",
    format: "Birebir Özel Ders",
    schedule: "Hafta içi & Hafta sonu",
    certification: "MEB & ABRSM Sertifika",
    highlights: "Ücretsiz Tanışma Dersi, Seviyeye Özel Müfredat",
    description: "",
  });

  // Settings form
  const [settingsForm, setSettingsForm] = useState<AcademySettings | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const loadState = useCallback(async () => {
    const res = await fetch("/api/oyku/state", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as OykuStore;
      setStore(data);
      setSettingsForm(data.settings);
      setSelectedCrmId((prev) => prev || data.leads[0]?.id || null);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const activeLead = store?.leads.find((l) => l.id === activeLeadId) || null;
  const messages = activeLead?.messages ?? (store
    ? [
        {
          id: "oyku-welcome",
          role: "assistant" as const,
          content: store.settings.welcomeMessage,
          timestamp: new Date().toISOString(),
          quickReplies: [
            "8 yaşındaki kızım için başlangıç piyano (Üsküdar)",
            "5 yaş için klasik bale ve saatleri",
            "Güzel Sanatlar Lisesine hazırlık başvurusu",
          ],
        },
      ]
    : []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  const sendMessage = async (params: {
    leadId?: string;
    message: string;
    sender?: "user" | "advisor";
  }) => {
    setIsSending(true);
    setFallbackNote(null);
    try {
      const res = await fetch("/api/oyku/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: params.leadId,
          message: params.message,
          channel: channelMode,
          sender: params.sender || "user",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setStore(data.store);
        setActiveLeadId(data.lead.id);
        if (data.fallbackNote) setFallbackNote(data.fallbackNote);
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleHandoff = async (id: string, handoffActive: boolean) => {
    const res = await fetch("/api/oyku/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, handoffActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleLeadStatus = async (id: string, status: StudentLeadStatus) => {
    const res = await fetch("/api/oyku/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) setStore((await res.json()).store);
  };

  const handleDeleteLead = async (id: string) => {
    const res = await fetch(`/api/oyku/leads?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
      if (activeLeadId === id) setActiveLeadId(null);
    }
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.title.trim()) return;
    const res = await fetch("/api/oyku/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(courseForm),
    });
    if (res.ok) {
      setStore((await res.json()).store);
      setShowCourseModal(false);
      setCourseForm({ ...courseForm, title: "", description: "" });
    }
  };

  const handleCourseStatus = async (id: string, status: CourseStatus) => {
    const res = await fetch("/api/oyku/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) setStore((await res.json()).store);
  };

  const handleDeleteCourse = async (id: string) => {
    const res = await fetch(`/api/oyku/courses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setStore((await res.json()).store);
  };

  const handleApplicationStatus = async (id: string, status: ApplicationStatus) => {
    const res = await fetch("/api/oyku/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) setStore((await res.json()).store);
  };

  const handleDeleteApplication = async (id: string) => {
    const res = await fetch(`/api/oyku/applications?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) setStore((await res.json()).store);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    const res = await fetch("/api/oyku/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
      setSettingsForm(data.settings);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    }
  };

  const handleResetDemo = async () => {
    const res = await fetch("/api/oyku/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    if (res.ok) {
      const fresh = (await res.json()) as OykuStore;
      setStore(fresh);
      setSettingsForm(fresh.settings);
      setActiveLeadId(null);
      setFallbackNote(null);
    }
  };

  if (!store || !settingsForm) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F2]">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-md border border-[#EAE0D7]">
          <Sparkles className="h-5 w-5 animate-spin text-[#F26419]" />
          <span className="text-sm font-semibold text-slate-700">
            Öykü Sanat Merkezi AI Asistan Demosu yükleniyor...
          </span>
        </div>
      </div>
    );
  }

  const hotCount = store.leads.filter((l) => l.temperature === "Sıcak").length;
  const activeAppsCount = store.applications.filter((a) => a.status !== "İptal").length;
  const isWhatsApp = channelMode === "WhatsApp";
  const score = activeLead?.score ?? 0;
  const temp = activeLead?.temperature ?? "Soğuk";
  const matchedCourses = (activeLead?.matchedCourseIds || [])
    .map((id) => store.courses.find((c) => c.id === id))
    .filter((c): c is ArtCourse => Boolean(c));
  const leadApps = activeLead
    ? store.applications.filter((a) => a.leadId === activeLead.id)
    : [];

  const tempStyle =
    temp === "Sıcak"
      ? {
          badge: "bg-orange-100 text-orange-800 border-orange-200",
          bar: "bg-gradient-to-r from-[#F26419] to-rose-600",
          icon: Flame,
          label: "Sıcak Aday (Kayıt Olasılığı Yüksek)",
        }
      : temp === "Ilık"
        ? {
            badge: "bg-amber-100 text-amber-800 border-amber-200",
            bar: "bg-gradient-to-r from-amber-400 to-orange-500",
            icon: Sun,
            label: "Ilık Aday (Program İnceliyor)",
          }
        : {
            badge: "bg-sky-100 text-sky-800 border-sky-200",
            bar: "bg-gradient-to-r from-sky-400 to-indigo-500",
            icon: Snowflake,
            label: "Keşif Aşamasında",
          };
  const TempIcon = tempStyle.icon;

  const filteredLeads =
    filterTemp === "Tümü"
      ? store.leads
      : store.leads.filter((l) => l.temperature === filterTemp);
  const selectedCrmLead =
    store.leads.find((l) => l.id === selectedCrmId) || filteredLeads[0] || null;

  const filteredCourses =
    filterCat === "Tümü"
      ? store.courses
      : store.courses.filter((c) => c.category === filterCat);

  const embedSnippet = `<script src="https://www.mustakit.com/widget.js" data-client="oyku-sanat-merkezi" data-lang="tr" async></script>`;

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    tone?: string;
  }> = [
    {
      id: "simulator",
      label: "Canlı AI Demo",
      icon: MessageSquareText,
      badge: "CANLI",
      tone: "bg-rose-500/20 text-rose-200",
    },
    {
      id: "crm",
      label: "Aday & Kayıt CRM",
      icon: Users,
      badge: hotCount > 0 ? `🔥 ${hotCount}` : store.leads.length,
      tone: "bg-orange-500/25 text-orange-200",
    },
    {
      id: "courses",
      label: "Ders Kataloğu",
      icon: BookOpen,
      badge: store.courses.length,
      tone: "bg-white/10 text-white/80",
    },
    {
      id: "applications",
      label: "Deneme Dersleri",
      icon: CalendarDays,
      badge: activeAppsCount,
      tone: "bg-amber-500/25 text-amber-200",
    },
    {
      id: "settings",
      label: "AI & Kurum Ayarları",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F2]">
      {/* Müstakit Top Switcher Bar */}
      <div className="bg-[#181412] text-white border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-semibold text-white/90 hover:text-[#FF8A3D] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-[#F26419] fill-[#F26419]" />
              Müstakit.com Ana Sayfa
            </span>
          </Link>
          <span className="hidden md:inline text-white/25">|</span>
          <Link
            href="/chatbot-demo"
            className="hidden md:inline text-white/65 hover:text-white transition"
          >
            🏠 Gayrimenkul AI Demosu
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-white/65">
            Öykü Sanat Merkezi İçin Özel AI Eğitim &amp; Başvuru Demosu
          </span>
          <Link
            href="/#iletisim"
            className="rounded-lg bg-[#F26419] px-3 py-1 font-bold text-white hover:bg-[#D4510A] transition"
          >
            Kurumunuza Kuralım →
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Artistic Plum / Charcoal Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 bg-[#1F1219] text-rose-50 flex flex-col">
          <div className="flex items-center justify-between lg:block p-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F26419] to-rose-600 text-white shadow-lg shadow-rose-900/40">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight text-white">
                  Öykü<span className="text-[#FF8A3D]">Sanat AI</span>
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-rose-200/70">
                  by Müstakit
                </div>
              </div>
            </div>

            <div className="mt-0 lg:mt-4 rounded-xl bg-white/5 border border-white/10 px-3 py-2 hidden sm:block">
              <div className="text-[10px] uppercase tracking-wider text-rose-200/60">
                Aktif Sanat Kurumu
              </div>
              <div className="truncate text-xs font-semibold text-white mt-0.5">
                {store.settings.academyName}
              </div>
              <div className="truncate text-[10px] text-rose-200/70">
                {store.settings.branchesText}
              </div>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto p-3 flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-[#F26419] to-rose-600 text-white shadow-md"
                      : "text-rose-100/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active ? "bg-white/20 text-white" : item.tone
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block p-4 border-t border-white/10">
            <div className="rounded-xl bg-gradient-to-br from-[#F26419]/25 to-rose-950/60 border border-[#F26419]/30 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FF9B61]">
                <Music className="h-3.5 w-3.5" />
                Neden Öykü Sanat AI?
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-rose-100/80">
                Velilerin ders, yaş, seviye ve ABRSM/MEB sertifika sorularına 7/24
                anında yanıt verir; ücretsiz deneme dersi randevusunu otomatik alır.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {/* TAB 1: LIVE SIMULATOR */}
            {activeTab === "simulator" && (
              <div className="space-y-4">
                {/* Scenario Pitch Bar */}
                <div className="rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF3ED] text-[#F26419]">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <div>
                        <h1 className="text-sm font-bold text-slate-900">
                          Öykü Sanat Merkezi — 7/24 AI Ders, Seviye &amp; Başvuru Asistanı
                        </h1>
                        <p className="text-xs text-slate-500">
                          Soldan veli veya öğrenci gibi sorun; sağda yapay zekanın branş, yaş,
                          seviye ve deneme dersi başvurusunu nasıl otomatik işlediğini izleyin.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveLeadId(null)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Yeni Temiz Sohbet
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {SCENARIOS.map((sc) => (
                      <button
                        key={sc.label}
                        disabled={isSending}
                        onClick={() => {
                          setActiveLeadId(null);
                          sendMessage({ leadId: undefined, message: sc.prompt });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE0D7] bg-[#FAF6F2] px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-[#F26419] hover:bg-[#FFF3ED] hover:text-[#D4510A] disabled:opacity-50"
                      >
                        <span>{sc.badge}</span>
                        <span>{sc.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Split View */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* LEFT: Customer Chat */}
                  <div className="lg:col-span-6 flex flex-col">
                    <div className="mb-2.5 flex items-center justify-between">
                      <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
                        <button
                          onClick={() => setChannelMode("WhatsApp")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            channelMode === "WhatsApp"
                              ? "bg-[#075E54] text-white shadow-sm"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp Business
                        </button>
                        <button
                          onClick={() => setChannelMode("Web Widget")}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            channelMode === "Web Widget"
                              ? "bg-[#1F1219] text-white shadow-sm"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <Globe className="h-3.5 w-3.5" />
                          Web Sitesi Widget
                        </button>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3ED] px-2.5 py-1 text-[11px] font-medium text-[#D4510A] border border-[#F26419]/25">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#F26419] animate-pulse" />
                        {store.settings.aiProvider === "demo"
                          ? "Akıllı Demo Motoru"
                          : store.settings.aiProvider === "gemini"
                            ? "Gemini AI Aktif"
                            : "OpenAI Aktif"}
                      </span>
                    </div>

                    <div
                      className={`flex h-[620px] flex-col overflow-hidden rounded-2xl border shadow-lg ${
                        isWhatsApp
                          ? "border-emerald-900/20 bg-[#efeae2]"
                          : "border-[#EAE0D7] bg-white"
                      }`}
                    >
                      {/* Chat Header */}
                      <div
                        className={`flex items-center justify-between px-4 py-3 text-white ${
                          isWhatsApp
                            ? "bg-[#075E54]"
                            : "bg-gradient-to-r from-[#1F1219] via-[#3A192A] to-[#F26419]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15 font-bold text-white ring-2 ring-white/25">
                            <Palette className="h-5 w-5" />
                            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#075E54]" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold">
                                {store.settings.academyName}
                              </span>
                              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[#075E54]">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                            </div>
                            <p className="text-[11px] text-white/80">
                              {activeLead?.handoffActive
                                ? `Canlı Koordinatör: ${store.settings.coordinatorName}`
                                : "7/24 AI Eğitim & Başvuru Danışmanı"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right text-[11px] text-white/75 hidden sm:block">
                          <div>{isWhatsApp ? "Resmi İşletme Hesabı" : "oykusanat.com Destek"}</div>
                          <div className="font-mono text-[10px] opacity-80">
                            {store.settings.phone}
                          </div>
                        </div>
                      </div>

                      {fallbackNote && (
                        <div className="bg-amber-50 border-b border-amber-200 px-3 py-1.5 text-[11px] text-amber-800">
                          ℹ️ {fallbackNote}
                        </div>
                      )}

                      {activeLead?.handoffActive && (
                        <div className="bg-indigo-50 border-b border-indigo-200 px-3 py-1.5 text-[11px] font-medium text-indigo-800 flex items-center justify-between">
                          <span>🎧 Canlı Koordinatör Devrede — AI duraklatıldı</span>
                          <span className="text-[10px] text-indigo-600">Sağ alttan yanıt verin</span>
                        </div>
                      )}

                      {/* Messages */}
                      <div
                        className={`flex-1 space-y-3 overflow-y-auto p-4 ${
                          isWhatsApp ? "whatsapp-wallpaper" : "bg-[#FAF6F2]"
                        }`}
                      >
                        <div className="mx-auto w-fit rounded-full bg-white/85 px-3 py-1 text-[10px] font-medium text-slate-500 shadow-sm">
                          Bugün • Ders, Seviye &amp; Başvuru AI Asistanı Aktif
                        </div>

                        {messages.map((msg) => {
                          const isUser = msg.role === "user";
                          const isAdvisor = msg.role === "advisor";
                          const recCourses = (msg.recommendedCourseIds || [])
                            .map((id) => store.courses.find((c) => c.id === id))
                            .filter((c): c is ArtCourse => Boolean(c));

                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                            >
                              <div
                                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                                  isUser
                                    ? isWhatsApp
                                      ? "bg-[#D9FDD3] text-slate-900 rounded-tr-sm"
                                      : "bg-[#F26419] text-white rounded-tr-sm"
                                    : isAdvisor
                                      ? "bg-indigo-50 border border-indigo-200 text-slate-900 rounded-tl-sm"
                                      : "bg-white text-slate-800 border border-slate-100 rounded-tl-sm"
                                }`}
                              >
                                {!isUser && (
                                  <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#D4510A]">
                                    {isAdvisor ? (
                                      <span className="inline-flex items-center gap-1 text-indigo-700">
                                        <Headphones className="h-3 w-3" />
                                        {store.settings.coordinatorName} (Canlı)
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1">
                                        <Bot className="h-3 w-3" />
                                        Öykü Sanat AI
                                      </span>
                                    )}
                                  </div>
                                )}

                                <div className="whitespace-pre-line">
                                  {isUser && !isWhatsApp ? msg.content : renderBoldText(msg.content)}
                                </div>

                                {recCourses.length > 0 && (
                                  <div className="mt-2.5 space-y-2">
                                    {recCourses.map((course) => (
                                      <div
                                        key={course.id}
                                        onClick={() =>
                                          !activeLead?.handoffActive &&
                                          sendMessage({
                                            leadId: activeLead?.id,
                                            message: `${course.code} için deneme dersi ve başvuru bilgisi alabilir miyim?`,
                                          })
                                        }
                                        className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition hover:border-[#F26419]"
                                      >
                                        <div
                                          className={`bg-gradient-to-r ${course.accentColor} px-3 py-2 text-white flex items-center justify-between`}
                                        >
                                          <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                                            {course.code} • {course.category.toUpperCase()}
                                          </span>
                                          <span className="text-[11px] font-semibold">
                                            {course.ageGroup}
                                          </span>
                                        </div>
                                        <div className="p-2.5">
                                          <div className="text-xs font-bold text-slate-900">
                                            {course.title}
                                          </div>
                                          <div className="mt-1 text-[11px] text-slate-600">
                                            {course.format} • {course.schedule}
                                          </div>
                                          {course.certification && (
                                            <div className="mt-1.5 inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                              <Award className="h-3 w-3" /> {course.certification}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div
                                  className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                    isUser && !isWhatsApp ? "text-orange-100" : "text-slate-400"
                                  }`}
                                >
                                  <span>{formatClock(msg.timestamp)}</span>
                                  {isUser && (
                                    <CheckCheck
                                      className={`h-3.5 w-3.5 ${
                                        isWhatsApp ? "text-sky-500" : "text-orange-200"
                                      }`}
                                    />
                                  )}
                                </div>
                              </div>

                              {!isUser &&
                                msg.quickReplies &&
                                msg.quickReplies.length > 0 &&
                                msg.id === messages[messages.length - 1]?.id &&
                                !activeLead?.handoffActive && (
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {msg.quickReplies.map((qr) => (
                                      <button
                                        key={qr}
                                        disabled={isSending}
                                        onClick={() =>
                                          sendMessage({ leadId: activeLead?.id, message: qr })
                                        }
                                        className="rounded-full border border-[#F26419]/40 bg-white px-3 py-1.5 text-[11px] font-medium text-[#B84307] shadow-sm transition hover:bg-[#FFF3ED] disabled:opacity-50"
                                      >
                                        {qr}
                                      </button>
                                    ))}
                                  </div>
                                )}
                            </div>
                          );
                        })}

                        {isSending && (
                          <div className="flex items-start">
                            <div className="rounded-2xl bg-white px-4 py-2.5 text-xs text-slate-500 shadow-sm border border-slate-100 flex items-center gap-2">
                              <span className="flex gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#F26419] animate-bounce" />
                                <span className="h-1.5 w-1.5 rounded-full bg-[#F26419] animate-bounce [animation-delay:150ms]" />
                                <span className="h-1.5 w-1.5 rounded-full bg-[#F26419] animate-bounce [animation-delay:300ms]" />
                              </span>
                              AI ders kataloğunu ve seviyeleri kontrol ediyor...
                            </div>
                          </div>
                        )}
                        <div ref={chatEndRef} />
                      </div>

                      {/* Input */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!inputText.trim() || isSending) return;
                          const m = inputText.trim();
                          setInputText("");
                          sendMessage({ leadId: activeLead?.id, message: m });
                        }}
                        className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
                      >
                        <input
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          placeholder="Veli veya öğrenci gibi yazın (örn: 7 yaş keman başlangıç, Üsküdar)..."
                          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#F26419] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={isSending || !inputText.trim()}
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition disabled:opacity-40 ${
                            isWhatsApp
                              ? "bg-[#128C7E] hover:bg-[#075E54]"
                              : "bg-[#F26419] hover:bg-[#D4510A]"
                          }`}
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* RIGHT: Live Academy CRM Intelligence */}
                  <div className="lg:col-span-6 space-y-4">
                    <div className="rounded-2xl border border-[#EAE0D7] bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                              Canlı Öğrenci &amp; Başvuru Analizi
                            </span>
                            {activeLead && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                {activeLead.status}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 text-lg font-bold text-slate-900">
                            {activeLead ? activeLead.name : "Yeni Öğrenci / Veli Bekleniyor..."}
                          </h3>
                          <div className="mt-0.5 flex items-center gap-3 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5 text-slate-400" />
                              {activeLead?.phone || "Henüz paylaşılmadı"}
                            </span>
                            <span>•</span>
                            <span>Kanal: {activeLead?.channel || channelMode}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-3xl font-extrabold text-slate-900 leading-none">
                            {score}
                            <span className="text-sm font-medium text-slate-400">/100</span>
                          </div>
                          <div
                            className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tempStyle.badge}`}
                          >
                            <TempIcon className="h-3 w-3" />
                            {temp}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${tempStyle.bar}`}
                            style={{ width: `${Math.max(5, score)}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-slate-500">{tempStyle.label}</p>
                      </div>

                      <div className="mt-4 rounded-xl border border-[#F26419]/20 bg-[#FFF8F4] p-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#D4510A]">
                          <Sparkles className="h-3.5 w-3.5" />
                          Koordinatör İçin AI Özeti
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          {activeLead?.aiSummary ||
                            "Soldan bir veli/öğrenci mesajı gönderildiğinde yapay zeka ilgilenilen sanat dalını, yaş grubunu, seviyeyi, şubeyi ve hedefi anlık olarak çıkarır."}
                        </p>
                      </div>
                    </div>

                    {/* Extracted Profile Fields */}
                    <div className="rounded-2xl border border-[#EAE0D7] bg-white p-5 shadow-sm">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Sohbetten Otomatik Çıkarılan Öğrenci Profili
                      </h4>
                      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {[
                          { label: "Sanat Dalı / Ders", val: activeLead?.profile.courseInterest, icon: Music },
                          { label: "Yaş / Grup", val: activeLead?.profile.ageText || activeLead?.profile.ageGroup, icon: User },
                          { label: "Seviye", val: activeLead?.profile.level, icon: GraduationCap },
                          { label: "Tercih Edilen Şube", val: activeLead?.profile.branch, icon: MapPin },
                          { label: "Hedef / Sertifika", val: activeLead?.profile.goal, icon: Target },
                          { label: "Uygun Gün / Saat", val: activeLead?.profile.preferredDay, icon: Clock },
                        ].map((item) => {
                          const Icon = item.icon;
                          const filled = Boolean(item.val);
                          return (
                            <div
                              key={item.label}
                              className={`rounded-xl border p-2.5 transition ${
                                filled
                                  ? "border-[#F26419]/35 bg-[#FFF8F4]"
                                  : "border-slate-100 bg-slate-50/70"
                              }`}
                            >
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                <Icon className={`h-3.5 w-3.5 ${filled ? "text-[#F26419]" : "text-slate-400"}`} />
                                {item.label}
                              </div>
                              <div
                                className={`mt-1 truncate text-xs font-semibold ${
                                  filled ? "text-slate-900" : "text-slate-400 italic"
                                }`}
                              >
                                {item.val || "Bekleniyor..."}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Booked Trial Banner */}
                    {leadApps.length > 0 && (
                      <div className="rounded-2xl bg-gradient-to-r from-[#F26419] to-rose-600 p-4 text-white shadow-md">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-100">
                          <CalendarCheck2 className="h-4 w-4" />
                          AI Tarafından Deneme Dersi &amp; Ön Başvuru Oluşturuldu
                        </div>
                        {leadApps.slice(0, 1).map((app) => (
                          <div key={app.id} className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold">
                                {app.courseCode} — {app.courseTitle}
                              </div>
                              <div className="text-xs text-orange-100">
                                {app.branch} • {app.dateText} {app.timeText} • {app.level}
                              </div>
                            </div>
                            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                              ✓ {app.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Matched Courses */}
                    {matchedCourses.length > 0 && (
                      <div className="rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Eşleştirilen Eğitim Programları ({matchedCourses.length})
                        </h4>
                        <div className="mt-2.5 space-y-2">
                          {matchedCourses.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#FAF6F2] px-3 py-2"
                            >
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-slate-900">
                                  <span className="text-[#F26419] mr-1.5">{c.code}</span>
                                  {c.title}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {c.ageGroup} • {c.format}
                                </div>
                              </div>
                              <span className="ml-3 shrink-0 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                {c.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Human Handoff */}
                    <div className="rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <UserCheck
                            className={`h-4 w-4 ${
                              activeLead?.handoffActive ? "text-indigo-600" : "text-slate-400"
                            }`}
                          />
                          <div>
                            <div className="text-xs font-semibold text-slate-900">
                              Koordinatör Devralma (Human Handoff)
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Açıldığında AI durur, eğitim koordinatörü veliyle doğrudan konuşur.
                            </div>
                          </div>
                        </div>
                        <button
                          disabled={!activeLead}
                          onClick={() =>
                            activeLead &&
                            handleToggleHandoff(activeLead.id, !activeLead.handoffActive)
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:opacity-40 ${
                            activeLead?.handoffActive ? "bg-indigo-600" : "bg-slate-200"
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                              activeLead?.handoffActive ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {activeLead?.handoffActive && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!advisorText.trim() || !activeLead || isSending) return;
                            const msg = advisorText.trim();
                            setAdvisorText("");
                            sendMessage({ leadId: activeLead.id, message: msg, sender: "advisor" });
                          }}
                          className="mt-3 flex gap-2"
                        >
                          <input
                            value={advisorText}
                            onChange={(e) => setAdvisorText(e.target.value)}
                            placeholder="Eğitim koordinatörü olarak doğrudan yazın..."
                            className="flex-1 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={!advisorText.trim() || isSending}
                            className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                          >
                            Gönder
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: STUDENT LEADS CRM */}
            {activeTab === "crm" && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                    <div className="text-xs font-medium text-slate-500">Toplam Başvuru / Aday</div>
                    <div className="mt-2 text-2xl font-extrabold text-slate-900">
                      {store.leads.length}
                    </div>
                    <div className="mt-1 text-[11px] text-[#F26419] font-medium">
                      WhatsApp &amp; Web&apos;den otomatik
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                    <div className="text-xs font-medium text-slate-500">Sıcak Kayıt Adayı</div>
                    <div className="mt-2 text-2xl font-extrabold text-slate-900">{hotCount}</div>
                    <div className="mt-1 text-[11px] text-rose-600 font-medium">
                      Seviye &amp; şube netleşmiş
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                    <div className="text-xs font-medium text-slate-500">Planlanan Deneme Dersi</div>
                    <div className="mt-2 text-2xl font-extrabold text-slate-900">
                      {activeAppsCount}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">Ort. yanıt: &lt; 3 sn</div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-[#F26419] to-rose-600 p-4 text-white shadow-sm">
                    <div className="text-xs font-medium text-orange-100">Aktif Branş Sayısı</div>
                    <div className="mt-2 text-2xl font-extrabold">{store.courses.length}</div>
                    <div className="mt-1 text-[11px] text-orange-100">
                      MEB • ABRSM • SAGEP destekli
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(["Tümü", "Sıcak", "Ilık", "Soğuk"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setFilterTemp(t)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        filterTemp === t
                          ? "bg-[#1F1219] text-white"
                          : "bg-white text-slate-600 border border-[#EAE0D7]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-7 space-y-2.5">
                    {filteredLeads.map((l) => (
                      <div
                        key={l.id}
                        onClick={() => setSelectedCrmId(l.id)}
                        className={`cursor-pointer rounded-2xl border p-4 transition ${
                          selectedCrmLead?.id === l.id
                            ? "border-[#F26419] bg-[#FFF8F4] shadow-md"
                            : "border-[#EAE0D7] bg-white hover:border-[#F26419]/40"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-bold text-slate-900">{l.name}</h3>
                              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-800">
                                {l.score} Puan • {l.temperature}
                              </span>
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                                {l.channel}
                              </span>
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              {l.phone}
                              {l.profile.courseInterest && ` • ${l.profile.courseInterest}`}
                              {l.profile.ageText && ` • ${l.profile.ageText}`}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="inline-block rounded-lg bg-[#1F1219] px-2.5 py-1 text-[10px] font-semibold text-white">
                              {l.status}
                            </span>
                            <div className="mt-1 text-[10px] text-slate-400">
                              {formatRelative(l.updatedAt)}
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-xs text-slate-600 line-clamp-2">{l.aiSummary}</p>
                      </div>
                    ))}
                  </div>

                  <div className="lg:col-span-5">
                    {selectedCrmLead && (
                      <div className="sticky top-4 rounded-2xl border border-[#EAE0D7] bg-white p-5 shadow-sm space-y-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-base font-bold text-slate-900">
                              {selectedCrmLead.name}
                            </h3>
                            <p className="text-xs text-slate-500">{selectedCrmLead.phone}</p>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setActiveLeadId(selectedCrmLead.id);
                                setActiveTab("simulator");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#F26419] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#D4510A]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Sohbete Geç
                            </button>
                            <button
                              onClick={() => handleDeleteLead(selectedCrmLead.id)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <div className="text-[11px] font-semibold uppercase text-slate-400">
                            Başvuru Aşaması
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {PIPELINE_STATUSES.map((st) => (
                              <button
                                key={st}
                                onClick={() => handleLeadStatus(selectedCrmLead.id, st)}
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                  selectedCrmLead.status === st
                                    ? "bg-[#F26419] text-white"
                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#FFF8F4] border border-[#F26419]/20 p-3 text-xs text-slate-700">
                          <div className="font-semibold text-[#D4510A] mb-1">AI Özeti</div>
                          {selectedCrmLead.aiSummary}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-slate-400">
                            <MessageSquare className="h-3.5 w-3.5" />
                            Sohbet Geçmişi ({selectedCrmLead.messages.length})
                          </div>
                          <div className="mt-2 max-h-56 space-y-2 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-3">
                            {selectedCrmLead.messages.map((m) => (
                              <div
                                key={m.id}
                                className={`rounded-lg px-2.5 py-1.5 text-xs ${
                                  m.role === "user"
                                    ? "ml-6 bg-[#F26419] text-white"
                                    : "mr-6 bg-white border border-slate-200 text-slate-700"
                                }`}
                              >
                                {m.content}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: COURSES CATALOG */}
            {activeTab === "courses" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Öykü Sanat Merkezi Eğitim Kataloğu ({store.courses.length} Program)
                    </h2>
                    <p className="text-xs text-slate-500">
                      Buraya yeni bir ders/atölye eklediğinizde AI asistan anında tanır ve
                      ilgili velilere önerir.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={filterCat}
                      onChange={(e) => setFilterCat(e.target.value as "Tümü" | CourseCategory)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                    >
                      <option value="Tümü">Tüm Branşlar</option>
                      <option value="Müzik">Müzik</option>
                      <option value="Bale & Dans">Bale &amp; Dans</option>
                      <option value="Görsel Sanatlar">Görsel Sanatlar</option>
                      <option value="Sahne Sanatları">Sahne Sanatları</option>
                      <option value="Sınav Hazırlık">Sınav Hazırlık</option>
                    </select>
                    <button
                      onClick={() => setShowCourseModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26419] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D4510A]"
                    >
                      <Plus className="h-4 w-4" /> Yeni Ders Ekle
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredCourses.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[#EAE0D7] bg-white shadow-sm"
                    >
                      <div className={`bg-gradient-to-br ${c.accentColor} p-4 text-white`}>
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                            {c.code} • {c.category.toUpperCase()}
                          </span>
                          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                            {c.status}
                          </span>
                        </div>
                        <h3 className="mt-3 text-sm font-bold">{c.title}</h3>
                        <div className="mt-1 text-xs text-white/85">{c.ageGroup}</div>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-xs text-slate-600 leading-relaxed">{c.description}</p>
                        <div className="mt-3 text-[11px] text-slate-500 space-y-1">
                          <div>📅 {c.schedule}</div>
                          <div>👥 {c.format}</div>
                          {c.certification && (
                            <div className="font-semibold text-amber-700">
                              🏅 {c.certification}
                            </div>
                          )}
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1">
                          {c.levels.map((lv) => (
                            <span
                              key={lv}
                              className="rounded-md bg-[#FAF6F2] border border-[#EAE0D7] px-2 py-0.5 text-[10px] text-slate-700"
                            >
                              {lv}
                            </span>
                          ))}
                        </div>
                        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 mt-4">
                          <select
                            value={c.status}
                            onChange={(e) =>
                              handleCourseStatus(c.id, e.target.value as CourseStatus)
                            }
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                          >
                            <option value="Kayıt Açık">Kayıt Açık</option>
                            <option value="Son Kontenjan">Son Kontenjan</option>
                            <option value="Dolu">Dolu</option>
                          </select>
                          <button
                            onClick={() => handleDeleteCourse(c.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {showCourseModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-900">
                          Yeni Ders / Atölye Programı Ekle
                        </h3>
                        <button onClick={() => setShowCourseModal(false)}>
                          <X className="h-5 w-5 text-slate-400" />
                        </button>
                      </div>
                      <form onSubmit={handleAddCourse} className="mt-4 space-y-3">
                        <input
                          required
                          placeholder="Ders Adı (Örn: Bateri & Ritim Atölyesi)"
                          value={courseForm.title}
                          onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <select
                            value={courseForm.category}
                            onChange={(e) =>
                              setCourseForm({
                                ...courseForm,
                                category: e.target.value as CourseCategory,
                              })
                            }
                            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          >
                            <option value="Müzik">Müzik</option>
                            <option value="Bale & Dans">Bale &amp; Dans</option>
                            <option value="Görsel Sanatlar">Görsel Sanatlar</option>
                            <option value="Sahne Sanatları">Sahne Sanatları</option>
                            <option value="Sınav Hazırlık">Sınav Hazırlık</option>
                          </select>
                          <input
                            placeholder="Yaş Grubu (Örn: 6–15 Yaş)"
                            value={courseForm.ageGroup}
                            onChange={(e) =>
                              setCourseForm({ ...courseForm, ageGroup: e.target.value })
                            }
                            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <input
                          placeholder="Sertifika / Program (Örn: MEB Onaylı)"
                          value={courseForm.certification}
                          onChange={(e) =>
                            setCourseForm({ ...courseForm, certification: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        />
                        <textarea
                          rows={2}
                          placeholder="Ders açıklaması..."
                          value={courseForm.description}
                          onChange={(e) =>
                            setCourseForm({ ...courseForm, description: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                        />
                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowCourseModal(false)}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
                          >
                            Vazgeç
                          </button>
                          <button
                            type="submit"
                            className="rounded-xl bg-[#F26419] px-5 py-2 text-xs font-semibold text-white hover:bg-[#D4510A]"
                          >
                            Ekle &amp; AI&apos;a Tanıt
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: TRIAL APPLICATIONS */}
            {activeTab === "applications" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#EAE0D7] bg-white p-4 shadow-sm">
                  <h2 className="text-base font-bold text-slate-900">
                    Deneme Dersi &amp; Seviye Belirleme Başvuruları ({store.applications.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    AI Asistanın sohbet sırasında otomatik aldığı ücretsiz tanışma dersi
                    başvuruları anında burada listelenir.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {store.applications.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-2xl border border-[#EAE0D7] bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {app.applicantName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {app.phone} • {app.ageText}
                          </div>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          {app.status}
                        </span>
                      </div>

                      <div className="mt-3 rounded-xl bg-[#FAF6F2] p-3 text-xs space-y-1">
                        <div className="font-semibold text-slate-900">
                          <span className="text-[#F26419] mr-1.5">{app.courseCode}</span>
                          {app.courseTitle}
                        </div>
                        <div className="text-slate-600">
                          📍 {app.branch} • 🗓️ {app.dateText} {app.timeText} • 🎓 {app.level}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleApplicationStatus(app.id, "Onaylandı")}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Onayla
                          </button>
                          <button
                            onClick={() => handleApplicationStatus(app.id, "Tamamlandı")}
                            className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                          >
                            Ders Yapıldı
                          </button>
                          <button
                            onClick={() => handleApplicationStatus(app.id, "İptal")}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                          >
                            <XCircle className="h-3.5 w-3.5" /> İptal
                          </button>
                        </div>
                        <button
                          onClick={() => handleDeleteApplication(app.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: SETTINGS */}
            {activeTab === "settings" && (
              <form onSubmit={handleSaveSettings} className="space-y-5 max-w-4xl">
                <div className="rounded-2xl border border-[#EAE0D7] bg-white p-6 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900">
                    Kurum Markalama &amp; AI Motoru Ayarları
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Kurum Adı
                      </label>
                      <input
                        value={settingsForm.academyName}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, academyName: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Telefon / WhatsApp
                      </label>
                      <input
                        value={settingsForm.phone}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, phone: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-xs font-semibold text-slate-700">
                      AI Karşılama Mesajı
                    </label>
                    <textarea
                      rows={3}
                      value={settingsForm.welcomeMessage}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, welcomeMessage: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(["demo", "gemini", "openai"] as const).map((prov) => (
                      <button
                        type="button"
                        key={prov}
                        onClick={() => setSettingsForm({ ...settingsForm, aiProvider: prov })}
                        className={`rounded-xl border p-3.5 text-left text-xs transition ${
                          settingsForm.aiProvider === prov
                            ? "border-[#F26419] bg-[#FFF8F4] ring-1 ring-[#F26419]"
                            : "border-slate-200"
                        }`}
                      >
                        <div className="font-bold text-slate-900">
                          {prov === "demo"
                            ? "Akıllı Demo Modu"
                            : prov === "gemini"
                              ? "Google Gemini API"
                              : "OpenAI GPT API"}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          {prov === "demo"
                            ? "Anahtarsız, anında çalışır"
                            : "Canlı LLM anahtarı ile konuşur"}
                        </div>
                      </button>
                    ))}
                  </div>

                  {settingsForm.aiProvider !== "demo" && (
                    <div className="mt-4">
                      <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                        <KeyRound className="h-3.5 w-3.5" />
                        {settingsForm.aiProvider === "gemini" ? "Gemini API Key" : "OpenAI API Key"}
                      </label>
                      <input
                        type="password"
                        value={
                          settingsForm.aiProvider === "gemini"
                            ? settingsForm.geminiApiKey
                            : settingsForm.openaiApiKey
                        }
                        onChange={(e) =>
                          setSettingsForm(
                            settingsForm.aiProvider === "gemini"
                              ? { ...settingsForm, geminiApiKey: e.target.value }
                              : { ...settingsForm, openaiApiKey: e.target.value }
                          )
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#EAE0D7] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Code2 className="h-4 w-4 text-[#F26419]" />
                      oykusanat.com Web Sitesine Ekleme Kodu
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(embedSnippet);
                        setCopiedEmbed(true);
                        setTimeout(() => setCopiedEmbed(false), 2000);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold"
                    >
                      {copiedEmbed ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedEmbed ? "Kopyalandı" : "Kopyala"}
                    </button>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-3 text-[11px] text-orange-300">
                    {embedSnippet}
                  </pre>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Demo Verilerini Sıfırla
                  </button>
                  <div className="flex items-center gap-3">
                    {savedToast && (
                      <span className="text-xs font-semibold text-emerald-600">✓ Kaydedildi!</span>
                    )}
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#F26419] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#D4510A]"
                    >
                      <Save className="h-4 w-4" /> Kaydet
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
