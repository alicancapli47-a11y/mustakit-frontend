export type CourseCategory =
  | "Müzik"
  | "Bale & Dans"
  | "Görsel Sanatlar"
  | "Sahne Sanatları"
  | "Sınav Hazırlık";

export type CourseStatus = "Kayıt Açık" | "Son Kontenjan" | "Dolu";

export interface ArtCourse {
  id: string;
  code: string;
  title: string;
  category: CourseCategory;
  ageGroup: string;
  levels: string[];
  format: string;
  schedule: string;
  certification?: string;
  branches: string[];
  trialAvailable: boolean;
  highlights: string[];
  description: string;
  status: CourseStatus;
  instructor: string;
  accentColor: string;
}

export interface OykuChatMessage {
  id: string;
  role: "user" | "assistant" | "advisor";
  content: string;
  timestamp: string;
  recommendedCourseIds?: string[];
  quickReplies?: string[];
  applicationBookedId?: string;
  providerUsed?: "demo" | "gemini" | "openai";
}

export interface StudentProfile {
  branch?: string;
  courseInterest?: string;
  ageText?: string;
  ageGroup?: "Erken Çocukluk (3-5)" | "Çocuk (6-12)" | "Genç (13-18)" | "Yetişkin (18+)";
  level?: "Başlangıç (Sıfırdan)" | "Orta Seviye" | "İleri / Performans" | "Konservatuvar & GSL Hazırlık";
  goal?: "Hobi & Gelişim" | "Sertifika (MEB/ABRSM/SAGEP)" | "Konservatuvar / GSL Sınavı";
  preferredDay?: string;
}

export type LeadTemperature = "Sıcak" | "Ilık" | "Soğuk";
export type StudentLeadStatus =
  | "Yeni Talep"
  | "Seviye Belirlendi"
  | "Deneme Dersi Planlandı"
  | "Kayıt Tamamlandı";
export type ChatChannel = "WhatsApp" | "Web Widget" | "Instagram DM";

export interface StudentLead {
  id: string;
  name: string;
  phone: string;
  channel: ChatChannel;
  score: number;
  temperature: LeadTemperature;
  status: StudentLeadStatus;
  profile: StudentProfile;
  aiSummary: string;
  matchedCourseIds: string[];
  messages: OykuChatMessage[];
  handoffActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationStatus =
  | "Onaylandı"
  | "Bekliyor"
  | "Tamamlandı"
  | "İptal";

export interface TrialApplication {
  id: string;
  leadId: string;
  applicantName: string;
  phone: string;
  courseId: string;
  courseTitle: string;
  courseCode: string;
  branch: string;
  ageText: string;
  level: string;
  dateText: string;
  timeText: string;
  instructor: string;
  status: ApplicationStatus;
  notes?: string;
  createdAt: string;
}

export interface AcademySettings {
  academyName: string;
  coordinatorName: string;
  phone: string;
  branchesText: string;
  welcomeMessage: string;
  aiProvider: "demo" | "gemini" | "openai";
  geminiApiKey: string;
  geminiModel: string;
  openaiApiKey: string;
  openaiModel: string;
}

export interface OykuStore {
  courses: ArtCourse[];
  leads: StudentLead[];
  applications: TrialApplication[];
  settings: AcademySettings;
}
