/* =========================================================
   عبدالرحمن ❤ رُدي — منطق الموقع
   كل الذكريات بتتقرأ من data/memories.json
   لإضافة ذكرى جديدة: افتح memories.json وضيف عنصر جديد
   ========================================================= */

const state = {
  data: null,
};

/* =========================================================
   شاشة القفل
   لتغيير الباسورد: عدّل القيمة جوه SITE_PASSWORD بس
   ========================================================= */
const SITE_PASSWORD = '1/7/2025';
const UNLOCK_KEY = 'ourFirstYear_unlocked';

function setupLock() {
  const lockScreen = document.getElementById('lockScreen');
  const siteContent = document.getElementById('siteContent');
  const form = document.getElementById('lockForm');
  const input = document.getElementById('lockInput');
  const error = document.getElementById('lockError');
  const card = document.querySelector('.lock-card');

  function unlock() {
    sessionStorage.setItem(UNLOCK_KEY, '1');
    lockScreen.classList.add('hidden');
    siteContent.classList.add('unlocked');
    setTimeout(() => { input.blur(); }, 300);
  }

  if (sessionStorage.getItem(UNLOCK_KEY) === '1') {
    unlock();
    return;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (value === SITE_PASSWORD) {
      error.classList.remove('show');
      unlock();
    } else {
      error.classList.add('show');
      card.classList.remove('shake');
      void card.offsetWidth; // إعادة تشغيل الأنيميشن
      card.classList.add('shake');
      input.value = '';
      input.focus();
    }
  });

  setTimeout(() => input.focus(), 400);
}

// -------- تحميل البيانات --------
async function loadData() {
  try {
    const res = await fetch('data/memories.json');
    if (!res.ok) throw new Error('تعذر تحميل ملف الذكريات');
    state.data = await res.json();
  } catch (err) {
    console.error(err);
    // بيانات احتياطية بسيطة لو فشل التحميل (مثلاً وقت الفتح المباشر من الجهاز بدون سيرفر)
    state.data = {
      couple: {
        nameA: 'عبدالرحمن',
        nameB: 'رُدي',
        startDate: '2025-07-01T00:00:00',
        heroTagline: 'من هنا بدأت حكايتنا'
      },
      memories: []
    };
  }
  init();
}

function init() {
  applyHero();
  startCounter();
  buildTimeline();
  buildGallery();
  buildLetters();
  setupReveal();
  setupLightbox();
  setupEmbers();
  window.addEventListener('scroll', updateThreadProgress, { passive: true });
  updateThreadProgress();
}

// -------- الشاشة الافتتاحية --------
function applyHero() {
  const { nameA, nameB, heroTagline } = state.data.couple;
  document.getElementById('nameA').textContent = nameA;
  document.getElementById('nameB').textContent = nameB;
  document.getElementById('heroTagline').textContent = heroTagline || '';
}

function startCounter() {
  const startDate = new Date(state.data.couple.startDate);
  const elYears = document.getElementById('c-years');
  const elDays = document.getElementById('c-days');
  const elHours = document.getElementById('c-hours');
  const elMins = document.getElementById('c-mins');
  const elSecs = document.getElementById('c-secs');

  function tick() {
    const now = Date.now();
    const nowDate = new Date(now);
    let years = Math.max(0, nowDate.getFullYear() - startDate.getFullYear());
    let anniversary = new Date(startDate);
    anniversary.setFullYear(startDate.getFullYear() + years);
    if (anniversary > nowDate) {
      years -= 1;
      anniversary = new Date(startDate);
      anniversary.setFullYear(startDate.getFullYear() + years);
    }

    let diff = Math.max(0, now - anniversary.getTime());

    const day = 24 * 60 * 60 * 1000;
    const hour = 60 * 60 * 1000;
    const min = 60 * 1000;

    const days = Math.floor(diff / day);
    diff -= days * day;
    const hours = Math.floor(diff / hour);
    diff -= hours * hour;
    const mins = Math.floor(diff / min);
    diff -= mins * min;
    const secs = Math.floor(diff / 1000);

    elYears.textContent = years.toLocaleString('ar-EG');
    elDays.textContent = days.toLocaleString('ar-EG');
    elHours.textContent = String(hours).padStart(2, '0');
    elMins.textContent = String(mins).padStart(2, '0');
    elSecs.textContent = String(secs).padStart(2, '0');
  }

  tick();
  setInterval(tick, 1000);
}

// -------- تنسيق التاريخ بالعربي --------
const arMonths = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function formatArabicDate(iso) {
  const d = new Date(iso);
  return `${d.getDate()} ${arMonths[d.getMonth()]} ${d.getFullYear()}`;
}

// -------- بناء الخط الزمني --------
function buildTimeline() {
  const wrap = document.getElementById('timelineWrap');
  const memories = [...state.data.memories].sort((a, b) => new Date(a.date) - new Date(b.date));

  memories.forEach((mem) => {
    const item = document.createElement('div');
    item.className = 'tl-item reveal';

    const firstMedia = mem.media && mem.media[0];
    const mediaHtml = firstMedia ? renderMediaThumb(firstMedia, mem.title) : '';

    item.innerHTML = `
      <span class="tl-node" aria-hidden="true"></span>
      <div class="tl-card">
        <div class="tl-date">${formatArabicDate(mem.date)}</div>
        <h3 class="tl-title">${escapeHtml(mem.title)}</h3>
        <p class="tl-message">${escapeHtml(mem.message)}</p>
        ${mediaHtml}
      </div>
    `;
    wrap.appendChild(item);
  });

  // ربط عناصر الميديا بالـ lightbox بعد الإدراج
  wrap.querySelectorAll('.tl-media').forEach((el) => {
    el.addEventListener('click', () => openLightbox(el.dataset.type, el.dataset.src));
  });
}

function renderMediaThumb(media, alt) {
  if (media.type === 'video') {
    return `
      <div class="tl-media" data-type="video" data-src="${media.src}">
        <video src="${media.src}#t=0.1" muted preload="metadata"></video>
        <div class="play-badge">${playIcon()}</div>
      </div>`;
  }
  return `
    <div class="tl-media" data-type="image" data-src="${media.src}">
      <img src="${media.src}" alt="${escapeHtml(alt)}" loading="lazy">
    </div>`;
}

function playIcon() {
  return `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="21" fill="rgba(23,13,22,.55)" stroke="#E8CE9A" stroke-width="1.2"/><path d="M18 14 L31 22 L18 30 Z" fill="#E8CE9A"/></svg>`;
}

// -------- بناء المعرض --------
function buildGallery() {
  const grid = document.getElementById('galleryGrid');
  const allMedia = [];
  state.data.memories.forEach((mem) => {
    (mem.media || []).forEach((m) => allMedia.push({ ...m, title: mem.title, date: mem.date }));
  });

  if (allMedia.length === 0) {
    grid.innerHTML = `<p style="color:var(--muted)">لسه معملتش إضافة صور أو فيديوهات. ضيفها في مجلد assets وحدّث ملف memories.json</p>`;
    return;
  }

  allMedia.forEach((m) => {
    const el = document.createElement('div');
    el.className = 'g-item reveal';
    el.dataset.type = m.type;
    el.dataset.src = m.src;
    el.innerHTML = m.type === 'video'
      ? `<video src="${m.src}#t=0.1" muted preload="metadata"></video>
         <div class="g-overlay"><span>${escapeHtml(m.title)}</span></div>`
      : `<img src="${m.src}" alt="${escapeHtml(m.title)}" loading="lazy">
         <div class="g-overlay"><span>${escapeHtml(m.title)}</span></div>`;
    el.addEventListener('click', () => openLightbox(m.type, m.src));
    grid.appendChild(el);
  });
}

// -------- بناء الرسائل --------
function buildLetters() {
  const wrap = document.getElementById('lettersWrap');
  const memories = [...state.data.memories].sort((a, b) => new Date(a.date) - new Date(b.date));

  memories.forEach((mem) => {
    const card = document.createElement('div');
    card.className = 'letter-card reveal';
    card.innerHTML = `
      <div class="letter-date">${formatArabicDate(mem.date)} · ${escapeHtml(mem.title)}</div>
      <p class="letter-text">${escapeHtml(mem.message)}</p>
    `;
    wrap.appendChild(card);
  });
}

// -------- الظهور عند التمرير --------
function setupReveal() {
  const items = document.querySelectorAll('.reveal, .tl-item');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  items.forEach((el) => io.observe(el));
}

// -------- تقدم الخيط الذهبي --------
function updateThreadProgress() {
  const wrap = document.getElementById('timelineWrap');
  const progress = document.getElementById('threadProgress');
  if (!wrap || !progress) return;
  const rect = wrap.getBoundingClientRect();
  const viewportH = window.innerHeight;
  const total = rect.height;
  const visible = Math.min(total, Math.max(0, viewportH * 0.6 - rect.top));
  const pct = total > 0 ? Math.min(100, (visible / total) * 100) : 0;
  progress.style.height = pct + '%';
}

// -------- Lightbox --------
function setupLightbox() {
  const lb = document.getElementById('lightbox');
  const closeBtn = document.getElementById('lightboxClose');
  closeBtn.addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
}

function openLightbox(type, src) {
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lightboxContent');
  content.innerHTML = type === 'video'
    ? `<video src="${src}" controls autoplay playsinline></video>`
    : `<img src="${src}" alt="">`;
  lb.classList.add('open');
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lightboxContent');
  lb.classList.remove('open');
  setTimeout(() => { content.innerHTML = ''; }, 250);
}

// -------- جسيمات (Embers) في الخلفية --------
function setupEmbers() {
  const wrap = document.getElementById('embers');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const count = window.innerWidth < 640 ? 14 : 26;
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.className = 'ember';
    const left = Math.random() * 100;
    const duration = 9 + Math.random() * 10;
    const delay = Math.random() * 12;
    const drift = (Math.random() * 60 - 30) + 'px';
    span.style.left = left + 'vw';
    span.style.animationDuration = duration + 's';
    span.style.animationDelay = delay + 's';
    span.style.setProperty('--drift', drift);
    wrap.appendChild(span);
  }
}

// -------- أداة أمان بسيطة لمنع أي HTML غريب داخل النصوص --------
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

document.addEventListener('DOMContentLoaded', () => {
  setupLock();
  loadData();
});
