import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Bot, Film, Instagram, Mail, MessageCircle, Zap } from "lucide-react"

export const metadata: Metadata = {
  title: "İletişim | Müstakit — Web, Video ve AI Çözümleri",
  description:
    "Müstakit ile iletişime geçin. Web sitesi, profesyonel tanıtım videosu ve 7/24 AI chatbot çözümlerimiz için aynı gün dönüş yapıyoruz.",
}

export default function IletisimPage() {
  return (
    <main className="min-h-screen bg-[#FAF6F2] text-[#181412]">
      <header className="border-b border-[#EAE0D7] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2 font-head text-lg font-extrabold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F26419] text-white">
              <Zap className="h-4 w-4 fill-white" />
            </span>
            <span>
              Müsta<span className="text-[#F26419]">kit</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F544D] hover:text-[#F26419]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ana Sayfaya Dön
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-xl px-6 py-20 text-center">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F26419]">
          İletişim
        </span>
        <h1 className="mt-3 font-head text-3xl font-extrabold sm:text-4xl">
          Bize Ulaşın
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5F544D]">
          Web sitesi, tanıtım videosu veya AI sanal chatbot projeniz için aşağıdaki
          kanallardan bize ulaşabilirsiniz. Genellikle aynı gün içinde dönüş yapıyoruz.
        </p>

        <div className="mt-10 space-y-3.5 text-left">
          <a
            href="mailto:merhaba@mustakit.com"
            className="flex items-center gap-4 rounded-2xl border border-[#E5D9CE] bg-white p-5 shadow-sm transition hover:border-[#F26419]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF3ED] text-[#F26419]">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-[#8C7B70]">E-posta</div>
              <div className="text-base font-bold text-[#181412]">merhaba@mustakit.com</div>
            </div>
          </a>

          <a
            href="https://wa.me/905304919178"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 rounded-2xl border border-[#E5D9CE] bg-white p-5 shadow-sm transition hover:border-[#25D366]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#25D366] text-white">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-[#8C7B70]">WhatsApp</div>
              <div className="text-base font-bold text-[#181412]">0530 491 91 78</div>
            </div>
          </a>

          <a
            href="https://www.instagram.com/mustakitvision/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 rounded-2xl border border-[#E5D9CE] bg-white p-5 shadow-sm transition hover:border-[#F26419]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#181412] text-white">
              <Instagram className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-[#8C7B70]">Instagram</div>
              <div className="text-base font-bold text-[#181412]">@mustakitvision</div>
            </div>
          </a>

          <Link
            href="/chatbot-demo"
            className="flex items-center gap-4 rounded-2xl bg-[#F26419] p-5 text-white shadow-md shadow-orange-500/20 transition hover:bg-[#D4510A]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-white/80">Canlı Yazılım Önizleme</div>
              <div className="text-base font-bold">AI Chatbot Demosunu Dene →</div>
            </div>
          </Link>

          <Link
            href="/video-siparis"
            className="flex items-center gap-4 rounded-2xl border border-[#E5D9CE] bg-white p-5 shadow-sm transition hover:border-[#F26419]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF3ED] text-[#F26419]">
              <Film className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-[#8C7B70]">Hızlı Sipariş</div>
              <div className="text-base font-bold text-[#181412]">Tanıtım Videosu Siparişi Ver</div>
            </div>
          </Link>
        </div>
      </section>

      <footer className="bg-[#14110F] py-7 text-center text-xs text-white/50">
        © 2026 Müstakit · Web, Video ve AI Çözümleri
      </footer>
    </main>
  )
}
