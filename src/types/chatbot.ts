export type ListingType = "Satılık" | "Kiralık";
export type PropertyCategory = "Daire" | "Rezidans" | "Villa" | "Ofis";
export type PropertyStatus = "Aktif" | "Opsiyonlu" | "Satıldı";

export interface Property {
  id: string;
  code: string;
  title: string;
  type: ListingType;
  category: PropertyCategory;
  city: string;
  district: string;
  neighborhood: string;
  rooms: string;
  areaSqm: number;
  floor: string;
  buildingAge: number;
  price: number;
  creditEligible: boolean;
  citizenshipEligible: boolean;
  monthlyRentEstimate?: number;
  features: string[];
  description: string;
  status: PropertyStatus;
  advisorName: string;
  accentColor: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "advisor";
  content: string;
  timestamp: string;
  recommendedPropertyIds?: string[];
  quickReplies?: string[];
  appointmentBookedId?: string;
  providerUsed?: "demo" | "gemini" | "openai";
}

export interface LeadProfile {
  intent?: "Satılık" | "Kiralık" | "Yatırım";
  district?: string;
  rooms?: string;
  budgetMax?: number;
  budgetText?: string;
  paymentMethod?: "Nakit" | "Kredi" | "Takas" | "Belirsiz";
  urgency?: "Hemen (1 Ay İçinde)" | "1-3 Ay" | "Araştırma Aşamasında";
  language?: "tr" | "en";
  interestedPropertyId?: string;
}

export type LeadTemperature = "Sıcak" | "Ilık" | "Soğuk";
export type LeadStatus =
  | "Yeni"
  | "Nitelendirildi"
  | "Randevu Alındı"
  | "Gösterim Yapıldı"
  | "Kapandı";
export type LeadChannel = "WhatsApp" | "Web Widget" | "Instagram DM";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  channel: LeadChannel;
  score: number;
  temperature: LeadTemperature;
  status: LeadStatus;
  profile: LeadProfile;
  aiSummary: string;
  matchedPropertyIds: string[];
  messages: ChatMessage[];
  handoffActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus =
  | "Onaylandı"
  | "Bekliyor"
  | "Tamamlandı"
  | "İptal";

export interface Appointment {
  id: string;
  leadId: string;
  leadName: string;
  leadPhone: string;
  propertyId: string;
  propertyTitle: string;
  propertyCode: string;
  dateText: string;
  timeText: string;
  advisorName: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
}

export type AIProvider = "demo" | "gemini" | "openai";

export interface AgencySettings {
  agencyName: string;
  advisorName: string;
  advisorPhone: string;
  city: string;
  welcomeMessage: string;
  aiProvider: AIProvider;
  geminiApiKey: string;
  geminiModel: string;
  openaiApiKey: string;
  openaiModel: string;
  commissionRate: number;
  autoHandoffScore: number;
}

export interface AppStore {
  properties: Property[];
  leads: Lead[];
  appointments: Appointment[];
  settings: AgencySettings;
}
