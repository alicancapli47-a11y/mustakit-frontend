"use client";

import React from "react";
import {
  Calendar,
  Clock,
  Phone,
  User,
  CheckCircle2,
  XCircle,
  Trash2,
  Building2,
} from "lucide-react";
import { Appointment, AppointmentStatus } from "@/types/chatbot";

interface AppointmentsTabProps {
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function AppointmentsTab({
  appointments,
  onUpdateStatus,
  onDelete,
}: AppointmentsTabProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Yer Gösterim Randevuları ({appointments.length})
        </h2>
        <p className="text-xs text-slate-500">
          AI Asistan tarafından sohbet esnasında otomatik oluşturulan gösterimler
          anında burada listelenir.
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          Henüz planlanmış randevu yok. Canlı Demo sekmesinden bir müşteri
          sohbeti başlatıp randevu alarak test edebilirsiniz.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {appointments.map((appt) => (
            <div
              key={appt.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-11 w-11 flex-col items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Calendar className="h-4 w-4" />
                    <span className="text-[10px] font-bold mt-0.5 uppercase">
                      {appt.dateText.slice(0, 3)}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {appt.leadName}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {appt.leadPhone}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    appt.status === "Onaylandı"
                      ? "bg-emerald-100 text-emerald-800"
                      : appt.status === "Tamamlandı"
                        ? "bg-indigo-100 text-indigo-800"
                        : appt.status === "Bekliyor"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {appt.status}
                </span>
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">{appt.propertyCode}</span>
                  <span>— {appt.propertyTitle}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {appt.dateText}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {appt.timeText}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    Danışman: {appt.advisorName}
                  </span>
                </div>
                {appt.notes && (
                  <p className="text-[11px] text-slate-500 pt-1">
                    Not: {appt.notes}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => onUpdateStatus(appt.id, "Onaylandı")}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Onayla
                  </button>
                  <button
                    onClick={() => onUpdateStatus(appt.id, "Tamamlandı")}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                  >
                    Gösterim Tamamlandı
                  </button>
                  <button
                    onClick={() => onUpdateStatus(appt.id, "İptal")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <XCircle className="h-3.5 w-3.5" /> İptal
                  </button>
                </div>

                <button
                  onClick={() => onDelete(appt.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

