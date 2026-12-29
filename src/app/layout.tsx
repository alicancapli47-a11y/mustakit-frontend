import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Müstakit | Web Sitesi, Video Prodüksiyon ve AI Chatbot Çözümleri",
  description:
    "İşletmenizi dijitalde büyüten yüksek dönüşümlü web siteleri, profesyonel tanıtım videoları ve 7/24 satış yapan yapay zeka (AI) chatbot çözümleri.",
  keywords:
    "web sitesi tasarımı, yapay zeka chatbot, whatsapp chatbot, tanıtım videosu, arsa proje videosu, dijital ajans, müstakit, mustakitvision",
  openGraph: {
    title: "Müstakit | Web Sitesi, Video Prodüksiyon ve AI Chatbot Çözümleri",
    description:
      "Modern web siteleri, sinematik tanıtım videoları ve 7/24 randevu alan AI satış asistanları tek çatı altında.",
    url: "https://www.mustakit.com",
    siteName: "Müstakit",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="scroll-smooth">
      <body>{children}</body>
    </html>
  )
}
