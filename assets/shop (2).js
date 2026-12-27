/* ============ Zanussi El-Dahan — storefront pages ============ */
const FREE_SHIP_OVER = 3000;

function shipFee(subtotal, govKey) {
  if (subtotal >= FREE_SHIP_OVER) return 0;
  const sh = DB.shipping();
  const g = sh.gov && sh.gov[govKey];
  return g ? Number(g.fee) : Number(sh.defaultFee || 60);
}
function govOptions(selected) {
  const sh = DB.shipping();
  return Object.entries(sh.gov).map(([k, g]) =>
    `<option value="${k}" ${k === selected ? 'selected' : ''}>${esc(g.name)} — شحن ${money(g.fee)} (${esc(g.eta)})</option>`
  ).join('');
}

/* ---------- home ---------- */
function pageHome() {
  const s = DB.settings(), prods = DB.products(), cats = DB.categories();
  const banners = s.banners || [];
  const hero = document.getElementById('hero');
  hero.innerHTML = `<div class="slider" id="slider">
    ${banners.map((b, i) => `<div class="slide ${i === 0 ? 'on' : ''}">
      <img src="${esc(b.img)}" alt="">
      <div class="veil"></div>
      <div class="slide-body">
        <span class="slide-kicker">${esc(b.kicker)}</span>
        <div class="slide-title">${esc(b.title)}</div>
        <div class="slide-sub">${esc(b.sub)}</div>
        <a class="slide-cta" href="${esc(b.link || 'category.html')}">${esc(b.cta || 'تسوق الآن')} ←</a>
      </div></div>`).join('')}
    <button class="sl-nav sl-prev" onclick="slideStep(-1)" aria-label="السابق">‹</button>
    <button class="sl-nav sl-next" onclick="slideStep(1)" aria-label="التالي">›</button>
    <div class="sl-dots">${banners.map((_, i) => `<button data-dot="${i}" class="${i === 0 ? 'on' : ''}" onclick="slideTo(${i})"></button>`).join('')}</div>
  </div>`;

  document.getElementById('cats').innerHTML = cats.map(c =>
    `<a class="cat" href="category.html?cat=${encodeURIComponent(c.id)}"><img src="${esc(c.img)}" alt="${esc(c.ar)}"><span>${esc(c.ar)}</span></a>`).join('');

  const deals = prods.filter(p => p.old > p.price).sort((a, b) => discount(b) - discount(a)).slice(0, 4);
  document.getElementById('deals').innerHTML = deals.map(productCard).join('');
  document.getElementById('featured').innerHTML = prods.slice(0, 8).map(productCard).join('');

  /* slider logic */
  window.slIdx = 0;
  const slides = [...document.querySelectorAll('#slider .slide')];
  const dots = [...document.querySelectorAll('#slider .sl-dots button')];
  function paint() {
    slides.forEach((el, i) => el.classList.toggle('on', i === window.slIdx));
    dots.forEach((el, i) => el.classList.toggle('on', i === window.slIdx));
  }
  window.slideTo = i => { window.slIdx = (i + slides.length) % slides.length; paint(); restart(); };
  window.slideStep = d => window.slideTo(window.slIdx + d);
  let timer;
  function restart() { clearInterval(timer); timer = setInterval(() => window.slideStep(1), 5200); }
  if (slides.length > 1) restart();
}

/* ---------- category / listing ---------- */
function pageCategory() {
  const cat = qs('cat'), q = qs('q').trim(), dealsOnly = qs('deals') === '1';
  let list = DB.products();
  if (cat) list = list.filter(p => p.cat === cat);
  if (dealsOnly) list = list.filter(p => p.old > p.price);
  if (q) list = list.filter(p => (p.name + ' ' + (p.nameEn || '') + ' ' + (p.desc || '')).includes(q));

  const sort = qs('sort');
  if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (sort === 'disc') list = [...list].sort((a, b) => discount(b) - discount(a));

  const title = dealsOnly ? 'عروض اليوم' : cat ? catName(cat) : q ? `نتائج البحث: ${q}` : 'كل المنتجات';
  document.getElementById('ph-title').textContent = title;
  document.getElementById('ph-sub').textContent = `${list.length} منتج متاح — التوصيل لكل محافظات مصر`;

  const cats = DB.categories();
  document.getElementById('filters').innerHTML = `
    <h4>الأقسام</h4><ul>
      <li><a href="category.html" class="${!cat ? 'on' : ''}">كل المنتجات <span>${DB.products().length}</span></a></li>
      ${cats.map(c => `<li><a href="category.html?cat=${encodeURIComponent(c.id)}" class="${cat === c.id ? 'on' : ''}">${esc(c.ar)} <span>${DB.products().filter(p => p.cat === c.id).length}</span></a></li>`).join('')}
    </ul>
    <h4>عروض</h4><ul>
      <li><a href="category.html?deals=1" class="${dealsOnly ? 'on' : ''}">عروض وخصومات</a></li>
    </ul>
    <h4>الشحن</h4>
    <div style="font-size:12.5px;color:#6d7278">شحن مجاني للطلبات فوق ${money(FREE_SHIP_OVER)}</div>`;

  document.getElementById('sort').value = sort || '';
  document.getElementById('sort').onchange = e => {
    const u = new URL(location.href);
    if (e.target.value) u.searchParams.set('sort', e.target.value); else u.searchParams.delete('sort');
    location.href = u.toString();
  };
  document.getElementById('grid').innerHTML = list.length
    ? list.map(productCard).join('')
    : `<div class="empty" style="grid-column:1/-1"><div class="ic">🔍</div>مفيش منتجات مطابقة. جرّب كلمة تانية أو شوف <a href="category.html" style="color:#c8102e;font-weight:800">كل المنتجات</a>.</div>`;
}

/* ---------- product ---------- */
function pageProduct() {
  const id = qs('id');
  const p = getProduct(id) || DB.products()[0];
  if (!p) { location.href = 'category.html'; return; }
  const d = discount(p);
  const cats = DB.categories();
  const related = DB.products().filter(x => x.id !== p.id && x.cat === p.cat).slice(0, 4);
  const fill = related.length ? related : DB.products().filter(x => x.id !== p.id).slice(0, 4);
  const s = DB.settings();

  document.getElementById('crumbs').innerHTML =
    `<a href="index.html">الرئيسية</a> ‹ <a href="category.html?cat=${encodeURIComponent(p.cat)}">${esc(catName(p.cat))}</a> ‹ <span>${esc(p.name)}</span>`;

  document.getElementById('pdp').innerHTML = `
    <div class="pdp-media"><img src="${esc(p.img)}" alt="${esc(p.name)}"></div>
    <div>
      <h1>${esc(p.name)}</h1>
      <div class="sub">${esc(p.nameEn || '')}</div>
      <div class="rate" style="margin-bottom:10px"><b>★ ${(p.rate || 4.5).toFixed(1)}</b> <span>(${p.sold || 0} مبيع)</span> · <span>${p.stock > 0 ? 'متوفر' : 'غير متوفر'}</span></div>
      <div class="pricebox">
        <span class="big">${money(p.price)}</span>
        ${p.old > p.price ? `<span class="old" style="font-size:15px">${money(p.old)}</span><span class="save">وفّر ${money(p.old - p.price)} (${d}%)</span>` : ''}
        <div style="font-size:12.5px;color:#6d7278;margin-top:6px">السعر شامل ضريبة القيمة المضافة — الدفع عند الاستلام</div>
      </div>
      <p style="font-size:14px;color:#2a2a2a">${esc(p.desc || '')}</p>
      <ul class="specs">
        <li><b>القسم</b><span>${esc(catName(p.cat))}</span></li>
        <li><b>الخامة</b><span>ستانلس ستيل / ألومنيوم عالي الجودة</span></li>
        <li><b>العلامة</b><span>${esc(s.brand.ar)} — ${esc(s.brand.en)}</span></li>
        <li><b>الاستخدام</b><span>بوتاجاز، فرن، وغسالة أطباق</span></li>
      </ul>
      <div class="buy-row">
        <div class="qty">
          <button type="button" onclick="qStep(-1)">−</button>
          <input id="qty" type="number" value="1" min="1" max="99" inputmode="numeric">
          <button type="button" onclick="qStep(1)">+</button>
        </div>
        <button class="btn btn-red" onclick="pdpAdd()">أضف للسلة</button>
        <button class="btn btn-gold" onclick="pdpBuy()">اشتري الآن</button>
      </div>
      <div class="deliv">
        <div>🚚 التوصيل لكل محافظات مصر — بيبدأ من ${money(DB.shipping().defaultFee)} حسب المحافظة</div>
        <div>↩️ استبدال خلال 14 يوم لو المنتج بحالته الأصلية</div>
        <div>💵 الدفع عند الاستلام (في النسخة التجريبية مفيش دفع حقيقي)</div>
      </div>
    </div>`;

  document.getElementById('related').innerHTML = fill.map(productCard).join('');
  window.qStep = n => {
    const el = document.getElementById('qty');
    el.value = Math.max(1, Math.min(99, (parseInt(el.value) || 1) + n));
  };
  window.pdpAdd = () => { Cart.add(p.id, Math.max(1, parseInt(document.getElementById('qty').value) || 1)); toast('تم إضافة المنتج للسلة'); };
  window.pdpBuy = () => { Cart.add(p.id, Math.max(1, parseInt(document.getElementById('qty').value) || 1)); location.href = 'checkout.html'; };
}

/* ---------- cart ---------- */
function pageCart() {
  const items = Cart.items();
  const box = document.getElementById('cart-items');
  const sum = document.getElementById('cart-sum');
  if (!items.length) {
    box.innerHTML = `<div class="empty"><div class="ic">🛒</div><h3 style="margin:0 0 6px">سلتك فاضية</h3>
      <p class="muted" style="font-size:13px">اختار منتج من المتجر وابدأ التسوق.</p>
      <a class="btn btn-red" href="category.html" style="margin-top:10px">اتفرج على المنتجات</a></div>`;
    sum.innerHTML = '';
    return;
  }
  box.innerHTML = items.map(it => `
    <div class="citem">
      <img src="${esc(it.product.img)}" alt="">
      <div>
        <a class="nm" href="product.html?id=${encodeURIComponent(it.product.id)}">${esc(it.product.name)}</a>
        <div class="sm">${esc(catName(it.product.cat))} · ${money(it.product.price)} للقطعة</div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
          <div class="qty" style="transform:scale(.88);transform-origin:right">
            <button type="button" onclick="cQty('${esc(it.product.id)}',-1)">−</button>
            <input value="${it.qty}" readonly>
            <button type="button" onclick="cQty('${esc(it.product.id)}',1)">+</button>
          </div>
          <button class="rm" onclick="cRm('${esc(it.product.id)}')">حذف</button>
        </div>
      </div>
      <div style="text-align:end"><div class="money" style="font-size:16px;color:#c8102e">${money(it.line)}</div></div>
    </div>`).join('');

  const sub = Cart.subtotal();
  const freeShip = sub >= FREE_SHIP_OVER;
  sum.innerHTML = `
    <h3>ملخص الطلب</h3>
    <div class="row"><span>عدد القطع</span><b>${Cart.count()}</b></div>
    <div class="row"><span>الإجمالي الفرعي</span><b>${money(sub)}</b></div>
    <div class="row"><span>الشحن</span><b>${freeShip ? 'مجاني 🎉' : 'بيتحسب حسب المحافظة'}</b></div>
    <div class="total"><span>الإجمالي</span><span>${money(sub)}${freeShip ? '' : ' + شحن'}</span></div>
    <a class="btn btn-red btn-block" href="checkout.html" style="margin-top:12px">إتمام الطلب</a>
    <a class="btn btn-ghost btn-block" href="category.html" style="margin-top:8px">أكمل التسوق</a>
    <div class="notice" style="margin-top:12px">ده متجر تجريبي — مفيش دفع حقيقي ولا شحن فعلي. الطلب بيتسجل في متصفحك.</div>`;

  window.cQty = (id, n) => { const it = Cart.items().find(x => x.product.id === id); Cart.setQty(id, (it ? it.qty : 1) + n); pageCart(); };
  window.cRm = id => { Cart.remove(id); pageCart(); paintCartCount(); };
}

/* ---------- checkout ---------- */
function pageCheckout() {
  const items = Cart.items();
  if (!items.length) { location.href = 'cart.html'; return; }
  const sh = DB.shipping();
  document.getElementById('gov').innerHTML = govOptions('cairo');
  document.getElementById('f-name').value = '';
  const sub = Cart.subtotal();

  function paint() {
    const govKey = document.getElementById('gov').value;
    const g = sh.gov[govKey];
    const fee = shipFee(sub, govKey);
    const total = sub + fee;
    document.getElementById('gov-info').innerHTML =
      `<span>🚚 مصاريف الشحن: <b>${fee ? money(fee) : 'مجاني'}</b></span><span>⏱ مدة التوصيل: <b>${esc(g.eta)}</b></span><span>📍 ${esc(g.name)}</span>`;
    document.getElementById('sum').innerHTML = `
      <h3>ملخص الطلب (${Cart.count()} قطعة)</h3>
      ${items.map(it => `<div class="row"><span style="font-size:12.5px">${esc(it.product.name)} × ${it.qty}</span><b>${money(it.line)}</b></div>`).join('')}
      <div class="row" style="border-top:1px solid #eee;margin-top:6px;padding-top:10px"><span>الإجمالي الفرعي</span><b>${money(sub)}</b></div>
      <div class="row"><span>الشحن — ${esc(g.name)}</span><b>${fee ? money(fee) : 'مجاني'}</b></div>
      <div class="total"><span>الإجمالي</span><span>${money(total)}</span></div>
      <button type="submit" class="btn btn-red btn-block" style="margin-top:12px">تأكيد الطلب ✓</button>
      <a class="btn btn-ghost btn-block" href="cart.html" style="margin-top:8px">تعديل السلة</a>
      <div class="notice" style="margin-top:10px">الدفع عند الاستلام. في النسخة التجريبية مفيش أي مبلغ بيتحصل.</div>`;
  }
  document.getElementById('gov').onchange = paint;
  paint();

  document.getElementById('co-form').onsubmit = e => {
    e.preventDefault();
    const name = document.getElementById('f-name').value.trim();
    const phone = document.getElementById('f-phone').value.trim();
    const addr = document.getElementById('f-addr').value.trim();
    const govKey = document.getElementById('gov').value;
    if (!name || !phone || !addr) { toast('اكمل البيانات المطلوبة'); return; }
    const g = sh.gov[govKey];
    const fee = shipFee(sub, govKey);
    const num = 'ZD-' + String(Date.now()).slice(-6);
    const order = {
      id: 'o' + Date.now(),
      number: num,
      date: new Date().toISOString(),
      customer: { name, phone, address: addr, gov: govKey, govName: g.name, notes: document.getElementById('f-notes').value.trim() },
      items: items.map(it => ({ id: it.product.id, name: it.product.name, price: it.product.price, qty: it.qty, img: it.product.img })),
      subtotal: sub, shipping: fee, total: sub + fee,
      status: 'new', eta: g.eta
    };
    const orders = DB.orders(); orders.unshift(order); DB.setOrders(orders);
    Cart.clear();
    location.href = 'confirmation.html?order=' + encodeURIComponent(num);
  };
}

/* ---------- confirmation ---------- */
function pageConfirm() {
  const num = qs('order');
  const order = DB.orders().find(o => o.number === num) || DB.orders()[0];
  const box = document.getElementById('conf');
  if (!order) {
    box.innerHTML = `<h1>مفيش طلب بالرقم ده</h1><p class="muted">الطلبات بتتسجل في المتصفح اللي عملت منه الطلب.</p><a class="btn btn-red" href="index.html">الرجوع للرئيسية</a>`;
    return;
  }
  box.innerHTML = `
    <div class="tick">✓</div>
    <h1 style="font-size:22px">تم استلام طلبك بنجاح</h1>
    <p class="muted" style="font-size:13.5px;margin:6px 0 14px">شكرًا ${esc(order.customer.name)} — هنكلمك على ${esc(order.customer.phone)} لتأكيد الطلب.</p>
    <div>رقم الطلب</div>
    <div class="ordno">${esc(order.number)}</div>
    <div class="steps">
      <div class="on">تم استلام الطلب</div><div>قيد التجهيز</div><div>خرج للتوصيل</div><div>تم التسليم</div>
    </div>
    <div class="box">
      <h3 style="font-size:14px;margin-bottom:8px">تفاصيل الطلب</h3>
      <table>
        ${order.items.map(i => `<tr><td>${esc(i.name)} × ${i.qty}</td><td>${money(i.price * i.qty)}</td></tr>`).join('')}
        <tr><td>الإجمالي الفرعي</td><td>${money(order.subtotal)}</td></tr>
        <tr><td>الشحن — ${esc(order.customer.govName)}</td><td>${order.shipping ? money(order.shipping) : 'مجاني'}</td></tr>
        <tr><td><b>الإجمالي</b></td><td style="color:#c8102e;font-size:16px">${money(order.total)}</td></tr>
      </table>
    </div>
    <div class="box">
      <h3 style="font-size:14px;margin-bottom:8px">بيانات التوصيل</h3>
      <table>
        <tr><td>الاسم</td><td>${esc(order.customer.name)}</td></tr>
        <tr><td>التليفون</td><td>${esc(order.customer.phone)}</td></tr>
        <tr><td>المحافظة</td><td>${esc(order.customer.govName)}</td></tr>
        <tr><td>العنوان</td><td>${esc(order.customer.address)}</td></tr>
        <tr><td>مدة التوصيل المتوقعة</td><td>${esc(order.eta)}</td></tr>
        <tr><td>طريقة الدفع</td><td>الدفع عند الاستلام (ديمو)</td></tr>
      </table>
      ${order.customer.notes ? `<div class="muted" style="font-size:12.5px;margin-top:8px">ملاحظات: ${esc(order.customer.notes)}</div>` : ''}
    </div>
    <div class="notice" style="margin-top:14px;text-align:start">🔔 تنبيه: المتجر ده نسخة عرض (Demo). الطلب اتسجل في متصفحك فقط، ومفيش أي دفع أو شحن حقيقي. الطلب بيظهر في لوحة التحكم على نفس المتصفح.</div>
    <div style="display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap">
      <a class="btn btn-red" href="index.html">رجوع للرئيسية</a>
      <a class="btn btn-ghost" href="dashboard.html#orders">شوف الطلب في لوحة التحكم</a>
    </div>`;
}

/* ---------- info ---------- */
function pageInfo() {
  const key = qs('p') || 'about';
  const pg = INFO_PAGES[key] || INFO_PAGES.about;
  document.getElementById('info').innerHTML = `<h1 style="font-size:22px;margin-bottom:14px">${esc(pg.title)}</h1>${pg.body}`;
  const b = DB.settings().brand;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('c-phone', b.phone); set('c-wa', b.whatsapp); set('c-mail', b.email); set('c-addr', b.address);
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  renderChrome(page === 'category' ? qs('cat') : '');
  if (page === 'home') pageHome();
  if (page === 'category') pageCategory();
  if (page === 'product') pageProduct();
  if (page === 'cart') pageCart();
  if (page === 'checkout') pageCheckout();
  if (page === 'confirm') pageConfirm();
  if (page === 'info') pageInfo();
  paintCartCount();
});
