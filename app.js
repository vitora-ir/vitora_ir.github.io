// VITORA storefront: client-side views, cart, favorites, filters and checkout.
// قیمت‌ها نمونه‌اند؛ قیمت‌های واقعی را در PRODUCTS تنظیم کنید.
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
  support: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 18a3 3 0 0 1-3 3h-3"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  truck: '<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  fwd: '<path d="M19 12H5M12 19l-7-7 7-7"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

const PRODUCTS = [
  { id: 'rolex-datejust-41', name: 'Rolex Datejust 41', brand: 'Rolex', price: 12500, old: 14800, badge: '۱۵٪-', img: 'assets/watch-rolex-card.jpg', big: 'assets/watch-rolex-detail.jpg', desc: 'یک کلاسیک بی‌زمان که زیبایی را با دقتی بی‌نظیر ترکیب می‌کند.' },
  { id: 'omega-speedmaster', name: 'Omega Speedmaster', brand: 'Omega', price: 11200, img: 'assets/watch-omega-card.jpg', big: 'assets/watch-omega-card.jpg', desc: 'کرونوگراف با طراحی اسپورت و خوانایی عالی.' },
  { id: 'cartier-santos', name: 'Cartier Santos', brand: 'Cartier', price: 9800, img: 'assets/watch-cartier-card.jpg', big: 'assets/watch-cartier-card.jpg', desc: 'بدنه‌ی مربعی شاخص با ظاهری شیک و خاص.' },
  { id: 'seiko-prospex', name: 'Seiko Prospex', brand: 'Seiko', price: 1200, img: 'assets/watch-seiko-card.jpg', big: 'assets/watch-seiko-card.jpg', desc: 'ساعت غواصی مقاوم با صفحه‌ی آبی و خوانایی بالا.' }
];
const MAX_PRICE = Math.max(...PRODUCTS.map(p => p.price));

const $ = (s) => document.querySelector(s);
const fa = (n) => Number(n).toLocaleString('fa-IR');
const latin = (s) => s.replace(/[۰-۹]/g, (d) => '0123456789'.charAt('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => '0123456789'.charAt('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };

let cart = load('vitora-cart', {});
let favs = load('vitora-fav', []);
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const cartLines = () => Object.entries(cart).map(([id, qty]) => ({ p: byId(id), qty })).filter((l) => l.p);
const cartCount = () => cartLines().reduce((s, l) => s + l.qty, 0);
const cartTotal = () => cartLines().reduce((s, l) => s + l.p.price * l.qty, 0);
const setCart = (id, qty) => { if (qty <= 0) delete cart[id]; else cart[id] = qty; save('vitora-cart', cart); };
const toggleFav = (id) => { favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]; save('vitora-fav', favs); };
const currentName = () => location.hash.replace(/^#\/?/, '').split(/[\/?]/)[0] || 'home';

function card(p) {
  const on = favs.includes(p.id);
  return `<article class="card">
    ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
    <button class="fav${on ? ' on' : ''}" data-fav="${p.id}" aria-label="علاقه‌مندی">${ic('heart')}</button>
    <a href="#/product/${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
    <div class="meta"><h3>${p.name}</h3><p class="price"><b>${fa(p.price)}</b> <small>تومان</small>${p.old ? ` <s>${fa(p.old)}</s>` : ''}</p></div>
    <button class="add" data-add="${p.id}" aria-label="افزودن به سبد">${ic('cart')}</button>
  </article>`;
}

function home() {
  return `
  <section class="hero">
    <picture><source media="(max-width:900px)" srcset="assets/hero-mobile.jpg"><img class="hero-bg" src="assets/hero-desktop.jpg" alt=""></picture>
    <div class="hero-text">
      <p class="eyebrow">ساعت‌های لوکس</p>
      <h1>زیبایی<br>بی‌زمان</h1>
      <p class="lead">بیشتر از یک ساعت...<br>یک بیانیه است.</p>
      <a class="btn-light" href="#/shop">مشاهده فروشگاه ${ic('fwd')}</a>
      <div class="dots"><span class="on"></span><span></span><span></span><span></span></div>
    </div>
    <img class="hero-watch" src="assets/watch-rolex-detail.jpg" alt="ساعت Rolex Datejust 41">
  </section>
  <nav class="quick">
    <a href="#/shop">${ic('tag')}<span>برندها</span></a>
    <a href="#/shop">${ic('layers')}<span>تخفیف‌ها</span></a>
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
    <div><p>مجموعه‌ی ویژه</p><h2>لوکس،<br>بازتعریف‌شده</h2><a class="btn-light" href="#/shop">کشف مجموعه ${ic('fwd')}</a></div>
  </section>`;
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
      ${brands.map((b) => `<label class="chk"><input type="checkbox" data-brand="${b}"${shopF.brands.includes(b) ? ' checked' : ''}> ${b}</label>`).join('')}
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

function product(id) {
  const p = byId(id);
  if (!p) return `<section class="empty-box"><h2>این ساعت پیدا نشد</h2><a class="btn-light" href="#/shop">بازگشت به فروشگاه</a></section>`;
  const on = favs.includes(p.id);
  return `<section class="pdp">
    <nav class="crumbs"><a href="#/">خانه</a> / <a href="#/shop">${p.brand}</a> / <span>${p.name}</span></nav>
    <div class="pdp-grid">
      <div class="pdp-img"><img src="${p.big}" alt="${p.name}"></div>
      <div class="pdp-info">
        <h1>${p.name}</h1>
        <p class="muted">${p.desc}</p>
        <p class="pdp-price"><b>${fa(p.price)}</b> تومان${p.old ? ` <s>${fa(p.old)}</s><span class="badge inline">${p.badge}</span>` : ''}</p>
        <div class="buy">
          <button class="btn-light" data-add="${p.id}">${ic('cart')} افزودن به سبد</button>
          <button class="fav-big${on ? ' on' : ''}" data-fav="${p.id}" aria-label="علاقه‌مندی">${ic('heart')}</button>
        </div>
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
          <img src="${l.p.img}" alt="">
          <div class="l-info"><b>${l.p.name}</b><small class="muted">${l.p.brand}</small></div>
          <span class="l-price">${fa(l.p.price * l.qty)} تومان</span>
          <div class="qty"><button data-qty="${l.p.id}" data-d="1" aria-label="افزایش">${ic('plus')}</button><span>${fa(l.qty)}</span><button data-qty="${l.p.id}" data-d="-1" aria-label="کاهش">${ic('minus')}</button></div>
          <button class="del" data-remove="${l.p.id}" aria-label="حذف">${ic('trash')}</button>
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
        <p class="small muted">${lines.map((l) => `${l.p.name} × ${fa(l.qty)}`).join('<br>')}</p>
        <div class="row total"><span>مبلغ قابل پرداخت</span><b>${fa(cartTotal())} تومان</b></div>
        <a class="link center" href="#/cart">ویرایش سبد خرید</a>
      </aside>
    </div>
  </section>`;
}

function onCheckout(form) {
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
  $('#formMsg').textContent = err;
  if (err) return;
  startPayment({ customer: { name, phone, address, postal }, items: cartLines().map((l) => ({ id: l.p.id, qty: l.qty })) });
}

function startPayment(order) {
  const endpoint = (window.VITORA_CONFIG || {}).paymentEndpoint;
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

function profile() {
  return `<section class="empty-box"><h2>حساب کاربری</h2><p>ورود و ثبت‌نام به‌زودی فعال می‌شود. تا آن زمان می‌توانید بدون ورود خرید کنید.</p><a class="btn-light" href="#/cart">سبد خرید</a></section>`;
}

function route() {
  const [path, qs = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [name, arg] = path.split('/');
  const params = new URLSearchParams(qs);
  let html;
  if (name === 'shop') html = shop(params.get('q') || '');
  else if (name === 'product') html = product(arg);
  else if (name === 'cart') html = cartView();
  else if (name === 'checkout') html = checkout();
  else if (name === 'favorites') html = favorites();
  else if (name === 'profile') html = profile();
  else html = home();
  $('#view').innerHTML = html;
  const active = name || 'home';
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === active));
  if (name === 'shop') bindShop();
  if (name === 'checkout') { const f = $('#checkoutForm'); if (f) f.addEventListener('submit', (e) => { e.preventDefault(); onCheckout(f); }); }
  if (name === 'cart') {
    const promo = $('#promoBtn');
    if (promo) promo.addEventListener('click', () => { $('#promoMsg').textContent = 'کد تخفیف معتبر نیست.'; });
  }
  updateBadges();
  document.body.classList.remove('menu-open');
  window.scrollTo(0, 0);
}

function updateBadges() {
  const n = cartCount();
  document.querySelectorAll('.badge-cart').forEach((b) => { b.textContent = n ? fa(n) : ''; b.hidden = !n; });
}

function fillIcons() {
  document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = ic(el.dataset.icon); });
}

// Events (delegated)
document.addEventListener('click', (e) => {
  const t = e.target;
  const add = t.closest('[data-add]');
  if (add) {
    const id = add.dataset.add;
    setCart(id, (cart[id] || 0) + 1);
    updateBadges();
    add.classList.add('added');
    setTimeout(() => add.classList.remove('added'), 500);
    return;
  }
  const fav = t.closest('[data-fav]');
  if (fav) {
    toggleFav(fav.dataset.fav);
    document.querySelectorAll(`[data-fav="${fav.dataset.fav}"]`).forEach((b) => b.classList.toggle('on', favs.includes(fav.dataset.fav)));
    if (currentName() === 'favorites') route();
    return;
  }
  const qty = t.closest('[data-qty]');
  if (qty) { const id = qty.dataset.qty; setCart(id, (cart[id] || 0) + Number(qty.dataset.d)); route(); return; }
  const rm = t.closest('[data-remove]');
  if (rm) { setCart(rm.dataset.remove, 0); route(); return; }
  if (t.closest('#menuBtn')) { document.body.classList.toggle('menu-open'); return; }
  if (document.body.classList.contains('menu-open') && !t.closest('.sidebar')) document.body.classList.remove('menu-open');
});
document.addEventListener('submit', (e) => {
  if (e.target.id === 'searchForm') {
    e.preventDefault();
    const q = new FormData(e.target).get('q').trim();
    location.hash = '#/shop?q=' + encodeURIComponent(q);
  }
});

fillIcons();
window.addEventListener('hashchange', route);
route();
