import { NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/chatbot/store";
import { processIncomingMessage } from "@/lib/chatbot/ai-engine";
import { Appointment, ChatMessage, Lead, LeadChannel } from "@/types/chatbot";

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
      channel?: LeadChannel;
      sender?: "user" | "advisor";
    } = body;

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: "Mesaj boş olamaz" },
        { status: 400 }
      );
    }

    const store = readStore();
    const now = new Date().toISOString();

    let lead = leadId ? store.leads.find((l) => l.id === leadId) : undefined;

    if (!lead) {
      const nextNum = 500 + store.leads.length + 1;
      const newLead: Lead = {
        id: `lead-${Date.now()}`,
        name: `Yeni Ziyaretçi #${nextNum}`,
        phone: "Henüz alınmadı",
        channel,
        score: 20,
        temperature: "Soğuk",
        status: "Yeni",
        profile: { language: "tr" },
        aiSummary: "Canlı sohbet yeni başladı.",
        matchedPropertyIds: [],
        messages: [
          {
            id: `msg-welcome-${Date.now()}`,
            role: "assistant",
            content: store.settings.welcomeMessage,
            timestamp: now,
            quickReplies: [
              "Kadıköy'de 12M TL bütçeyle 3+1 satılık arıyorum",
              "Ataşehir'de 8M TL yatırımlık yüksek kira getirili daire",
              "Beşiktaş'ta 45 bin TL kiralık 2+1 arıyorum",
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

    // Human advisor takeover message
    if (sender === "advisor") {
      const advisorMsg: ChatMessage = {
        id: `msg-adv-${Date.now()}`,
        role: "advisor",
        content: message.trim(),
        timestamp: now,
      };
      lead.messages.push(advisorMsg);
      lead.updatedAt = now;
      lead.handoffActive = true;
      writeStore(store);

      return NextResponse.json({
        lead,
        newAppointment: null,
        store,
      });
    }

    // Customer message
    const userMsg: ChatMessage = {
      id: `msg-usr-${Date.now()}`,
      role: "user",
      content: message.trim(),
      timestamp: now,
    };
    lead.messages.push(userMsg);
    lead.channel = channel;
    lead.updatedAt = now;

    // If human advisor took over, don't auto-reply with AI
    if (lead.handoffActive) {
      writeStore(store);
      return NextResponse.json({
        lead,
        newAppointment: null,
        handoffPausedAi: true,
        store,
      });
    }

    const aiResult = await processIncomingMessage({
      message: message.trim(),
      lead,
      properties: store.properties,
      settings: store.settings,
    });

    lead.profile = aiResult.updatedProfile;
    if (aiResult.extractedName) lead.name = aiResult.extractedName;
    if (aiResult.extractedPhone) lead.phone = aiResult.extractedPhone;
    lead.score = aiResult.score;
    lead.temperature = aiResult.temperature;
    lead.aiSummary = aiResult.aiSummary;

    if (aiResult.recommendedPropertyIds.length > 0) {
      lead.matchedPropertyIds = aiResult.recommendedPropertyIds;
    }

    let createdAppointment: Appointment | null = null;
    if (aiResult.bookedAppointment) {
      createdAppointment = {
        ...aiResult.bookedAppointment,
        id: `appt-${Date.now()}`,
        createdAt: now,
      };
      store.appointments.unshift(createdAppointment);
      lead.status = "Randevu Alındı";
    } else if (lead.status === "Yeni" && lead.score >= 45) {
      lead.status = "Nitelendirildi";
    }

    const botMsg: ChatMessage = {
      id: `msg-bot-${Date.now() + 1}`,
      role: "assistant",
      content: aiResult.reply,
      timestamp: new Date().toISOString(),
      recommendedPropertyIds: aiResult.recommendedPropertyIds,
      quickReplies: aiResult.quickReplies,
      appointmentBookedId: createdAppointment?.id,
      providerUsed: aiResult.providerUsed,
    };
    lead.messages.push(botMsg);
    lead.updatedAt = botMsg.timestamp;

    writeStore(store);

    return NextResponse.json({
      lead,
      newAppointment: createdAppointment,
      fallbackNote: aiResult.fallbackNote,
      store,
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json(
      { error: "Sohbet işlenirken bir hata oluştu." },
      { status: 500 }
    );
  }
}

