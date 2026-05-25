/* ===========================
   FIRSTDRIVE — main.js
   =========================== */

// ── Car Data ──────────────────────────────────────────────────────────────────
const carData = [
  { id: 1,  brand: 'Toyota',     model: 'Corolla',  year: 2019, price: 98000,  km: 85000,  condition: 'Used',      fuel: 'Petrol',  source: 'Yad2',       transmission: 'Automatic' },
  { id: 2,  brand: 'Hyundai',    model: 'i20',      year: 2021, price: 72000,  km: 42000,  condition: 'Used',      fuel: 'Petrol',  source: 'iCar',       transmission: 'Automatic' },
  { id: 3,  brand: 'Kia',        model: 'Picanto',  year: 2022, price: 85000,  km: 18000,  condition: 'Certified', fuel: 'Petrol',  source: 'AutoTrader', transmission: 'Automatic' },
  { id: 4,  brand: 'Mazda',      model: '3',        year: 2020, price: 115000, km: 67000,  condition: 'Used',      fuel: 'Petrol',  source: 'Yad2',       transmission: 'Automatic' },
  { id: 5,  brand: 'Honda',      model: 'Civic',    year: 2021, price: 125000, km: 35000,  condition: 'Used',      fuel: 'Hybrid',  source: 'iCar',       transmission: 'Automatic' },
  { id: 6,  brand: 'Volkswagen', model: 'Polo',     year: 2020, price: 95000,  km: 55000,  condition: 'Used',      fuel: 'Petrol',  source: 'Yad2',       transmission: 'Manual'    },
  { id: 7,  brand: 'Skoda',      model: 'Fabia',    year: 2022, price: 110000, km: 22000,  condition: 'Certified', fuel: 'Petrol',  source: 'AutoTrader', transmission: 'Automatic' },
  { id: 8,  brand: 'Suzuki',     model: 'Swift',    year: 2021, price: 82000,  km: 38000,  condition: 'Used',      fuel: 'Petrol',  source: 'iCar',       transmission: 'Manual'    },
  { id: 9,  brand: 'Toyota',     model: 'Yaris',    year: 2023, price: 145000, km: 8000,   condition: 'Certified', fuel: 'Hybrid',  source: 'AutoTrader', transmission: 'Automatic' },
  { id: 10, brand: 'Hyundai',    model: 'Accent',   year: 2019, price: 65000,  km: 98000,  condition: 'Used',      fuel: 'Petrol',  source: 'Yad2',       transmission: 'Manual'    },
  { id: 11, brand: 'Kia',        model: 'Rio',      year: 2022, price: 105000, km: 29000,  condition: 'Certified', fuel: 'Petrol',  source: 'iCar',       transmission: 'Automatic' },
  { id: 12, brand: 'Mazda',      model: '2',        year: 2020, price: 78000,  km: 72000,  condition: 'Used',      fuel: 'Petrol',  source: 'Yad2',       transmission: 'Automatic' },
];

// ── Active Filters State ──────────────────────────────────────────────────────
const activeFilters = {
  brand:        new Set(),
  price:        new Set(),
  km:           new Set(),
  condition:    new Set(),
  fuel:         new Set(),
  source:       new Set(),
  transmission: new Set(),
};
let searchText = '';

// ── Card Rendering ────────────────────────────────────────────────────────────
function renderCards(cars) {
  const grid = document.getElementById('results-grid');
  const countEl = document.getElementById('results-count');
  if (!grid) return;

  if (countEl) {
    countEl.textContent = `${cars.length} car${cars.length !== 1 ? 's' : ''} found`;
  }

  if (cars.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🚗</div>
        <p>No cars match your search. Try adjusting your filters.</p>
      </div>`;
    return;
  }

  const badgeClass = { Yad2: 'badge-yad2', iCar: 'badge-icar', AutoTrader: 'badge-autotrader' };

  grid.innerHTML = cars.map(car => {
    const priceStr = '₪' + car.price.toLocaleString('en-IL');
    const kmStr = car.km >= 1000
      ? (car.km / 1000).toFixed(0) + 'K km'
      : car.km + ' km';

    return `
      <div class="car-card">
        <div class="car-card-top">
          <div>
            <div class="car-name">${car.brand} ${car.model}</div>
            <div class="car-year">${car.year}</div>
          </div>
          <span class="source-badge ${badgeClass[car.source] || ''}">${car.source}</span>
        </div>
        <div class="car-price">${priceStr}</div>
        <div class="car-tags">
          <span class="car-tag">${car.fuel}</span>
          <span class="car-tag">${kmStr}</span>
          <span class="car-tag">${car.transmission}</span>
          <span class="car-tag">${car.condition}</span>
        </div>
        <a href="#" class="btn btn-primary" onclick="return false;">View Listing</a>
      </div>`;
  }).join('');
}

// ── Filter Matchers ───────────────────────────────────────────────────────────
function matchesPrice(price, filters) {
  if (filters.size === 0) return true;
  for (const f of filters) {
    if (f === 'under50'  && price < 50000)                         return true;
    if (f === '50-100'   && price >= 50000  && price < 100000)     return true;
    if (f === '100-150'  && price >= 100000 && price < 150000)     return true;
    if (f === 'over150'  && price >= 150000)                       return true;
  }
  return false;
}

function matchesKm(km, filters) {
  if (filters.size === 0) return true;
  for (const f of filters) {
    if (f === 'under50k'  && km < 50000)                      return true;
    if (f === '50-100k'   && km >= 50000  && km < 100000)     return true;
    if (f === '100-150k'  && km >= 100000 && km < 150000)     return true;
    if (f === 'over150k'  && km >= 150000)                    return true;
  }
  return false;
}

// ── Filter + Search ───────────────────────────────────────────────────────────
function filterAndSearch() {
  const text = searchText.toLowerCase().trim();
  const results = carData.filter(car => {
    if (text && !`${car.brand} ${car.model} ${car.year}`.toLowerCase().includes(text)) return false;
    if (activeFilters.brand.size        && !activeFilters.brand.has(car.brand))               return false;
    if (activeFilters.condition.size    && !activeFilters.condition.has(car.condition))       return false;
    if (activeFilters.fuel.size         && !activeFilters.fuel.has(car.fuel))                 return false;
    if (activeFilters.source.size       && !activeFilters.source.has(car.source))             return false;
    if (activeFilters.transmission.size && !activeFilters.transmission.has(car.transmission)) return false;
    if (!matchesPrice(car.price, activeFilters.price)) return false;
    if (!matchesKm(car.km, activeFilters.km))          return false;
    return true;
  });
  renderCards(results);
}

// ── Filter Panel ──────────────────────────────────────────────────────────────
function initFilterPanel() {
  const panel    = document.getElementById('filter-panel');
  const overlay  = document.getElementById('filter-overlay');
  const openBtn  = document.getElementById('filters-btn');
  const closeBtn = document.getElementById('filter-close');
  const applyBtn = document.getElementById('apply-filters-btn');
  const clearBtn = document.getElementById('clear-filters-btn');

  if (!panel) return;

  const openPanel  = () => { panel.classList.add('open'); overlay.classList.add('open'); };
  const closePanel = () => { panel.classList.remove('open'); overlay.classList.remove('open'); };

  openBtn?.addEventListener('click', openPanel);
  closeBtn?.addEventListener('click', closePanel);
  overlay?.addEventListener('click', closePanel);

  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const group = pill.closest('[data-filter]').dataset.filter;
      const value = pill.dataset.value;
      if (pill.classList.contains('active')) {
        pill.classList.remove('active');
        activeFilters[group].delete(value);
      } else {
        pill.classList.add('active');
        activeFilters[group].add(value);
      }
    });
  });

  applyBtn?.addEventListener('click', () => { filterAndSearch(); closePanel(); });

  clearBtn?.addEventListener('click', () => {
    document.querySelectorAll('.pill.active').forEach(p => p.classList.remove('active'));
    Object.keys(activeFilters).forEach(k => activeFilters[k].clear());
    filterAndSearch();
  });
}

// ── Search Bar ────────────────────────────────────────────────────────────────
function initSearch() {
  const input     = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  if (!input) return;

  // Pre-fill from hero search query param
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q');
  if (q) { input.value = q; searchText = q; }

  const doSearch = () => { searchText = input.value; filterAndSearch(); };

  input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  searchBtn?.addEventListener('click', doSearch);
}

// ── Nav Active Link ───────────────────────────────────────────────────────────
function initNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === page || (page === '' && href === 'index.html'));
  });
}

// ── Contact Form ──────────────────────────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const success = document.getElementById('form-success');
    if (success) { success.classList.add('is-visible'); form.reset(); }
  });
}

// ── Hero Staggered Reveal ─────────────────────────────────────────────────────
function initHeroReveal() {
  const pairs = [
    ['.hero-tag',     'anim-fadeUp',  0],
    ['.hero-text h1', 'anim-fadeUp',  120],
    ['.hero-text p',  'anim-fadeUp',  240],
    ['.hero-search',  'anim-fadeUp',  360],
    ['.hero-preview', 'anim-scaleIn', 480],
  ];
  pairs.forEach(([sel, cls, delay]) => {
    const el = document.querySelector(sel);
    if (!el) return;
    setTimeout(() => {
      el.classList.remove('hero-anim');
      el.classList.add(cls);
    }, delay);
  });
}

// ── Scroll Entrance Animations ────────────────────────────────────────────────
function initScrollAnimations() {
  const els = document.querySelectorAll('.anim-ready');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = el.parentElement
        ? [...el.parentElement.querySelectorAll('.anim-ready')]
        : [];
      const idx = Math.max(siblings.indexOf(el), 0);
      el.style.animationDelay = `${idx * 80}ms`;
      el.classList.remove('anim-ready');
      el.classList.add('anim-fadeUp');
      io.unobserve(el);
    });
  }, { threshold: 0.15 });

  els.forEach(el => io.observe(el));
}

// ── Stats Counter ─────────────────────────────────────────────────────────────
function initStatsCounter() {
  const bar = document.querySelector('.stats-bar');
  if (!bar) return;

  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();

    document.querySelectorAll('.stat-number').forEach(el => {
      const raw    = el.textContent.trim();
      const suffix = raw.replace(/[\d,]/g, '');
      const target = parseInt(raw.replace(/\D/g, ''), 10);
      if (!target) return;

      const duration = 1400;
      const start    = performance.now();

      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val   = Math.round(eased * target);
        el.textContent = val.toLocaleString('en-IL') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });

  io.observe(bar);
}

// ── Hero Search (passes query to manual-search page) ─────────────────────────
function initHeroSearch() {
  const input = document.getElementById('hero-search-input');
  const btn   = document.getElementById('hero-search-btn');
  if (!input || !btn) return;

  const go = () => {
    const q = input.value.trim();
    const url = 'manual-search.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    window.location.href = url;
  };

  input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  btn.addEventListener('click', e => { e.preventDefault(); go(); });
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initFilterPanel();
  initSearch();
  initContactForm();
  initHeroReveal();
  initScrollAnimations();
  initStatsCounter();
  initHeroSearch();
  if (document.getElementById('results-grid')) filterAndSearch();
});
