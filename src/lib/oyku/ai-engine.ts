import {
  AcademySettings,
  ArtCourse,
  LeadTemperature,
  StudentLead,
  StudentProfile,
  TrialApplication,
} from "@/types/oyku";

export interface OykuAIResult {
  reply: string;
  updatedProfile: StudentProfile;
  extractedName?: string;
  extractedPhone?: string;
  recommendedCourseIds: string[];
  quickReplies: string[];
  score: number;
  temperature: LeadTemperature;
  aiSummary: string;
  bookedApplication?: Omit<TrialApplication, "id" | "createdAt">;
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

function extractStudentSignals(
  message: string,
  existing: StudentProfile,
  courses: ArtCourse[]
): {
  profile: StudentProfile;
  extractedName?: string;
  extractedPhone?: string;
  wantsTrial: boolean;
  dateText?: string;
  timeText?: string;
  asksCertification: boolean;
  asksPriceOrInfo: boolean;
  asksLevelInfo: boolean;
} {
  const norm = normalizeTr(message);
  const profile: StudentProfile = { ...existing };

  // Branch extraction
  if (
    norm.includes("uskudar") ||
    norm.includes("istanbul") ||
    norm.includes("bulgurlu") ||
    norm.includes("goztepe") ||
    norm.includes("anadolu")
  ) {
    profile.branch = "İstanbul (Üsküdar)";
  } else if (norm.includes("edirne") || norm.includes("kocasinan")) {
    profile.branch = "Edirne Merkez";
  }

  // Course / Discipline extraction
  const courseMap: Array<[string[], string]> = [
    [["konservatuar", "konservatuvar", "guzel sanatlar", "gsl", "yetenek sinav", "fakulte"], "Konservatuvar & GSL Hazırlık"],
    [["bale", "vaganova", "dans", "modern dans"], "Klasik Bale"],
    [["piyano", "piano"], "Piyano"],
    [["keman", "violin"], "Keman"],
    [["gitar", "guitar", "yan flut", "flut", "san", "ses egitim"], "Gitar / Enstrüman"],
    [["resim", "karakalem", "ebru", "tuval", "yagli boya", "desen"], "Resim & Görsel Sanatlar"],
    [["drama", "tiyatro", "oyunculuk", "diksiyon"], "Yaratıcı Drama & Tiyatro"],
    [["oyun grubu", "erken cocukluk", "orff", "ritim"], "Erken Çocukluk Sanat"],
  ];

  // Also check custom added courses dynamically
  for (const c of courses) {
    const firstWord = normalizeTr(c.title.split(" ")[0]);
    if (firstWord.length >= 4 && norm.includes(firstWord)) {
      profile.courseInterest = c.title;
    }
  }
  for (const [keywords, canonical] of courseMap) {
    if (keywords.some((kw) => norm.includes(kw))) {
      profile.courseInterest = canonical;
      break;
    }
  }

  // Course code match
  const codeMatch = message.toUpperCase().match(/\b(OS-\d{2,4})\b/);
  if (codeMatch) {
    const found = courses.find((c) => c.code.toUpperCase() === codeMatch[1]);
    if (found) profile.courseInterest = found.title;
  }

  // Age extraction
  const ageNumMatch = norm.match(/\b(\d{1,2})\s*(?:yas|yasinda|yasindaki)\b/);
  if (ageNumMatch) {
    const age = parseInt(ageNumMatch[1], 10);
    if (age >= 2 && age <= 80) {
      profile.ageText = `${age} yaş`;
      if (age <= 5) profile.ageGroup = "Erken Çocukluk (3-5)";
      else if (age <= 12) profile.ageGroup = "Çocuk (6-12)";
      else if (age <= 18) profile.ageGroup = "Genç (13-18)";
      else profile.ageGroup = "Yetişkin (18+)";
    }
  } else if (norm.includes("yetiskin") || norm.includes("is cikisi") || norm.includes("kendim icin")) {
    profile.ageGroup = "Yetişkin (18+)";
    if (!profile.ageText) profile.ageText = "Yetişkin";
  } else if (norm.includes("lise") || norm.includes("8. sinif") || norm.includes("universite")) {
    profile.ageGroup = "Genç (13-18)";
    if (!profile.ageText) profile.ageText = "13–18 yaş";
  } else if (norm.includes("kizim") || norm.includes("oglum") || norm.includes("cocugum")) {
    if (!profile.ageGroup) profile.ageGroup = "Çocuk (6-12)";
  }

  // Level extraction
  if (
    norm.includes("konservatu") ||
    norm.includes("guzel sanatlar") ||
    norm.includes("yetenek sinav") ||
    norm.includes("gsl")
  ) {
    profile.level = "Konservatuvar & GSL Hazırlık";
    profile.goal = "Konservatuvar / GSL Sınavı";
  } else if (
    norm.includes("sifirdan") ||
    norm.includes("baslangic") ||
    norm.includes("hic bilm") ||
    norm.includes("ilk kez") ||
    norm.includes("yeni basla")
  ) {
    profile.level = "Başlangıç (Sıfırdan)";
  } else if (norm.includes("orta seviye") || norm.includes("1 yil") || norm.includes("2 yil") || norm.includes("biraz cal")) {
    profile.level = "Orta Seviye";
  } else if (norm.includes("ileri") || norm.includes("grade") || norm.includes("profesyonel")) {
    profile.level = "İleri / Performans";
  }

  // Goal / certification
  const asksCertification =
    norm.includes("sertifika") ||
    norm.includes("abrsm") ||
    norm.includes("sagep") ||
    norm.includes("meb") ||
    norm.includes("diploma") ||
    norm.includes("kraliyet");

  if (asksCertification && !profile.goal) {
    profile.goal = "Sertifika (MEB/ABRSM/SAGEP)";
  } else if (norm.includes("hobi") || norm.includes("gelisim")) {
    profile.goal = "Hobi & Gelişim";
  }

  // Phone extraction
  let extractedPhone: string | undefined;
  const phoneMatch = message.match(
    /(?:\+90[\s-]?|0)?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/
  );
  if (phoneMatch) extractedPhone = phoneMatch[0].trim();

  // Name extraction with stopword guard
  let extractedName: string | undefined;
  const namePatterns = [
    /(?:ad[ıi]m|ismim)\s+([A-ZÇĞİÖŞÜa-zçğıöşü]{2,15}(?:\s+[A-ZÇĞİÖŞÜa-zçğıöşü]{2,15})?)/i,
    /\bben\s+([A-ZÇĞİÖŞÜ][a-zçğıöşü]{1,14}(?:\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü]{1,14})?)/,
  ];
  const stopWords = new Set([
    "piyano", "bale", "keman", "gitar", "resim", "drama", "tiyatro", "uskudar",
    "edirne", "istanbul", "yarin", "bugun", "cumartesi", "pazar", "deneme",
    "randevu", "basvuru", "kayit", "yetiskin", "cocuk", "sifirdan", "baslangic",
    "merhaba", "selam", "ariyorum", "bakiyorum", "istiyorum",
  ]);
  for (const pat of namePatterns) {
    const m = message.match(pat);
    if (m && m[1]) {
      const words = m[1].trim().split(/\s+/);
      if (!words.some((w) => stopWords.has(normalizeTr(w)))) {
        extractedName = words
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        break;
      }
    }
  }

  // Date & Time
  const datePatterns: Array<[RegExp, string]> = [
    [/\byarin\b/i, "Yarın"],
    [/\bbugun\b/i, "Bugün"],
    [/\bpazartesi\b/i, "Pazartesi"],
    [/\bsali\b/i, "Salı"],
    [/\bcarsamba\b/i, "Çarşamba"],
    [/\bpersembe\b/i, "Perşembe"],
    [/\bcuma\b/i, "Cuma"],
    [/\bcumartesi\b/i, "Cumartesi"],
    [/\bpazar\b/i, "Pazar"],
    [/\bhafta sonu\b/i, "Cumartesi"],
  ];
  let dateText: string | undefined;
  for (const [re, label] of datePatterns) {
    if (re.test(norm)) {
      dateText = label;
      break;
    }
  }

  const timeMatch =
    message.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/) ||
    norm.match(/saat\s*([01]?\d|2[0-3])\b/);
  let timeText: string | undefined;
  if (timeMatch) {
    timeText = `${timeMatch[1].padStart(2, "0")}:${timeMatch[2] || "00"}`;
  }

  if (dateText || timeText) {
    profile.preferredDay = [dateText, timeText].filter(Boolean).join(" ");
  }

  const wantsTrial =
    norm.includes("deneme") ||
    norm.includes("tanisma") ||
    norm.includes("basvur") ||
    norm.includes("kayit") ||
    norm.includes("randevu") ||
    norm.includes("katilmak ist") ||
    Boolean(dateText && timeText);

  const asksPriceOrInfo =
    norm.includes("ucret") ||
    norm.includes("fiyat") ||
    norm.includes("aylik") ||
    norm.includes("kontenjan") ||
    norm.includes("saat");

  const asksLevelInfo =
    norm.includes("seviye") ||
    norm.includes("belirle") ||
    norm.includes("hangi sinif") ||
    norm.includes("uygun mu");

  return {
    profile,
    extractedName,
    extractedPhone,
    wantsTrial,
    dateText,
    timeText,
    asksCertification,
    asksPriceOrInfo,
    asksLevelInfo,
  };
}

function matchCourses(profile: StudentProfile, courses: ArtCourse[]): ArtCourse[] {
  const open = courses.filter((c) => c.status !== "Dolu");
  if (open.length === 0) return [];

  const interest = normalizeTr(profile.courseInterest || "");

  const scored = open.map((c) => {
    let score = 0;
    const titleNorm = normalizeTr(c.title + " " + c.category + " " + c.description);

    if (interest) {
      if (interest.includes("konservatu") || interest.includes("gsl")) {
        if (c.category === "Sınav Hazırlık") score += 60;
      } else if (interest.includes("bale")) {
        if (titleNorm.includes("bale")) score += 60;
      } else if (interest.includes("piyano")) {
        if (titleNorm.includes("piyano")) score += 60;
      } else if (interest.includes("keman") || interest.includes("gitar") || interest.includes("enstruman")) {
        if (titleNorm.includes("keman") || titleNorm.includes("gitar")) score += 60;
      } else if (interest.includes("resim") || interest.includes("gorsel")) {
        if (c.category === "Görsel Sanatlar") score += 60;
      } else if (interest.includes("drama") || interest.includes("tiyatro")) {
        if (titleNorm.includes("drama") || titleNorm.includes("tiyatro")) score += 60;
      } else if (interest.includes("erken")) {
        if (titleNorm.includes("erken")) score += 60;
      } else if (titleNorm.includes(interest.split(" ")[0])) {
        score += 55;
      }
    }

    if (profile.ageGroup === "Erken Çocukluk (3-5)") {
      if (titleNorm.includes("erken") || titleNorm.includes("bale") || titleNorm.includes("4–14")) {
        score += 20;
      }
    } else if (profile.ageGroup === "Genç (13-18)" && profile.level === "Konservatuvar & GSL Hazırlık") {
      if (c.category === "Sınav Hazırlık") score += 35;
    }

    if (profile.level && c.levels.includes(profile.level)) {
      score += 15;
    }

    if (profile.goal === "Sertifika (MEB/ABRSM/SAGEP)" && c.certification) {
      score += 15;
    }

    return { course: c, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const matched = scored.filter((s) => s.score > 10).slice(0, 2);
  if (matched.length > 0) return matched.map((m) => m.course);
  return scored.slice(0, 2).map((m) => m.course);
}

function scoreStudentLead(
  profile: StudentProfile,
  hasPhone: boolean,
  hasBooked: boolean
): { score: number; temperature: LeadTemperature } {
  let score = 15;
  if (profile.courseInterest) score += 18;
  if (profile.ageGroup || profile.ageText) score += 14;
  if (profile.level) score += 14;
  if (profile.branch) score += 12;
  if (profile.goal) score += 10;
  if (profile.preferredDay) score += 10;
  if (hasPhone) score += 15;
  if (hasBooked) score += 15;

  const capped = Math.min(100, score);
  const temperature: LeadTemperature =
    capped >= 75 ? "Sıcak" : capped >= 45 ? "Ilık" : "Soğuk";
  return { score: capped, temperature };
}

function buildStudentSummary(
  name: string,
  profile: StudentProfile,
  matched: ArtCourse[],
  booked?: { dateText: string; timeText: string; courseCode: string; branch: string }
): string {
  const parts: string[] = [];
  if (profile.branch) parts.push(`${profile.branch} şubesi için`);
  if (profile.ageText) parts.push(`${profile.ageText}`);
  if (profile.level) parts.push(profile.level.toLowerCase());
  if (profile.courseInterest) parts.push(`${profile.courseInterest} eğitimi`);
  else parts.push("sanat eğitimi");

  let summary =
    parts.length > 1
      ? `${parts.join(" ")} hakkında bilgi alıyor.`
      : `${name} sohbet başlattı, ders ve seviye analizi sürüyor.`;

  if (profile.goal) summary += ` Hedef: ${profile.goal}.`;
  if (booked) {
    summary += ` ${booked.courseCode} için ${booked.branch} şubesinde ${booked.dateText} ${booked.timeText} tanışma/deneme dersi planlandı.`;
  } else if (matched[0]) {
    summary += ` Eşleşen program: ${matched[0].code} (${matched[0].title}).`;
  }
  return summary;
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
      generationConfig: { temperature: 0.4, responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API ${res.status}`);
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
  if (!res.ok) throw new Error(`OpenAI API ${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenAI empty response");
  return text;
}

export async function processOykuMessage(params: {
  message: string;
  lead: StudentLead;
  courses: ArtCourse[];
  settings: AcademySettings;
}): Promise<OykuAIResult> {
  const { message, lead, courses, settings } = params;
  const signals = extractStudentSignals(message, lead.profile, courses);
  const matched = matchCourses(signals.profile, courses);
  const topCourse = matched[0];
  const normMsg = normalizeTr(message);

  const hasPhone =
    Boolean(signals.extractedPhone) ||
    (lead.phone !== "Henüz alınmadı" && lead.phone.length > 5);
  const displayName =
    signals.extractedName ||
    (!lead.name.startsWith("Yeni Aday") && !lead.name.startsWith("Ziyaretçi")
      ? lead.name
      : undefined);

  let reply = "";
  let quickReplies: string[] = [];
  let recommendedCourseIds: string[] = [];
  let bookedApplication: Omit<TrialApplication, "id" | "createdAt"> | undefined;

  // Polite closing
  if (normMsg.includes("tesekkur") || normMsg.includes("sag ol") || normMsg.includes("gorusuruz")) {
    reply = `Rica ederim${displayName ? ` ${displayName}` : ""}! **${settings.academyName}** ailesi olarak sizi tanışma dersimizde ağırlamak için sabırsızlanıyoruz. Başka bir sorunuz olursa 7/24 yazabilirsiniz. 🎭✨`;
    quickReplies = [];
    recommendedCourseIds = [];
  }
  // Book trial / application when date/time + phone exist
  else if (
    topCourse &&
    signals.wantsTrial &&
    (signals.dateText || signals.timeText) &&
    hasPhone
  ) {
    const dateText = signals.dateText || "Cumartesi";
    const timeText = signals.timeText || "11:00";
    const phone = signals.extractedPhone || lead.phone;
    const branch = signals.profile.branch || "İstanbul (Üsküdar)";
    const applicantName = displayName || "Değerli Adayımız";

    reply = `Harika ${displayName ? `${displayName}, ` : ""}ön başvurunuz ve **ücretsiz tanışma / seviye belirleme dersi** randevunuz oluşturuldu! 🎭✅\n\n📚 **Program:** ${topCourse.code} — ${topCourse.title}\n📍 **Şube:** ${branch}\n🗓️ **Tarih / Saat:** ${dateText}, ${timeText}\n🎓 **Seviye:** ${signals.profile.level || "Eğitmen değerlendirmesiyle belirlenecek"}\n\nŞube konumu ve hatırlatma mesajını **${phone}** numarasına WhatsApp üzerinden ileteceğiz. Başka sormak istediğiniz bir detay var mı?`;
    quickReplies = [
      "Sertifika (MEB / ABRSM / SAGEP) hakkında bilgi al",
      "Ders ücretleri ve kayıt belgeleri neler?",
      "Teşekkürler, görüşürüz",
    ];
    recommendedCourseIds = [topCourse.id];
    bookedApplication = {
      leadId: lead.id,
      applicantName,
      phone,
      courseId: topCourse.id,
      courseTitle: topCourse.title,
      courseCode: topCourse.code,
      branch,
      ageText: signals.profile.ageText || "Belirtilmedi",
      level: signals.profile.level || "Ön Değerlendirme",
      dateText,
      timeText,
      instructor: topCourse.instructor,
      status: "Onaylandı",
      notes: `${signals.profile.goal || "Genel başvuru"} • AI Asistan kaydı`,
    };
  }
  // Certification question
  else if (signals.asksCertification) {
    reply = `**${settings.academyName}** bünyesinde ulusal ve uluslararası geçerli sertifika programları sunuyoruz:\n\n🏅 **MEB Onaylı Sertifika:** Klasik bale ve enstrüman programlarında resmi müfredat.\n🎼 **ABRSM (İngiltere Kraliyet Müzik Akademisi):** Piyano, keman ve enstrümanlarda uluslararası geçerli Grade sınav hazırlığı.\n🎓 **SAGEP (MSGSÜ Konservatuvarı):** Akademik müzik ve konservatuvar odaklı sertifika programı.\n\nÖğrencimizin yaşını ve ilgilendiği branşı paylaşırsanız en doğru seviye ve sertifika yolunu hemen çıkarayım!`;
    quickReplies = [
      "8 yaş başlangıç piyano, Cumartesi 11:00 tanışma dersi alalım",
      "Üsküdar şubesi için ön başvuru yapmak istiyorum",
    ];
    recommendedCourseIds = topCourse ? [topCourse.id] : [];
  }
  // Price / registration docs question
  else if (signals.asksPriceOrInfo && !signals.profile.courseInterest) {
    reply = `Ders ücretlerimiz seçilen **branşa** (birebir enstrüman veya grup atölyesi) ve **haftalık ders sayısına** göre değişiyor. Kayıt öncesinde **ücretsiz tanışma & seviye belirleme dersi** yapıp öğrenciye en uygun sınıfı birlikte seçiyoruz.\n\nHangi branş ve yaş grubu için bilgi almak istersiniz?`;
    quickReplies = [
      "8 yaş kızım için başlangıç piyano (Üsküdar)",
      "5 yaş için klasik bale sınıfı",
      "Güzel Sanatlar Lisesine hazırlık başvurusu",
    ];
    recommendedCourseIds = [];
  }
  // Wants trial / application but missing phone or time
  else if (topCourse && signals.wantsTrial) {
    reply = `**${topCourse.code} — ${topCourse.title}** için ücretsiz tanışma ve seviye belirleme dersi hemen planlayalım! 🎶\n\nBaşvuruyu tamamlamak için tercih ettiğiniz **şube (İstanbul Üsküdar / Edirne)**, uygun **gün-saat** ve **adınız + telefon numaranızı** yazabilir misiniz?`;
    quickReplies = [
      "Üsküdar şubesi, Cumartesi 11:30 uygun. Adım Deniz Aydın, 0532 444 55 66",
      "Edirne Merkez, Yarın 16:00 uygun. Adım Mert Yılmaz, 0541 333 22 11",
    ];
    recommendedCourseIds = [topCourse.id];
  }
  // Matched course recommendation & qualification
  else if (topCourse && (signals.profile.courseInterest || signals.profile.ageText || signals.profile.level)) {
    const certLine = topCourse.certification ? ` **Sertifika:** ${topCourse.certification}.` : "";
    const levelNote = signals.asksLevelInfo
      ? `\n\n🎯 **Seviye Belirleme:** İlk derste eğitmenimizle 20 dakikalık keyifli bir tanışma & ritim/beceri değerlendirmesi yaparak öğrencimizi yaşına ve seviyesine en uygun sınıfa yerleştiriyoruz.`
      : "";
    const priceNote = signals.asksPriceOrInfo
      ? `\n\n💳 **Kayıt & Program:** ${topCourse.format} (${topCourse.schedule}). Güncel dönem ücretleri ve kontenjan bilgisi tanışma dersinde şube koordinatörümüzce paylaşılır.`
      : "";

    let nextQ = "";
    if (!signals.profile.ageText) {
      nextQ = `\n\nSize en doğru sınıfı önerebilmem için öğrencimizin **yaşı** ve **daha önce eğitimi olup olmadığı (seviyesi)** nedir?`;
      quickReplies = [
        "8 yaşında, sıfırdan başlayacak (Üsküdar)",
        "Yetişkinim, iş çıkışı başlangıç seviyesi arıyorum",
        "14 yaşında, Güzel Sanatlar Lisesine hazırlanacak",
      ];
    } else if (!signals.profile.branch) {
      nextQ = `\n\nHangi şubemiz size daha yakın: **İstanbul (Üsküdar)** mı yoksa **Edirne Merkez** mi? Dilerseniz ücretsiz tanışma dersi için gün/saat ve telefonunuzu paylaşın, hemen randevunuzu açayım.`;
      quickReplies = [
        "Üsküdar şubesi, Cumartesi 11:30 deneme dersi alalım. Adım Deniz Aydın, 0532 444 55 66",
        "Edirne Merkez, Yarın 16:00 uygun. Adım Mert Yılmaz, 0541 333 22 11",
      ];
    } else {
      nextQ = `\n\n**${signals.profile.branch}** şubemizde **ücretsiz tanışma & seviye belirleme dersi** için uygun olduğunuz **gün/saat** ile **adınız ve telefon numaranızı** paylaşırsanız ön başvurunuzu hemen oluşturalım!`;
      quickReplies = [
        "Cumartesi 11:30 uygun. Adım Deniz Aydın, 0532 444 55 66",
        "ABRSM / MEB sertifikası veriliyor mu?",
      ];
    }

    reply = `Harika bir seçim! Kriterlerinize en uygun programımız: **${topCourse.code} — ${topCourse.title}** (${topCourse.ageGroup} • ${topCourse.format}).${certLine}${levelNote}${priceNote}${nextQ}`;
    recommendedCourseIds = [topCourse.id];
  } else {
    reply = `Merhaba! **${settings.academyName}** 7/24 AI Eğitim Asistanıyım. **Piyano, klasik bale, keman, gitar, resim, yaratıcı drama** veya **konservatuvara hazırlık** branşlarından hangisiyle ilgileniyorsunuz? Öğrencinin yaşını da yazarsanız en uygun sınıfı ve deneme dersi saatlerini hemen paylaşayım.`;
    quickReplies = [
      "8 yaşındaki kızım için başlangıç piyano (Üsküdar)",
      "5 yaş için klasik bale dersi ve saatleri",
      "Güzel Sanatlar Lisesine hazırlık başvurusu",
    ];
    recommendedCourseIds = [];
  }

  // Optional Real LLM override
  const effectiveGeminiKey =
    settings.geminiApiKey?.trim() || process.env.GEMINI_API_KEY?.trim() || "";
  const effectiveOpenAIKey =
    settings.openaiApiKey?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
  const shouldUseGemini = settings.aiProvider === "gemini" && Boolean(effectiveGeminiKey);
  const shouldUseOpenAI = settings.aiProvider === "openai" && Boolean(effectiveOpenAIKey);

  let providerUsed: "demo" | "gemini" | "openai" = "demo";
  let fallbackNote: string | undefined;

  if (shouldUseGemini || shouldUseOpenAI) {
    const catalogSummary = courses
      .map(
        (c) =>
          `[${c.id} | ${c.code}] ${c.title} (${c.category}) — Yaş: ${c.ageGroup}, Seviyeler: ${c.levels.join("/")}, Program: ${c.schedule}, Sertifika: ${c.certification || "Yok"}, Şubeler: ${c.branches.join(", ")}`
      )
      .join("\n");

    const systemPrompt = `Sen "${settings.academyName}" adına çalışan sıcak, bilgili ve güven veren yapay zeka eğitim & başvuru danışmanısın.
Görevin:
1. Velilerin ve öğrencilerin ders, yaş grubu, seviye belirleme, MEB/ABRSM/SAGEP sertifika ve başvuru sorularını net yanıtlamak.
2. Aktif ders kataloğundan en uygun programı koduyla önermek.
3. Eksik bilgileri (yaş, seviye, şube: İstanbul Üsküdar / Edirne Merkez, telefon ve uygun gün) kibar bir dille sorup ücretsiz tanışma/deneme dersi başvurusu almak.
4. Kısa ve akıcı (en fazla 4-5 cümle) Türkçe yanıt ver.

EĞİTİM KATALOĞU:
${catalogSummary}

MEVCUT ADAY PROFİLİ:
${JSON.stringify(signals.profile)}

SADECE GEÇERLİ JSON DÖNDÜR:
{
  "reply": "Adaya gidecek mesaj",
  "recommendedCourseIds": ["course-1"],
  "quickReplies": ["Hızlı cevap 1", "Hızlı cevap 2"]
}`;

    try {
      const rawJson = shouldUseGemini
        ? await callGeminiAPI(effectiveGeminiKey, settings.geminiModel, systemPrompt, lead.messages, message)
        : await callOpenAIAPI(effectiveOpenAIKey, settings.openaiModel, systemPrompt, lead.messages, message);
      const parsed = JSON.parse(rawJson) as {
        reply?: string;
        recommendedCourseIds?: string[];
        quickReplies?: string[];
      };
      if (parsed.reply) {
        reply = parsed.reply;
        providerUsed = shouldUseGemini ? "gemini" : "openai";
      }
      if (Array.isArray(parsed.recommendedCourseIds)) {
        const valid = parsed.recommendedCourseIds.filter((id) => courses.some((c) => c.id === id));
        if (valid.length > 0) recommendedCourseIds = valid;
      }
      if (Array.isArray(parsed.quickReplies) && parsed.quickReplies.length > 0) {
        quickReplies = parsed.quickReplies.slice(0, 3);
      }
    } catch (err) {
      fallbackNote = `Canlı AI API yanıt veremedi (${err instanceof Error ? err.message : "hata"}), Akıllı Demo Modu kullanıldı.`;
    }
  } else if (settings.aiProvider !== "demo") {
    fallbackNote = "API anahtarı girilmediği için Akıllı Demo Modu otomatik kullanıldı.";
  }

  const { score, temperature } = scoreStudentLead(
    signals.profile,
    hasPhone,
    Boolean(bookedApplication)
  );
  const aiSummary = buildStudentSummary(
    signals.extractedName || lead.name,
    signals.profile,
    matched,
    bookedApplication
      ? {
          dateText: bookedApplication.dateText,
          timeText: bookedApplication.timeText,
          courseCode: bookedApplication.courseCode,
          branch: bookedApplication.branch,
        }
      : undefined
  );

  return {
    reply,
    updatedProfile: signals.profile,
    extractedName: signals.extractedName,
    extractedPhone: signals.extractedPhone,
    recommendedCourseIds,
    quickReplies,
    score,
    temperature,
    aiSummary,
    bookedApplication,
    providerUsed,
    fallbackNote,
  };
}
