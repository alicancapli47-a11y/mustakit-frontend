// Mobil menü
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// İnteraktif Fiyat Hesaplayıcı
const moveTypeEl = document.getElementById('moveType');
const roomSizeEl = document.getElementById('roomSize');
const fromCityEl = document.getElementById('fromCity');
const toCityEl = document.getElementById('toCity');
const elevatorTypeEl = document.getElementById('elevatorType');
const optPackEl = document.getElementById('optPack');
const optAssemblyEl = document.getElementById('optAssembly');
const optStorageEl = document.getElementById('optStorage');
const estimatedPriceEl = document.getElementById('estimatedPrice');
const applyEstimateBtn = document.getElementById('applyEstimateBtn');

const baseByRoom = {
  '1+1': 8500,
  '2+1': 11500,
  '3+1': 15500,
  '4+1': 20500,
  'ofis-m': 18000,
};

const moveMultiplier = {
  sehirici: 1,
  sehirlerarasi: 2.15,
  ofis: 1.25,
  parca: 0.55,
};

const elevatorCost = {
  bina: 0,
  'dis-asansor': 3200,
  merdiven: 1800,
};

function formatTRY(amount) {
  return new Intl.NumberFormat('tr-TR').format(Math.round(amount / 100) * 100) + ' ₺';
}

function updateEstimate() {
  const moveType = moveTypeEl.value;
  const roomSize = roomSizeEl.value;
  const fromCity = fromCityEl.value;
  const toCity = toCityEl.value;

  let base = baseByRoom[roomSize] || 11500;
  let multiplier = moveMultiplier[moveType] || 1;

  // Farklı şehir seçilmişse otomatik şehirler arası ek mesafe uygula
  if (fromCity !== toCity && moveType === 'sehirici') {
    multiplier = 1.95;
  }

  let total = base * multiplier;
  total += elevatorCost[elevatorTypeEl.value] || 0;
  if (optPackEl.checked) total += 2400;
  if (optAssemblyEl.checked) total += 1600;
  if (optStorageEl.checked) total += 3500;

  const minPrice = total * 0.92;
  const maxPrice = total * 1.12;
  estimatedPriceEl.textContent = `${formatTRY(minPrice)} – ${formatTRY(maxPrice)}`;
  return estimatedPriceEl.textContent;
}

[
  moveTypeEl,
  roomSizeEl,
  fromCityEl,
  toCityEl,
  elevatorTypeEl,
  optPackEl,
  optAssemblyEl,
  optStorageEl,
].forEach((el) => {
  if (el) el.addEventListener('change', updateEstimate);
});

updateEstimate();

// Hesaplamayı teklif formuna aktar
if (applyEstimateBtn) {
  applyEstimateBtn.addEventListener('click', () => {
    const routeInput = document.getElementById('routeSummary');
    const notesInput = document.getElementById('notes');
    const range = updateEstimate();

    const moveLabel = moveTypeEl.options[moveTypeEl.selectedIndex].text;
    const roomLabel = roomSizeEl.options[roomSizeEl.selectedIndex].text;
    const elevLabel = elevatorTypeEl.options[elevatorTypeEl.selectedIndex].text;

    const extras = [];
    if (optPackEl.checked) extras.push('Paketleme');
    if (optAssemblyEl.checked) extras.push('Mobilya Söküm/Kurulum');
    if (optStorageEl.checked) extras.push('Geçici Depolama');

    if (routeInput) {
      routeInput.value = `${fromCityEl.value} → ${toCityEl.value}`;
    }
    if (notesInput) {
      notesInput.value = `${moveLabel} | ${roomLabel} | ${elevLabel}` +
        (extras.length ? ` | Ekler: ${extras.join(', ')}` : '') +
        ` | Tahmini aralık: ${range}`;
    }

    document.getElementById('iletisim')?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('fullName')?.focus();
  });
}

// SSS Akordeon
document.querySelectorAll('.faq-question').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const isActive = item.classList.contains('active');

    document.querySelectorAll('.faq-item').forEach((other) => {
      other.classList.remove('active');
      other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
    });

    if (!isActive) {
      item.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

// Teklif Formu Gönderimi (Demo)
const quoteForm = document.getElementById('quoteForm');
const formFeedback = document.getElementById('formFeedback');

if (quoteForm && formFeedback) {
  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('fullName')?.value.trim() || 'Müşterimiz';
    formFeedback.className = 'form-feedback success';
    formFeedback.textContent = `Teşekkürler ${name}! Talebiniz alındı (demo). Gerçek yayında bu form e-posta veya WhatsApp'a bağlanacaktır.`;
    quoteForm.reset();
  });
}
