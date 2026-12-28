"use client";

import React, { useState } from "react";
import {
  Building2,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  X,
  TrendingUp,
  BadgeCheck,
} from "lucide-react";
import { ListingType, Property, PropertyCategory, PropertyStatus } from "@/types/chatbot";
import { formatPrice } from "@/lib/chatbot/format";

interface PortfolioTabProps {
  properties: Property[];
  onAddProperty: (data: Partial<Property>) => Promise<void>;
  onUpdateStatus: (id: string, status: PropertyStatus) => Promise<void>;
  onDeleteProperty: (id: string) => Promise<void>;
}

export default function PortfolioTab({
  properties,
  onAddProperty,
  onUpdateStatus,
  onDeleteProperty,
}: PortfolioTabProps) {
  const [filterType, setFilterType] = useState<"Tümü" | ListingType>("Tümü");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    type: "Satılık" as ListingType,
    category: "Daire" as PropertyCategory,
    district: "Kadıköy",
    neighborhood: "",
    rooms: "3+1",
    areaSqm: "130",
    floor: "4 / 8",
    buildingAge: "2",
    price: "11500000",
    monthlyRentEstimate: "58000",
    creditEligible: true,
    citizenshipEligible: false,
    features: "Kapalı Otopark, Balkon, Yerden Isıtma",
    description: "",
  });

  const filtered =
    filterType === "Tümü"
      ? properties
      : properties.filter((p) => p.type === filterType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      await onAddProperty({
        title: form.title,
        type: form.type,
        category: form.category,
        district: form.district,
        neighborhood: form.neighborhood || "Merkez",
        rooms: form.rooms,
        areaSqm: Number(form.areaSqm),
        floor: form.floor,
        buildingAge: Number(form.buildingAge),
        price: Number(form.price),
        monthlyRentEstimate: form.monthlyRentEstimate
          ? Number(form.monthlyRentEstimate)
          : undefined,
        creditEligible: form.creditEligible,
        citizenshipEligible: form.citizenshipEligible,
        features: form.features
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        description: form.description,
      });
      setShowModal(false);
      setForm({ ...form, title: "", neighborhood: "", description: "" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            AI Portföy Havuzu ({properties.length} İlan)
          </h2>
          <p className="text-xs text-slate-500">
            Buraya eklediğiniz her ilan anında yapay zeka asistanının hafızasına
            girer ve uygun müşterilere önerilir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {(["Tümü", "Satılık", "Kiralık"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  filterType === t
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Yeni Portföy Ekle
          </button>
        </div>
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((prop) => {
          const yearlyYield =
            prop.type === "Satılık" && prop.monthlyRentEstimate
              ? (((prop.monthlyRentEstimate * 12) / prop.price) * 100).toFixed(1)
              : null;

          return (
            <div
              key={prop.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              {/* Architectural Gradient Banner */}
              <div
                className={`relative bg-gradient-to-br ${prop.accentColor} p-4 text-white`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-bold tracking-wider backdrop-blur">
                    {prop.code} • {prop.type.toUpperCase()}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      prop.status === "Aktif"
                        ? "bg-emerald-400 text-emerald-950"
                        : prop.status === "Opsiyonlu"
                          ? "bg-amber-300 text-amber-950"
                          : "bg-slate-300 text-slate-900"
                    }`}
                  >
                    {prop.status}
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-bold leading-snug">
                  {prop.title}
                </h3>
                <div className="mt-1 flex items-center gap-1 text-xs text-white/80">
                  <MapPin className="h-3.5 w-3.5" />
                  {prop.district} / {prop.neighborhood}
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <div className="text-xl font-extrabold tracking-tight">
                    {formatPrice(prop.price, prop.type)}
                  </div>
                  <div className="text-xs text-white/80">
                    {prop.rooms} • {prop.areaSqm} m²
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs leading-relaxed text-slate-600 line-clamp-2">
                  {prop.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {prop.creditEligible && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3" /> Krediye Uygun
                    </span>
                  )}
                  {prop.citizenshipEligible && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200">
                      <BadgeCheck className="h-3 w-3" /> Vatandaşlık
                    </span>
                  )}
                  {yearlyYield && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200">
                      <TrendingUp className="h-3 w-3" /> %{yearlyYield} Yıllık Kira
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {prop.features.slice(0, 4).map((f) => (
                    <span
                      key={f}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600"
                    >
                      {f}
                    </span>
                  ))}
                </div>

                {/* Footer Controls */}
                <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 mt-4">
                  <select
                    value={prop.status}
                    onChange={(e) =>
                      onUpdateStatus(prop.id, e.target.value as PropertyStatus)
                    }
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Aktif">Aktif (AI Önerir)</option>
                    <option value="Opsiyonlu">Opsiyonlu</option>
                    <option value="Satıldı">Satıldı / Kiralandı</option>
                  </select>

                  <button
                    onClick={() => onDeleteProperty(prop.id)}
                    title="Portföyü Sil"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Property Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Yeni Portföy İlanı Ekle
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  İlan Başlığı *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Örn: Caddebostan Sahil Yakını — Teraslı 3+1"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    İşlem Türü
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as ListingType })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="Satılık">Satılık</option>
                    <option value="Kiralık">Kiralık</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as PropertyCategory,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="Daire">Daire</option>
                    <option value="Rezidans">Rezidans</option>
                    <option value="Villa">Villa</option>
                    <option value="Ofis">Ofis</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Oda Sayısı
                  </label>
                  <input
                    value={form.rooms}
                    onChange={(e) => setForm({ ...form, rooms: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    İlçe *
                  </label>
                  <input
                    required
                    value={form.district}
                    onChange={(e) =>
                      setForm({ ...form, district: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mahalle / Semt
                  </label>
                  <input
                    value={form.neighborhood}
                    onChange={(e) =>
                      setForm({ ...form, neighborhood: e.target.value })
                    }
                    placeholder="Örn: Caddebostan"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Fiyat (TL) *
                  </label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Brüt m²
                  </label>
                  <input
                    type="number"
                    value={form.areaSqm}
                    onChange={(e) =>
                      setForm({ ...form, areaSqm: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Tahmini Kira (TL)
                  </label>
                  <input
                    type="number"
                    value={form.monthlyRentEstimate}
                    onChange={(e) =>
                      setForm({ ...form, monthlyRentEstimate: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Özellikler (virgülle ayırın)
                </label>
                <input
                  value={form.features}
                  onChange={(e) =>
                    setForm({ ...form, features: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Kısa Açıklama
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="AI'ın müşterilere bahsedeceği öne çıkan detaylar..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.creditEligible}
                    onChange={(e) =>
                      setForm({ ...form, creditEligible: e.target.checked })
                    }
                    className="rounded text-emerald-600"
                  />
                  Krediye Uygun
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.citizenshipEligible}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        citizenshipEligible: e.target.checked,
                      })
                    }
                    className="rounded text-emerald-600"
                  />
                  Vatandaşlığa Uygun
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting ? "Kaydediliyor..." : "Portföye Ekle & AI'a Tanıt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

