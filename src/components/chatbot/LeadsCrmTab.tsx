"use client";

import React, { useState } from "react";
import {
  Flame,
  Sun,
  Snowflake,
  MessageSquare,
  Phone,
  TrendingUp,
  Users,
  CalendarCheck,
  Clock,
  Trash2,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import {
  AgencySettings,
  Appointment,
  Lead,
  LeadStatus,
  LeadTemperature,
  Property,
} from "@/types/chatbot";
import { formatCompactTRY, formatRelative } from "@/lib/chatbot/format";

interface LeadsCrmTabProps {
  leads: Lead[];
  properties: Property[];
  appointments: Appointment[];
  settings: AgencySettings;
  onUpdateStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  onDeleteLead: (leadId: string) => Promise<void>;
  onOpenInSimulator: (leadId: string) => void;
}

const STATUSES: LeadStatus[] = [
  "Yeni",
  "Nitelendirildi",
  "Randevu Alındı",
  "Gösterim Yapıldı",
  "Kapandı",
];

export default function LeadsCrmTab({
  leads,
  properties,
  appointments,
  settings,
  onUpdateStatus,
  onDeleteLead,
  onOpenInSimulator,
}: LeadsCrmTabProps) {
  const [filterTemp, setFilterTemp] = useState<"Tümü" | LeadTemperature>("Tümü");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(
    leads[0]?.id || null
  );

  const filtered =
    filterTemp === "Tümü"
      ? leads
      : leads.filter((l) => l.temperature === filterTemp);

  const selectedLead =
    leads.find((l) => l.id === selectedLeadId) || filtered[0] || null;

  const hotCount = leads.filter((l) => l.temperature === "Sıcak").length;
  const activeAppts = appointments.filter((a) => a.status !== "İptal").length;

  // Estimate commission pipeline from hot/warm sale leads
  const estimatedCommission = leads.reduce((acc, l) => {
    if (l.score < 50) return acc;
    if (l.profile.intent === "Kiralık") {
      return acc + (l.profile.budgetMax || 40000);
    }
    const dealValue = l.profile.budgetMax || 10_000_000;
    return acc + dealValue * (settings.commissionRate / 100);
  }, 0);

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Toplam Lead</span>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {leads.length}
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 font-medium">
            7/24 AI tarafından yakalandı
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Sıcak Alıcılar</span>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {hotCount}
          </div>
          <div className="mt-1 text-[11px] text-orange-600 font-medium">
            %{leads.length ? Math.round((hotCount / leads.length) * 100) : 0}{" "}
            yüksek dönüşüm adayı
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Planlanan Gösterim</span>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900">
            {activeAppts}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
            <Clock className="h-3 w-3" /> Ort. yanıt süresi: &lt; 3 sn
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-600 to-teal-800 p-4 text-white shadow-sm">
          <div className="flex items-center justify-between text-emerald-100">
            <span className="text-xs font-medium">
              Tahmini Komisyon Havuzu
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-200" />
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            {formatCompactTRY(estimatedCommission)}
          </div>
          <div className="mt-1 text-[11px] text-emerald-100">
            %{settings.commissionRate} komisyon bazlı potansiyel
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["Tümü", "Sıcak", "Ilık", "Soğuk"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterTemp(t)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                filterTemp === t
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {t === "Sıcak"
                ? "🔥 Sıcak"
                : t === "Ilık"
                  ? "☀️ Ilık"
                  : t === "Soğuk"
                    ? "❄️ Soğuk"
                    : "Tümü"}{" "}
              (
              {t === "Tümü"
                ? leads.length
                : leads.filter((l) => l.temperature === t).length}
              )
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail CRM Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Leads List */}
        <div className="lg:col-span-7 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Bu filtrede henüz lead bulunmuyor.
            </div>
          ) : (
            filtered.map((lead) => {
              const isSelected = selectedLead?.id === lead.id;
              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-50/30 shadow-md ring-1 ring-emerald-500/30"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">
                          {lead.name}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            lead.temperature === "Sıcak"
                              ? "bg-orange-100 text-orange-700"
                              : lead.temperature === "Ilık"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-sky-100 text-sky-700"
                          }`}
                        >
                          {lead.temperature === "Sıcak" ? (
                            <Flame className="h-3 w-3" />
                          ) : lead.temperature === "Ilık" ? (
                            <Sun className="h-3 w-3" />
                          ) : (
                            <Snowflake className="h-3 w-3" />
                          )}
                          {lead.score} Puan
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          {lead.channel}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {lead.phone}
                        </span>
                        {lead.profile.district && (
                          <span>• {lead.profile.district}</span>
                        )}
                        {lead.profile.budgetText && (
                          <span className="font-semibold text-slate-700">
                            • {lead.profile.budgetText}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="inline-block rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
                        {lead.status}
                      </span>
                      <div className="mt-1 text-[10px] text-slate-400">
                        {formatRelative(lead.updatedAt)}
                      </div>
                    </div>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-xs text-slate-600">
                    {lead.aiSummary}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Lead Detail */}
        <div className="lg:col-span-5">
          {selectedLead ? (
            <div className="sticky top-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {selectedLead.name}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedLead.phone}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onOpenInSimulator(selectedLead.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Sohbete Geç
                  </button>
                  <button
                    onClick={() => onDeleteLead(selectedLead.id)}
                    title="Lead Sil"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Pipeline Stage Selector */}
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Satış Aşaması (Pipeline)
                </label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {STATUSES.map((st) => (
                    <button
                      key={st}
                      onClick={() => onUpdateStatus(selectedLead.id, st)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        selectedLead.status === st
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Brief */}
              <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Analiz Özeti
                </div>
                <p className="mt-1 text-xs text-slate-700">
                  {selectedLead.aiSummary}
                </p>
              </div>

              {/* Profile Chips */}
              <div className="flex flex-wrap gap-1.5">
                {selectedLead.profile.intent && (
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                    🎯 {selectedLead.profile.intent}
                  </span>
                )}
                {selectedLead.profile.district && (
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                    📍 {selectedLead.profile.district}
                  </span>
                )}
                {selectedLead.profile.rooms && (
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                    🛏️ {selectedLead.profile.rooms}
                  </span>
                )}
                {selectedLead.profile.budgetText && (
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                    💰 {selectedLead.profile.budgetText}
                  </span>
                )}
                {selectedLead.profile.paymentMethod && (
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
                    💳 {selectedLead.profile.paymentMethod}
                  </span>
                )}
              </div>

              {/* Matched properties */}
              {selectedLead.matchedPropertyIds.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Önerilen Portföyler
                  </div>
                  <div className="mt-1.5 space-y-1.5">
                    {selectedLead.matchedPropertyIds.map((pid) => {
                      const p = properties.find((x) => x.id === pid);
                      if (!p) return null;
                      return (
                        <div
                          key={pid}
                          className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-xs"
                        >
                          <span className="font-bold text-emerald-700 mr-1.5">
                            {p.code}
                          </span>
                          <span className="text-slate-700">{p.title}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Transcript Preview */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Sohbet Geçmişi ({selectedLead.messages.length} mesaj)
                </div>
                <div className="mt-2 max-h-56 space-y-2 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-3">
                  {selectedLead.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-lg px-2.5 py-1.5 text-xs ${
                        m.role === "user"
                          ? "ml-6 bg-emerald-600 text-white"
                          : "mr-6 bg-white border border-slate-200 text-slate-700"
                      }`}
                    >
                      <div className="text-[10px] opacity-70 mb-0.5 font-semibold">
                        {m.role === "user"
                          ? selectedLead.name
                          : m.role === "advisor"
                            ? "Canlı Danışman"
                            : "AI Asistan"}
                      </div>
                      {m.content}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Detay görmek için soldan bir müşteri seçin.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

