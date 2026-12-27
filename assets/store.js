/* =========================================================
   Zanussi El-Dahan — demo store data layer
   All data lives in this browser (localStorage). No server.
   ========================================================= */
const BRAND_FALLBACK = {
  ar: 'زانوسي الدهان',
  en: 'Zanussi El-Dahan',
  logo: 'assets/img/logo.png',
  /* بيانات التواصل: فاضية لحد ما صاحب المتجر يحطها بنفسه من لوحة التحكم */
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  tagline: 'أواني ستانلس ستيل وطواجن وصواني للمطبخ المصري'
};

const KEYS = {
  products: 'zed_products_v1',
  categories: 'zed_categories_v1',
  orders: 'zed_orders_v1',
  shipping: 'zed_shipping_v1',
  settings: 'zed_settings_v1',
  cart: 'zed_cart_v1'
};

const DEFAULT_CATEGORIES = [
  { id: 'pots',  ar: 'حلل وأطقم ستانلس', en: 'Pots & Sets',  img: 'assets/img/z1.jpg' },
  { id: 'sets',  ar: 'أطقم هدايا',        en: 'Gift Sets',    img: 'assets/img/z2.jpg' },
  { id: 'trays', ar: 'صواني وأطباق',      en: 'Trays',        img: 'assets/img/z4.jpg' },
  { id: 'bowls', ar: 'سلطانيات وأوعية',   en: 'Bowls',        img: 'assets/img/z5.jpg' },
  { id: 'pans',  ar: 'طواجن ومقالي',      en: 'Pans',         img: 'assets/img/z7.jpg' }
];

const DEFAULT_PRODUCTS = [
  { id:'p1', name:'طقم حلل ستانلس ستيل 10 قطع بأغطية', nameEn:'10-Piece Stainless Steel Cookware Set',
    cat:'pots', price:1899, old:2450, img:'assets/img/z1.jpg', stock:12, featured:1,
    desc:'طقم من 10 قطع ستانلس ستيل مرصوصة فوق بعضها، كل قطعة بغطاء ويدين. زي اللي في الصورة بالظبط.' },
  { id:'p2', name:'طقم حلل 3 قطع بأغطية زجاجية', nameEn:'3-Piece Pot Set with Glass Lids',
    cat:'sets', price:1299, old:1699, img:'assets/img/z2.jpg', stock:8, featured:1,
    desc:'ثلاث حلل بأغطية زجاجية، مرصوصة في طقم واحد. المقاسات مش متسجلة عندنا — تتأكد من البائع قبل الطلب.' },
  { id:'p3', name:'طقم صواني ألومنيوم 12 قطعة', nameEn:'12-Piece Aluminium Tray Set',
    cat:'trays', price:899, old:1150, img:'assets/img/z3.jpg', stock:15, featured:1,
    desc:'12 صينية ألومنيوم مرصوصة بمقاسات مختلفة، زي اللي في الصورة.' },
  { id:'p4', name:'صينية تقديم ستانلس بعلامة الدهان', nameEn:'Stainless Serving Tray',
    cat:'trays', price:349, old:450, img:'assets/img/z4.jpg', stock:26, featured:1,
    desc:'صينية تقديم ستانلس ستيل بحافة مرتفعة، وعليها استيكر الدهان. المقاس النهائي يتأكد من البائع.' },
  { id:'p5', name:'سلطانية ستانلس عميقة', nameEn:'Deep Stainless Bowl',
    cat:'bowls', price:279, old:350, img:'assets/img/z5.jpg', stock:30, featured:1,
    desc:'سلطانية ستانلس ستيل عميقة، مناسبة للسلطات وتجهيز المكونات.' },
  { id:'p6', name:'صينية ستانلس دائرية', nameEn:'Round Stainless Tray',
    cat:'trays', price:259, old:320, img:'assets/img/z6.jpg', stock:22, featured:0,
    desc:'صينية دائرية ستانلس بسطح عاكس، زي اللي في الصورة.' },
  { id:'p7', name:'طاجن ستانلس بغطاء', nameEn:'Stainless Casserole with Lid',
    cat:'pans', price:399, old:499, img:'assets/img/z7.jpg', stock:9, featured:1,
    desc:'طاجن ستانلس ستيل بجسم عميق وغطاء، زي اللي في الصورة.' }
];

/* 27 Egyptian governorates with demo shipping fee + delivery estimate */
const DEFAULT_SHIPPING = {
  defaultFee: 60,
  gov: {
    cairo:      { name:'القاهرة',            fee:35, eta:'1 – 2 يوم' },
    giza:       { name:'الجيزة',             fee:35, eta:'1 – 2 يوم' },
    alex:       { name:'الإسكندرية',         fee:45, eta:'2 – 3 أيام' },
    qalyubia:   { name:'القليوبية',          fee:40, eta:'2 – 3 أيام' },
    sharqia:    { name:'الشرقية',            fee:45, eta:'2 – 3 أيام' },
    dakahlia:   { name:'الدقهلية',           fee:45, eta:'2 – 3 أيام' },
    gharbia:    { name:'الغربية',            fee:45, eta:'2 – 3 أيام' },
    monufia:    { name:'المنوفية',           fee:45, eta:'2 – 3 أيام' },
    beheira:    { name:'البحيرة',            fee:50, eta:'2 – 4 أيام' },
    kafrelsheikh:{ name:'كفر الشيخ',          fee:50, eta:'3 – 4 أيام' },
    damietta:   { name:'دمياط',              fee:50, eta:'2 – 4 أيام' },
    portsaid:   { name:'بورسعيد',            fee:55, eta:'3 – 4 أيام' },
    ismailia:   { name:'الإسماعيلية',        fee:50, eta:'2 – 4 أيام' },
    suez:       { name:'السويس',             fee:50, eta:'2 – 4 أيام' },
    northsinai: { name:'شمال سيناء',         fee:80, eta:'4 – 6 أيام' },
    southsinai: { name:'جنوب سيناء',         fee:90, eta:'4 – 6 أيام' },
    fayoum:     { name:'الفيوم',             fee:50, eta:'2 – 4 أيام' },
    benisuef:   { name:'بني سويف',           fee:55, eta:'3 – 4 أيام' },
    minya:      { name:'المنيا',             fee:60, eta:'3 – 5 أيام' },
    asyut:      { name:'أسيوط',              fee:65, eta:'3 – 5 أيام' },
    sohag:      { name:'سوهاج',              fee:65, eta:'4 – 5 أيام' },
    qena:       { name:'قنا',                fee:70, eta:'4 – 6 أيام' },
    luxor:      { name:'الأقصر',             fee:70, eta:'4 – 6 أيام' },
    aswan:      { name:'أسوان',              fee:75, eta:'4 – 6 أيام' },
    redsea:     { name:'البحر الأحمر',       fee:85, eta:'4 – 7 أيام' },
    newvalley:  { name:'الوادي الجديد',      fee:85, eta:'5 – 7 أيام' },
    matrouh:    { name:'مطروح',              fee:80, eta:'4 – 6 أيام' }
  }
};

const DEFAULT_SETTINGS = {
  brand: BRAND_FALLBACK,
  banners: [
    { kicker:'منتجات المتجر', title:'أطقم حلل ستانلس ستيل', sub:'بعلامة الدهان — الأسعار والمقاسات تتأكد من البائع', img:'assets/img/b1.jpg', link:'category.html?cat=pots', cta:'شوف الأطقم' },
    { kicker:'طقم 3 قطع', title:'حلل بأغطية زجاجية', sub:'طقم واحد جاهز للتقديم أو كهدية', img:'assets/img/b2.jpg', link:'category.html?cat=sets', cta:'شوف الطقم' },
    { kicker:'صواني وأطباق', title:'صواني تقديم ستانلس', sub:'مقاسات مختلفة للصواني والأطباق', img:'assets/img/b3.jpg', link:'category.html?cat=trays', cta:'شوف الصواني' },
    { kicker:'للمطبخ', title:'سلطانيات وطواجن', sub:'أواني ستانلس للمطبخ اليومي', img:'assets/img/b4.jpg', link:'category.html?cat=bowls', cta:'اكتشف المزيد' }
  ],
  demoNote: 'متجر تجريبي (Demo) — للعرض فقط، لا يتم تحصيل أي مبالغ ولا تنفيذ أي شحن فعلي.'
};

/* ---------- storage helpers ---------- */
function zread(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(fallback));
    return JSON.parse(raw);
  } catch (e) { return JSON.parse(JSON.stringify(fallback)); }
}
function zwrite(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

function seedStore() {
  if (!localStorage.getItem(KEYS.products)) zwrite(KEYS.products, DEFAULT_PRODUCTS);
  if (!localStorage.getItem(KEYS.categories)) zwrite(KEYS.categories, DEFAULT_CATEGORIES);
  if (!localStorage.getItem(KEYS.shipping)) zwrite(KEYS.shipping, DEFAULT_SHIPPING);
  if (!localStorage.getItem(KEYS.settings)) zwrite(KEYS.settings, DEFAULT_SETTINGS);
  if (!localStorage.getItem(KEYS.orders)) zwrite(KEYS.orders, []);
  if (!localStorage.getItem(KEYS.cart)) zwrite(KEYS.cart, []);
}
seedStore();

/* تحديث محتوى المتجر (منتجات/أقسام/بانرات) لو النسخة القديمة متخزنة في المتصفح */
const SEED_VERSION = 'zed-v8';
(function reseedContent() {
  try {
    if (localStorage.getItem('zed_seed_v') === SEED_VERSION) return;
    const oldP = zread(KEYS.products, []);
    const customP = oldP.filter(p => !DEFAULT_PRODUCTS.some(d => d.id === p.id));
    zwrite(KEYS.products, DEFAULT_PRODUCTS.concat(customP));
    const oldC = zread(KEYS.categories, []);
    const customC = oldC.filter(c => !DEFAULT_CATEGORIES.some(d => d.id === c.id));
    zwrite(KEYS.categories, DEFAULT_CATEGORIES.concat(customC));
    const s = zread(KEYS.settings, DEFAULT_SETTINGS);
    s.banners = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.banners));
    s.demoNote = DEFAULT_SETTINGS.demoNote;
    s.brand = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.brand));
    zwrite(KEYS.settings, s);
    localStorage.setItem('zed_seed_v', SEED_VERSION);
  } catch (e) {}
})();

/* لو المتصفح كان متخزن فيه بيانات تواصل قديمة (مكان/تليفون/واتساب/إيميل) اتمسح واتشال */
(function stripInventedContact() {
  const invented = {
    address: ['المنطقة الصناعية، العاشر من رمضان، الشرقية'],
    phone: ['0100 0000 0000', '0100 000 0000', '01000000000', '010 0000 0000'],
    whatsapp: ['201000000000'],
    email: ['info@zanussi-eldahan.demo']
  };
  try {
    const s = zread(KEYS.settings, DEFAULT_SETTINGS);
    const b = s.brand || {};
    let changed = false;
    Object.keys(invented).forEach(k => {
      if (invented[k].includes((b[k] || '').trim())) { b[k] = ''; changed = true; }
    });
    if (changed) { s.brand = b; zwrite(KEYS.settings, s); }
  } catch (e) {}
})();

const DB = {
  products: () => zread(KEYS.products, DEFAULT_PRODUCTS),
  categories: () => zread(KEYS.categories, DEFAULT_CATEGORIES),
  orders: () => zread(KEYS.orders, []),
  shipping: () => zread(KEYS.shipping, DEFAULT_SHIPPING),
  settings: () => zread(KEYS.settings, DEFAULT_SETTINGS),
  setProducts: v => zwrite(KEYS.products, v),
  setCategories: v => zwrite(KEYS.categories, v),
  setOrders: v => zwrite(KEYS.orders, v),
  setShipping: v => zwrite(KEYS.shipping, v),
  setSettings: v => zwrite(KEYS.settings, v),
  resetAll: () => { Object.values(KEYS).forEach(k => localStorage.removeItem(k)); seedStore(); }
};

/* ---------- helpers ---------- */
function money(n) {
  const v = Math.round(Number(n) || 0);
  return v.toLocaleString('en-US') + ' ج.م';
}
function discount(p) {
  if (!p.old || p.old <= p.price) return 0;
  return Math.round((1 - p.price / p.old) * 100);
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function catName(id) {
  const c = DB.categories().find(x => x.id === id);
  return c ? c.ar : 'منتجات';
}
function getProduct(id) { return DB.products().find(p => p.id === id); }
function qs(name) { return new URLSearchParams(location.search).get(name) || ''; }

/* ---------- cart ---------- */
const Cart = {
  raw: () => zread(KEYS.cart, []),
  save(list) { zwrite(KEYS.cart, list); paintCartCount(); },
  add(id, qty) {
    const list = Cart.raw();
    const row = list.find(r => r.id === id);
    if (row) row.qty += (qty || 1); else list.push({ id, qty: qty || 1 });
    Cart.save(list);
  },
  setQty(id, qty) {
    let list = Cart.raw();
    const row = list.find(r => r.id === id);
    if (!row) return;
    row.qty = Math.max(1, Math.min(99, qty));
    Cart.save(list);
  },
  remove(id) { Cart.save(Cart.raw().filter(r => r.id !== id)); },
  clear() { Cart.save([]); },
  items() {
    return Cart.raw().map(r => {
      const p = getProduct(r.id);
      return p ? { ...r, product: p, line: p.price * r.qty } : null;
    }).filter(Boolean);
  },
  count() { return Cart.raw().reduce((s, r) => s + r.qty, 0); },
  subtotal() { return Cart.items().reduce((s, r) => s + r.line, 0); }
};

function paintCartCount() {
  const n = Cart.count();
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = n;
    el.dataset.zero = n ? '0' : '1';
  });
}

/* ---------- toast ---------- */
function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('on'), 2200);
}

/* ---------- shared chrome ---------- */
function icon(name) {
  const p = {
    cart: '<path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M6 6 5 3H2"/>',
    user: '<circle cx="12" cy="8" r="3.4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    truck: '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>',
    shield: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="m9 12 2 2 4-4"/>'
  }[name] || '';
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
}

/* سطور التواصل: بتظهر بس لو البيانات متسجلة فعلاً في الإعدادات */
function contactLines(b) {
  const rows = [];
  if (b.address) rows.push(esc(b.address));
  if (b.phone) rows.push('تليفون: ' + esc(b.phone));
  if (b.email) rows.push(esc(b.email));
  return rows.join('<br>');
}

function renderChrome(activeCat) {
  const s = DB.settings(), b = s.brand || BRAND_FALLBACK, cats = DB.categories();
  const head = document.getElementById('site-header');
  const foot = document.getElementById('site-footer');
  if (head) {
    head.innerHTML = `
    <div class="topbar"><div class="wrap">
      <span class="tb-demo">متجر تجريبي (Demo) — لا يتم تحصيل أي مبالغ</span>
      <span class="tb-links">
        <a href="info.html?p=shipping">الشحن والتوصيل</a>
        <a href="info.html?p=returns">الاستبدال</a>
        <a href="info.html?p=contact">اتصل بنا</a>
        <a href="dashboard.html">لوحة التحكم</a>
      </span>
    </div></div>
    <div class="header"><div class="wrap head-row">
      <a class="brand" href="index.html">
        <img src="${esc(b.logo)}" alt="${esc(b.ar)}">
        <span class="brand-txt"><span class="brand-ar">${esc(b.ar)}</span><span class="brand-en">${esc(b.en)}</span></span>
      </a>
      <form class="search" role="search" onsubmit="return shopSearch(event)">
        <input type="search" id="q" placeholder="ابحث عن طقم حلل، صينية، سلطانية…" aria-label="بحث">
        <button type="submit">${icon('search')} بحث</button>
      </form>
      <div class="head-actions">
        <a class="hbtn" href="info.html?p=contact">${icon('user')}<span>حسابي</span></a>
        <a class="hbtn" href="cart.html">${icon('cart')}<span>السلة</span><span class="cart-count" data-cart-count>0</span></a>
      </div>
    </div>
    <nav class="nav"><div class="wrap">
      <a href="index.html">الرئيسية</a>
      ${cats.map(c => `<a href="category.html?cat=${encodeURIComponent(c.id)}" class="${activeCat === c.id ? 'on' : ''}">${esc(c.ar)}</a>`).join('')}
      <a class="nav-deals" href="category.html?deals=1">عروض اليوم 🔥</a>
    </div></nav>`;
  }
  if (foot) {
    foot.innerHTML = `
    <div class="wrap"><div class="foot-grid">
      <div>
        <div class="foot-brand"><img src="${esc(b.logo)}" alt=""><b>${esc(b.ar)}</b></div>
        <p class="foot-note">${esc(b.tagline || '')}</p>
        ${contactLines(b) ? `<p class="foot-note">${contactLines(b)}</p>` : ''}
        <div class="foot-pay"><span>الدفع عند الاستلام</span></div>
      </div>
      <div><h4>تسوق</h4>
        ${cats.map(c => `<a href="category.html?cat=${encodeURIComponent(c.id)}">${esc(c.ar)}</a>`).join('')}
        <a href="category.html?deals=1">عروض اليوم</a>
      </div>
      <div><h4>خدمة العملاء</h4>
        <a href="info.html?p=contact">اتصل بنا</a>
        <a href="info.html?p=shipping">الشحن والتوصيل</a>
        <a href="info.html?p=returns">الاستبدال والاسترجاع</a>
        <a href="info.html?p=about">عن المتجر</a>
      </div>
      <div><h4>المتجر</h4>
        <a href="dashboard.html">لوحة التحكم (إدارة)</a>
        <a href="cart.html">سلة المشتريات</a>
        <a href="info.html?p=privacy">سياسة الخصوصية</a>
        <a href="info.html?p=terms">الشروط والأحكام</a>
      </div>
    </div>
    <div class="copy">
      <span>© ${new Date().getFullYear()} ${esc(b.ar)} — ${esc(b.en)}. جميع الحقوق محفوظة.</span>
      <span>${esc(s.demoNote || '')}</span>
    </div></div>`;
  }
  paintCartCount();
}

function shopSearch(e) {
  e.preventDefault();
  const q = (document.getElementById('q').value || '').trim();
  location.href = 'category.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  return false;
}

function productCard(p) {
  const d = discount(p);
  const cat = catName(p.cat);
  return `<article class="card">
    <a class="card-media" href="product.html?id=${encodeURIComponent(p.id)}">
      ${d ? `<span class="badge">خصم ${d}%</span>` : ''}
      <img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">
    </a>
    <div class="card-body">
      <span class="card-cat">${esc(cat)}</span>
      <a class="card-name" href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a>
      <div class="price-row"><span class="price">${money(p.price)}</span>${p.old > p.price ? `<span class="old">${money(p.old)}</span>` : ''}</div>
      <button class="add" onclick="addToCart('${esc(p.id)}',this)">أضف للسلة</button>
    </div>
  </article>`;
}

function addToCart(id, btn) {
  Cart.add(id, 1);
  if (btn) {
    const old = btn.textContent;
    btn.textContent = '✓ تمت الإضافة';
    btn.classList.add('done');
    setTimeout(() => { btn.textContent = old; btn.classList.remove('done'); }, 1400);
  }
  toast('تم إضافة المنتج للسلة');
}

/* nav helper for info pages */
const INFO_PAGES = {
  about: { title: 'عن المتجر', body: `<h2>زانوسي الدهان</h2><p>متجر تجريبي (Demo) بيعرض أواني المطبخ الستانلس ستيل والصواني والطواجن اللي في صور المنتجات: أقسام، صفحة منتج، سلة، شحن لكل محافظات مصر، وإتمام طلب.</p><h2>تنبيه</h2><p>ده متجر عرض اتبنى لعرض شكل المتجر فقط. مفيش أي بيع حقيقي، ولا تحصيل فلوس، ولا شحن فعلي. أي طلب بيتسجل في المتصفح اللي بتستخدمه بس.</p>` },
  contact: { title: 'اتصل بنا', body: `<h2>بيانات التواصل</h2><div id="c-box"></div><p class="muted">لسه مفيش بيانات تواصل متسجلة للمتجر. صاحب المتجر يقدر يضيفها من لوحة التحكم ← إعدادات الموقع، وهتظهر هنا وفي الفوتر.</p>` },
  shipping: { title: 'الشحن والتوصيل', body: `<h2>مصاريف الشحن</h2><p>كل محافظة من الـ27 ليها مصاريف شحن بتظهر في صفحة إتمام الطلب، والإجمالي بيتحدد بعد ما تختار المحافظة.</p><h2>مدة التوصيل</h2><p>المدة اللي بتظهر في الشيك أوت تقديرية للعرض في النسخة التجريبية، ومش موعد ملزم.</p><h2>ملاحظة</h2><p>مفيش شحن فعلي بيتم من الموقع ده — نسخة ديمو.</p>` },
  returns: { title: 'الاستبدال والاسترجاع', body: `<h2>السياسة</h2><p>مفيش سياسة استبدال أو استرجاع متسجلة للمتجر. أي سياسة بتتحدد من صاحب المتجر، ولسه مش موضوعة هنا.</p><p class="muted">ده متجر تجريبي، ومفيش عمليات بيع حقيقية أصلًا.</p>` },
  privacy: { title: 'سياسة الخصوصية', body: `<h2>البيانات اللي بتتسجل</h2><p>الاسم، رقم التليفون، العنوان، والمحافظة — بتتسجل وقت إتمام الطلب فقط.</p><h2>فين بتتخزن</h2><p>في نسخة الديمو دي كل البيانات بتتخزن محليًا في متصفحك (localStorage). مفيش سيرفر ومفيش إرسال لأي جهة.</p>` },
  terms: { title: 'الشروط والأحكام', body: `<h2>طبيعة الموقع</h2><p>الموقع ده نموذج عرض (Demo) لمتجر إلكتروني. الأسعار والمنتجات كلها للعرض، ومفيش أي عملية بيع أو دفع حقيقية.</p><h2>الاستخدام</h2><p>يمكنك تجربة خطوات الشراء بحرية؛ الطلب بيتسجل في متصفحك كتجربة فقط.</p>` }
};
