'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  ExternalLink,
  Film,
  Flame,
  Globe,
  Instagram,
  Layers,
  Mail,
  Menu,
  MessageCircle,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  X,
  Zap,
} from 'lucide-react'

const INSTAGRAM_REELS = [
  {
    code: 'DaoHraxT7Ez',
    title: 'Deloca Modern — Sancaktepe / Ankara',
    tag: 'Proje Tanıtım Filmi',
    desc: 'Render ve sinematik kurgu ile proje satışlarını artıran tam prodüksiyon.',
  },
  {
    code: 'Dakx0ZDzBEO',
    title: 'İstanbul Maltepe Altıntepe Projesi',
    tag: 'İnşaat & Yapı Filmi',
    desc: 'Yükselen konut projeleri için lokasyon ve mimari vurgulu tanıtım videosu.',
  },
  {
    code: 'DcUFU5ITIJP',
    title: '3D Render Dosyalarından Tanıtım Filmi',
    tag: 'Seslendirmeli Video',
    desc: 'Statik 3D renderları seslendirmeli, yazılı ve hareketli satış filmine dönüştürüyoruz.',
  },
  {
    code: 'Dfj_fT5oQi6',
    title: 'Sağlam ve Estetik Yapılar İçin Tanıtım',
    tag: 'AI Destekli Kurgu',
    desc: 'Sosyal medya ve reklam kampanyalarına özel yüksek etkileşimli dikey Reels.',
  },
  {
    code: 'Dcb-Dy8zA3y',
    title: 'İnşaat Projeleri İçin Video Çözümü',
    tag: 'Gayrimenkul Reels',
    desc: 'Kentsel dönüşüm ve konut projelerine özel hızlı dönüşüm getiren video kurgusu.',
  },
  {
    code: 'Dad5085TbZ_',
    title: 'Müstakit Studio — 24 Saatte Sinematik Film',
    tag: 'Hızlı Prodüksiyon',
    desc: 'Yapay zeka teknolojisi ve kurgu deneyimiyle sipariş sonrası 24 saatte teslim.',
  },
]

const FAQS = [
  {
    q: 'AI Sanal Chatbot işletmemde nasıl çalışır?',
    a: 'Web sitenize, WhatsApp Business hesabınıza veya Instagram DM kanalınıza entegre edilir. Müşterilerinizi 7/24 karşılar, ürün veya portföyünüzü tanıyarak öneri sunar, bütçe ve iletişim bilgilerini toplar, sıcak müşterileri puanlayıp takviminize otomatik randevu işler.',
  },
  {
    q: 'Chatbot yazılımını satın almadan önce deneyebilir miyim?',
    a: 'Evet! Üst menüdeki "Canlı AI Demo" butonuna tıklayarak gayrimenkul ofisleri için hazırladığımız uçtan uca AI Chatbot + CRM demosunu anında test edebilir, kendi sektörünüze nasıl uyarlanacağını görebilirsiniz.',
  },
  {
    q: 'Web sitesi projeleri ne kadar sürede teslim edilir?',
    a: 'Kurumsal tanıtım siteleri ortalama 5–10 iş günü içinde, özel yazılımlı ve yönetim panelli projeler ise kapsamına göre 2–4 hafta içinde yayına hazır şekilde teslim edilir.',
  },
  {
    q: 'Tanıtım ve proje videolarında hangi hizmetler yer alıyor?',
    a: 'Arsa ve inşaat projeleri başta olmak üzere, 3D render dosyalarından hareketli tanıtım filmi, drone destekli görselleştirme, gerçekçi animasyonlar, profesyonel seslendirme ve sosyal medyaya uygun (Reels / Shorts / YouTube) kurgu paketlerimiz 1–2 iş günü içinde teslim edilir.',
  },
  {
    q: 'Tüm hizmetleri tek paket halinde alabilir miyiz?',
    a: 'Kesinlikle. Web siteniz, reklam/tanıtım videolarınız ve 7/24 müşteri yakalayan AI chatbotunuzu birbiriyle tam entegre çalışan tek bir dijital satış sistemi olarak kuruyoruz.',
  },
]

export default function MustakitHomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [showAllReels, setShowAllReels] = useState(false)
  const [formSent, setFormSent] = useState(false)
  const [contactForm, setContactForm] = useState({
    name: '',
    company: '',
    phone: '',
    service: 'AI Sanal Chatbot & CRM',
    message: '',
  })

  const visibleReels = showAllReels ? INSTAGRAM_REELS : INSTAGRAM_REELS.slice(0, 3)

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormSent(true)
  }

  return (
    <div className="min-h-screen bg-white text-[#181412] selection:bg-primary/20 selection:text-primary-dark">
      {/* STICKY NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-[#EFE7DF] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F26419] to-[#FF8A3D] text-white shadow-md shadow-orange-500/25 transition-transform group-hover:scale-105">
              <Zap className="h-5 w-5 fill-white" />
            </span>
            <div className="leading-none">
              <span className="font-head text-xl font-extrabold tracking-tight text-[#181412]">
                Müsta<span className="text-[#F26419]">kit</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C7B70] mt-0.5">
                Dijital &amp; AI Stüdyo
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#544A44] lg:flex">
            <a href="#hizmetler" className="transition hover:text-[#F26419]">
              Hizmetlerimiz
            </a>
            <a href="#ai-chatbot" className="transition hover:text-[#F26419]">
              AI Chatbot
            </a>
            <a href="#video-produksiyon" className="transition hover:text-[#F26419]">
              Video Örnekleri
            </a>
            <a href="#paketler" className="transition hover:text-[#F26419]">
              Paketler
            </a>
            <a href="#sss" className="transition hover:text-[#F26419]">
              SSS
            </a>
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/chatbot-demo"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F26419]/30 bg-[#FFF3ED] px-4 py-2.5 text-xs font-bold text-[#D4510A] transition hover:border-[#F26419] hover:bg-[#FFE6D8]"
            >
              <Bot className="h-4 w-4" />
              Canlı AI Demo
            </Link>
            <a
              href="#iletisim"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26419] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/25 transition hover:bg-[#D4510A]"
            >
              Teklif Al
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menüyü Aç"
            className="rounded-xl border border-[#EAE2DA] p-2 text-[#181412] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="border-t border-[#EFE7DF] bg-white px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold text-[#3D3530]">
              <a href="#hizmetler" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Hizmetlerimiz
              </a>
              <a href="#ai-chatbot" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                AI Chatbot Çözümü
              </a>
              <a href="#video-produksiyon" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Video Örnekleri (@mustakitvision)
              </a>
              <a href="#paketler" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Paketler
              </a>
              <a href="#sss" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Sık Sorulan Sorular
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-[#EFE7DF] pt-3">
                <Link
                  href="/chatbot-demo"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#F26419]/30 bg-[#FFF3ED] py-2.5 text-xs font-bold text-[#D4510A]"
                >
                  <Bot className="h-4 w-4" /> Canlı AI Chatbot Demosunu Dene
                </Link>
                <a
                  href="#iletisim"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#F26419] py-2.5 text-xs font-bold text-white"
                >
                  Ücretsiz Teklif Al
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF7F2] via-white to-white pt-14 pb-20 sm:pt-20 sm:pb-28">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#F26419]/15 via-[#FF9A52]/15 to-amber-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F26419]/25 bg-white px-4 py-1.5 text-xs font-bold text-[#D4510A] shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#F26419]" />
                Web Sitesi • Video Prodüksiyon • AI Sanal Chatbot
              </div>

              <h1 className="mt-6 font-head text-4xl font-extrabold leading-[1.08] tracking-tight text-[#181412] sm:text-5xl xl:text-[56px]">
                Markanızı Büyüten{' '}
                <span className="bg-gradient-to-r from-[#F26419] via-[#FF7B2E] to-[#D4510A] bg-clip-text text-transparent">
                  Web, Video ve Yapay Zeka
                </span>{' '}
                Çözümleri
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5F544D] sm:text-lg">
                Sadece şık görünen değil, doğrudan müşteri ve satış getiren dijital
                sistemler kuruyoruz. Yüksek dönüşümlü web siteleri, sinematik tanıtım
                videoları ve <strong>7/24 randevu alan AI chatbotlar</strong> tek çatı
                altında.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/chatbot-demo"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#F26419] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition hover:-translate-y-0.5 hover:bg-[#D4510A]"
                >
                  <Bot className="h-4 w-4" />
                  Canlı AI Chatbot Demosunu Dene
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#video-produksiyon"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#DFD5CC] bg-white px-6 py-4 text-sm font-bold text-[#181412] shadow-sm transition hover:border-[#F26419] hover:text-[#F26419]"
                >
                  <Instagram className="h-4 w-4 text-[#F26419]" />
                  Video Örneklerini İzle
                </a>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#6B5F57]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F26419]" /> 7/24 Otomatik Satış Asistanı
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F26419]" /> 24–48 Saatte Video Teslimi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F26419]" /> Hızlı &amp; SEO Uyumlu Web
                </span>
              </div>
            </div>

            {/* Right Interactive Visual Bento */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl border border-[#EFE3D8] bg-[#181412] p-5 text-white shadow-2xl shadow-orange-950/15 sm:p-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F26419] text-white">
                      <Bot className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-sm font-bold">Müstakit AI Satış Asistanı</div>
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        WhatsApp &amp; Web Aktif • Yanıt: 1.8 sn
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#F26419]/20 border border-[#F26419]/40 px-3 py-1 text-[11px] font-bold text-[#FF9B61]">
                    🔥 98/100 Sıcak Lead
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-white/10 px-4 py-3 text-white/90">
                    Merhaba, Kadıköy&apos;de 12 milyon bütçeyle 3+1 satılık daire arıyorum. Nakit alacağım.
                  </div>
                  <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-[#F26419]/30 bg-gradient-to-br from-[#241C17] to-[#1D1714] px-4 py-3 text-white/90">
                    <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FF8C4B]">
                      <Sparkles className="h-3 w-3" /> Müstakit AI Önerisi
                    </div>
                    Harika! Kriterlerinize tam uyan <strong>IST-101 Moda Sıfır 3+1 (11.85M TL)</strong> portföyümüz hazır. Yarın 14:00 için yer gösterimi planlayalım mı?
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-white/70">
                      <CalendarCheck className="h-4 w-4 text-[#F26419]" />
                      Otomatik Randevu
                    </div>
                    <div className="mt-1.5 text-sm font-bold text-white">
                      Yarın • 14:00 Onaylandı
                    </div>
                    <div className="mt-0.5 text-[11px] text-emerald-400">
                      ✓ CRM&apos;e anında işlendi
                    </div>
                  </div>

                  <Link
                    href="/chatbot-demo"
                    className="group flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#F26419] to-[#D4510A] p-3.5 transition hover:brightness-110"
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-white/85">
                      <span>Canlı Test Et</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                    <div className="mt-2 text-sm font-extrabold text-white">
                      EmlakAI Demosunu Aç →
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* METRICS STRIP */}
          <div className="mt-16 grid grid-cols-2 gap-4 rounded-3xl border border-[#EFE3D8] bg-[#FAF6F2] p-6 sm:grid-cols-4 sm:p-8">
            {[
              { value: '7/24', label: 'Kesintisiz AI Müşteri Karşılama' },
              { value: '< 3 sn', label: 'WhatsApp & Web Yanıt Süresi' },
              { value: '1–2 Gün', label: 'Tanıtım Videosu Teslim Süresi' },
              { value: '%100', label: 'Mobil, Hızlı & SEO Uyumlu Kod' },
            ].map((stat) => (
              <div key={stat.label} className="text-center sm:text-left">
                <div className="font-head text-2xl font-extrabold text-[#F26419] sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs font-medium text-[#5F544D]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 CORE SERVICES SECTION */}
      <section id="hizmetler" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F26419]">
              Hizmetlerimiz
            </span>
            <h2 className="mt-3 font-head text-3xl font-extrabold tracking-tight text-[#181412] sm:text-4xl">
              Dijital Büyümeniz İçin 3 Güçlü Çözüm
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#665A52] sm:text-base">
              Ziyaretçiyi etkileyen web sitesi, dikkat çeken tanıtım videosu ve gelen her
              talebi satışa çeviren yapay zeka asistanı.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Service 1: AI Chatbot (Featured) */}
            <div className="relative flex flex-col rounded-3xl border-2 border-[#F26419] bg-gradient-to-b from-[#FFF8F4] to-white p-7 shadow-xl shadow-orange-500/10">
              <span className="absolute -top-3 right-6 rounded-full bg-[#F26419] px-3.5 py-1 text-[11px] font-bold text-white shadow">
                🔥 En Çok Talep Gören
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F26419] text-white shadow-md shadow-orange-500/25">
                <Bot className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-head text-xl font-extrabold text-[#181412]">
                AI Sanal Chatbot &amp; Satış Asistanı
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5F544D]">
                Sıradan soru-cevap botlarını unutun. Portföyünüzü veya ürünlerinizi tanıyan,
                sıcak müşteriyi puanlayıp otomatik randevu alan akıllı satış asistanı.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs font-medium text-[#3D3530]">
                {[
                  'WhatsApp Business, Instagram DM ve Web Sitesi entegrasyonu',
                  'Otomatik bütçe/ihtiyaç analizi ve 0–100 Sıcak Lead skorlama',
                  'Takvime anında randevu yazma ve CRM paneli senkronizasyonu',
                  'Canlı Danışman Devralma (Human Handoff) & Çok dilli destek',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F26419]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7 space-y-2">
                <Link
                  href="/chatbot-demo"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F26419] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#D4510A]"
                >
                  🏠 Gayrimenkul AI Demosu
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/oyku-sanat-demo"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F26419]/40 bg-[#FFF3ED] px-4 py-2.5 text-xs font-bold text-[#D4510A] transition hover:bg-[#FFE6D8]"
                >
                  🎭 Sanat &amp; Eğitim AI Demosu (Öykü Sanat)
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Service 2: Web Design & Software */}
            <div className="flex flex-col rounded-3xl border border-[#EAE0D7] bg-white p-7 shadow-sm transition hover:border-[#F26419]/50 hover:shadow-lg">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3ED] text-[#F26419]">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-head text-xl font-extrabold text-[#181412]">
                Profesyonel Web Sitesi &amp; Özel Yazılım
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5F544D]">
                Markanızı rakiplerinizden ayıran, milisaniyeler içinde açılan, Google SEO
                uyumlu ve dönüşüm odaklı modern kurumsal web siteleri.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs font-medium text-[#3D3530]">
                {[
                  'Modern Next.js & React mimarisi ile ultra yüksek hız',
                  'Sektörünüze özel UI/UX tasarım (hazır şablon değil)',
                  'Mobil öncelikli görünüm ve teknik SEO altyapısı',
                  'Yönetim paneli, online teklif, randevu ve ödeme entegrasyonu',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F26419]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7 flex flex-col gap-2">
                <a
                  href="#iletisim"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#181412] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#F26419]"
                >
                  Web Sitesi Teklifi Al
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="/nakliye"
                  target="_blank"
                  rel="noreferrer"
                  className="text-center text-[11px] font-semibold text-[#8C7B70] hover:text-[#F26419]"
                >
                  Örnek demo siteyi incele (/nakliye) →
                </a>
              </div>
            </div>

            {/* Service 3: Video Production */}
            <div className="flex flex-col rounded-3xl border border-[#EAE0D7] bg-white p-7 shadow-sm transition hover:border-[#F26419]/50 hover:shadow-lg">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3ED] text-[#F26419]">
                <Video className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-head text-xl font-extrabold text-[#181412]">
                Tanıtım &amp; Proje Video Hizmetleri
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5F544D]">
                Arsa, inşaat projesi, gayrimenkul ve markalar için dikkat çekici, güven veren
                ve reklam performansını katlayan profesyonel video prodüksiyonu.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs font-medium text-[#3D3530]">
                {[
                  '3D renderlardan sinematik hareketli tanıtım filmleri',
                  'Drone görüntüleri, lokasyon grafikleri ve bilgi kartları',
                  'Profesyonel Türkçe / İngilizce seslendirme ve müzik kurgusu',
                  'Reels, Shorts, YouTube ve ilan sitelerine hazır 1–2 günde teslim',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F26419]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-7">
                <Link
                  href="/video-siparis"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#181412] bg-white px-4 py-3 text-xs font-bold text-[#181412] transition hover:border-[#F26419] hover:bg-[#FFF3ED] hover:text-[#D4510A]"
                >
                  <Film className="h-4 w-4" />
                  Video Paketleri &amp; Sipariş
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI CHATBOT FLAGSHIP SPOTLIGHT (DARK SECTION) */}
      <section
        id="ai-chatbot"
        className="relative overflow-hidden bg-[#14110F] py-20 text-white sm:py-24"
      >
        <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-[#F26419]/20 blur-3xl" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F26419]/40 bg-[#F26419]/15 px-3.5 py-1 text-xs font-bold text-[#FF9B61]">
                <Flame className="h-3.5 w-3.5" />
                Müstakit AI Yazılım Çözümü
              </div>
              <h2 className="mt-4 font-head text-3xl font-extrabold leading-tight sm:text-4xl">
                Gece 02:00&apos;de Gelen Müşteriyi Kaçırmayan{' '}
                <span className="text-[#F26419]">Akıllı Satış Asistanı</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">
                Reklamlara harcadığınız bütçenin büyük kısmı geç dönülen mesajlar yüzünden
                boşa gider. Geliştirdiğimiz AI Chatbot yazılımı; gayrimenkul ofisleri,
                klinikler, otomotiv bayileri ve e-ticaret markaları için müşteriyi saniyeler
                içinde karşılar, sıcak alıcıyı seçer ve satış ekibinize hazır randevu teslim
                eder.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: MessageCircle,
                    title: 'WhatsApp & Web Tek Panel',
                    desc: 'Tüm mesajlar ve AI analizleri tek danışman CRM ekranında toplanır.',
                  },
                  {
                    icon: TrendingUp,
                    title: '0–100 Sıcak Müşteri Skoru',
                    desc: 'Sadece fiyat soranla nakit/acil alıcıyı otomatik olarak ayırır.',
                  },
                  {
                    icon: CalendarCheck,
                    title: 'Otomatik Randevu & Kredi',
                    desc: 'Uygun saatte randevu oluşturur, taksit ve konum bilgisi paylaşır.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Canlı Danışman Devralma',
                    desc: 'Tek anahtarla AI durur, satış danışmanınız sohbeti devralır.',
                  },
                ].map((feat) => {
                  const Icon = feat.icon
                  return (
                    <div
                      key={feat.title}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <Icon className="h-5 w-5 text-[#F26419]" />
                      <h3 className="mt-2.5 text-sm font-bold text-white">
                        {feat.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/65">
                        {feat.desc}
                      </p>
                    </div>
                  )
                })}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/chatbot-demo"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#F26419] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-[#D4510A]"
                >
                  🏠 Gayrimenkul Demosu
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/oyku-sanat-demo"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#F26419]/60 bg-[#F26419]/15 px-5 py-3.5 text-sm font-bold text-[#FF9B61] transition hover:bg-[#F26419] hover:text-white"
                >
                  🎭 Sanat &amp; Eğitim Demosu
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#iletisim"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#F26419] hover:text-[#FF9B61]"
                >
                  Sektörüme Özel Uyarla
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/10 bg-[#1E1916] p-6 shadow-2xl">
                <div className="flex items-center justify-between text-xs text-white/60">
                  <span className="font-mono">mustakit.com/chatbot-demo</span>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-semibold text-emerald-300">
                    Canlı Demo Hazır
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-[#14110F] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        Otomatik Çıkarılan Müşteri Profili
                      </span>
                      <span className="text-xs font-extrabold text-[#F26419]">
                        100 / 100 Puan
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                      {[
                        ['İşlem', 'Satılık'],
                        ['Bölge', 'Kadıköy'],
                        ['Bütçe', '12M TL'],
                        ['Oda', '3+1'],
                        ['Ödeme', 'Nakit'],
                        ['Durum', 'Randevu ✓'],
                      ].map(([k, v]) => (
                        <div
                          key={k}
                          className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2"
                        >
                          <div className="text-[10px] text-white/50">{k}</div>
                          <div className="font-bold text-white">{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#F26419]/30 bg-gradient-to-r from-[#F26419]/20 to-transparent p-4">
                    <div className="text-xs font-bold text-[#FF9B61]">
                      ⚡ Hangi Sektörlere Kuruyoruz?
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-medium text-white/85">
                      {[
                        'Gayrimenkul Ofisleri',
                        'Diş & Estetik Klinikleri',
                        'Otomotiv Bayileri',
                        'E-Ticaret Markaları',
                        'Oteller & Turizm',
                        'Eğitim & Kurslar',
                      ].map((s) => (
                        <span
                          key={s}
                          className="rounded-lg bg-white/10 px-2.5 py-1"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REAL INSTAGRAM VIDEO PORTFOLIO (@mustakitvision) */}
      <section id="video-produksiyon" className="bg-[#FAF6F2] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F26419]/25 bg-white px-3.5 py-1 text-xs font-bold text-[#D4510A]">
                <Instagram className="h-3.5 w-3.5 text-[#F26419]" />
                @mustakitvision • Gerçek Video Çalışmalarımız
              </div>
              <h2 className="mt-3 font-head text-3xl font-extrabold tracking-tight text-[#181412] sm:text-4xl">
                Instagram&apos;daki Gerçek Proje &amp; Tanıtım Filmlerimiz
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5F544D] sm:text-base">
                Müstakit Vision ekibimizin hazırladığı inşaat, arsa ve 3D render tanıtım
                videolarını doğrudan aşağıdan izleyebilirsiniz.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.instagram.com/mustakitvision/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#DFD5CC] bg-white px-4 py-2.5 text-xs font-bold text-[#181412] shadow-sm transition hover:border-[#F26419] hover:text-[#F26419]"
              >
                <Instagram className="h-4 w-4 text-[#F26419]" />
                @mustakitvision Takip Et
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/video-siparis"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F26419] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/25 transition hover:bg-[#D4510A]"
              >
                Video Siparişi Ver
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Embedded Instagram Reels Grid */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleReels.map((reel) => (
              <div
                key={reel.code}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#E5D9CE] bg-white shadow-sm transition hover:border-[#F26419]/50 hover:shadow-lg"
              >
                <div className="flex items-center justify-between border-b border-[#F2EAE2] px-4 py-3">
                  <span className="rounded-full bg-[#FFF3ED] px-2.5 py-0.5 text-[11px] font-bold text-[#D4510A]">
                    {reel.tag}
                  </span>
                  <a
                    href={`https://www.instagram.com/mustakitvision/reel/${reel.code}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C7B70] hover:text-[#F26419]"
                  >
                    Instagram&apos;da Aç
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {/* Official Instagram Reel Embed */}
                <div className="relative w-full bg-[#14110F]" style={{ height: 470 }}>
                  <iframe
                    src={`https://www.instagram.com/reel/${reel.code}/embed/`}
                    title={reel.title}
                    className="h-full w-full border-0"
                    loading="lazy"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>

                <div className="p-4">
                  <h3 className="font-head text-sm font-extrabold text-[#181412]">
                    {reel.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#665A52]">
                    {reel.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Toggle All 6 Reels + Pricing Summary Strip */}
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#E5D9CE] bg-white p-5 sm:flex-row">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="font-bold text-[#181412]">Hızlı Video Paketleri:</span>
              <span className="rounded-lg bg-[#FAF6F2] px-3 py-1.5 font-semibold text-[#3D3530]">
                Minimalist: <strong className="text-[#F26419]">1.500 TL</strong>
              </span>
              <span className="rounded-lg bg-[#FFF3ED] border border-[#F26419]/30 px-3 py-1.5 font-semibold text-[#3D3530]">
                Standart (Seslendirmeli + Drone): <strong className="text-[#F26419]">2.500 TL</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowAllReels(!showAllReels)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F26419]/40 bg-[#FFF3ED] px-4 py-2 text-xs font-bold text-[#D4510A] transition hover:bg-[#F26419] hover:text-white"
            >
              {showAllReels
                ? 'Daha Az Göster'
                : `Tüm ${INSTAGRAM_REELS.length} Video Örneğini Göster`}
            </button>
          </div>
        </div>
      </section>

      {/* PROCESS SECTION */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F26419]">
              Nasıl Çalışıyoruz?
            </span>
            <h2 className="mt-3 font-head text-3xl font-extrabold text-[#181412] sm:text-4xl">
              3 Adımda Anahtar Teslim Dijital Dönüşüm
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                icon: Layers,
                title: 'İhtiyaç Analizi & Planlama',
                desc: 'Sektörünüzü, hedef kitlenizi ve satış sürecinizi dinleyip size en yüksek geri dönüşü sağlayacak yol haritasını çıkarıyoruz.',
              },
              {
                step: '02',
                icon: Code2,
                title: 'Tasarım, Yazılım & Prodüksiyon',
                desc: 'Web sitenizi, tanıtım videolarınızı ve markanıza özel eğitilmiş AI chatbotunuzu modern standartlarda hazırlıyoruz.',
              },
              {
                step: '03',
                icon: Rocket,
                title: 'Canlı Yayın & Sürekli Destek',
                desc: 'Domain, WhatsApp ve CRM bağlantılarınızı tamamlayıp sistemi canlıya alıyor, büyüdükçe yanınızda olmaya devam ediyoruz.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.step}
                  className="rounded-3xl border border-[#EAE0D7] bg-white p-7 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF3ED] text-[#F26419]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-head text-4xl font-extrabold text-[#EFE5DC]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-head text-lg font-extrabold text-[#181412]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#665A52]">
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* PACKAGES SECTION */}
      <section id="paketler" className="bg-[#FAF6F2] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F26419]">
              Çözüm Paketleri
            </span>
            <h2 className="mt-3 font-head text-3xl font-extrabold text-[#181412] sm:text-4xl">
              İşletmenize Uygun Hizmeti Seçin
            </h2>
            <p className="mt-3 text-sm text-[#665A52]">
              Tek bir hizmetle başlayabilir veya Web + Video + AI Chatbot üçlüsüyle tam dijital
              satış sistemi kurabilirsiniz.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Video Package */}
            <div className="flex flex-col rounded-3xl border border-[#E5D9CE] bg-white p-7">
              <div className="text-xs font-bold uppercase tracking-wider text-[#8C7B70]">
                Video Prodüksiyon
              </div>
              <div className="mt-2 font-head text-3xl font-extrabold text-[#181412]">
                1.500 TL&apos;den
              </div>
              <p className="mt-2 text-xs text-[#665A52]">
                Arsa, inşaat ve marka tanıtım videoları — 1–2 iş günü teslim.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-[#3D3530] flex-1">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> 30–60 sn profesyonel kurgu
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> Gerçekçi animasyon &amp; drone
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> Profesyonel seslendirme seçeneği
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> 1 ücretsiz revizyon hakkı
                </li>
              </ul>
              <Link
                href="/video-siparis"
                className="mt-7 block rounded-xl border border-[#181412] py-3 text-center text-xs font-bold text-[#181412] transition hover:border-[#F26419] hover:text-[#F26419]"
              >
                Video Siparişi Oluştur
              </Link>
            </div>

            {/* AI Chatbot Featured Package */}
            <div className="relative flex flex-col rounded-3xl border-2 border-[#F26419] bg-[#181412] p-7 text-white shadow-2xl shadow-orange-950/20">
              <span className="absolute -top-3 right-6 rounded-full bg-[#F26419] px-3 py-1 text-[11px] font-bold text-white">
                Önerilen Sistem
              </span>
              <div className="text-xs font-bold uppercase tracking-wider text-[#FF9B61]">
                AI Sanal Chatbot + CRM
              </div>
              <div className="mt-2 font-head text-3xl font-extrabold text-white">
                Özel Kurulum
              </div>
              <p className="mt-2 text-xs text-white/70">
                Kurulum + aylık bakım modeliyle 7/24 satış ve randevu asistanı.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-white/90 flex-1">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> WhatsApp &amp; Web Widget kurulumu
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> Portföy/ürün hafızası &amp; eşleştirme
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> Otomatik Lead Skorlama &amp; Randevu
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> White-label yönetim paneli + destek
                </li>
              </ul>
              <div className="mt-7 flex flex-col gap-2">
                <Link
                  href="/chatbot-demo"
                  className="block rounded-xl bg-[#F26419] py-3 text-center text-xs font-bold text-white transition hover:bg-[#D4510A]"
                >
                  Canlı Demoyu Dene →
                </Link>
                <a
                  href="#iletisim"
                  className="block rounded-xl border border-white/20 py-2.5 text-center text-xs font-semibold text-white/90 transition hover:border-[#F26419]"
                >
                  Fiyat Teklifi İste
                </a>
              </div>
            </div>

            {/* Web Site Package */}
            <div className="flex flex-col rounded-3xl border border-[#E5D9CE] bg-white p-7">
              <div className="text-xs font-bold uppercase tracking-wider text-[#8C7B70]">
                Kurumsal Web Sitesi
              </div>
              <div className="mt-2 font-head text-3xl font-extrabold text-[#181412]">
                Anahtar Teslim
              </div>
              <p className="mt-2 text-xs text-[#665A52]">
                Markanıza özel tasarımlı, hızlı ve SEO uyumlu modern web sitesi.
              </p>
              <ul className="mt-6 space-y-2.5 text-xs text-[#3D3530] flex-1">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> Özel UI/UX tasarım &amp; mobil uyum
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> Google SEO &amp; hız optimizasyonu
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> WhatsApp &amp; form entegrasyonları
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#F26419]" /> SSL, domain ve canlı yayın kurulumu
                </li>
              </ul>
              <a
                href="#iletisim"
                className="mt-7 block rounded-xl bg-[#181412] py-3 text-center text-xs font-bold text-white transition hover:bg-[#F26419]"
              >
                Web Sitesi Teklifi Al
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="sss" className="py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F26419]">
              Sık Sorulan Sorular
            </span>
            <h2 className="mt-3 font-head text-3xl font-extrabold text-[#181412]">
              Merak Edilenler
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#EAE0D7] bg-white transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#181412]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#F26419] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs leading-relaxed text-[#5F544D] sm:text-sm">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CONTACT / QUOTE CTA SECTION */}
      <section id="iletisim" className="bg-[#FFF7F2] py-20 sm:py-24 border-t border-[#F2E4D9]">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 rounded-3xl border border-[#EED9C8] bg-white p-6 shadow-xl shadow-orange-900/5 sm:p-10 lg:grid-cols-12">
            {/* Left Info */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F26419]">
                  Ücretsiz Ön Görüşme
                </span>
                <h2 className="mt-3 font-head text-3xl font-extrabold text-[#181412]">
                  Projenizi Birlikte Hayata Geçirelim
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5F544D]">
                  Web sitesi, tanıtım videosu veya işletmenize özel AI chatbot için formu
                  doldurun; aynı gün içinde size özel teklif ve demo planıyla dönüş yapalım.
                </p>

                <div className="mt-7 space-y-3">
                  <a
                    href="mailto:merhaba@mustakit.com"
                    className="flex items-center gap-3.5 rounded-2xl border border-[#EFE3D8] bg-[#FAF6F2] p-4 transition hover:border-[#F26419]"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F26419] text-white">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-[11px] font-semibold text-[#8C7B70]">E-posta</div>
                      <div className="text-sm font-bold text-[#181412]">merhaba@mustakit.com</div>
                    </div>
                  </a>

                  <a
                    href="https://wa.me/905304919178"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3.5 rounded-2xl border border-[#EFE3D8] bg-[#FAF6F2] p-4 transition hover:border-[#25D366]"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#25D366] text-white">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-[11px] font-semibold text-[#8C7B70]">WhatsApp</div>
                      <div className="text-sm font-bold text-[#181412]">0530 491 91 78</div>
                    </div>
                  </a>

                  <a
                    href="https://www.instagram.com/mustakitvision/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3.5 rounded-2xl border border-[#EFE3D8] bg-[#FAF6F2] p-4 transition hover:border-[#F26419]"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#181412] text-white">
                      <Instagram className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-[11px] font-semibold text-[#8C7B70]">Instagram</div>
                      <div className="text-sm font-bold text-[#181412]">@mustakitvision</div>
                    </div>
                  </a>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-2 text-xs text-[#7D6E64]">
                <Clock className="h-4 w-4 text-[#F26419]" />
                Ortalama dönüş süremiz: Aynı gün içinde
              </div>
            </div>

            {/* Right Quote Form */}
            <div className="lg:col-span-7">
              {formSent ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-head text-xl font-extrabold text-[#181412]">
                    Talebiniz Alındı!
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[#5F544D]">
                    Teşekkürler <strong>{contactForm.name}</strong>.{' '}
                    <strong>{contactForm.service}</strong> talebiniz için en kısa sürede{' '}
                    <strong>{contactForm.phone}</strong> üzerinden size dönüş yapacağız.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                      href="/chatbot-demo"
                      className="rounded-xl bg-[#F26419] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#D4510A]"
                    >
                      Bu Sırada AI Demosunu Dene →
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setFormSent(false)
                        setContactForm({
                          name: '',
                          company: '',
                          phone: '',
                          service: 'AI Sanal Chatbot & CRM',
                          message: '',
                        })
                      }}
                      className="rounded-xl border border-[#DFD5CC] bg-white px-4 py-2.5 text-xs font-semibold text-[#5F544D]"
                    >
                      Yeni Form Gönder
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleContactSubmit}
                  className="rounded-2xl border border-[#EFE3D8] bg-[#FAF6F2] p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#3D3530]">
                        Ad Soyad *
                      </label>
                      <input
                        required
                        value={contactForm.name}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, name: e.target.value })
                        }
                        placeholder="Ahmet Yılmaz"
                        className="mt-1.5 w-full rounded-xl border border-[#E0D6CC] bg-white px-3.5 py-2.5 text-sm focus:border-[#F26419] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3D3530]">
                        Firma / Marka
                      </label>
                      <input
                        value={contactForm.company}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, company: e.target.value })
                        }
                        placeholder="Firma adınız"
                        className="mt-1.5 w-full rounded-xl border border-[#E0D6CC] bg-white px-3.5 py-2.5 text-sm focus:border-[#F26419] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#3D3530]">
                        Telefon / WhatsApp *
                      </label>
                      <input
                        required
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, phone: e.target.value })
                        }
                        placeholder="05XX XXX XX XX"
                        className="mt-1.5 w-full rounded-xl border border-[#E0D6CC] bg-white px-3.5 py-2.5 text-sm focus:border-[#F26419] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#3D3530]">
                        İlgilendiğiniz Hizmet
                      </label>
                      <select
                        value={contactForm.service}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, service: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#E0D6CC] bg-white px-3.5 py-2.5 text-sm focus:border-[#F26419] focus:outline-none"
                      >
                        <option>AI Sanal Chatbot &amp; CRM</option>
                        <option>Kurumsal Web Sitesi &amp; Yazılım</option>
                        <option>Tanıtım &amp; Proje Videosu</option>
                        <option>Komple Dijital Paket (Web + Video + AI)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#3D3530]">
                      Projenizden Kısaca Bahsedin
                    </label>
                    <textarea
                      rows={3}
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
                      placeholder="Sektörünüz, hedefleriniz veya merak ettikleriniz..."
                      className="mt-1.5 w-full rounded-xl border border-[#E0D6CC] bg-white px-3.5 py-2.5 text-sm focus:border-[#F26419] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F26419] py-3.5 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition hover:bg-[#D4510A]"
                  >
                    <Send className="h-4 w-4" />
                    Ücretsiz Teklif ve Demo Talep Et
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#14110F] py-12 text-white/65">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F26419] text-white">
                  <Zap className="h-4 w-4 fill-white" />
                </span>
                <span className="font-head text-lg font-extrabold text-white">
                  Müsta<span className="text-[#F26419]">kit</span>
                </span>
              </div>
              <p className="mt-3 max-w-sm text-xs leading-relaxed">
                Web sitesi tasarımı, profesyonel tanıtım videoları ve 7/24 satış yapan AI
                chatbot çözümleriyle markaları dijitalde büyütüyoruz.
              </p>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-white">
                Hizmetler &amp; Demolar
              </div>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <Link href="/chatbot-demo" className="hover:text-[#F26419]">
                    Gayrimenkul AI Chatbot Demosu
                  </Link>
                </li>
                <li>
                  <Link href="/oyku-sanat-demo" className="hover:text-[#F26419]">
                    Sanat &amp; Eğitim AI Demosu (Öykü Sanat)
                  </Link>
                </li>
                <li>
                  <Link href="/video-siparis" className="hover:text-[#F26419]">
                    Video Prodüksiyon Siparişi
                  </Link>
                </li>
                <li>
                  <a href="/nakliye" className="hover:text-[#F26419]">
                    Örnek Web Sitesi Demosu
                  </a>
                </li>
                <li>
                  <Link href="/iletisim" className="hover:text-[#F26419]">
                    İletişim
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-white">
                Bize Ulaşın
              </div>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <a href="mailto:merhaba@mustakit.com" className="hover:text-[#F26419]">
                    merhaba@mustakit.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/905304919178"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F26419]"
                  >
                    WhatsApp: 0530 491 91 78
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/mustakitvision/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#F26419]"
                  >
                    Instagram @mustakitvision
                  </a>
                </li>
                <li>mustakit.com</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
            <div>© 2026 Müstakit. Tüm hakları saklıdır.</div>
            <div className="text-white/45">
              Web • Video • Yapay Zeka Çözümleri
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
