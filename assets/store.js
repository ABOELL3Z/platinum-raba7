/* =========================================================
   Zanussi El-Dahan — demo store data layer
   All data lives in this browser (localStorage). No server.
   ========================================================= */
const BRAND_FALLBACK = {
  ar: 'زانوسي الدهان',
  en: 'Zanussi El-Dahan',
  logo: 'assets/img/logo.png',
  phone: '0100 000 0000',
  whatsapp: '201000000000',
  email: 'info@zanussi-eldahan.demo',
  address: 'المنطقة الصناعية، العاشر من رمضان، الشرقية',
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
    cat:'pots', price:1899, old:2450, img:'assets/img/z1.jpg', stock:12, featured:1, sold:186, rate:4.8,
    desc:'طقم حلل ستانلس ستيل 10 قطع بمقاسات متدرجة، أغطية محكمة ويدين معزولة. مناسب للاستخدام اليومي على كل أنواع البوتاجاز، وستانلس 18/10 لا يتفاعل مع الطعام.' },
  { id:'p2', name:'طقم حلل 3 قطع بأغطية زجاجية', nameEn:'3-Piece Pot Set with Glass Lids',
    cat:'sets', price:1299, old:1699, img:'assets/img/z2.jpg', stock:8, featured:1, sold:94, rate:4.7,
    desc:'ثلاث حلل بمقاسات 20 و24 و28 سم بأغطية زجاجية تتحمل الحرارة، قاعدة سميكة توزع الحرارة بالتساوي، وتصميم يليق بالمطبخ العصري أو كهدية فرح.' },
  { id:'p3', name:'طقم صواني ألومنيوم 12 قطعة', nameEn:'12-Piece Aluminium Tray Set',
    cat:'trays', price:899, old:1150, img:'assets/img/z3.jpg', stock:15, featured:1, sold:210, rate:4.6,
    desc:'12 صينية ألومنيوم بمقاسات مختلفة للتقديم والخبز والتجميد. خفيفة الوزن، سهلة التنظيف، ومقاومة للالتصاق عند الاستخدام الصحيح.' },
  { id:'p4', name:'صينية تقديم ستانلس 40 سم بعلامة الدهان', nameEn:'40cm Stainless Serving Tray',
    cat:'trays', price:349, old:450, img:'assets/img/z4.jpg', stock:26, featured:1, sold:340, rate:4.9,
    desc:'صينية تقديم ستانلس ستيل قطر 40 سم بسطح لامع وحافة مرتفعة تمنع الانسكاب. تصلح للمشويات والفواكه والحلويات.' },
  { id:'p5', name:'سلطانية ستانلس عميقة 24 سم', nameEn:'24cm Deep Stainless Bowl',
    cat:'bowls', price:279, old:350, img:'assets/img/z5.jpg', stock:30, featured:1, sold:158, rate:4.7,
    desc:'سلطانية ستانلس ستيل عميقة قطر 24 سم، مناسبة للسلطات والعجين وتجهيز المكونات. جدار سميك لا يتشوه مع الاستخدام.' },
  { id:'p6', name:'صينية بيتزا ستانلس 32 سم', nameEn:'32cm Stainless Pizza Tray',
    cat:'trays', price:259, old:320, img:'assets/img/z6.jpg', stock:22, featured:0, sold:120, rate:4.5,
    desc:'صينية دائرية 32 سم بسطح عاكس للحرارة، تعطي قاعدة مقرمشة للبيتزا والفطائر، وسهلة التنظيف بعد الاستخدام.' },
  { id:'p7', name:'طاجن ستانلس بمقاس 28 سم', nameEn:'28cm Stainless Casserole',
    cat:'pans', price:399, old:499, img:'assets/img/z7.jpg', stock:9, featured:1, sold:77, rate:4.8,
    desc:'طاجن ستانلس ستيل 28 سم بجسم سميك يحفظ الحرارة، يصلح للطواجن والطبيخ والفرن، مع غطاء محكم.' }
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
    { kicker:'عرض الافتتاح', title:'خصم حتى 30% على أطقم الحلل', sub:'ستانلس ستيل أصلي بعلامة الدهان — توصيل لكل محافظات مصر', img:'assets/img/b1.jpg', link:'category.html?cat=pots', cta:'اشتري طقمك' },
    { kicker:'أطقم الهدايا', title:'طقم 3 قطع بأغطية زجاجية', sub:'هدية فرح أو جهاز عروسة — تغليف مجاني داخل الطلب', img:'assets/img/b2.jpg', link:'category.html?cat=sets', cta:'شوف الطقم' },
    { kicker:'الأكثر مبيعًا', title:'صواني التقديم الاستانلس', sub:'من 32 سم لـ 40 سم — أسعار من المصنع مباشرة', img:'assets/img/b3.jpg', link:'category.html?cat=trays', cta:'اتفرج على الصواني' },
    { kicker:'تحضير المطبخ', title:'سلطانيات وطواجن عملية', sub:'جودة تستحمل الاستخدام اليومي وسهلة التنظيف', img:'assets/img/b4.jpg', link:'category.html?cat=bowls', cta:'اكتشف المزيد' }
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
        <p class="foot-note">${esc(b.address || '')}<br>تليفون: ${esc(b.phone || '')}</p>
        <div class="foot-pay"><span>الدفع عند الاستلام</span><span>فودافون كاش</span><span>انستاباي</span></div>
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
      ${p.featured && !d ? `<span class="badge gold">الأكثر طلبًا</span>` : ''}
      <img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">
    </a>
    <div class="card-body">
      <span class="card-cat">${esc(cat)}</span>
      <a class="card-name" href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a>
      <div class="rate"><b>★ ${(p.rate || 4.5).toFixed(1)}</b> <span>(${p.sold || 0} مبيع)</span></div>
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
  about: { title: 'عن المتجر', body: `<h2>${'زانوسي الدهان'}</h2><p>متجر تجريبي لأواني المطبخ الستانلس ستيل والصواني والطواجن، بيظهر شكل متجر إلكتروني كامل: أقسام، صفحة منتج، سلة، شحن لكل محافظات مصر، وإتمام طلب.</p><h2>تنبيه مهم</h2><p>ده متجر عرض (Demo) اتبنى لعرض التصميم فقط. مفيش أي بيع حقيقي، ولا تحصيل فلوس، ولا شحن فعلي. أي طلب بتعمله بيتسجل في المتصفح اللي بتستخدمه بس.</p>` },
  contact: { title: 'اتصل بنا', body: `<h2>بيانات التواصل (نموذجية)</h2><p>تليفون: <b id="c-phone"></b><br>واتساب: <b id="c-wa"></b><br>إيميل: <b id="c-mail"></b><br>العنوان: <b id="c-addr"></b></p><p>مواعيد العمل: من السبت للخميس، 9 صباحًا – 6 مساءً.</p><p class="muted">البيانات دي للعرض فقط في نسخة الديمو.</p>` },
  shipping: { title: 'الشحن والتوصيل', body: `<h2>مناطق التوصيل</h2><p>بنوصل لكل محافظات مصر الـ27. مصاريف الشحن بتتحدد حسب المحافظة وبتظهر تلقائيًا في صفحة إتمام الطلب.</p><h2>مدة التوصيل</h2><p>القاهرة والجيزة: 1–2 يوم عمل. الدلتا والإسكندرية والقناة: 2–4 أيام. الصعيد وسيناء والبحر الأحمر: 3–7 أيام.</p><h2>الشحن المجاني</h2><p>الشحن مجاني للطلبات فوق 3,000 ج.م (بيتحسب تلقائي في السلة).</p>` },
  returns: { title: 'الاستبدال والاسترجاع', body: `<h2>الاستبدال</h2><p>يُقبل الاستبدال خلال 14 يوم من الاستلام بشرط إن المنتج بحالته الأصلية وعلبته سليمة.</p><h2>الاسترجاع</h2><p>في حالة وجود عيب صناعة، بيتم الاسترجاع كامل بدون مصاريف شحن.</p><p class="muted">السياسة دي نص تجريبي داخل نسخة الديمو.</p>` },
  privacy: { title: 'سياسة الخصوصية', body: `<h2>البيانات اللي بنجمعها</h2><p>الاسم، رقم التليفون، العنوان، والمحافظة — بتتجمع وقت إتمام الطلب فقط.</p><h2>فين بتتخزن</h2><p>في نسخة الديمو دي، كل البيانات بتتخزن محليًا في متصفحك (localStorage). مفيش سيرفر ومفيش إرسال لأي جهة.</p>` },
  terms: { title: 'الشروط والأحكام', body: `<h2>طبيعة الموقع</h2><p>الموقع ده نموذج عرض (Demo) لمتجر إلكتروني. الأسعار والمنتجات والمواعيد كلها للعرض، ومفيش أي عملية بيع أو دفع حقيقية.</p><h2>الاستخدام</h2><p>يمكنك تجربة كل خطوات الشراء بحرية؛ الطلب بيتسجل في متصفحك كتجربة فقط.</p>` }
};
