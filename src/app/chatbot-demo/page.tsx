"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Flame,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import {
  AgencySettings,
  AppStore,
  AppointmentStatus,
  LeadChannel,
  LeadStatus,
  Property,
  PropertyStatus,
} from "@/types/chatbot";
import LiveSimulatorTab from "@/components/chatbot/LiveSimulatorTab";
import LeadsCrmTab from "@/components/chatbot/LeadsCrmTab";
import PortfolioTab from "@/components/chatbot/PortfolioTab";
import AppointmentsTab from "@/components/chatbot/AppointmentsTab";
import SettingsTab from "@/components/chatbot/SettingsTab";

type TabId = "simulator" | "crm" | "portfolio" | "appointments" | "settings";

export default function ChatbotDemoPage() {
  const [store, setStore] = useState<AppStore | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("simulator");
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);

  const loadState = useCallback(async () => {
    const res = await fetch("/api/demo/state", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as AppStore;
      setStore(data);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleSendMessage = async (params: {
    leadId?: string;
    message: string;
    channel: LeadChannel;
    sender?: "user" | "advisor";
  }) => {
    setIsSending(true);
    setFallbackNote(null);
    try {
      const res = await fetch("/api/demo/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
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

  const handleToggleHandoff = async (leadId: string, handoffActive: boolean) => {
    const res = await fetch("/api/demo/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: leadId, handoffActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, status: LeadStatus) => {
    const res = await fetch("/api/demo/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: leadId, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    const res = await fetch(`/api/demo/leads?id=${encodeURIComponent(leadId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
      if (activeLeadId === leadId) setActiveLeadId(null);
    }
  };

  const handleAddProperty = async (prop: Partial<Property>) => {
    const res = await fetch("/api/demo/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prop),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleUpdatePropertyStatus = async (
    id: string,
    status: PropertyStatus
  ) => {
    const res = await fetch("/api/demo/properties", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    const res = await fetch(`/api/demo/properties?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleUpdateAppointment = async (
    id: string,
    status: AppointmentStatus
  ) => {
    const res = await fetch("/api/demo/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    const res = await fetch(
      `/api/demo/appointments?id=${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    );
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleSaveSettings = async (updated: AgencySettings) => {
    const res = await fetch("/api/demo/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      const data = await res.json();
      setStore(data.store);
    }
  };

  const handleResetDemo = async () => {
    const res = await fetch("/api/demo/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    if (res.ok) {
      const fresh = await res.json();
      setStore(fresh);
      setActiveLeadId(null);
      setFallbackNote(null);
    }
  };

  if (!store) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-md border border-slate-200">
          <Sparkles className="h-5 w-5 animate-spin text-[#F26419]" />
          <span className="text-sm font-semibold text-slate-700">
            Müstakit AI Chatbot Demosu yükleniyor...
          </span>
        </div>
      </div>
    );
  }

  const activeLead = store.leads.find((l) => l.id === activeLeadId) || null;
  const hotLeadsCount = store.leads.filter(
    (l) => l.temperature === "Sıcak"
  ).length;
  const activeApptsCount = store.appointments.filter(
    (a) => a.status !== "İptal"
  ).length;

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    badgeTone?: string;
  }> = [
    {
      id: "simulator",
      label: "Canlı AI Demo",
      icon: MessageSquareText,
      badge: "CANLI",
      badgeTone: "bg-emerald-500/20 text-emerald-300",
    },
    {
      id: "crm",
      label: "Lead & CRM",
      icon: Users,
      badge: hotLeadsCount > 0 ? `🔥 ${hotLeadsCount}` : store.leads.length,
      badgeTone: "bg-orange-500/20 text-orange-300",
    },
    {
      id: "portfolio",
      label: "Portföy Havuzu",
      icon: Building2,
      badge: store.properties.filter((p) => p.status === "Aktif").length,
      badgeTone: "bg-slate-700 text-slate-200",
    },
    {
      id: "appointments",
      label: "Randevular",
      icon: CalendarDays,
      badge: activeApptsCount,
      badgeTone: "bg-indigo-500/20 text-indigo-300",
    },
    {
      id: "settings",
      label: "AI & Markalama",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Mustakit Brand Top Return Bar */}
      <div className="bg-[#181412] text-white border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-semibold text-white/90 hover:text-[#FF8A3D] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-[#F26419] fill-[#F26419]" />
              Müstakit.com Ana Sayfaya Dön
            </span>
          </Link>
          <span className="hidden md:inline text-white/25">|</span>
          <Link
            href="/oyku-sanat-demo"
            className="hidden md:inline text-white/70 hover:text-white transition"
          >
            🎭 Sanat Merkezi AI Demosu (Öykü Sanat)
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-white/60">
            Müstakit AI Chatbot Canlı Ürün Demosu (Gayrimenkul Sektörü)
          </span>
          <Link
            href="/#iletisim"
            className="rounded-lg bg-[#F26419] px-3 py-1 font-bold text-white hover:bg-[#D4510A] transition"
          >
            İşletmenize Kuralım →
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="w-full lg:w-64 shrink-0 bg-slate-950 text-slate-100 flex flex-col">
          <div className="flex items-center justify-between lg:block p-5 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/20">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight text-white">
                  Emlak<span className="text-emerald-400">AI</span>
                </div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  by Müstakit
                </div>
              </div>
            </div>

            <div className="mt-0 lg:mt-4 rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2 hidden sm:block">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Aktif Ofis (White-Label)
              </div>
              <div className="truncate text-xs font-semibold text-white mt-0.5">
                {store.settings.agencyName}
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
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/40"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active ? "bg-white/20 text-white" : item.badgeTone
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block p-4 border-t border-slate-800/80">
            <div className="rounded-xl bg-gradient-to-br from-emerald-900/60 to-slate-900 border border-emerald-500/20 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                <Flame className="h-3.5 w-3.5" />
                Neden Müstakit AI?
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                Gece 02:00&apos;de gelen reklam talebine 3 saniyede dönen işletme,
                satışı rakipten önce kapatır.
              </p>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {activeTab === "simulator" && (
              <LiveSimulatorTab
                activeLead={activeLead}
                properties={store.properties}
                appointments={store.appointments}
                settings={store.settings}
                onSelectLead={setActiveLeadId}
                onSendMessage={handleSendMessage}
                onToggleHandoff={handleToggleHandoff}
                isSending={isSending}
                fallbackNote={fallbackNote}
              />
            )}

            {activeTab === "crm" && (
              <LeadsCrmTab
                leads={store.leads}
                properties={store.properties}
                appointments={store.appointments}
                settings={store.settings}
                onUpdateStatus={handleUpdateLeadStatus}
                onDeleteLead={handleDeleteLead}
                onOpenInSimulator={(leadId) => {
                  setActiveLeadId(leadId);
                  setActiveTab("simulator");
                }}
              />
            )}

            {activeTab === "portfolio" && (
              <PortfolioTab
                properties={store.properties}
                onAddProperty={handleAddProperty}
                onUpdateStatus={handleUpdatePropertyStatus}
                onDeleteProperty={handleDeleteProperty}
              />
            )}

            {activeTab === "appointments" && (
              <AppointmentsTab
                appointments={store.appointments}
                onUpdateStatus={handleUpdateAppointment}
                onDelete={handleDeleteAppointment}
              />
            )}

            {activeTab === "settings" && (
              <SettingsTab
                settings={store.settings}
                onSave={handleSaveSettings}
                onResetDemo={handleResetDemo}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
