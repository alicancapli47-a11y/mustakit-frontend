import { NextResponse } from "next/server";
import { readOykuStore, writeOykuStore } from "@/lib/oyku/store";
import { processOykuMessage } from "@/lib/oyku/ai-engine";
import {
  ChatChannel,
  OykuChatMessage,
  StudentLead,
  TrialApplication,
} from "@/types/oyku";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      leadId,
      message,
      channel = "WhatsApp",
      sender = "user",
    }: {
      leadId?: string;
      message: string;
      channel?: ChatChannel;
      sender?: "user" | "advisor";
    } = body;

    if (!message || !message.trim()) {
      return NextResponse.json({ error: "Mesaj boş olamaz" }, { status: 400 });
    }

    const store = readOykuStore();
    const now = new Date().toISOString();

    let lead = leadId ? store.leads.find((l) => l.id === leadId) : undefined;
    if (!lead) {
      const nextNum = 300 + store.leads.length + 1;
      const newLead: StudentLead = {
        id: `slead-${Date.now()}`,
        name: `Yeni Aday #${nextNum}`,
        phone: "Henüz alınmadı",
        channel,
        score: 20,
        temperature: "Soğuk",
        status: "Yeni Talep",
        profile: {},
        aiSummary: "Sohbet yeni başladı, ders ve seviye analizi yapılıyor.",
        matchedCourseIds: [],
        messages: [
          {
            id: `smsg-welcome-${Date.now()}`,
            role: "assistant",
            content: store.settings.welcomeMessage,
            timestamp: now,
            quickReplies: [
              "8 yaşındaki kızım için başlangıç piyano (Üsküdar)",
              "5 yaş için klasik bale ve saatleri",
              "Güzel Sanatlar Lisesine hazırlık başvurusu",
            ],
          },
        ],
        handoffActive: false,
        createdAt: now,
        updatedAt: now,
      };
      store.leads.unshift(newLead);
      lead = newLead;
    }

    if (sender === "advisor") {
      const advMsg: OykuChatMessage = {
        id: `smsg-adv-${Date.now()}`,
        role: "advisor",
        content: message.trim(),
        timestamp: now,
      };
      lead.messages.push(advMsg);
      lead.handoffActive = true;
      lead.updatedAt = now;
      writeOykuStore(store);
      return NextResponse.json({ lead, newApplication: null, store });
    }

    const userMsg: OykuChatMessage = {
      id: `smsg-usr-${Date.now()}`,
      role: "user",
      content: message.trim(),
      timestamp: now,
    };
    lead.messages.push(userMsg);
    lead.channel = channel;
    lead.updatedAt = now;

    if (lead.handoffActive) {
      writeOykuStore(store);
      return NextResponse.json({
        lead,
        newApplication: null,
        handoffPausedAi: true,
        store,
      });
    }

    const ai = await processOykuMessage({
      message: message.trim(),
      lead,
      courses: store.courses,
      settings: store.settings,
    });

    lead.profile = ai.updatedProfile;
    if (ai.extractedName) lead.name = ai.extractedName;
    if (ai.extractedPhone) lead.phone = ai.extractedPhone;
    lead.score = ai.score;
    lead.temperature = ai.temperature;
    lead.aiSummary = ai.aiSummary;

    if (ai.recommendedCourseIds.length > 0) {
      lead.matchedCourseIds = ai.recommendedCourseIds;
    }

    let createdApp: TrialApplication | null = null;
    if (ai.bookedApplication) {
      createdApp = {
        ...ai.bookedApplication,
        id: `app-${Date.now()}`,
        createdAt: now,
      };
      store.applications.unshift(createdApp);
      lead.status = "Deneme Dersi Planlandı";
    } else if (lead.status === "Yeni Talep" && lead.score >= 45) {
      lead.status = "Seviye Belirlendi";
    }

    const botMsg: OykuChatMessage = {
      id: `smsg-bot-${Date.now() + 1}`,
      role: "assistant",
      content: ai.reply,
      timestamp: new Date().toISOString(),
      recommendedCourseIds: ai.recommendedCourseIds,
      quickReplies: ai.quickReplies,
      applicationBookedId: createdApp?.id,
      providerUsed: ai.providerUsed,
    };
    lead.messages.push(botMsg);
    lead.updatedAt = botMsg.timestamp;

    writeOykuStore(store);
    return NextResponse.json({
      lead,
      newApplication: createdApp,
      fallbackNote: ai.fallbackNote,
      store,
    });
  } catch (err) {
    console.error("Oyku chat error:", err);
    return NextResponse.json(
      { error: "Sohbet işlenirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
