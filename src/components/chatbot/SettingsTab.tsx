"use client";

import React, { useEffect, useState } from "react";
import {
  Bot,
  Building2,
  Check,
  Code2,
  Copy,
  KeyRound,
  RotateCcw,
  Save,
  Sparkles,
  Webhook,
} from "lucide-react";
import { AgencySettings, AIProvider } from "@/types/chatbot";

interface SettingsTabProps {
  settings: AgencySettings;
  onSave: (updated: AgencySettings) => Promise<void>;
  onResetDemo: () => Promise<void>;
}

export default function SettingsTab({
  settings,
  onSave,
  onResetDemo,
}: SettingsTabProps) {
  const [form, setForm] = useState<AgencySettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleAgencyNameChange = (newName: string) => {
    setForm((prev) => {
      let nextWelcome = prev.welcomeMessage;
      const standardTemplate = /^(Merhaba!\s*)(.*?)(\s*7\/24 AI Danışmanına[\s\S]*)$/;
      const match = nextWelcome.match(standardTemplate);
      if (match) {
        const displayName = newName.trim() || "Gayrimenkul";
        nextWelcome = `${match[1]}${displayName} ${match[3].trimStart()}`;
      } else if (prev.agencyName.trim().length >= 3 && nextWelcome.includes(prev.agencyName)) {
        nextWelcome = nextWelcome.split(prev.agencyName).join(newName);
      }
      return { ...prev, agencyName: newName, welcomeMessage: nextWelcome };
    });
  };

  const embedSnippet = `<script src="https://cdn.emlakai.app/widget.js" data-agency="${form.agencyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}" data-lang="tr" async></script>`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const copyEmbed = () => {
    navigator.clipboard.writeText(embedSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-4xl">
      {/* White-Label Agency Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Ofis Markalama (White-Label Sunum Ayarları)
            </h3>
            <p className="text-xs text-slate-500">
              Satış görüşmesine gitmeden önce potansiyel müşterinin emlak ofisi
              adını buraya yazın — tüm uygulama saniyeler içinde onların
              markasına dönüşür.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Gayrimenkul Ofisi Adı
            </label>
            <input
              value={form.agencyName}
              onChange={(e) => handleAgencyNameChange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Sorumlu Danışman Adı
            </label>
            <input
              value={form.advisorName}
              onChange={(e) =>
                setForm({ ...form, advisorName: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              WhatsApp İşletme Numarası
            </label>
            <input
              value={form.advisorPhone}
              onChange={(e) =>
                setForm({ ...form, advisorPhone: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Varsayılan Komisyon Oranı (%)
            </label>
            <input
              type="number"
              step="0.5"
              value={form.commissionRate}
              onChange={(e) =>
                setForm({ ...form, commissionRate: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-slate-700">
            AI Karşılama Mesajı
          </label>
          <textarea
            rows={3}
            value={form.welcomeMessage}
            onChange={(e) =>
              setForm({ ...form, welcomeMessage: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* AI Engine Config */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-emerald-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Yapay Zeka Motoru Seçimi
            </h3>
            <p className="text-xs text-slate-500">
              API anahtarı girmeden yerleşik Akıllı Demo Modu ile sunum yapabilir
              veya Gemini / OpenAI anahtarınızı bağlayıp gerçek LLM ile
              konuşturabilirsiniz.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              {
                id: "demo",
                title: "Akıllı Demo Modu",
                desc: "API maliyetsiz, anında çalışır. Türkçe/İngilizce bütçe, ilçe ve randevu çıkarımı yapar.",
              },
              {
                id: "gemini",
                title: "Google Gemini API",
                desc: "gemini-2.5-flash ile ultra hızlı, doğal ve çok dilli gerçek yapay zeka sohbeti.",
              },
              {
                id: "openai",
                title: "OpenAI GPT API",
                desc: "gpt-4o-mini / gpt-4o ile esnek satış diyaloğu ve portföy danışmanlığı.",
              },
            ] as Array<{ id: AIProvider; title: string; desc: string }>
          ).map((opt) => (
            <button
              type="button"
              key={opt.id}
              onClick={() => setForm({ ...form, aiProvider: opt.id })}
              className={`rounded-xl border p-4 text-left transition ${
                form.aiProvider === opt.id
                  ? "border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  {opt.title}
                </span>
                {form.aiProvider === opt.id && (
                  <Sparkles className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                {opt.desc}
              </p>
            </button>
          ))}
        </div>

        {form.aiProvider === "gemini" && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                <KeyRound className="h-3.5 w-3.5" /> Gemini API Key
              </label>
              <input
                type="password"
                value={form.geminiApiKey}
                onChange={(e) =>
                  setForm({ ...form, geminiApiKey: e.target.value })
                }
                placeholder="AIzaSy... (veya .env.local GEMINI_API_KEY)"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Model
              </label>
              <input
                value={form.geminiModel}
                onChange={(e) =>
                  setForm({ ...form, geminiModel: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {form.aiProvider === "openai" && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                <KeyRound className="h-3.5 w-3.5" /> OpenAI API Key
              </label>
              <input
                type="password"
                value={form.openaiApiKey}
                onChange={(e) =>
                  setForm({ ...form, openaiApiKey: e.target.value })
                }
                placeholder="sk-... (veya .env.local OPENAI_API_KEY)"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Model
              </label>
              <input
                value={form.openaiModel}
                onChange={(e) =>
                  setForm({ ...form, openaiModel: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Embed & WhatsApp Webhook Showcase */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Code2 className="h-4 w-4 text-emerald-600" />
              Web Sitesi Embed Kodu
            </div>
            <button
              type="button"
              onClick={copyEmbed}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Kopyala
                </>
              )}
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Müşterinizin mevcut web sitesine tek satır kodla eklenir.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-3 text-[11px] text-emerald-300">
            {embedSnippet}
          </pre>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Webhook className="h-4 w-4 text-emerald-600" />
            WhatsApp Business Cloud API Hazır
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Canlıya alırken Meta Developer panelinden aşağıdaki webhook adresini
            bağlamanız yeterlidir.
          </p>
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
            POST /api/chat (WhatsApp &amp; Instagram Webhook Ready)
          </div>
          <div className="mt-2 text-[11px] text-emerald-700 font-medium">
            ✓ Otomatik Lead Skorlama • ✓ Çok Dilli Yanıt • ✓ Canlı Devralma
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
        >
          <RotateCcw className="h-4 w-4" />
          Tüm Demo Verilerini Sıfırla
        </button>

        <div className="flex items-center gap-3">
          {savedToast && (
            <span className="text-xs font-semibold text-emerald-600">
              ✓ Ayarlar kaydedildi!
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Kaydediliyor..." : "Ayarları Kaydet"}
          </button>
        </div>
      </div>
    </form>
  );
}

