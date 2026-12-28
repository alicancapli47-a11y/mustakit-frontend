import {
  AgencySettings,
  Appointment,
  Lead,
  LeadProfile,
  LeadTemperature,
  Property,
} from "@/types/chatbot";
import { formatTRY } from "./store";

export interface AIProcessResult {
  reply: string;
  updatedProfile: LeadProfile;
  extractedName?: string;
  extractedPhone?: string;
  recommendedPropertyIds: string[];
  quickReplies: string[];
  score: number;
  temperature: LeadTemperature;
  aiSummary: string;
  bookedAppointment?: Omit<Appointment, "id" | "createdAt">;
  providerUsed: "demo" | "gemini" | "openai";
  fallbackNote?: string;
}

function normalizeTr(text: string): string {
  return text
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
}

function detectEnglish(text: string): boolean {
  const lower = text.toLowerCase();
  const enWords = [
    "hello",
    "hi ",
    "looking for",
    "apartment",
    "buy",
    "rent",
    "investment",
    "citizenship",
    "budget",
    "viewing",
    "tomorrow",
    "my name is",
    "bosphorus",
    "million",
    "villa",
    "schedule",
  ];
  const trWords = [
    "merhaba",
    "selam",
    "satilik",
    "kiralik",
    "daire",
    "butce",
    "milyon",
    "randevu",
    "yarin",
    "yatirim",
    "ariyorum",
    "bakiyorum",
  ];
  const norm = normalizeTr(text);
  const enHits = enWords.filter((w) => lower.includes(w)).length;
  const trHits = trWords.filter((w) => norm.includes(w)).length;
  return enHits >= 1 && enHits > trHits;
}

export function extractSignals(
  message: string,
  existingProfile: LeadProfile,
  properties: Property[]
): {
  profile: LeadProfile;
  extractedName?: string;
  extractedPhone?: string;
  wantsAppointment: boolean;
  appointmentDate?: string;
  appointmentTime?: string;
} {
  const norm = normalizeTr(message);
  const profile: LeadProfile = { ...existingProfile };

  if (detectEnglish(message)) {
    profile.language = "en";
  } else if (!profile.language) {
    profile.language = "tr";
  }

  // Intent
  if (
    norm.includes("yatirim") ||
    norm.includes("kira getiri") ||
    norm.includes("investment") ||
    norm.includes("roi") ||
    norm.includes("vatandaslik") ||
    norm.includes("citizenship")
  ) {
    profile.intent = "Yatırım";
  } else if (
    norm.includes("kiralik") ||
    norm.includes("kirala") ||
    norm.includes("rent")
  ) {
    profile.intent = "Kiralık";
  } else if (
    norm.includes("satilik") ||
    norm.includes("satin al") ||
    norm.includes("almak") ||
    norm.includes("alici") ||
    norm.includes("buy")
  ) {
    profile.intent = "Satılık";
  }

  // District mapping (including neighborhood aliases)
  const districtMap: Array<[string[], string]> = [
    [["kadikoy", "moda", "suadiye", "bagdat", "caferaga", "fenerbahce"], "Kadıköy"],
    [["besiktas", "etiler", "bebek", "nispetiye", "levent", "ortakoy"], "Beşiktaş"],
    [["atasehir", "finans merkezi", "barbaros"], "Ataşehir"],
    [["sariyer", "zekeriyakoy", "istinye", "tarabya"], "Sarıyer"],
    [["sisli", "bomonti", "nisantasi", "mecidiyekoy"], "Şişli"],
    [["beylikduzu", "marina", "yakuplu"], "Beylikdüzü"],
  ];

  // Also check any custom districts added via portfolio
  for (const prop of properties) {
    if (norm.includes(normalizeTr(prop.district))) {
      profile.district = prop.district;
    }
  }
  for (const [keywords, canonical] of districtMap) {
    if (keywords.some((kw) => norm.includes(kw))) {
      profile.district = canonical;
      break;
    }
  }

  // Rooms
  const roomMatch = message.match(/\b([1-6]\+[0-2])\b/);
  if (roomMatch) {
    profile.rooms = roomMatch[1];
  } else if (norm.includes("villa")) {
    profile.rooms = "5+2";
  }

  // Property code match (e.g., IST-101)
  const codeMatch = message.toUpperCase().match(/\b([A-Z]{2,5}-\d{2,4})\b/);
  if (codeMatch) {
    const found = properties.find(
      (p) => p.code.toUpperCase() === codeMatch[1]
    );
    if (found) {
      profile.interestedPropertyId = found.id;
      if (!profile.district) profile.district = found.district;
      if (!profile.intent) profile.intent = found.type;
    }
  }

  // Budget extraction
  const millionMatch = norm.match(/(\d+(?:[.,]\d+)?)\s*(?:milyon|mn|m\b|million)/);
  const thousandMatch = norm.match(/(\d+(?:[.,]\d+)?)\s*(?:bin|k\b)/);
  const usdMatch = message.match(/\$\s*(\d+(?:[.,]\d+)?)\s*(k|K|m|M)?/);
  const rawLargeMatch = message.match(/\b(\d{1,2}\.\d{3}\.\d{3})\b/);
  const rawRentMatch = message.match(/\b([2-9]\d\.\d{3})\b/);

  if (usdMatch) {
    const num = parseFloat(usdMatch[1].replace(",", "."));
    const unit = (usdMatch[2] || "").toLowerCase();
    const usdAmount = unit === "m" ? num * 1_000_000 : unit === "k" ? num * 1_000 : num;
    const tryApprox = Math.round(usdAmount * 36);
    profile.budgetMax = tryApprox;
    profile.budgetText = `$${usdMatch[1]}${usdMatch[2] || ""} (~${(tryApprox / 1_000_000).toFixed(1)}M TL)`;
    if (!profile.intent && tryApprox >= 1_000_000) profile.intent = "Satılık";
  } else if (millionMatch) {
    const val = parseFloat(millionMatch[1].replace(",", "."));
    if (!Number.isNaN(val) && val > 0 && val < 500) {
      profile.budgetMax = Math.round(val * 1_000_000);
      profile.budgetText = `${val}M TL`;
      if (!profile.intent) profile.intent = "Satılık";
    }
  } else if (rawLargeMatch) {
    const val = parseInt(rawLargeMatch[1].replace(/\./g, ""), 10);
    profile.budgetMax = val;
    profile.budgetText = `${(val / 1_000_000).toFixed(1)}M TL`;
    if (!profile.intent && val >= 1_000_000) profile.intent = "Satılık";
  } else if (thousandMatch) {
    const val = parseFloat(thousandMatch[1].replace(",", "."));
    if (!Number.isNaN(val) && val >= 10 && val <= 500) {
      profile.budgetMax = Math.round(val * 1_000);
      profile.budgetText = `${val}K TL/ay`;
      if (!profile.intent) profile.intent = "Kiralık";
    }
  } else if (rawRentMatch) {
    const val = parseInt(rawRentMatch[1].replace(/\./g, ""), 10);
    profile.budgetMax = val;
    profile.budgetText = `${Math.round(val / 1000)}K TL/ay`;
    if (!profile.intent) profile.intent = "Kiralık";
  }

  // Payment method
  if (norm.includes("nakit") || norm.includes("pesin") || norm.includes("cash")) {
    profile.paymentMethod = "Nakit";
  } else if (norm.includes("kredi") || norm.includes("mortgage")) {
    profile.paymentMethod = "Kredi";
  } else if (norm.includes("takas")) {
    profile.paymentMethod = "Takas";
  }

  // Urgency
  if (
    norm.includes("hemen") ||
    norm.includes("acil") ||
    norm.includes("bu hafta") ||
    norm.includes("bu ay") ||
    norm.includes("asap") ||
    norm.includes("immediately") ||
    norm.includes("yarin")
  ) {
    profile.urgency = "Hemen (1 Ay İçinde)";
  } else if (
    norm.includes("1-3 ay") ||
    norm.includes("onumuzdeki ay") ||
    norm.includes("yazin") ||
    norm.includes("next month")
  ) {
    profile.urgency = "1-3 Ay";
  } else if (
    norm.includes("bakiniyorum") ||
    norm.includes("arastiriyorum") ||
    norm.includes("sadece fiyat") ||
    norm.includes("just looking")
  ) {
    profile.urgency = "Araştırma Aşamasında";
  }

  // Phone extraction (Turkish mobile or international +CC format)
  let extractedPhone: string | undefined;
  const phoneMatch = message.match(
    /(?:\+90[\s-]?|0)?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|\+\d{1,3}[\s-]?\d{3,4}[\s-]?\d{3,4}[\s-]?\d{2,4}/
  );
  if (phoneMatch) {
    extractedPhone = phoneMatch[0].trim();
  }

  // Name extraction with strict stopword filtering to avoid false positives on "ben ..."
  let extractedName: string | undefined;
  const explicitNamePatterns = [
    /(?:ad[ıi]m|ismim)\s+([A-ZÇĞİÖŞÜa-zçğıöşü]{2,15}(?:\s+[A-ZÇĞİÖŞÜa-zçğıöşü]{2,15})?)/i,
    /(?:my name is)\s+([A-Za-z]{2,15}(?:\s+[A-Za-z]{2,15})?)/i,
    /\bben\s+([A-ZÇĞİÖŞÜ][a-zçğıöşü]{1,14}(?:\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü]{1,14})?)/,
  ];
  const stopWords = new Set([
    "satilik",
    "kiralik",
    "yatirim",
    "kadikoy",
    "besiktas",
    "atasehir",
    "uskudar",
    "sariyer",
    "sisli",
    "beylikduzu",
    "nakit",
    "kredi",
    "randevu",
    "hemen",
    "yarin",
    "bugun",
    "cumartesi",
    "pazar",
    "sadece",
    "bir",
    "bu",
    "su",
    "ev",
    "daire",
    "villa",
    "butcem",
    "fiyat",
    "evet",
    "hayir",
    "merhaba",
    "selam",
    "ariyorum",
    "bakiyorum",
    "istiyorum",
    "alacagim",
    "looking",
    "interested",
    "buying",
  ]);
  for (const pat of explicitNamePatterns) {
    const m = message.match(pat);
    if (m && m[1]) {
      const candidate = m[1].trim();
      const words = candidate.split(/\s+/);
      const hasStop = words.some((w) => stopWords.has(normalizeTr(w)));
      if (!hasStop) {
        extractedName = words
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        break;
      }
    }
  }

  // Appointment intent & date/time
  const datePatterns: Array<[RegExp, string]> = [
    [/\byarin\b|\btomorrow\b/i, "Yarın"],
    [/\bbugun\b|\btoday\b/i, "Bugün"],
    [/\bpazartesi\b|\bmonday\b/i, "Pazartesi"],
    [/\bsali\b|\btuesday\b/i, "Salı"],
    [/\bcarsamba\b|\bwednesday\b/i, "Çarşamba"],
    [/\bpersembe\b|\bthursday\b/i, "Perşembe"],
    [/\bcuma\b|\bfriday\b/i, "Cuma"],
    [/\bcumartesi\b|\bsaturday\b/i, "Cumartesi"],
    [/\bpazar\b|\bsunday\b/i, "Pazar"],
    [/\bhafta sonu\b|\bweekend\b/i, "Cumartesi"],
  ];

  let appointmentDate: string | undefined;
  for (const [re, label] of datePatterns) {
    if (re.test(norm)) {
      appointmentDate = label;
      break;
    }
  }

  const timeMatch = message.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/) ||
    norm.match(/saat\s*([01]?\d|2[0-3])\b/);
  let appointmentTime: string | undefined;
  if (timeMatch) {
    const hh = timeMatch[1].padStart(2, "0");
    const mm = timeMatch[2] || "00";
    appointmentTime = `${hh}:${mm}`;
  }

  const wantsAppointment =
    norm.includes("randevu") ||
    norm.includes("gormek ist") ||
    norm.includes("gosterim") ||
    norm.includes("yerinde gor") ||
    norm.includes("ziyaret") ||
    norm.includes("viewing") ||
    norm.includes("schedule") ||
    norm.includes("visit") ||
    Boolean(appointmentDate && appointmentTime);

  return {
    profile,
    extractedName,
    extractedPhone,
    wantsAppointment,
    appointmentDate,
    appointmentTime,
  };
}

export function matchProperties(
  profile: LeadProfile,
  properties: Property[]
): Property[] {
  const active = properties.filter((p) => p.status === "Aktif");
  if (active.length === 0) return [];

  if (profile.interestedPropertyId) {
    const exact = active.find((p) => p.id === profile.interestedPropertyId);
    if (exact) {
      const others = active
        .filter((p) => p.id !== exact.id)
        .slice(0, 1);
      return [exact, ...others];
    }
  }

  const scored = active.map((p) => {
    let score = 0;

    // Intent match
    if (profile.intent === "Kiralık") {
      score += p.type === "Kiralık" ? 40 : -50;
    } else if (profile.intent === "Satılık") {
      score += p.type === "Satılık" ? 35 : -50;
    } else if (profile.intent === "Yatırım") {
      score += p.type === "Satılık" ? 30 : -40;
      if (p.monthlyRentEstimate) score += 15;
      if (p.citizenshipEligible && profile.language === "en") score += 25;
    }

    // District match
    if (profile.district) {
      if (normalizeTr(p.district) === normalizeTr(profile.district)) {
        score += 35;
      }
    }

    // Rooms match
    if (profile.rooms && p.rooms === profile.rooms) {
      score += 20;
    }

    // Budget match (allow +20% stretch)
    if (profile.budgetMax) {
      if (p.price <= profile.budgetMax * 1.15 && p.price >= profile.budgetMax * 0.4) {
        score += 30;
      } else if (p.price <= profile.budgetMax * 1.35) {
        score += 10;
      } else {
        score -= 25;
      }
    }

    // Credit check
    if (profile.paymentMethod === "Kredi" && p.creditEligible) {
      score += 10;
    }

    return { property: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).slice(0, 2);
  if (top.length > 0) return top.map((s) => s.property);
  return scored.slice(0, 2).map((s) => s.property);
}

export function calculateLeadScore(
  profile: LeadProfile,
  hasPhone: boolean,
  hasAppointment: boolean
): { score: number; temperature: LeadTemperature } {
  let score = 15;
  if (profile.intent) score += 15;
  if (profile.district) score += 12;
  if (profile.budgetMax) score += 18;
  if (profile.rooms) score += 8;
  if (profile.paymentMethod === "Nakit") score += 15;
  else if (profile.paymentMethod === "Kredi") score += 10;
  if (profile.urgency === "Hemen (1 Ay İçinde)") score += 15;
  else if (profile.urgency === "1-3 Ay") score += 8;
  if (hasPhone) score += 12;
  if (hasAppointment) score += 15;

  const capped = Math.min(100, score);
  const temperature: LeadTemperature =
    capped >= 75 ? "Sıcak" : capped >= 45 ? "Ilık" : "Soğuk";
  return { score: capped, temperature };
}

export function buildAiSummary(
  leadName: string,
  profile: LeadProfile,
  matched: Property[],
  bookedAppt?: { dateText: string; timeText: string; propertyCode: string }
): string {
  const parts: string[] = [];
  if (profile.district) parts.push(`${profile.district} bölgesinde`);
  if (profile.budgetText) parts.push(`${profile.budgetText} bütçeyle`);
  if (profile.rooms) parts.push(profile.rooms);
  if (profile.intent) parts.push(profile.intent.toLowerCase());
  else parts.push("gayrimenkul");

  let sentence =
    parts.length > 1
      ? `${parts.join(" ")} arayışında.`
      : `${leadName} yeni sohbet başlattı, ihtiyaç analizi sürüyor.`;

  if (profile.paymentMethod && profile.paymentMethod !== "Belirsiz") {
    sentence += ` Ödeme tipi: ${profile.paymentMethod}.`;
  }
  if (profile.urgency) {
    sentence += ` Zamanlama: ${profile.urgency}.`;
  }
  if (bookedAppt) {
    sentence += ` ${bookedAppt.propertyCode} için ${bookedAppt.dateText} ${bookedAppt.timeText} randevusu oluşturuldu.`;
  } else if (matched[0]) {
    sentence += ` Önerilen portföy: ${matched[0].code} (${matched[0].district}).`;
  }
  return sentence;
}

function generateDemoResponse(
  message: string,
  lead: Lead,
  profile: LeadProfile,
  matched: Property[],
  signals: ReturnType<typeof extractSignals>,
  settings: AgencySettings
): {
  reply: string;
  quickReplies: string[];
  recommendedIds: string[];
  bookedAppointment?: Omit<Appointment, "id" | "createdAt">;
} {
  const isEn = profile.language === "en";
  const normMsg = normalizeTr(message);
  const topProp = matched[0];
  const hasPhone =
    Boolean(signals.extractedPhone) ||
    (lead.phone !== "Henüz alınmadı" && lead.phone.length > 5);
  const displayName =
    signals.extractedName ||
    (!lead.name.startsWith("Yeni Ziyaretçi") && !lead.name.startsWith("Ziyaretçi")
      ? lead.name
      : undefined);

  // Special utility intents: Mortgage calculation, Location pin, Gratitude/Closing
  if (
    topProp &&
    (normMsg.includes("kredi hesap") ||
      normMsg.includes("taksit") ||
      normMsg.includes("mortgage calc"))
  ) {
    if (topProp.type === "Kiralık") {
      return {
        reply: `**${topProp.code}** kiralık portföydür (Aylık **${formatTRY(topProp.price)}** + 1 kira depozito). Dilerseniz satılık krediye uygun alternatiflerimizi de hesaplayabilirim.`,
        quickReplies: ["Satılık 3+1 alternatifleri göster", "Teşekkürler, görüşürüz"],
        recommendedIds: [topProp.id],
      };
    }
    const downPayment = Math.round(topProp.price * 0.25);
    const loanAmount = topProp.price - downPayment;
    const r = 0.0289; // monthly indicative rate
    const n = 120;
    const monthlyPayment = Math.round(
      (loanAmount * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1)
    );
    return {
      reply: `**${topProp.code} (${formatTRY(topProp.price)})** için örnek konut kredisi özeti:\n\n💰 **%25 Peşinat:** ${formatTRY(downPayment)}\n🏦 **Kredi Tutarı:** ${formatTRY(loanAmount)}\n📅 **120 Ay Tahmini Taksit:** ~${formatTRY(monthlyPayment)}/ay\n\nAnlaşmalı bankalarımız üzerinden güncel oranlarla ön onay sürecini danışmanımız **${settings.advisorName}** ücretsiz yönetiyor.`,
      quickReplies: ["Konum bilgisini paylaş", "Teşekkürler, görüşürüz"],
      recommendedIds: [topProp.id],
    };
  }

  if (
    topProp &&
    (normMsg.includes("konum") ||
      normMsg.includes("adres") ||
      normMsg.includes("location") ||
      normMsg.includes("harita"))
  ) {
    return {
      reply: isEn
        ? `📍 **Location for ${topProp.code}:** ${topProp.district} / ${topProp.neighborhood}, ${topProp.city}. Exact WhatsApp location pin and building dossier are shared with ${hasPhone ? lead.phone : "your WhatsApp number"} before the viewing.`
        : `📍 **${topProp.code} Konum Özeti:** ${topProp.district} / ${topProp.neighborhood} (${topProp.city}). ${topProp.description}\n\nTam harita pini ve kat planı PDF dosyası randevu öncesi **${hasPhone ? lead.phone : "WhatsApp numaranıza"}** iletilecektir.`,
      quickReplies: isEn
        ? ["Show another option", "Thank you"]
        : ["Kredi hesaplaması yap", "Teşekkürler, görüşürüz"],
      recommendedIds: [topProp.id],
    };
  }

  if (
    normMsg.includes("tesekkur") ||
    normMsg.includes("sag ol") ||
    normMsg.includes("gorusuruz") ||
    normMsg.includes("thank") ||
    normMsg.includes("bye")
  ) {
    return {
      reply: isEn
        ? `You're very welcome${displayName ? `, ${displayName}` : ""}! Our advisor **${settings.advisorName}** will be in touch shortly. Feel free to message anytime — I'm here 24/7.`
        : `Rica ederim${displayName ? ` ${displayName}` : ""}! Danışmanımız **${settings.advisorName}** sizinle ilgilenmek için hazır. Aklınıza takılan herhangi bir soruda 7/24 buradan yazabilirsiniz. Görüşmek üzere! 👋`,
      quickReplies: [],
      recommendedIds: [],
    };
  }

  // Case 1: Ready to book appointment (has date/time or requested viewing + phone)
  if (
    topProp &&
    signals.wantsAppointment &&
    (signals.appointmentDate || signals.appointmentTime) &&
    hasPhone
  ) {
    const dateText = signals.appointmentDate || "Yarın";
    const timeText = signals.appointmentTime || "14:00";
    const phone = signals.extractedPhone || lead.phone;
    const customerName = displayName || "Değerli Müşterimiz";

    const reply = isEn
      ? `Confirmed, ${customerName}! I have booked your private viewing for **${topProp.code} — ${topProp.title}** on **${dateText} at ${timeText}** with our senior advisor **${settings.advisorName}**. We will send the exact location pin to ${phone}.`
      : `Harika ${displayName ? `${displayName}, ` : ""}yer gösterim randevunuzu hemen oluşturdum! ✅\n\n📍 **Portföy:** ${topProp.code} — ${topProp.title}\n🗓️ **Tarih / Saat:** ${dateText}, ${timeText}\n👤 **Danışman:** ${settings.advisorName}\n\nKonum ve ön bilgilendirme dosyasını **${phone}** numarasına WhatsApp üzerinden iletiyoruz. Başka bir sorunuz var mı?`;

    return {
      reply,
      quickReplies: isEn
        ? ["Send location details", "Show another option"]
        : ["Konum bilgisini paylaş", "Kredi hesaplaması yap", "Teşekkürler, görüşürüz"],
      recommendedIds: [topProp.id],
      bookedAppointment: {
        leadId: lead.id,
        leadName: customerName,
        leadPhone: phone,
        propertyId: topProp.id,
        propertyTitle: topProp.title,
        propertyCode: topProp.code,
        dateText,
        timeText,
        advisorName: topProp.advisorName || settings.advisorName,
        status: "Onaylandı",
        notes: `${profile.paymentMethod || "Ödeme belirtilmedi"} • ${profile.budgetText || "Bütçe görüşülecek"}`,
      },
    };
  }

  // Case 2: Wants appointment, missing date/time or phone
  if (topProp && signals.wantsAppointment) {
    const reply = isEn
      ? `I would be happy to arrange a viewing for **${topProp.code} (${topProp.title})**. Could you please share your preferred **day & time** along with your **name and WhatsApp phone number**?`
      : `**${topProp.code} — ${topProp.title}** için yer gösterimi hemen organize edebilirim! Size en uygun **gün / saat** bilgisini ve **adınız + telefon numaranızı** paylaşabilir misiniz?`;
    return {
      reply,
      quickReplies: isEn
        ? ["Tomorrow 14:00, my name is Alex, +90 532 111 22 33"]
        : [
            "Yarın 14:00 uygun, adım Emre Kaya, 0532 555 44 33",
            "Cumartesi 11:30 uygun, adım Zeynep Demir, 0544 321 98 76",
          ],
      recommendedIds: [topProp.id],
    };
  }

  // Case 3: We have strong signals (intent + district or budget) -> Recommend properties & ask next missing qualification
  if (topProp && (profile.district || profile.budgetMax || profile.intent)) {
    const secondProp = matched[1];
    const roiLine =
      topProp.monthlyRentEstimate && topProp.type === "Satılık"
        ? isEn
          ? ` Est. rent: ${formatTRY(topProp.monthlyRentEstimate)}/mo.`
          : ` Tahmini kira getirisi: ${formatTRY(topProp.monthlyRentEstimate)}/ay.`
        : "";

    const priceLabel =
      topProp.type === "Kiralık"
        ? `${formatTRY(topProp.price)}/ay`
        : formatTRY(topProp.price);

    let intro = isEn
      ? `Great choice! Based on your criteria, our strongest match is **${topProp.code} — ${topProp.title}** (${topProp.rooms}, ${topProp.areaSqm} m², **${priceLabel}**).${roiLine}`
      : `Harika! Kriterlerinize en uygun portföyümüz: **${topProp.code} — ${topProp.title}** (${topProp.district} / ${topProp.neighborhood}, ${topProp.rooms}, ${topProp.areaSqm} m², **${priceLabel}**).${roiLine}`;

    if (secondProp && secondProp.type === topProp.type) {
      const p2Price =
        secondProp.type === "Kiralık"
          ? `${formatTRY(secondProp.price)}/ay`
          : formatTRY(secondProp.price);
      intro += isEn
        ? `\n\nAs an alternative, we also have **${secondProp.code} — ${secondProp.title}** (**${p2Price}**).`
        : `\n\nAlternatif olarak **${secondProp.code} — ${secondProp.title}** (**${p2Price}**) portföyümüz de mevcut.`;
    }

    // Decide smartest next question
    let followUp = "";
    let quickReplies: string[] = [];

    if (!profile.budgetMax) {
      followUp = isEn
        ? "\n\nWhat is your target budget range and are you planning cash or mortgage?"
        : "\n\nSize daha nokta atışı alternatifler sunabilmem için düşündüğünüz **bütçe aralığı** ve **ödeme planınız (nakit / kredi)** nedir?";
      quickReplies = isEn
        ? ["Around $400K, cash buyer", "Schedule a viewing tomorrow 15:00"]
        : [
            "Bütçem 12M TL, nakit alacağım",
            "8M TL civarı, kredi kullanacağım",
            "45 bin TL kiralık bütçem var",
          ];
    } else if (!profile.paymentMethod && profile.intent !== "Kiralık") {
      followUp = isEn
        ? "\n\nWill this be a cash purchase or mortgage? Also, would you like to book a viewing this week?"
        : "\n\nAlımı **nakit** mi yoksa **konut kredisi** ile mi planlıyorsunuz? Dilerseniz bu hafta için hızlıca yer gösterim randevusu planlayalım.";
      quickReplies = isEn
        ? [
            "Cash purchase, book viewing tomorrow 14:00",
            "Tell me about Turkish Citizenship eligibility",
          ]
        : [
            "Nakit alacağım, yarın 14:00 randevu alalım",
            "Krediye uygun mu? Cumartesi 11:30 görmek istiyorum",
          ];
    } else {
      followUp = isEn
        ? "\n\nWould you like to schedule a private viewing or WhatsApp video tour? Just share a day, time, and your phone number."
        : "\n\nBu portföyü yerinde görmek ister misiniz? Uygun olduğunuz **gün/saat** ile **adınız ve telefon numaranızı** yazmanız yeterli, hemen danışmanımız adına takvime işleyeyim.";
      quickReplies = isEn
        ? ["Yes, tomorrow 15:00. My name is John, +44 7700 900123"]
        : [
            "Yarın saat 14:00 için randevu alalım. Adım Emre Kaya, 0532 555 44 33",
            "Cumartesi 11:30 uygun. Adım Selin Arslan, 0541 222 33 44",
          ];
    }

    return {
      reply: `${intro}${followUp}`,
      quickReplies,
      recommendedIds: secondProp && secondProp.type === topProp.type
        ? [topProp.id, secondProp.id]
        : [topProp.id],
    };
  }

  // Case 4: Greeting or very open question
  const reply = isEn
    ? `Hello! Welcome to **${settings.agencyName}**. I can instantly match you with our active portfolio in ${settings.city}. Are you looking to **buy, rent, or invest**, and which district/budget do you have in mind?`
    : `Merhaba! **${settings.agencyName}** AI Danışmanı olarak size yardımcı olmaktan mutluluk duyarım. **Satılık, kiralık veya yatırımlık** nasıl bir mülk arıyorsunuz? Düşündüğünüz **ilçe ve bütçeyi** paylaşırsanız aktif portföyümüzden en uygun seçenekleri hemen listeleyeyim.`;

  return {
    reply,
    quickReplies: isEn
      ? [
          "Investment apartment in Besiktas, $750K cash",
          "Looking for a 3+1 to buy in Kadikoy",
        ]
      : [
          "Kadıköy'de 12M TL bütçeyle 3+1 satılık arıyorum",
          "Ataşehir'de 8M TL yatırımlık yüksek kira getirili daire",
          "Beşiktaş'ta 45 bin TL kiralık 2+1 arıyorum",
        ],
    recommendedIds: [],
  };
}

async function callGeminiAPI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: Array<{ role: string; content: string }>,
  userMessage: string
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model || "gemini-2.5-flash"
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API ${res.status}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini empty response");
  return text;
}

async function callOpenAIAPI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  history: Array<{ role: string; content: string }>,
  userMessage: string
): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || "gpt-4o-mini",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        ...history.slice(-8).map((m) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.content,
        })),
        { role: "user", content: userMessage },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API ${res.status}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenAI empty response");
  return text;
}

export async function processIncomingMessage(params: {
  message: string;
  lead: Lead;
  properties: Property[];
  settings: AgencySettings;
}): Promise<AIProcessResult> {
  const { message, lead, properties, settings } = params;

  // Step 1: Always run deterministic NLU extraction & portfolio matching
  const signals = extractSignals(message, lead.profile, properties);
  const matched = matchProperties(signals.profile, properties);

  const effectiveGeminiKey =
    settings.geminiApiKey?.trim() || process.env.GEMINI_API_KEY?.trim() || "";
  const effectiveOpenAIKey =
    settings.openaiApiKey?.trim() || process.env.OPENAI_API_KEY?.trim() || "";

  // Step 2: Check if real LLM is selected and configured
  const shouldUseGemini =
    settings.aiProvider === "gemini" && Boolean(effectiveGeminiKey);
  const shouldUseOpenAI =
    settings.aiProvider === "openai" && Boolean(effectiveOpenAIKey);

  let demoResult = generateDemoResponse(
    message,
    lead,
    signals.profile,
    matched,
    signals,
    settings
  );

  let reply = demoResult.reply;
  let quickReplies = demoResult.quickReplies;
  let recommendedIds = demoResult.recommendedIds;
  let bookedAppointment = demoResult.bookedAppointment;
  let providerUsed: "demo" | "gemini" | "openai" = "demo";
  let fallbackNote: string | undefined;

  if (shouldUseGemini || shouldUseOpenAI) {
    const catalogSummary = properties
      .filter((p) => p.status === "Aktif")
      .map(
        (p) =>
          `[${p.id} | ${p.code}] ${p.type} ${p.category} - ${p.district}/${p.neighborhood} - ${p.rooms}, ${p.areaSqm}m², Fiyat: ${formatTRY(p.price)}${p.type === "Kiralık" ? "/ay" : ""}${p.monthlyRentEstimate ? ` (Tahmini kira: ${formatTRY(p.monthlyRentEstimate)})` : ""}, Kredi:${p.creditEligible ? "Evet" : "Hayır"}, Vatandaşlık:${p.citizenshipEligible ? "Evet" : "Hayır"} — ${p.title}`
      )
      .join("\n");

    const systemPrompt = `Sen "${settings.agencyName}" adına çalışan elit, güven veren ve satış odaklı bir yapay zeka gayrimenkul danışmanısın. Müşteri hangi dilde yazarsa (Türkçe veya İngilizce) o dilde yanıt ver.
Amacın:
1. Müşteriyi sıcak karşıla, aktif portföyden kriterlerine en uygun 1-2 mülkü kodu ve fiyatıyla öner.
2. Eksik olan bilgileri (bütçe, ilçe, ödeme yöntemi nakit/kredi, ad-soyad ve telefon) sıkmadan tek seferde 1-2 kısa soruyla öğren.
3. Müşteri randevu için gün/saat ve iletişim bilgisi verdiyse randevuyu onayla.
4. Kısa, WhatsApp formatına uygun, akıcı yanıtlar yaz (en fazla 4-5 cümle).

AKTİF PORTFÖY:
${catalogSummary}

MEVCUT MÜŞTERİ PROFİLİ:
${JSON.stringify(signals.profile)}

SADECE GEÇERLİ JSON DÖNDÜR:
{
  "reply": "Müşteriye gidecek mesaj",
  "recommendedPropertyIds": ["prop-1"],
  "quickReplies": ["Hızlı cevap önerisi 1", "Hızlı cevap önerisi 2"]
}`;

    try {
      const rawJson = shouldUseGemini
        ? await callGeminiAPI(
            effectiveGeminiKey,
            settings.geminiModel,
            systemPrompt,
            lead.messages,
            message
          )
        : await callOpenAIAPI(
            effectiveOpenAIKey,
            settings.openaiModel,
            systemPrompt,
            lead.messages,
            message
          );

      const parsed = JSON.parse(rawJson) as {
        reply?: string;
        recommendedPropertyIds?: string[];
        quickReplies?: string[];
      };

      if (parsed.reply) {
        reply = parsed.reply;
        providerUsed = shouldUseGemini ? "gemini" : "openai";
      }
      if (Array.isArray(parsed.recommendedPropertyIds)) {
        const validIds = parsed.recommendedPropertyIds.filter((id) =>
          properties.some((p) => p.id === id)
        );
        if (validIds.length > 0) recommendedIds = validIds;
      }
      if (Array.isArray(parsed.quickReplies) && parsed.quickReplies.length > 0) {
        quickReplies = parsed.quickReplies.slice(0, 3);
      }
    } catch (err) {
      fallbackNote = `Canlı AI API yanıt veremedi (${
        err instanceof Error ? err.message : "hata"
      }), Akıllı Demo Modu devreye alındı.`;
    }
  } else if (settings.aiProvider !== "demo") {
    fallbackNote =
      "API anahtarı girilmediği için Akıllı Demo Modu otomatik kullanıldı.";
  }

  const hasPhone =
    Boolean(signals.extractedPhone) ||
    (lead.phone !== "Henüz alınmadı" && lead.phone.length > 5);
  const { score, temperature } = calculateLeadScore(
    signals.profile,
    hasPhone,
    Boolean(bookedAppointment)
  );

  const aiSummary = buildAiSummary(
    signals.extractedName || lead.name,
    signals.profile,
    matched,
    bookedAppointment
      ? {
          dateText: bookedAppointment.dateText,
          timeText: bookedAppointment.timeText,
          propertyCode: bookedAppointment.propertyCode,
        }
      : undefined
  );

  return {
    reply,
    updatedProfile: signals.profile,
    extractedName: signals.extractedName,
    extractedPhone: signals.extractedPhone,
    recommendedPropertyIds: recommendedIds,
    quickReplies,
    score,
    temperature,
    aiSummary,
    bookedAppointment,
    providerUsed,
    fallbackNote,
  };
}

