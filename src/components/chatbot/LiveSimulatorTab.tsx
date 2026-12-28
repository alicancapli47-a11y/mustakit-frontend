"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  Building2,
  CalendarCheck2,
  Check,
  CheckCheck,
  Flame,
  Globe,
  Headphones,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
  Snowflake,
  Sparkles,
  Sun,
  User,
  UserCheck,
  Wallet,
  MapPin,
  BedDouble,
  Clock,
  CreditCard,
} from "lucide-react";
import {
  AgencySettings,
  Appointment,
  Lead,
  LeadChannel,
  Property,
} from "@/types/chatbot";
import { formatClock, formatPrice } from "@/lib/chatbot/format";

interface LiveSimulatorTabProps {
  activeLead: Lead | null;
  properties: Property[];
  appointments: Appointment[];
  settings: AgencySettings;
  onSelectLead: (leadId: string | null) => void;
  onSendMessage: (params: {
    leadId?: string;
    message: string;
    channel: LeadChannel;
    sender?: "user" | "advisor";
  }) => Promise<void>;
  onToggleHandoff: (leadId: string, handoffActive: boolean) => Promise<void>;
  isSending: boolean;
  fallbackNote: string | null;
}

const SCENARIOS = [
  {
    label: "Sıcak Alıcı (Kadıköy 3+1)",
    badge: "🔥",
    channel: "WhatsApp" as LeadChannel,
    prompt:
      "Merhaba, Kadıköy tarafında 3+1 satılık daire arıyorum. Bütçem 12 milyon TL, nakit alacağım ve bu ay içinde taşınmak istiyorum.",
  },
  {
    label: "Yatırımcı (Ataşehir 8M)",
    badge: "📈",
    channel: "Instagram DM" as LeadChannel,
    prompt:
      "İyi günler, 8 milyon TL bütçem var. Ataşehir civarında yüksek kira getirili yatırımlık daire öneriniz var mı?",
  },
  {
    label: "Kiralık (Beşiktaş 45K)",
    badge: "🔑",
    channel: "WhatsApp" as LeadChannel,
    prompt:
      "Selam, Beşiktaş veya Etiler'de 45 bin TL civarı 2+1 kiralık daire bakıyorum. Hemen taşınabilirim.",
  },
  {
    label: "Yabancı Yatırımcı (EN)",
    badge: "🌍",
    channel: "WhatsApp" as LeadChannel,
    prompt:
      "Hello! I am looking for a Turkish citizenship eligible 3+1 investment apartment in Besiktas with Bosphorus view. Budget $750k cash.",
  },
];

function renderBoldText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export default function LiveSimulatorTab({
  activeLead,
  properties,
  appointments,
  settings,
  onSelectLead,
  onSendMessage,
  onToggleHandoff,
  isSending,
  fallbackNote,
}: LiveSimulatorTabProps) {
  const [channelMode, setChannelMode] = useState<LeadChannel>("WhatsApp");
  const [inputText, setInputText] = useState("");
  const [advisorText, setAdvisorText] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const messages = activeLead?.messages ?? [
    {
      id: "preview-welcome",
      role: "assistant" as const,
      content: settings.welcomeMessage,
      timestamp: new Date().toISOString(),
      quickReplies: [
        "Kadıköy'de 12M TL bütçeyle 3+1 satılık arıyorum",
        "Ataşehir'de 8M TL yatırımlık yüksek kira getirili daire",
        "Beşiktaş'ta 45 bin TL kiralık 2+1 arıyorum",
      ],
    },
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;
    const msg = inputText.trim();
    setInputText("");
    await onSendMessage({
      leadId: activeLead?.id,
      message: msg,
      channel: channelMode,
      sender: "user",
    });
  };

  const handleQuickSend = async (text: string, forcedChannel?: LeadChannel) => {
    if (isSending) return;
    if (forcedChannel) setChannelMode(forcedChannel);
    await onSendMessage({
      leadId: activeLead?.id,
      message: text,
      channel: forcedChannel || channelMode,
      sender: "user",
    });
  };

  const handleScenarioClick = async (scenario: (typeof SCENARIOS)[number]) => {
    if (isSending) return;
    onSelectLead(null);
    await onSendMessage({
      leadId: undefined,
      message: scenario.prompt,
      channel: channelMode,
      sender: "user",
    });
  };

  const handleAdvisorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advisorText.trim() || !activeLead || isSending) return;
    const msg = advisorText.trim();
    setAdvisorText("");
    await onSendMessage({
      leadId: activeLead.id,
      message: msg,
      channel: channelMode,
      sender: "advisor",
    });
  };

  const matchedProperties = (activeLead?.matchedPropertyIds || [])
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is Property => Boolean(p));

  const leadAppointments = activeLead
    ? appointments.filter((a) => a.leadId === activeLead.id)
    : [];

  const score = activeLead?.score ?? 0;
  const temp = activeLead?.temperature ?? "Soğuk";
  const isWhatsApp = channelMode === "WhatsApp";

  const tempBadge =
    temp === "Sıcak"
      ? {
          bg: "bg-orange-100 text-orange-800 border-orange-200",
          bar: "bg-gradient-to-r from-amber-500 to-rose-500",
          icon: Flame,
          label: "Sıcak Lead (Yüksek Satış Olasılığı)",
        }
      : temp === "Ilık"
        ? {
            bg: "bg-amber-100 text-amber-800 border-amber-200",
            bar: "bg-gradient-to-r from-yellow-400 to-amber-500",
            icon: Sun,
            label: "Ilık Lead (Nitelendiriliyor)",
          }
        : {
            bg: "bg-sky-100 text-sky-800 border-sky-200",
            bar: "bg-gradient-to-r from-sky-400 to-blue-500",
            icon: Snowflake,
            label: "Soğuk Lead (Keşif Aşaması)",
          };
  const TempIcon = tempBadge.icon;

  return (
    <div className="space-y-4">
      {/* Top Pitch Scenario Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Canlı Satış Sunumu — Tek Tıkla Müşteri Senaryosu Başlat
              </h2>
              <p className="text-xs text-slate-500">
                Soldan müşteri gibi yazın; sağda yapay zekanın CRM&apos;e anlık veri işleyişini izleyin.
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectLead(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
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
              onClick={() => handleScenarioClick(sc)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
            >
              <span>{sc.badge}</span>
              <span>{sc.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: Customer Chat Experience (WhatsApp / Web Widget) */}
        <div className="lg:col-span-6 flex flex-col">
          {/* Channel Toggle */}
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
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Web Sitesi Widget
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 border border-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {settings.aiProvider === "demo"
                ? "Akıllı Demo Motoru"
                : settings.aiProvider === "gemini"
                  ? "Gemini AI Aktif"
                  : "OpenAI Aktif"}
            </span>
          </div>

          {/* Chat Container */}
          <div
            className={`flex h-[620px] flex-col overflow-hidden rounded-2xl border shadow-lg ${
              isWhatsApp
                ? "border-emerald-900/20 bg-[#efeae2]"
                : "border-slate-200 bg-white"
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between px-4 py-3 text-white ${
                isWhatsApp
                  ? "bg-[#075E54]"
                  : "bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15 font-bold text-white ring-2 ring-white/25">
                  <Building2 className="h-5 w-5" />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#075E54]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold">
                      {settings.agencyName}
                    </span>
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[#075E54]">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  </div>
                  <p className="text-[11px] text-white/80">
                    {activeLead?.handoffActive
                      ? `Canlı Danışman: ${settings.advisorName} bağlı`
                      : "7/24 AI Gayrimenkul Danışmanı • Anında Yanıt"}
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] text-white/75 hidden sm:block">
                <div>{isWhatsApp ? "Resmi İşletme Hesabı" : "Canlı Web Destek"}</div>
                <div className="font-mono text-[10px] opacity-80">
                  {settings.advisorPhone}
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
                <span>
                  🎧 Canlı Danışman Devralma Aktif — AI yanıtı duraklatıldı
                </span>
                <span className="text-[10px] text-indigo-600">
                  Sağ alttan yanıt verin
                </span>
              </div>
            )}

            {/* Messages Area */}
            <div
              className={`flex-1 space-y-3 overflow-y-auto p-4 ${
                isWhatsApp ? "whatsapp-wallpaper" : "bg-slate-50"
              }`}
            >
              <div className="mx-auto w-fit rounded-full bg-white/80 px-3 py-1 text-[10px] font-medium text-slate-500 shadow-sm backdrop-blur">
                Bugün • Uçtan uca CRM senkronizasyonu aktif
              </div>

              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const isAdvisor = msg.role === "advisor";
                const recProps = (msg.recommendedPropertyIds || [])
                  .map((id) => properties.find((p) => p.id === id))
                  .filter((p): p is Property => Boolean(p));

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                        isUser
                          ? isWhatsApp
                            ? "bg-[#D9FDD3] text-slate-900 rounded-tr-sm"
                            : "bg-emerald-600 text-white rounded-tr-sm"
                          : isAdvisor
                            ? "bg-indigo-50 border border-indigo-200 text-slate-900 rounded-tl-sm"
                            : "bg-white text-slate-800 border border-slate-100 rounded-tl-sm"
                      }`}
                    >
                      {!isUser && (
                        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                          {isAdvisor ? (
                            <span className="inline-flex items-center gap-1 text-indigo-700">
                              <Headphones className="h-3 w-3" />
                              {settings.advisorName} (Canlı Danışman)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <Bot className="h-3 w-3" />
                              AI Danışman
                            </span>
                          )}
                        </div>
                      )}

                      <div className="whitespace-pre-line">
                        {isUser && !isWhatsApp
                          ? msg.content
                          : renderBoldText(msg.content)}
                      </div>

                      {/* Embedded Recommended Property Cards */}
                      {recProps.length > 0 && (
                        <div className="mt-2.5 space-y-2">
                          {recProps.map((prop) => (
                            <div
                              key={prop.id}
                              onClick={() =>
                                !activeLead?.handoffActive &&
                                handleQuickSend(
                                  `${prop.code} için konum ve randevu bilgisi alabilir miyim?`
                                )
                              }
                              className="cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition hover:border-emerald-400 hover:shadow-sm"
                            >
                              <div
                                className={`bg-gradient-to-r ${prop.accentColor} px-3 py-2 text-white flex items-center justify-between`}
                              >
                                <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider">
                                  {prop.code} • {prop.type.toUpperCase()}
                                </span>
                                <span className="text-xs font-bold">
                                  {formatPrice(prop.price, prop.type)}
                                </span>
                              </div>
                              <div className="p-2.5">
                                <div className="text-xs font-semibold text-slate-900">
                                  {prop.title}
                                </div>
                                <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-600">
                                  <span className="inline-flex items-center gap-0.5">
                                    <MapPin className="h-3 w-3 text-emerald-600" />
                                    {prop.district} / {prop.neighborhood}
                                  </span>
                                  <span>• {prop.rooms}</span>
                                  <span>• {prop.areaSqm} m²</span>
                                </div>
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {prop.features.slice(0, 3).map((f) => (
                                    <span
                                      key={f}
                                      className="rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600"
                                    >
                                      {f}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Timestamp & Ticks */}
                      <div
                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                          isUser && !isWhatsApp
                            ? "text-emerald-100"
                            : "text-slate-400"
                        }`}
                      >
                        <span>{formatClock(msg.timestamp)}</span>
                        {isUser && (
                          <CheckCheck
                            className={`h-3.5 w-3.5 ${
                              isWhatsApp ? "text-sky-500" : "text-emerald-200"
                            }`}
                          />
                        )}
                      </div>
                    </div>

                    {/* Quick Replies on latest assistant message */}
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
                              onClick={() => handleQuickSend(qr)}
                              className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-[11px] font-medium text-emerald-800 shadow-sm transition hover:bg-emerald-50 disabled:opacity-50"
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
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce" />
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:300ms]" />
                    </span>
                    AI portföyü tarıyor ve yanıt hazırlıyor...
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Customer Input Box */}
            <form
              onSubmit={handleCustomerSubmit}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Müşteri gözüyle bir mesaj yazın (örn: Kadıköy 3+1 12M nakit)..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition disabled:opacity-40 ${
                  isWhatsApp
                    ? "bg-[#128C7E] hover:bg-[#075E54]"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: Live Advisor CRM Intelligence Panel */}
        <div className="lg:col-span-6 space-y-4">
          {/* Lead Score & Status Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Canlı AI CRM Analizi
                  </span>
                  {activeLead && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {activeLead.status}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {activeLead ? activeLead.name : "Yeni Müşteri Bekleniyor..."}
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
                  <span className="text-sm font-medium text-slate-400">
                    /100
                  </span>
                </div>
                <div
                  className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tempBadge.bg}`}
                >
                  <TempIcon className="h-3 w-3" />
                  {temp}
                </div>
              </div>
            </div>

            {/* Score Progress Bar */}
            <div className="mt-4">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${tempBadge.bar}`}
                  style={{ width: `${Math.max(5, score)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                {tempBadge.label}
              </p>
            </div>

            {/* AI Executive Summary */}
            <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Danışman İçin AI Özeti
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {activeLead?.aiSummary ||
                  "Soldaki sohbet penceresinden bir mesaj gönderdiğinizde yapay zeka bütçe, lokasyon, ödeme tipi ve aciliyeti otomatik olarak çıkarıp burada özetler."}
              </p>
            </div>
          </div>

          {/* Extracted Structured Fields Grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Sohbetten Otomatik Çıkarılan Kriterler
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[
                {
                  label: "İşlem Türü",
                  val: activeLead?.profile.intent,
                  icon: Building2,
                },
                {
                  label: "Hedef İlçe",
                  val: activeLead?.profile.district,
                  icon: MapPin,
                },
                {
                  label: "Bütçe",
                  val: activeLead?.profile.budgetText,
                  icon: Wallet,
                },
                {
                  label: "Oda Sayısı",
                  val: activeLead?.profile.rooms,
                  icon: BedDouble,
                },
                {
                  label: "Ödeme Tipi",
                  val: activeLead?.profile.paymentMethod,
                  icon: CreditCard,
                },
                {
                  label: "Zamanlama",
                  val: activeLead?.profile.urgency,
                  icon: Clock,
                },
              ].map((item) => {
                const Icon = item.icon;
                const filled = Boolean(item.val);
                return (
                  <div
                    key={item.label}
                    className={`rounded-xl border p-2.5 transition ${
                      filled
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-slate-100 bg-slate-50/70"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Icon
                        className={`h-3.5 w-3.5 ${
                          filled ? "text-emerald-600" : "text-slate-400"
                        }`}
                      />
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

          {/* Booked Appointment Banner (if any) */}
          {leadAppointments.length > 0 && (
            <div className="rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white shadow-md">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-100">
                <CalendarCheck2 className="h-4 w-4" />
                AI Tarafından Otomatik Randevu Oluşturuldu
              </div>
              {leadAppointments.slice(0, 1).map((appt) => (
                <div key={appt.id} className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold">
                      {appt.propertyCode} — {appt.propertyTitle}
                    </div>
                    <div className="text-xs text-emerald-100">
                      {appt.dateText} • {appt.timeText} • Danışman: {appt.advisorName}
                    </div>
                  </div>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                    ✓ {appt.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Matched Properties Mini List */}
          {matchedProperties.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Eşleştirilen Portföy ({matchedProperties.length})
              </h4>
              <div className="mt-2.5 space-y-2">
                {matchedProperties.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-900">
                        <span className="text-emerald-700 mr-1.5">{p.code}</span>
                        {p.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {p.district} • {p.rooms} • {p.areaSqm} m²
                      </div>
                    </div>
                    <div className="ml-3 shrink-0 text-xs font-bold text-slate-900">
                      {formatPrice(p.price, p.type)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Human Handoff (Canlı Danışman Devralma) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck
                  className={`h-4 w-4 ${
                    activeLead?.handoffActive
                      ? "text-indigo-600"
                      : "text-slate-400"
                  }`}
                />
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Canlı Danışman Devralma (Human Handoff)
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Açıldığında AI durur, danışman sohbete doğrudan yanıt verir.
                  </div>
                </div>
              </div>
              <button
                disabled={!activeLead}
                onClick={() =>
                  activeLead &&
                  onToggleHandoff(activeLead.id, !activeLead.handoffActive)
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
              <form onSubmit={handleAdvisorSubmit} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={advisorText}
                  onChange={(e) => setAdvisorText(e.target.value)}
                  placeholder={`${settings.advisorName} olarak müşteriye doğrudan yazın...`}
                  className="flex-1 rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!advisorText.trim() || isSending}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                >
                  <User className="h-3.5 w-3.5" />
                  Gönder
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

