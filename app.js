// VITORA storefront: views, cart, favorites, filters, auth (Supabase), account, admin and checkout.
const ICONS = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
  layers: '<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
  percent: '<path d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  support: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 18a3 3 0 0 1-3 3h-3"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  truck: '<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  fwd: '<path d="M19 12H5M12 19l-7-7 7-7"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

// قیمت‌ها نمونه‌اند؛ وقتی Supabase متصل باشد، فهرست از جدول products خوانده می‌شود.
let PRODUCTS = [
  { id: 'rolex-datejust-41', name: 'Rolex Datejust 41', brand: 'Rolex', price: 12500, old: 14800, badge: '۱۵٪-', img: 'assets/watch-rolex-card.jpg', big: 'assets/watch-rolex-detail.jpg', desc: 'یک کلاسیک بی‌زمان که زیبایی را با دقتی بی‌نظیر ترکیب می‌کند.' },
  { id: 'omega-speedmaster', name: 'Omega Speedmaster', brand: 'Omega', price: 11200, img: 'assets/watch-omega-card.jpg', big: 'assets/watch-omega-card.jpg', desc: 'کرونوگراف با طراحی اسپورت و خوانایی عالی.' },
  { id: 'cartier-santos', name: 'Cartier Santos', brand: 'Cartier', price: 9800, img: 'assets/watch-cartier-card.jpg', big: 'assets/watch-cartier-card.jpg', desc: 'بدنه‌ی مربعی شاخص با ظاهری شیک و خاص.' },
  { id: 'seiko-prospex', name: 'Seiko Prospex', brand: 'Seiko', price: 1200, img: 'assets/watch-seiko-card.jpg', big: 'assets/watch-seiko-card.jpg', desc: 'ساعت غواصی مقاوم با صفحه‌ی آبی و خوانایی بالا.' }
];
let MAX_PRICE = Math.max(...PRODUCTS.map((p) => p.price));
let BANNERS = [];
let SETTINGS = { phone: '', email: '', links: [], stores: [] };
let heroTimer = null;
let pdpPick = null; // { id, color }: رنگ انتخاب‌شده‌ی مشتری در صفحه‌ی محصول

const $ = (s) => document.querySelector(s);
// قیمت‌ها و اعداد با ارقام انگلیسی نمایش داده می‌شوند
const fa = (n) => Number(n).toLocaleString('en-US');
const latin = (s) => s.replace(/[۰-۹]/g, (d) => '0123456789'.charAt('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => '0123456789'.charAt('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };

// ---------- سبد و علاقه‌مندی ----------
// کلید سبد: "شناسه" یا "شناسه|نام رنگ"
let cart = load('vitora-cart', {});
let favs = load('vitora-fav', []);
const splitKey = (key) => { const i = String(key).indexOf('|'); return i < 0 ? [key, ''] : [key.slice(0, i), key.slice(i + 1)]; };
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const cartLines = () => Object.entries(cart).map(([key, qty]) => { const [id, color] = splitKey(key); return { key, color, qty, p: byId(id) }; }).filter((l) => l.p);
const cartCount = () => cartLines().reduce((s, l) => s + l.qty, 0);
const cartTotal = () => cartLines().reduce((s, l) => s + l.p.price * l.qty, 0);
const qtyOfProduct = (id) => Object.entries(cart).reduce((s, [k, q]) => s + (splitKey(k)[0] === id ? q : 0), 0);
const setCart = (key, qty) => { if (qty <= 0) delete cart[key]; else cart[key] = qty; save('vitora-cart', cart); };
const colorHex = (p, name) => { const c = (p.colors || []).find((x) => x.name === name); return c ? c.hex : '#9ca3af'; };
const toggleFav = (id) => { favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]; save('vitora-fav', favs); };

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs = ''] = raw.split('?');
  const [name, arg] = path.split('/');
  return { name: name || 'home', arg: arg ? decodeURIComponent(arg) : '', params: new URLSearchParams(qs) };
}

// ---------- Supabase ----------
const CFG = window.VITORA_CONFIG || {};
let sb = null;
let me = null; // کاربر واردشده (یا null)
let pendingSignup = null; // { email, password, started }: فقط در حافظه‌ی همین صفحه، تا تأیید ایمیل
if (CFG.supabaseUrl && CFG.supabaseKey && window.supabase) {
  sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
}

async function loadProducts() {
  if (!sb) return;
  const { data, error } = await sb.from('products').select('*').eq('active', true).order('sort');
  if (error || !data || !data.length) return;
  PRODUCTS = data.map((r) => ({
    id: r.id, name: r.name, brand: r.brand, price: Number(r.price),
    old: r.old_price ? Number(r.old_price) : undefined,
    badge: r.badge || undefined, img: r.img, big: r.big || r.img, desc: r.description || '',
    short: r.short_desc || '', cat: r.category || '',
    colors: (r.colors || []).map((c) => (typeof c === 'string' ? { name: c, hex: '#9ca3af' } : c)),
    stock: r.stock ?? 0
  }));
  MAX_PRICE = Math.max(...PRODUCTS.map((p) => p.price));
  if (shopF.max > MAX_PRICE || !shopF.max) shopF.max = MAX_PRICE;
}

async function loadBanners() {
  if (!sb) return;
  const { data } = await sb.from('banners').select('*').eq('active', true).order('sort');
  BANNERS = data || [];
}

async function loadSettings() {
  if (!sb) return;
  const { data } = await sb.from('site_settings').select('*').eq('id', 1).single();
  if (data) SETTINGS = { phone: data.phone || '', email: data.email || '', links: data.links || [], stores: data.stores || [] };
  renderFooter();
}

async function getRole() {
  if (!sb || !me) return 'customer';
  const { data } = await sb.from('profiles').select('role').eq('id', me.id).single();
  return data ? data.role : 'customer';
}

// ---------- قسمت‌های مشترک ----------
function card(p) {
  const on = favs.includes(p.id);
  const out = p.stock !== undefined && p.stock <= 0;
  const hasColors = (p.colors || []).length > 0;
  let tag = '';
  if (out) tag = '<span class="badge out">ناموجود</span>';
  else if (p.badge) tag = `<span class="badge">${esc(p.badge)}</span>`;
  const addBtn = hasColors
    ? `<a class="add" href="#/product/${esc(p.id)}" aria-label="انتخاب رنگ و افزودن به سبد">${ic('cart')}</a>`
    : `<button class="add" data-add="${esc(p.id)}" aria-label="افزودن به سبد" ${out ? 'disabled' : ''}>${ic('cart')}</button>`;
  return `<article class="card">
    ${tag}
    <button class="fav${on ? ' on' : ''}" data-fav="${esc(p.id)}" aria-label="علاقه‌مندی">${ic('heart')}</button>
    <a href="#/product/${esc(p.id)}"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"></a>
    <div class="meta"><h3>${esc(p.name)}</h3>${p.short ? `<p class="short">${esc(p.short)}</p>` : ''}<p class="price"><b>${fa(p.price)}</b> <small>تومان</small>${p.old ? ` <s>${fa(p.old)}</s>` : ''}</p></div>
    ${addBtn}
  </article>`;
}

// ---------- صفحات ----------
function heroMedia() {
  if (BANNERS.length) {
    return `<div class="hero-slides">${BANNERS.map((b, i) => `<img class="slide${i ? '' : ' on'}" src="${esc(b.image)}" alt="">`).join('')}</div>`;
  }
  return `<picture><source media="(max-width:900px)" srcset="assets/hero-mobile.jpg"><img class="hero-bg mirror" src="assets/hero-desktop.jpg" alt=""></picture>`;
}

function heroDots() {
  if (BANNERS.length > 1) return `<div class="dots">${BANNERS.map((_, i) => `<span class="${i ? '' : 'on'}"></span>`).join('')}</div>`;
  if (BANNERS.length) return '';
  return '<div class="dots"><span class="on"></span><span></span><span></span><span></span></div>';
}

function home() {
  return `
  <section class="hero">
    ${heroMedia()}
    <div class="hero-text">
      <p class="eyebrow">ساعت‌های لوکس</p>
      <h1>زیبایی<br>بی‌زمان</h1>
      <p class="lead">بیشتر از یک ساعت...<br>یک بیانیه است.</p>
      <a class="btn-light" href="#/shop">مشاهده فروشگاه ${ic('fwd')}</a>
      ${heroDots()}
    </div>
  </section>
  <nav class="quick">
    <a href="#/categories">${ic('tag')}<span>برندها</span></a>
    <a href="#/discounts">${ic('layers')}<span>تخفیف‌ها</span></a>
    <a href="#/favorites">${ic('heart')}<span>علاقه‌مندی‌ها</span></a>
    <a href="#/profile">${ic('support')}<span>پشتیبانی</span></a>
  </nav>
  <section class="perks">
    <div>${ic('truck')}<b>ارسال رایگان</b><small>برای سفارش‌های واجد شرایط</small></div>
    <div>${ic('shield')}<b>ضمانت اصالت</b><small>تضمین اصالت کالا</small></div>
    <div>${ic('support')}<b>پشتیبانی</b><small>همیشه در کنار شما</small></div>
  </section>
  <section class="products">
    <div class="sec-head"><h2>محصولات پرطرفدار</h2><a href="#/shop">مشاهده همه ${ic('fwd')}</a></div>
    <div class="cards">${PRODUCTS.map(card).join('')}</div>
  </section>
  <section class="exclusive">
    <img src="assets/watch-exclusive-m.jpg" alt="">
    <div><p>مجموعه‌ی ویژه</p><h2>لوکس،<br>بازتعریف‌شده</h2><a class="btn-light" href="#/shop">محصولات ${ic('fwd')}</a></div>
  </section>`;
}

function startHero() {
  clearInterval(heroTimer);
  heroTimer = null;
  const slides = document.querySelectorAll('.hero-slides .slide');
  if (slides.length < 2) return;
  let i = 0;
  heroTimer = setInterval(() => {
    const dots = document.querySelectorAll('.dots span');
    slides[i].classList.remove('on');
    dots[i]?.classList.remove('on');
    i = (i + 1) % slides.length;
    slides[i].classList.add('on');
    dots[i]?.classList.add('on');
  }, 5000);
}

const shopF = { brands: [], max: MAX_PRICE, sort: 'pop', q: '' };
function shop(q) {
  shopF.q = q;
  const brands = [...new Set(PRODUCTS.map((p) => p.brand))];
  return `<section class="shop">
    <aside class="filters">
      <div class="f-head"><b>فیلترها</b><button id="resetF" class="link">بازنشانی</button></div>
      <p class="f-label">حداکثر قیمت: <span id="pval">${fa(shopF.max)}</span> تومان</p>
      <input type="range" id="pmax" min="0" max="${MAX_PRICE}" step="100" value="${shopF.max}">
      <p class="f-label">برند</p>
      ${brands.map((b) => `<label class="chk"><input type="checkbox" data-brand="${esc(b)}"${shopF.brands.includes(b) ? ' checked' : ''}> ${esc(b)}</label>`).join('')}
    </aside>
    <div class="shop-main">
      <div class="sec-head">
        <div><h2>ساعت‌های لوکس</h2><p class="muted small">مجموعه‌ی ویژه‌ی VITORA</p></div>
        <select id="sort" aria-label="مرتب‌سازی"><option value="pop">پرطرفدارترین</option><option value="asc">ارزان‌ترین</option><option value="desc">گران‌ترین</option></select>
      </div>
      <div class="cards" id="grid"></div>
    </div>
  </section>`;
}
function renderGrid() {
  const term = shopF.q.trim().toLowerCase();
  let list = PRODUCTS.filter((p) =>
    (!shopF.brands.length || shopF.brands.includes(p.brand)) &&
    p.price <= shopF.max &&
    (!term || p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)));
  if (shopF.sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
  if (shopF.sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
  const grid = $('#grid');
  if (grid) grid.innerHTML = list.length ? list.map(card).join('') : '<p class="empty">موردی با این فیلترها پیدا نشد.</p>';
}
function bindShop() {
  const range = $('#pmax');
  if (!range) return;
  range.addEventListener('input', (e) => { shopF.max = +e.target.value; $('#pval').textContent = fa(shopF.max); renderGrid(); });
  document.querySelectorAll('[data-brand]').forEach((c) => c.addEventListener('change', () => {
    shopF.brands = [...document.querySelectorAll('[data-brand]:checked')].map((x) => x.dataset.brand);
    renderGrid();
  }));
  const sort = $('#sort');
  sort.value = shopF.sort;
  sort.addEventListener('change', (e) => { shopF.sort = e.target.value; renderGrid(); });
  $('#resetF').addEventListener('click', () => { shopF.brands = []; shopF.max = MAX_PRICE; shopF.sort = 'pop'; shopF.q = ''; location.hash = '#/shop'; });
  renderGrid();
}

function categories() {
  const groups = {};
  PRODUCTS.forEach((p) => { const c = p.cat || 'سایر'; (groups[c] = groups[c] || []).push(p); });
  const names = Object.keys(groups);
  return `<section class="cats">
    <div class="sec-head"><h2>دسته‌بندی‌ها</h2></div>
    ${names.length ? names.map((n) => `<div class="cat-group">
      <h3 class="cat-title">${esc(n)}</h3>
      <div class="cards grid-all">${groups[n].map(card).join('')}</div>
    </div>`).join('') : '<p class="empty">هنوز محصولی ثبت نشده است.</p>'}
  </section>`;
}

function discounts() {
  const list = PRODUCTS.filter((p) => p.old && p.old > p.price);
  return `<section class="products">
    <div class="sec-head"><h2>تخفیف‌ها</h2></div>
    <div class="cards grid-all">${list.length ? list.map(card).join('') : '<p class="empty">در حال حاضر تخفیفی ثبت نشده است.</p>'}</div>
  </section>`;
}

function product(id) {
  const p = byId(id);
  if (!p) return `<section class="empty-box"><h2>این ساعت پیدا نشد</h2><a class="btn-light" href="#/shop">بازگشت به فروشگاه</a></section>`;
  const on = favs.includes(p.id);
  const out = p.stock !== undefined && p.stock <= 0;
  const colors = p.colors || [];
  const picked = pdpPick && pdpPick.id === p.id ? pdpPick.color : '';
  const addAttrs = [
    picked ? `data-color="${esc(picked)}"` : '',
    colors.length && !picked ? 'data-need-color="1"' : '',
    out ? 'disabled' : ''
  ].join(' ');
  return `<section class="pdp">
    <nav class="crumbs"><a href="#/">خانه</a> / <a href="#/shop">${esc(p.brand)}</a> / <span>${esc(p.name)}</span></nav>
    <div class="pdp-grid">
      <div class="pdp-img"><img src="${esc(p.big)}" alt="${esc(p.name)}"></div>
      <div class="pdp-info">
        <h1>${esc(p.name)}</h1>
        ${p.short ? `<p class="pdp-short">${esc(p.short)}</p>` : ''}
        <p class="muted">${esc(p.desc)}</p>
        ${colors.length ? `<div class="pdp-colors">
          <p class="small muted">رنگ: <span id="pickedName">${esc(picked || 'انتخاب نشده')}</span></p>
          <div class="swatches">${colors.map((c) => `<button type="button" class="swatch${c.name === picked ? ' on' : ''}" data-pick="${esc(c.name)}" style="background:${esc(c.hex)}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}</div>
        </div>` : ''}
        <p class="pdp-price"><b>${fa(p.price)}</b> تومان${p.old ? ` <s>${fa(p.old)}</s>` : ''}${p.badge ? `<span class="badge inline">${esc(p.badge)}</span>` : ''}</p>
        ${out ? '<p class="small out-txt">ناموجود</p>' : ''}
        <div class="buy">
          <button class="btn-glass" data-add="${esc(p.id)}" ${addAttrs}>${ic('cart')} افزودن به سبد</button>
          <button class="fav-big${on ? ' on' : ''}" data-fav="${esc(p.id)}" aria-label="علاقه‌مندی">${ic('heart')}</button>
        </div>
        <p id="pdpMsg" class="msg err"></p>
        <ul class="assure">
          <li>${ic('truck')} ارسال رایگان برای سفارش‌های واجد شرایط</li>
          <li>${ic('shield')} ضمانت اصالت کالا</li>
          <li>${ic('support')} پشتیبانی همیشه در کنار شما</li>
        </ul>
      </div>
    </div>
  </section>`;
}

function cartView() {
  const lines = cartLines();
  if (!lines.length) return `<section class="empty-box"><h2>سبد خرید شما خالی است</h2><p>ساعت مورد علاقه‌تان را از فروشگاه انتخاب کنید.</p><a class="btn-light" href="#/shop">مشاهده فروشگاه</a></section>`;
  return `<section class="cart">
    <h2>${ic('cart')} سبد خرید</h2>
    <div class="cart-grid">
      <div class="lines">${lines.map((l) => `
        <div class="line">
          <img src="${esc(l.p.img)}" alt="">
          <div class="l-info"><b>${esc(l.p.name)}</b><small class="muted">${esc(l.p.brand)}${l.color ? ` · <span class="dot-inline" style="background:${esc(colorHex(l.p, l.color))}"></span> ${esc(l.color)}` : ''}</small></div>
          <span class="l-price">${fa(l.p.price * l.qty)} تومان</span>
          <div class="qty"><button data-qty="${esc(l.key)}" data-d="1" aria-label="افزایش">${ic('plus')}</button><span>${fa(l.qty)}</span><button data-qty="${esc(l.key)}" data-d="-1" aria-label="کاهش">${ic('minus')}</button></div>
          <button class="del" data-remove="${esc(l.key)}" aria-label="حذف">${ic('trash')}</button>
        </div>`).join('')}
      </div>
      <aside class="summary">
        <div class="row"><span>جمع کل</span><b>${fa(cartTotal())} تومان</b></div>
        <div class="row"><span>ارسال</span><b>بر اساس نشانی</b></div>
        <div class="promo"><input id="promo" placeholder="کد تخفیف" aria-label="کد تخفیف"><button class="btn-dark" id="promoBtn">اعمال</button></div>
        <p id="promoMsg" class="muted small"></p>
        <div class="row total"><span>مبلغ قابل پرداخت</span><b>${fa(cartTotal())} تومان</b></div>
        <a class="btn-light wide" href="#/checkout">ادامه‌ی خرید</a>
        <a class="link center" href="#/shop">بازگشت به فروشگاه</a>
      </aside>
    </div>
  </section>`;
}

function checkout() {
  const lines = cartLines();
  if (!lines.length) return cartView();
  if (sb && !me) {
    return `<section class="empty-box"><h2>برای ثبت سفارش وارد شوید</h2><p>سفارش‌های شما در حساب کاربری‌تان ذخیره می‌شود.</p><a class="btn-light" href="#/profile">ورود یا ثبت‌نام</a></section>`;
  }
  return `<section class="checkout">
    <h2>تکمیل سفارش</h2>
    <div class="cart-grid">
      <form id="checkoutForm" class="form" novalidate>
        <label>نام و نام خانوادگی<input name="name" required autocomplete="name"></label>
        <label>شماره موبایل<input name="phone" inputmode="numeric" placeholder="09123456789" required autocomplete="tel"></label>
        <label>نشانی کامل<textarea name="address" rows="3" required></textarea></label>
        <label>کد پستی ده‌رقمی<input name="postal" inputmode="numeric" maxlength="10" required></label>
        <p id="formMsg" class="err" role="alert"></p>
        <button class="btn-light wide" type="submit">پرداخت امن</button>
      </form>
      <aside class="summary">
        <p class="small muted">${lines.map((l) => `${esc(l.p.name)}${l.color ? ` (${esc(l.color)})` : ''} × ${fa(l.qty)}`).join('<br>')}</p>
        <div class="row total"><span>مبلغ قابل پرداخت</span><b>${fa(cartTotal())} تومان</b></div>
        <a class="link center" href="#/cart">ویرایش سبد خرید</a>
      </aside>
    </div>
  </section>`;
}

async function onCheckout(form) {
  const f = Object.fromEntries(new FormData(form));
  const name = f.name.trim();
  const phone = latin(f.phone.trim());
  const postal = latin(f.postal.trim());
  const address = f.address.trim();
  let err = '';
  if (!name) err = 'نام و نام خانوادگی را وارد کنید.';
  else if (!/^09\d{9}$/.test(phone)) err = 'شماره موبایل معتبر نیست (مثال: 09123456789).';
  else if (!address) err = 'نشانی را وارد کنید.';
  else if (!/^\d{10}$/.test(postal)) err = 'کد پستی باید ده‌رقمی باشد.';
  const msg = $('#formMsg');
  msg.textContent = err;
  if (err) return;
  const customer = { name, phone, address, postal };
  const items = cartLines().map((l) => ({ id: l.p.id, name: l.p.name, qty: l.qty, price: l.p.price, color: l.color || null }));
  let orderId = null;
  if (sb && me) {
    // ثبت سفارش در پایگاه داده با user_id کاربر واردشده (RLS فقط اجازه‌ی ثبت برای خود کاربر را می‌دهد)
    const { data, error } = await sb.from('orders').insert({ user_id: me.id, customer, items, total: cartTotal() }).select('id').single();
    if (error) { msg.textContent = 'ثبت سفارش انجام نشد. دوباره تلاش کنید.'; return; }
    orderId = data.id;
  }
  startPayment({ orderId, customer, items: items.map((i) => ({ id: i.id, qty: i.qty, color: i.color })) });
}

function startPayment(order) {
  const endpoint = CFG.paymentEndpoint;
  const msg = $('#formMsg');
  if (!endpoint) {
    msg.textContent = 'درگاه پرداخت هنوز متصل نشده است. پس از اتصال، این بخش فعال می‌شود.';
    return;
  }
  msg.textContent = 'در حال انتقال به درگاه پرداخت...';
  fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) })
    .then((r) => r.json())
    .then((d) => { if (d.paymentUrl) location.href = d.paymentUrl; else throw new Error(d.error || 'payment'); })
    .catch(() => { msg.textContent = 'خطا در اتصال به درگاه. لطفاً دوباره تلاش کنید.'; });
}

function favorites() {
  const list = PRODUCTS.filter((p) => favs.includes(p.id));
  return `<section class="products">
    <div class="sec-head"><h2>علاقه‌مندی‌ها</h2></div>
    <div class="cards">${list.length ? list.map(card).join('') : '<p class="empty">هنوز ساعتی را به علاقه‌مندی‌ها اضافه نکرده‌اید.</p>'}</div>
  </section>`;
}

// ---------- حساب کاربری ----------
let authMode = 'login';
function authForm() {
  return `<div class="auth-box">
    <div class="tabs">
      <button type="button" data-mode="login" class="${authMode === 'login' ? 'on' : ''}">ورود</button>
      <button type="button" data-mode="signup" class="${authMode === 'signup' ? 'on' : ''}">ثبت‌نام</button>
    </div>
    <form id="authForm" class="form" data-mode="${authMode}" novalidate>
      ${authMode === 'signup' ? '<label>نام و نام خانوادگی<input name="name" autocomplete="name"></label>' : ''}
      <label>ایمیل<input name="email" type="email" required autocomplete="email" style="direction:ltr;text-align:left"></label>
      <label>رمز عبور (حداقل ۶ کاراکتر)<input name="password" type="password" required minlength="6" autocomplete="${authMode === 'login' ? 'current-password' : 'new-password'}" style="direction:ltr;text-align:left"></label>
      <button class="btn-light wide" type="submit">${authMode === 'login' ? 'ورود' : 'ثبت‌نام'}</button>
      <p id="authMsg" class="msg" role="alert"></p>
    </form>
  </div>`;
}

function waitView() {
  return `<div class="waiting">
    <img class="loader-logo" src="assets/vitora-mark.png" alt="VITORA">
    <h2>در انتظار تأیید ایمیل</h2>
    <p class="muted">لینک تأیید را در ایمیل <b style="direction:ltr;display:inline-block">${esc(pendingSignup.email)}</b> باز کنید. بعد از تأیید، ورود به‌صورت خودکار انجام می‌شود.</p>
    <button type="button" class="link center" id="cancelWait">انصراف</button>
  </div>`;
}

// تا وقتی ایمیل تأیید نشده، هر ۱۲ ثانیه تلاش می‌کند وارد شود (حداکثر ۱۵ دقیقه)
async function pollSignup(p = pendingSignup) {
  if (!p || pendingSignup !== p || me) return;
  if (Date.now() - p.started > 15 * 60 * 1000) { pendingSignup = null; renderAccount(); return; }
  const { error } = await sb.auth.signInWithPassword({ email: p.email, password: p.password });
  if (pendingSignup !== p) return;
  if (!error) { pendingSignup = null; return; }
  setTimeout(() => pollSignup(p), 12000);
}

async function renderAccount() {
  const box = $('#acct');
  if (!box) return;
  if (!sb) { box.innerHTML = '<p class="empty">سیستم حساب کاربری هنوز متصل نشده است.</p>'; return; }
  if (!me) { box.innerHTML = pendingSignup ? waitView() : `<h2>حساب کاربری</h2>${authForm()}`; return; }
  const role = await getRole();
  const { data: orders } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  const list = (orders || []).map((o) => `
    <tr><td>${esc(new Date(o.created_at).toLocaleDateString('en-US'))}</td><td>${fa(o.total)} تومان</td><td>${esc(statusLabel(o.status))}</td></tr>`).join('');
  box.innerHTML = `
    <h2>حساب کاربری</h2>
    <p class="muted">${esc(me.email)}</p>
    <div class="buy">
      ${role === 'admin' ? '<a class="btn-glass" href="#/admin">پنل مدیریت</a>' : ''}
      <button class="btn-dark" id="logoutBtn">خروج از حساب</button>
    </div>
    <h3>سفارش‌های من</h3>
    ${list ? `<div class="tbl-wrap"><table class="tbl"><tr><th>تاریخ</th><th>مبلغ</th><th>وضعیت</th></tr>${list}</table></div>` : '<p class="muted">هنوز سفارشی ثبت نشده است.</p>'}`;
}

const STATUSES = { pending: 'در انتظار پرداخت', paid: 'پرداخت‌شده', shipped: 'ارسال‌شده', cancelled: 'لغوشده' };
const statusLabel = (s) => STATUSES[s] || s;

// ---------- پنل مدیریت ----------
const BUCKET = 'product-images';
let adminEdit = null; // null: فرم بسته؛ 'new' یا شناسه‌ی محصولی که ویرایش می‌شود
let adminMsg = ''; // پیام بعد از عملیات، بعد از بازسازی پنل نشان داده می‌شود

function colorRowHtml(name = '', hex = '#9ca3af') {
  return `<div class="color-row">
    <input name="cname" value="${esc(name)}" placeholder="نام رنگ، مثلاً مشکی">
    <input type="color" name="chex" value="${esc(hex)}" aria-label="کد رنگ">
    <button type="button" class="link" data-rm-row>حذف</button>
  </div>`;
}

function productForm(p) {
  const isNew = !p;
  const v = p || { id: '', name: '', brand: '', price: '', old_price: '', badge: '', description: '', short_desc: '', category: '', colors: [], stock: 10, sort: 0, active: true };
  const colorRows = (v.colors || []).map((c) => {
    const o = typeof c === 'string' ? { name: c, hex: '#9ca3af' } : c;
    return colorRowHtml(o.name, o.hex);
  }).join('');
  return `<form id="productForm" class="form prod-form" data-new="${isNew ? 1 : 0}" data-id="${esc(v.id)}" novalidate>
    <h3>${isNew ? 'محصول جدید' : 'ویرایش: ' + esc(v.name)}</h3>
    <label>شناسه (انگلیسی و بدون فاصله، مثل rolex-submariner)<input name="id" value="${esc(v.id)}" ${isNew ? '' : 'readonly'} style="direction:ltr;text-align:left"></label>
    <label>نام محصول<input name="name" value="${esc(v.name)}" required></label>
    <label>برند<input name="brand" value="${esc(v.brand)}" required></label>
    <label>دسته‌بندی (مثل ساعت مردانه)<input name="category" list="catList" value="${esc(v.category || '')}"></label>
    <datalist id="catList">${[...new Set((ADMIN_PRODS || []).map((p) => p.category).filter(Boolean))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
    <label>توضیح کوتاه مدل (زیر نام محصول نمایش داده می‌شود)<input name="short_desc" value="${esc(v.short_desc || '')}"></label>
    <label>قیمت (تومان)<input name="price" inputmode="numeric" value="${esc(v.price)}" required></label>
    <label>قیمت قبل از تخفیف (اختیاری، اگر پر باشد محصول در بخش تخفیف‌ها می‌آید)<input name="old_price" inputmode="numeric" value="${esc(v.old_price ?? '')}"></label>
    <label>نشان تخفیف (اختیاری، مثل 15%-)<input name="badge" value="${esc(v.badge || '')}"></label>
    <div class="field">
      <span>رنگ‌ها (نام رنگ و کد رنگ را انتخاب کنید)</span>
      <div id="colorRows">${colorRows}</div>
      <button type="button" class="btn-dark" id="addColorRow">+ افزودن رنگ</button>
    </div>
    <label>موجودی (تعداد؛ صفر یعنی ناموجود)<input name="stock" inputmode="numeric" value="${esc(v.stock)}" required></label>
    <label>ترتیب نمایش (عدد کوچک‌تر بالاتر است)<input name="sort" inputmode="numeric" value="${esc(v.sort)}"></label>
    <label>توضیحات<textarea name="description" rows="4">${esc(v.description || '')}</textarea></label>
    <label>تصویر کارت ${isNew ? '' : '(برای تغییر، فایل جدید انتخاب کنید)'}<input name="imgFile" type="file" accept="image/*"></label>
    <label>تصویر جزئیات (اختیاری)<input name="bigFile" type="file" accept="image/*"></label>
    <label class="chk"><input type="checkbox" name="active"${v.active ? ' checked' : ''}> نمایش در فروشگاه</label>
    <p id="prodMsg" class="msg" role="alert"></p>
    <div class="buy"><button class="btn-light" type="submit">ذخیره</button><button type="button" class="btn-dark" id="cancelProduct">انصراف</button></div>
  </form>`;
}

function productRow(r) {
  return `<tr>
    <td>${r.img ? `<img class="thumb" src="${esc(r.img)}" alt="">` : ''}</td>
    <td>${esc(r.name)}<br><small class="muted">${esc(r.brand)} · ${esc(r.category || 'بدون دسته')} · ${esc(r.id)}</small></td>
    <td>${fa(r.price)}${r.old_price ? `<br><s class="muted small">${fa(r.old_price)}</s>` : ''}</td>
    <td>${fa(r.stock || 0)}</td>
    <td>${r.active ? 'بله' : 'خیر'}</td>
    <td class="acts"><button type="button" data-edit="${esc(r.id)}">ویرایش</button> <button type="button" class="danger" data-del="${esc(r.id)}">حذف</button></td>
  </tr>`;
}

async function uploadImage(path, file) {
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type || 'image/jpeg' });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
const fileExt = (file) => ((file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')) || 'jpg';

async function saveProduct(form) {
  const f = new FormData(form);
  const msg = $('#prodMsg');
  const isNew = form.dataset.new === '1';
  const id = isNew ? latin(String(f.get('id') || '').trim()).toLowerCase() : form.dataset.id;
  const name = String(f.get('name') || '').trim();
  const brand = String(f.get('brand') || '').trim();
  const priceStr = latin(String(f.get('price') || '').trim());
  const oldStr = latin(String(f.get('old_price') || '').trim());
  const stockStr = latin(String(f.get('stock') || '').trim());
  const sortStr = latin(String(f.get('sort') || '').trim()) || '0';
  const imgFile = f.get('imgFile');
  const bigFile = f.get('bigFile');
  const hasImg = imgFile instanceof File && imgFile.size > 0;
  const hasBig = bigFile instanceof File && bigFile.size > 0;
  let err = '';
  if (!/^[a-z0-9-]+$/.test(id)) err = 'شناسه فقط باید شامل حروف انگلیسی کوچک، عدد و خط تیره باشد.';
  else if (!name || !brand) err = 'نام و برند را وارد کنید.';
  else if (!/^\d+$/.test(priceStr)) err = 'قیمت را به عدد وارد کنید.';
  else if (oldStr && !/^\d+$/.test(oldStr)) err = 'قیمت قبل از تخفیف باید عدد باشد.';
  else if (!/^\d+$/.test(stockStr)) err = 'موجودی را به عدد وارد کنید.';
  else if (isNew && !hasImg) err = 'تصویر کارت را انتخاب کنید.';
  if (err) { msg.className = 'msg err'; msg.textContent = err; return; }

  msg.className = 'msg'; msg.textContent = 'در حال ذخیره...';
  try {
    const names = f.getAll('cname');
    const hexes = f.getAll('chex');
    const colors = names.map((n, i) => ({ name: String(n).trim(), hex: String(hexes[i] || '#9ca3af') })).filter((c) => c.name);
    const row = {
      name, brand,
      category: String(f.get('category') || '').trim() || null,
      short_desc: String(f.get('short_desc') || '').trim() || null,
      price: Number(priceStr),
      old_price: oldStr ? Number(oldStr) : null,
      badge: String(f.get('badge') || '').trim() || null,
      colors,
      stock: Number(stockStr),
      sort: Number(sortStr) || 0,
      description: String(f.get('description') || '').trim() || null,
      active: f.get('active') === 'on'
    };
    if (hasImg) row.img = await uploadImage(`${id}/card-${Date.now()}.${fileExt(imgFile)}`, imgFile);
    if (hasBig) row.big = await uploadImage(`${id}/detail-${Date.now()}.${fileExt(bigFile)}`, bigFile);
    let res;
    if (isNew) {
      if (!row.big) row.big = row.img;
      res = await sb.from('products').insert({ id, ...row });
    } else {
      res = await sb.from('products').update(row).eq('id', id);
    }
    if (res.error) throw res.error;
    adminEdit = null;
    adminMsg = 'محصول ذخیره شد.';
    loadProducts();
    renderAdmin();
  } catch (e) {
    msg.className = 'msg err';
    msg.textContent = 'ذخیره نشد: ' + (e.message || 'خطای ناشناخته');
  }
}

function pairRow(a = '', b = '') {
  return `<div class="pair-row">
    <input name="ka" value="${esc(a)}" placeholder="عنوان، مثلاً اینستاگرام">
    <input name="kb" value="${esc(b)}" placeholder="لینک کامل، مثلاً https://..." style="direction:ltr;text-align:left">
    <button type="button" class="link" data-rm-row>حذف</button>
  </div>`;
}

function settingsSection() {
  return `
    <h3>بنرهای صفحه‌ی اصلی</h3>
    <form id="bannerForm" class="form prod-form" novalidate>
      <label>تصویر بنر (افقی و با کیفیت بالا)<input name="file" type="file" accept="image/*" required></label>
      <label>ترتیب نمایش (عدد کوچک‌تر زودتر نمایش داده می‌شود)<input name="sort" inputmode="numeric" value="0"></label>
      <p id="bannerMsg" class="msg" role="alert"></p>
      <button class="btn-light" type="submit">افزودن بنر</button>
    </form>
    <div class="banner-list">${ADMIN_BANNERS.map((b) => `<div class="banner-item">
      <img src="${esc(b.image)}" alt="">
      <div>
        <label class="chk"><input type="checkbox" data-banner-active="${esc(b.id)}"${b.active ? ' checked' : ''}> نمایش در صفحه‌ی اصلی</label>
        <p class="small muted">ترتیب: ${fa(b.sort)}</p>
        <button type="button" class="danger link" data-banner-del="${esc(b.id)}">حذف بنر</button>
      </div>
    </div>`).join('') || '<p class="muted">هنوز بنری اضافه نشده است. تا وقتی بنری نباشد، تصویر پیش‌فرض نمایش داده می‌شود.</p>'}</div>

    <h3>اطلاعات تماس، کانال‌ها و فروشگاه‌های متصل</h3>
    <form id="settingsForm" class="form prod-form" novalidate>
      <label>شماره پشتیبانی<input name="phone" value="${esc(SETTINGS.phone)}" style="direction:ltr;text-align:left"></label>
      <label>ایمیل پشتیبانی<input name="email" value="${esc(SETTINGS.email)}" style="direction:ltr;text-align:left"></label>
      <div class="field">
        <span>کانال‌ها و پیج‌ها (عنوان و لینک)</span>
        <div class="pair-list" data-list="links">${SETTINGS.links.map((l) => pairRow(l.label, l.url)).join('')}</div>
        <button type="button" class="btn-dark" data-add-row="links">+ افزودن</button>
      </div>
      <div class="field">
        <span>فروشگاه‌های متصل (نام و لینک)</span>
        <div class="pair-list" data-list="stores">${SETTINGS.stores.map((s) => pairRow(s.label, s.url)).join('')}</div>
        <button type="button" class="btn-dark" data-add-row="stores">+ افزودن</button>
      </div>
      <p id="settingsMsg" class="msg" role="alert"></p>
      <button class="btn-light" type="submit">ذخیره‌ی اطلاعات</button>
    </form>`;
}

let ADMIN_PRODS = [];
let ADMIN_BANNERS = [];

async function renderAdmin() {
  const box = $('#acct');
  if (!box) return;
  if (!sb || !me) { box.innerHTML = '<p class="empty">برای ورود به پنل مدیریت، وارد حساب کاربری شوید.</p>'; return; }
  if ((await getRole()) !== 'admin') { box.innerHTML = '<p class="empty">شما دسترسی به پنل مدیریت ندارید.</p>'; return; }
  const { data: prods } = await sb.from('products').select('*').order('sort');
  const { data: banners } = await sb.from('banners').select('*').order('sort');
  const { data: orders } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  const { data: settings } = await sb.from('site_settings').select('*').eq('id', 1).single();
  ADMIN_PRODS = prods || [];
  ADMIN_BANNERS = banners || [];
  if (settings) SETTINGS = { phone: settings.phone || '', email: settings.email || '', links: settings.links || [], stores: settings.stores || [] };
  const flash = adminMsg;
  adminMsg = '';
  const editing = adminEdit && adminEdit !== 'new' ? ADMIN_PRODS.find((p) => p.id === adminEdit) : null;
  const formHtml = adminEdit === 'new' ? productForm(null) : editing ? productForm(editing) : '';
  box.innerHTML = `
    <h2>پنل مدیریت</h2>
    <div class="buy"><button class="btn-light" type="button" id="newProductBtn">+ افزودن محصول جدید</button></div>
    ${formHtml}
    <p class="msg ok" id="admMsg">${esc(flash)}</p>
    <h3>محصولات</h3>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th></th><th>محصول</th><th>قیمت</th><th>موجودی</th><th>فعال</th><th></th></tr>
      ${ADMIN_PRODS.map(productRow).join('')}
    </table></div>
    ${settingsSection()}
    <h3>سفارش‌ها</h3>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>تاریخ</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th></tr>
      ${(orders || []).map((o) => `<tr>
        <td>${esc(new Date(o.created_at).toLocaleDateString('en-US'))}</td>
        <td>${esc(o.customer?.name)}<br><small class="muted">${esc(o.customer?.phone)}</small></td>
        <td>${fa(o.total)}</td>
        <td><select data-order="${esc(o.id)}">${Object.entries(STATUSES).map(([k, v]) => `<option value="${k}"${o.status === k ? ' selected' : ''}>${v}</option>`).join('')}</select></td>
      </tr>`).join('')}
    </table></div>`;
}

async function saveBanner(form) {
  const f = new FormData(form);
  const msg = $('#bannerMsg');
  const file = f.get('file');
  if (!(file instanceof File) || !file.size) { msg.className = 'msg err'; msg.textContent = 'یک تصویر انتخاب کنید.'; return; }
  msg.className = 'msg'; msg.textContent = 'در حال آپلود...';
  try {
    const image = await uploadImage(`banners/${Date.now()}.${fileExt(file)}`, file);
    const { error } = await sb.from('banners').insert({ image, sort: Number(latin(String(f.get('sort') || '0'))) || 0, active: true });
    if (error) throw error;
    adminMsg = 'بنر اضافه شد.';
    loadBanners();
    renderAdmin();
  } catch (e) {
    msg.className = 'msg err';
    msg.textContent = 'آپلود نشد: ' + (e.message || 'خطای ناشناخته');
  }
}

async function saveSettings(form) {
  const f = new FormData(form);
  const msg = $('#settingsMsg');
  const pairs = (kind) => [...form.querySelectorAll(`[data-list="${kind}"] .pair-row`)]
    .map((row) => ({ label: row.querySelector('[name="ka"]').value.trim(), url: row.querySelector('[name="kb"]').value.trim() }))
    .filter((x) => x.label && x.url);
  const payload = {
    phone: String(f.get('phone') || '').trim() || null,
    email: String(f.get('email') || '').trim() || null,
    links: pairs('links'),
    stores: pairs('stores')
  };
  const { error } = await sb.from('site_settings').update(payload).eq('id', 1);
  msg.className = 'msg ' + (error ? 'err' : 'ok');
  msg.textContent = error ? 'ذخیره نشد: ' + error.message : 'اطلاعات ذخیره شد.';
  if (!error) loadSettings();
}

// ---------- فوتر (تماس، شبکه‌ها و فروشگاه‌ها) ----------
function renderFooter() {
  const f = $('#siteFooter');
  if (!f) return;
  const phone = SETTINGS.phone ? `<p><a href="tel:${esc(SETTINGS.phone)}" dir="ltr">${esc(SETTINGS.phone)}</a></p>` : '';
  const email = SETTINGS.email ? `<p><a href="mailto:${esc(SETTINGS.email)}" dir="ltr">${esc(SETTINGS.email)}</a></p>` : '';
  const links = SETTINGS.links.map((l) => `<p><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></p>`).join('');
  const stores = SETTINGS.stores.map((s) => `<p><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></p>`).join('');
  f.innerHTML = `
    <img src="assets/vitora-tagline.png" alt="VITORA — Timeless Elegance">
    <div class="foot-grid">
      ${phone || email ? `<div><b>پشتیبانی</b>${phone}${email}</div>` : ''}
      ${links ? `<div><b>کانال‌ها و شبکه‌های اجتماعی</b>${links}</div>` : ''}
      ${stores ? `<div><b>فروشگاه‌های ما</b>${stores}</div>` : ''}
    </div>
    <p>© VITORA — تمام حقوق محفوظ است.</p>`;
}

// ---------- نوار انتخاب شیشه‌ای ----------
function setupGlider(nav) {
  if (!nav || nav.querySelector('.glider')) return;
  const g = document.createElement('span');
  g.className = 'glider';
  nav.prepend(g);
  const move = (el) => {
    if (!el) { g.style.opacity = '0'; return; }
    g.style.opacity = '1';
    g.style.width = el.offsetWidth + 'px';
    g.style.height = el.offsetHeight + 'px';
    g.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
  };
  nav.__move = move;
  nav.addEventListener('pointerover', (e) => {
    const a = e.target.closest('a');
    if (a && nav.contains(a)) move(a);
  });
  nav.addEventListener('pointerleave', () => move(nav.querySelector('a.active')));
  move(nav.querySelector('a.active'));
}
function syncGliders() {
  document.querySelectorAll('[data-glider]').forEach((nav) => {
    if (!nav.matches(':hover') && nav.__move) nav.__move(nav.querySelector('a.active'));
  });
}

// ---------- مسیریابی ----------
function route() {
  clearInterval(heroTimer);
  heroTimer = null;
  const { name, arg, params } = parseHash();
  let html;
  switch (name) {
    case 'shop': html = shop(params.get('q') || ''); break;
    case 'product': html = product(arg); break;
    case 'cart': html = cartView(); break;
    case 'checkout': html = checkout(); break;
    case 'favorites': html = favorites(); break;
    case 'categories': html = categories(); break;
    case 'discounts': html = discounts(); break;
    case 'profile':
    case 'admin': html = '<section class="acct" id="acct"><p class="muted">در حال بارگذاری...</p></section>'; break;
    default: html = home();
  }
  $('#view').innerHTML = html;
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === name));
  if (name === 'shop') bindShop();
  if (name === 'profile') renderAccount();
  if (name === 'admin') renderAdmin();
  if (name === 'home' || name === 'about') startHero();
  updateBadges();
  syncGliders();
  document.body.classList.remove('menu-open');
  if (name === 'about') {
    // «درباره ما»: صفحه‌ی اصلی را تا پایین، یعنی بخش تماس و فروشگاه‌ها، باز می‌کند
    startHero();
    requestAnimationFrame(() => $('#siteFooter')?.scrollIntoView({ behavior: 'smooth', block: 'end' }));
  } else {
    window.scrollTo(0, 0);
  }
}

function updateBadges() {
  const n = cartCount();
  document.querySelectorAll('.badge-cart').forEach((b) => { b.textContent = n ? fa(n) : ''; b.hidden = !n; });
}

function fillIcons() {
  document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = ic(el.dataset.icon); });
}

// ---------- رویدادها ----------
document.addEventListener('click', async (e) => {
  const t = e.target;
  const add = t.closest('[data-add]');
  if (add) {
    if (add.hasAttribute('data-need-color')) {
      const m = $('#pdpMsg');
      if (m) m.textContent = 'لطفاً یک رنگ را انتخاب کنید.';
      return;
    }
    const id = add.dataset.add;
    const color = add.dataset.color || '';
    const pr = byId(id);
    if (!pr || (pr.stock !== undefined && qtyOfProduct(id) >= pr.stock)) return;
    const key = color ? `${id}|${color}` : id;
    setCart(key, (cart[key] || 0) + 1);
    updateBadges();
    add.classList.add('added');
    setTimeout(() => add.classList.remove('added'), 500);
    return;
  }
  const pick = t.closest('[data-pick]');
  if (pick) {
    const id = parseHash().arg;
    pdpPick = { id, color: pick.dataset.pick };
    document.querySelectorAll('[data-pick]').forEach((b) => b.classList.toggle('on', b === pick));
    const label = $('#pickedName');
    if (label) label.textContent = pick.dataset.pick;
    const addBtn = document.querySelector('.buy [data-add]');
    if (addBtn) { addBtn.dataset.color = pick.dataset.pick; addBtn.removeAttribute('data-need-color'); }
    const m = $('#pdpMsg');
    if (m) m.textContent = '';
    return;
  }
  const fav = t.closest('[data-fav]');
  if (fav) {
    toggleFav(fav.dataset.fav);
    document.querySelectorAll(`[data-fav="${fav.dataset.fav}"]`).forEach((b) => b.classList.toggle('on', favs.includes(fav.dataset.fav)));
    if (parseHash().name === 'favorites') route();
    return;
  }
  const qty = t.closest('[data-qty]');
  if (qty) {
    const key = qty.dataset.qty;
    const cur = cart[key] || 0;
    const next = cur + Number(qty.dataset.d);
    const pr = byId(splitKey(key)[0]);
    if (pr && pr.stock !== undefined && next > cur && qtyOfProduct(pr.id) + 1 > pr.stock) return;
    setCart(key, next);
    route();
    return;
  }
  const rm = t.closest('[data-remove]');
  if (rm) { setCart(rm.dataset.remove, 0); route(); return; }
  if (t.closest('#menuBtn')) { document.body.classList.toggle('menu-open'); return; }
  if (t.closest('#promoBtn')) { $('#promoMsg').textContent = 'کد تخفیف معتبر نیست.'; return; }
  const tab = t.closest('[data-mode]');
  if (tab && tab.tagName === 'BUTTON' && tab.closest('.tabs')) { authMode = tab.dataset.mode; pendingSignup = null; renderAccount(); return; }
  if (t.closest('#cancelWait')) { pendingSignup = null; renderAccount(); return; }
  if (t.closest('#logoutBtn')) { await sb.auth.signOut(); return; }
  if (t.closest('#newProductBtn')) { adminEdit = 'new'; renderAdmin(); return; }
  const ed = t.closest('[data-edit]');
  if (ed) { adminEdit = ed.dataset.edit; renderAdmin(); return; }
  if (t.closest('#cancelProduct')) { adminEdit = null; renderAdmin(); return; }
  const del = t.closest('[data-del]');
  if (del) {
    if (!confirm('این محصول حذف شود؟ اگر فقط موقتاً نمی‌خواهید نمایش داده شود، بهتر است غیرفعالش کنید.')) return;
    const { error } = await sb.from('products').delete().eq('id', del.dataset.del);
    adminMsg = error ? 'حذف نشد: ' + error.message : 'محصول حذف شد.';
    if (adminEdit === del.dataset.del) adminEdit = null;
    loadProducts();
    renderAdmin();
    return;
  }
  if (t.closest('#addColorRow')) { $('#colorRows').insertAdjacentHTML('beforeend', colorRowHtml()); return; }
  const addRow = t.closest('[data-add-row]');
  if (addRow) {
    const kind = addRow.dataset.addRow;
    document.querySelector(`[data-list="${kind}"]`).insertAdjacentHTML('beforeend', pairRow());
    return;
  }
  const rmRow = t.closest('[data-rm-row]');
  if (rmRow) { rmRow.closest('.color-row, .pair-row')?.remove(); return; }
  const bdel = t.closest('[data-banner-del]');
  if (bdel) {
    if (!confirm('این بنر حذف شود؟')) return;
    const { error } = await sb.from('banners').delete().eq('id', bdel.dataset.bannerDel);
    adminMsg = error ? 'حذف نشد: ' + error.message : 'بنر حذف شد.';
    loadBanners();
    renderAdmin();
    return;
  }
  if (document.body.classList.contains('menu-open') && !t.closest('.sidebar')) document.body.classList.remove('menu-open');
});

document.addEventListener('change', async (e) => {
  const sel = e.target.closest('[data-order]');
  if (sel) {
    const { error } = await sb.from('orders').update({ status: sel.value }).eq('id', sel.dataset.order);
    const m = $('#admMsg');
    if (m) { m.className = 'msg ' + (error ? 'err' : 'ok'); m.textContent = error ? 'وضعیت ذخیره نشد.' : 'وضعیت سفارش به‌روز شد.'; }
    return;
  }
  const act = e.target.closest('[data-banner-active]');
  if (act) {
    const { error } = await sb.from('banners').update({ active: act.checked }).eq('id', act.dataset.bannerActive);
    adminMsg = error ? 'تغییر ذخیره نشد.' : 'وضعیت بنر به‌روز شد.';
    loadBanners();
    renderAdmin();
  }
});

document.addEventListener('submit', async (e) => {
  if (e.target.id === 'searchForm') {
    e.preventDefault();
    const q = new FormData(e.target).get('q').trim();
    location.hash = '#/shop?q=' + encodeURIComponent(q);
    return;
  }
  if (e.target.id === 'checkoutForm') { e.preventDefault(); onCheckout(e.target); return; }
  if (e.target.id === 'productForm') { e.preventDefault(); saveProduct(e.target); return; }
  if (e.target.id === 'bannerForm') { e.preventDefault(); saveBanner(e.target); return; }
  if (e.target.id === 'settingsForm') { e.preventDefault(); saveSettings(e.target); return; }
  if (e.target.id === 'authForm') {
    e.preventDefault();
    const f = new FormData(e.target);
    const email = String(f.get('email') || '').trim();
    const password = String(f.get('password') || '');
    const msg = $('#authMsg');
    msg.className = 'msg';
    if (!email || password.length < 6) { msg.className = 'msg err'; msg.textContent = 'ایمیل و رمز (حداقل ۶ کاراکتر) را وارد کنید.'; return; }
    if (e.target.dataset.mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) { msg.className = 'msg err'; msg.textContent = 'ایمیل یا رمز عبور درست نیست.'; }
    } else {
      const name = String(f.get('name') || '').trim();
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name } } });
      if (error) { msg.className = 'msg err'; msg.textContent = 'ثبت‌نام انجام نشد: ' + error.message; return; }
      if (data.session) { msg.className = 'msg ok'; msg.textContent = 'ثبت‌نام انجام شد.'; return; }
      pendingSignup = { email, password, started: Date.now() };
      renderAccount();
      setTimeout(pollSignup, 12000);
    }
  }
});

// ---------- شروع ----------
fillIcons();
document.querySelectorAll('[data-glider]').forEach(setupGlider);
window.addEventListener('hashchange', route);
updateBadges();
route();
if (sb) {
  sb.auth.onAuthStateChange((_event, session) => {
    me = session ? session.user : null;
    if (me) pendingSignup = null;
    const n = parseHash().name;
    if (n === 'profile' || n === 'admin' || n === 'checkout') route();
  });
}
Promise.all([loadProducts(), loadBanners(), loadSettings()]).then(() => route());
