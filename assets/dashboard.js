/* ============ Zanussi El-Dahan — admin dashboard ============ */
const STATUS = {
  new:       { ar: 'جديد',        cls: 'warn' },
  confirmed: { ar: 'تم التأكيد',  cls: 'info' },
  preparing: { ar: 'قيد التجهيز', cls: 'info' },
  shipped:   { ar: 'تم الشحن',    cls: 'info' },
  delivered: { ar: 'تم التسليم',  cls: 'ok' },
  canceled:  { ar: 'ملغي',        cls: 'bad' }
};

let VIEW = 'overview';
let orderFilter = 'all';

function el(id) { return document.getElementById(id); }
function statusPill(s) { const t = STATUS[s] || STATUS.new; return `<span class="pill ${t.cls}">${t.ar}</span>`; }
function dateShort(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit' }) + ' — ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}

/* ---------- modal ---------- */
function openModal(title, html, onSave) {
  el('modal-title').textContent = title;
  el('modal-body').innerHTML = html;
  el('modal').classList.add('on');
  el('modal-save').onclick = () => { if (onSave() !== false) closeModal(); };
}
function closeModal() { el('modal').classList.remove('on'); }

/* ---------- image picker ---------- */
function compressImage(file, cb) {
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 700;
      const sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.82));
    };
    img.src = r.result;
  };
  r.readAsDataURL(file);
}

/* ---------- router ---------- */
function route() {
  const h = (location.hash || '#overview').slice(1);
  VIEW = ['overview', 'products', 'categories', 'orders', 'shipping', 'settings'].includes(h) ? h : 'overview';
  document.querySelectorAll('.side nav a').forEach(a => a.classList.toggle('on', a.dataset.v === VIEW));
  const titles = { overview: 'نظرة عامة', products: 'المنتجات', categories: 'الأقسام', orders: 'الطلبات', shipping: 'الشحن والمحافظات', settings: 'إعدادات الموقع' };
  el('dtitle').textContent = titles[VIEW];
  el('store-note').style.display = VIEW === 'settings' ? 'none' : '';
  ({ overview: viewOverview, products: viewProducts, categories: viewCategories, orders: viewOrders, shipping: viewShipping, settings: viewSettings })[VIEW]();
}

/* ---------- overview ---------- */
function viewOverview() {
  const prods = DB.products(), orders = DB.orders();
  const revenue = orders.filter(o => o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
  const pending = orders.filter(o => o.status === 'new').length;
  const low = prods.filter(p => Number(p.stock) <= 5);
  el('view').innerHTML = `
    <div class="kpis">
      <div class="kpi"><div class="lbl">المنتجات</div><div class="val">${prods.length}</div><div class="lbl">${DB.categories().length} أقسام</div></div>
      <div class="kpi"><div class="lbl">الطلبات</div><div class="val">${orders.length}</div><div class="lbl">${pending} جديد محتاج مراجعة</div></div>
      <div class="kpi"><div class="lbl">إجمالي المبيعات (ديمو)</div><div class="val red">${money(revenue)}</div><div class="lbl">بدون الطلبات الملغية</div></div>
      <div class="kpi"><div class="lbl">متوسط الطلب</div><div class="val">${orders.length ? money(revenue / orders.filter(o => o.status !== 'canceled').length || 0) : money(0)}</div><div class="lbl">لكل طلب</div></div>
    </div>

    <div class="dcard">
      <div class="dcard-h"><h3>آخر الطلبات</h3><div class="acts"><a class="iact" href="#orders">كل الطلبات</a></div></div>
      ${orders.length ? `<table class="dt"><thead><tr><th>رقم الطلب</th><th>العميل</th><th>المحافظة</th><th>الإجمالي</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>
        ${orders.slice(0, 6).map(o => `<tr><td><b>${esc(o.number)}</b></td><td>${esc(o.customer.name)}</td><td>${esc(o.customer.govName)}</td><td class="money">${money(o.total)}</td><td>${statusPill(o.status)}</td><td class="muted">${dateShort(o.date)}</td></tr>`).join('')}
      </tbody></table>` : `<div class="dcard-b empty" style="padding:26px"><div class="ic">🧾</div>مفيش طلبات لسه. اعمل طلب من المتجر وهتلاقيه هنا فورًا.</div>`}
    </div>

    <div class="dcard">
      <div class="dcard-h"><h3>مخزون قرب يخلص</h3></div>
      ${low.length ? `<table class="dt"><thead><tr><th></th><th>المنتج</th><th>المتبقي</th><th></th></tr></thead><tbody>
        ${low.map(p => `<tr><td><img class="thumb" src="${esc(p.img)}"></td><td>${esc(p.name)}</td><td><span class="pill ${p.stock <= 3 ? 'bad' : 'warn'}">${p.stock} قطعة</span></td><td><button class="iact ed" onclick="Quick.editProduct('${esc(p.id)}')">تعديل</button></td></tr>`).join('')}
      </tbody></table>` : `<div class="dcard-b muted" style="font-size:13px">كل المنتجات مخزونها كويس 👌</div>`}
    </div>`;
}

/* ---------- products ---------- */
function viewProducts() {
  const prods = DB.products();
  el('view').innerHTML = `
    <div class="dcard">
      <div class="dcard-h"><h3>كل المنتجات (${prods.length})</h3>
        <div class="acts"><input id="pq" placeholder="ابحث بالاسم…" oninput="filterProducts()" style="padding:7px 10px;border:1px solid #e7e7e7;border-radius:7px;font-size:12.5px"><button class="btn btn-red btn-sm" onclick="Quick.addProduct()">+ إضافة منتج</button></div>
      </div>
      <table class="dt"><thead><tr><th></th><th>المنتج</th><th>القسم</th><th>السعر</th><th>قبل الخصم</th><th>المخزون</th><th>مميز</th><th>إجراءات</th></tr></thead>
      <tbody id="ptbody">${prods.map(rowProduct).join('')}</tbody></table>
    </div>`;
}
function rowProduct(p) {
  return `<tr data-name="${esc(p.name)}">
    <td><img class="thumb" src="${esc(p.img)}" alt=""></td>
    <td><b style="font-size:12.5px">${esc(p.name)}</b><div class="muted" style="font-size:11px">${esc(p.nameEn || '')}</div></td>
    <td>${esc(catName(p.cat))}</td>
    <td class="money">${money(p.price)}</td>
    <td class="muted">${p.old > p.price ? money(p.old) : '—'}</td>
    <td><span class="pill ${p.stock <= 3 ? 'bad' : p.stock <= 5 ? 'warn' : 'ok'}">${p.stock}</span></td>
    <td>${p.featured ? '★' : '—'}</td>
    <td style="white-space:nowrap">
      <button class="iact ed" onclick="Quick.editProduct('${esc(p.id)}')">تعديل</button>
      <button class="iact del" onclick="Quick.delProduct('${esc(p.id)}')">حذف</button>
      <a class="iact" href="product.html?id=${encodeURIComponent(p.id)}" target="_blank">معاينة</a>
    </td></tr>`;
}
function filterProducts() {
  const q = el('pq').value.trim();
  document.querySelectorAll('#ptbody tr').forEach(tr => { tr.style.display = tr.dataset.name.includes(q) ? '' : 'none'; });
}

function productForm(p) {
  const cats = DB.categories();
  return `
    <div class="f2">
      <div class="field"><label>اسم المنتج (عربي) *</label><input id="m-name" value="${esc(p.name || '')}"></div>
      <div class="field"><label>الاسم بالإنجليزي</label><input id="m-nameEn" value="${esc(p.nameEn || '')}"></div>
    </div>
    <div class="f2">
      <div class="field"><label>القسم</label><select id="m-cat">${cats.map(c => `<option value="${c.id}" ${c.id === p.cat ? 'selected' : ''}>${esc(c.ar)}</option>`).join('')}</select></div>
      <div class="field"><label>المخزون (قطع)</label><input id="m-stock" type="number" min="0" value="${p.stock != null ? p.stock : 10}"></div>
    </div>
    <div class="f2">
      <div class="field"><label>السعر (ج.م) *</label><input id="m-price" type="number" min="0" value="${p.price || ''}"></div>
      <div class="field"><label>السعر قبل الخصم</label><input id="m-old" type="number" min="0" value="${p.old || ''}"><div class="hint">لو أكبر من السعر هيظهر مشطوب كخصم</div></div>
    </div>
    <div class="field"><label>صورة المنتج</label>
      <div style="display:flex;gap:10px;align-items:center">
        <img class="imgprev" id="m-prev" src="${esc(p.img || 'assets/img/logo.png')}">
        <div style="flex:1">
          <input id="m-img" value="${esc(p.img || '')}" placeholder="assets/img/z1.jpg أو رابط صورة">
          <input type="file" accept="image/*" id="m-file" style="margin-top:6px;font-size:12px">
        </div>
      </div>
    </div>
    <div class="field"><label>الوصف</label><textarea id="m-desc" rows="3">${esc(p.desc || '')}</textarea></div>
    <label class="sw"><input type="checkbox" id="m-featured" ${p.featured ? 'checked' : ''}> يظهر في "الأكثر مبيعًا" بالصفحة الرئيسية</label>`;
}

const Quick = {
  addProduct() {
    openModal('إضافة منتج جديد', productForm({ cat: (DB.categories()[0] || {}).id, stock: 10, featured: 1 }), () => {
      const name = el('m-name').value.trim(), price = Number(el('m-price').value);
      if (!name || !price) { toast('الاسم والسعر مطلوبين'); return false; }
      const prods = DB.products();
      const p = {
        id: 'p' + Date.now().toString(36), name,
        nameEn: el('m-nameEn').value.trim(), cat: el('m-cat').value,
        price, old: Number(el('m-old').value) || 0,
        img: el('m-img').value.trim() || 'assets/img/logo.png',
        stock: Number(el('m-stock').value) || 0,
        desc: el('m-desc').value.trim(), featured: el('m-featured').checked ? 1 : 0,
        sold: 0, rate: 4.6
      };
      prods.unshift(p); DB.setProducts(prods);
      toast('تم إضافة المنتج — ظاهر في المتجر الآن');
      route();
    });
    wireImagePicker();
  },
  editProduct(id) {
    const p = getProduct(id); if (!p) return;
    openModal('تعديل: ' + p.name, productForm(p), () => {
      const prods = DB.products();
      const row = prods.find(x => x.id === id);
      row.name = el('m-name').value.trim();
      row.nameEn = el('m-nameEn').value.trim();
      row.cat = el('m-cat').value;
      row.price = Number(el('m-price').value) || 0;
      row.old = Number(el('m-old').value) || 0;
      row.stock = Number(el('m-stock').value) || 0;
      row.img = el('m-img').value.trim() || row.img;
      row.desc = el('m-desc').value.trim();
      row.featured = el('m-featured').checked ? 1 : 0;
      DB.setProducts(prods); toast('تم حفظ التعديلات'); route();
    });
    wireImagePicker();
  },
  delProduct(id) {
    const p = getProduct(id);
    if (!confirm('متأكد إنك عايز تحذف "' + p.name + '"؟')) return;
    DB.setProducts(DB.products().filter(x => x.id !== id));
    toast('تم حذف المنتج'); route();
  },
  addCategory() {
    openModal('إضافة قسم', catForm({}), () => {
      const ar = el('c-ar').value.trim(); if (!ar) { toast('اسم القسم مطلوب'); return false; }
      const cats = DB.categories();
      cats.push({ id: 'c' + Date.now().toString(36), ar, en: el('c-en').value.trim(), img: el('c-img').value.trim() || 'assets/img/logo.png' });
      DB.setCategories(cats); toast('تم إضافة القسم'); route();
    });
    wireCatPicker();
  },
  editCategory(id) {
    const c = DB.categories().find(x => x.id === id); if (!c) return;
    openModal('تعديل القسم: ' + c.ar, catForm(c), () => {
      const cats = DB.categories(); const row = cats.find(x => x.id === id);
      row.ar = el('c-ar').value.trim(); row.en = el('c-en').value.trim();
      row.img = el('c-img').value.trim() || row.img;
      DB.setCategories(cats); toast('تم حفظ القسم'); route();
    });
    wireCatPicker();
  },
  delCategory(id) {
    if (DB.products().some(p => p.cat === id)) { toast('فيه منتجات في القسم ده — انقلها الأول'); return; }
    if (!confirm('حذف القسم؟')) return;
    DB.setCategories(DB.categories().filter(c => c.id !== id)); toast('تم حذف القسم'); route();
  }
};

function catForm(c) {
  return `
    <div class="field"><label>اسم القسم (عربي) *</label><input id="c-ar" value="${esc(c.ar || '')}"></div>
    <div class="field"><label>الاسم بالإنجليزي</label><input id="c-en" value="${esc(c.en || '')}"></div>
    <div class="field"><label>صورة القسم</label>
      <div style="display:flex;gap:10px;align-items:center">
        <img class="imgprev" id="c-prev" src="${esc(c.img || 'assets/img/logo.png')}">
        <div style="flex:1"><input id="c-img" value="${esc(c.img || '')}" placeholder="assets/img/z4.jpg">
        <input type="file" accept="image/*" id="c-file" style="margin-top:6px;font-size:12px"></div>
      </div>
    </div>`;
}

function wireImagePicker() {
  const f = el('m-file'); if (!f) return;
  f.onchange = () => {
    if (!f.files[0]) return;
    compressImage(f.files[0], url => { el('m-img').value = url; el('m-prev').src = url; toast('تم تحميل الصورة'); });
  };
}
function wireCatPicker() {
  const f = el('c-file'); if (!f) return;
  f.onchange = () => {
    if (!f.files[0]) return;
    compressImage(f.files[0], url => { el('c-img').value = url; el('c-prev').src = url; toast('تم تحميل الصورة'); });
  };
}

/* ---------- categories ---------- */
function viewCategories() {
  const cats = DB.categories();
  el('view').innerHTML = `
    <div class="dcard">
      <div class="dcard-h"><h3>الأقسام (${cats.length})</h3><div class="acts"><button class="btn btn-red btn-sm" onclick="Quick.addCategory()">+ إضافة قسم</button></div></div>
      <table class="dt"><thead><tr><th></th><th>القسم</th><th>English</th><th>عدد المنتجات</th><th>إجراءات</th></tr></thead><tbody>
        ${cats.map(c => `<tr>
          <td><img class="thumb" src="${esc(c.img)}"></td>
          <td><b>${esc(c.ar)}</b></td>
          <td class="muted">${esc(c.en || '')}</td>
          <td>${DB.products().filter(p => p.cat === c.id).length}</td>
          <td style="white-space:nowrap"><button class="iact ed" onclick="Quick.editCategory('${esc(c.id)}')">تعديل</button>
          <button class="iact del" onclick="Quick.delCategory('${esc(c.id)}')">حذف</button></td>
        </tr>`).join('')}
      </tbody></table>
    </div>`;
}

/* ---------- orders ---------- */
function viewOrders() {
  const all = DB.orders();
  const list = orderFilter === 'all' ? all : all.filter(o => o.status === orderFilter);
  const tabs = [['all', 'كل الطلبات'], ...Object.entries(STATUS).map(([k, v]) => [k, v.ar])];
  el('view').innerHTML = `
    <div class="dcard">
      <div class="stabs">${tabs.map(([k, t]) => `<button class="${orderFilter === k ? 'on' : ''}" onclick="setOrderFilter('${k}')">${t} (${k === 'all' ? all.length : all.filter(o => o.status === k).length})</button>`).join('')}</div>
      ${list.length ? `<table class="dt"><thead><tr><th>رقم الطلب</th><th>العميل</th><th>التليفون</th><th>المحافظة</th><th>الإجمالي</th><th>الحالة</th><th>التاريخ</th><th></th></tr></thead><tbody>
        ${list.map(o => `<tr>
          <td><b>${esc(o.number)}</b></td>
          <td>${esc(o.customer.name)}</td>
          <td class="muted" dir="ltr">${esc(o.customer.phone)}</td>
          <td>${esc(o.customer.govName)}</td>
          <td class="money">${money(o.total)}</td>
          <td><select onchange="setOrderStatus('${esc(o.id)}',this.value)" style="padding:4px 6px;border:1px solid #e7e7e7;border-radius:6px;font-size:12px">
            ${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v.ar}</option>`).join('')}
          </select></td>
          <td class="muted" style="font-size:11.5px">${dateShort(o.date)}</td>
          <td><button class="iact ed" onclick="viewOrder('${esc(o.id)}')">تفاصيل</button></td>
        </tr>`).join('')}
      </tbody></table>` : `<div class="dcard-b empty" style="padding:30px"><div class="ic">🧾</div>مفيش طلبات في الحالة دي.</div>`}
    </div>`;
}
function setOrderFilter(k) { orderFilter = k; viewOrders(); }
function setOrderStatus(id, s) {
  const orders = DB.orders(); const o = orders.find(x => x.id === id);
  if (!o) return; o.status = s; DB.setOrders(orders); toast('تم تحديث حالة الطلب إلى ' + STATUS[s].ar);
}
function viewOrder(id) {
  const o = DB.orders().find(x => x.id === id); if (!o) return;
  openModal('طلب ' + o.number, `
    <div class="f2" style="margin-bottom:10px">
      <div><div class="muted" style="font-size:11.5px">العميل</div><b>${esc(o.customer.name)}</b></div>
      <div><div class="muted" style="font-size:11.5px">التليفون</div><b dir="ltr">${esc(o.customer.phone)}</b></div>
      <div><div class="muted" style="font-size:11.5px">المحافظة</div><b>${esc(o.customer.govName)}</b></div>
      <div><div class="muted" style="font-size:11.5px">مدة التوصيل</div><b>${esc(o.eta || '')}</b></div>
    </div>
    <div class="muted" style="font-size:11.5px">العنوان</div>
    <div style="font-size:13px;margin-bottom:10px">${esc(o.customer.address)}</div>
    ${o.customer.notes ? `<div class="muted" style="font-size:11.5px">ملاحظات</div><div style="font-size:13px;margin-bottom:10px">${esc(o.customer.notes)}</div>` : ''}
    <table class="dt"><thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>
      ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${money(i.price)}</td><td class="money">${money(i.price * i.qty)}</td></tr>`).join('')}
      <tr><td colspan="3">الشحن</td><td class="money">${o.shipping ? money(o.shipping) : 'مجاني'}</td></tr>
      <tr><td colspan="3"><b>الإجمالي</b></td><td class="money" style="color:#c8102e">${money(o.total)}</td></tr>
    </tbody></table>`, () => {});
  el('modal-save').textContent = 'إغلاق';
  el('modal-save').onclick = closeModal;
}

/* ---------- shipping ---------- */
function viewShipping() {
  const sh = DB.shipping();
  const rows = Object.entries(sh.gov).map(([k, g]) => `
    <tr><td><b>${esc(g.name)}</b></td>
      <td><input data-fee="${k}" type="number" min="0" value="${g.fee}" style="width:90px;padding:5px 8px;border:1px solid #e7e7e7;border-radius:6px"></td>
      <td><input data-eta="${k}" value="${esc(g.eta)}" style="width:150px;padding:5px 8px;border:1px solid #e7e7e7;border-radius:6px"></td>
      <td class="muted">${money(sh.gov[k].fee)}</td></tr>`).join('');
  el('view').innerHTML = `
    <div class="dcard">
      <div class="dcard-h"><h3>مصاريف الشحن حسب المحافظة (27 محافظة)</h3>
        <div class="acts"><button class="btn btn-ghost btn-sm" onclick="resetShipping()">استعادة الافتراضي</button>
        <button class="btn btn-red btn-sm" onclick="saveShipping()">حفظ التعديلات</button></div></div>
      <div class="dcard-b" style="padding-bottom:0">
        <div class="f2">
          <div class="field"><label>مصاريف الشحن الافتراضية (لأي محافظة مش محددة)</label><input id="def-fee" type="number" min="0" value="${sh.defaultFee}"></div>
          <div class="field"><label>الشحن المجاني فوق</label><input value="3,000 ج.م" disabled></div>
        </div>
      </div>
      <table class="dt"><thead><tr><th>المحافظة</th><th>مصاريف الشحن (ج.م)</th><th>مدة التوصيل</th><th>المعاينة</th></tr></thead><tbody>${rows}</tbody></table>
    </div>`;
}
function saveShipping() {
  const sh = DB.shipping();
  sh.defaultFee = Number(el('def-fee').value) || 0;
  Object.keys(sh.gov).forEach(k => {
    const fee = document.querySelector(`[data-fee="${k}"]`), eta = document.querySelector(`[data-eta="${k}"]`);
    if (fee) sh.gov[k].fee = Number(fee.value) || 0;
    if (eta) sh.gov[k].eta = eta.value.trim();
  });
  DB.setShipping(sh); toast('تم حفظ مصاريف الشحن'); viewShipping();
}
function resetShipping() {
  if (!confirm('استعادة مصاريف الشحن الافتراضية؟')) return;
  DB.setShipping(JSON.parse(JSON.stringify(DEFAULT_SHIPPING))); toast('تم الاستعادة'); viewShipping();
}

/* ---------- settings ---------- */
function viewSettings() {
  const s = DB.settings(), b = s.brand;
  el('view').innerHTML = `
    <div class="dcard">
      <div class="dcard-h"><h3>بيانات المتجر</h3></div>
      <div class="dcard-b">
        <div class="f2">
          <div class="field"><label>اسم البراند (عربي)</label><input id="s-ar" value="${esc(b.ar)}"></div>
          <div class="field"><label>اسم البراند (English)</label><input id="s-en" value="${esc(b.en)}" dir="ltr"></div>
          <div class="field"><label>تليفون</label><input id="s-phone" value="${esc(b.phone)}"></div>
          <div class="field"><label>واتساب (بكود الدولة)</label><input id="s-wa" value="${esc(b.whatsapp)}" dir="ltr"></div>
          <div class="field"><label>إيميل</label><input id="s-mail" value="${esc(b.email)}" dir="ltr"></div>
          <div class="field"><label>العنوان</label><input id="s-addr" value="${esc(b.address)}"></div>
        </div>
        <div class="field"><label>سطر تعريفي قصير</label><input id="s-tag" value="${esc(b.tagline || '')}"></div>
        <div class="field"><label>لوجو (مسار أو رابط)</label>
          <div style="display:flex;gap:10px;align-items:center"><img class="imgprev" id="s-logo-prev" src="${esc(b.logo)}">
          <div style="flex:1"><input id="s-logo" value="${esc(b.logo)}"><input type="file" id="s-logo-file" accept="image/*" style="margin-top:6px;font-size:12px"></div></div>
        </div>
        <button class="btn btn-red btn-sm" onclick="saveSettings()">حفظ الإعدادات</button>
      </div>
    </div>

    <div class="dcard">
      <div class="dcard-h"><h3>سلايدر الصفحة الرئيسية (${(s.banners || []).length} بانر)</h3></div>
      <div class="dcard-b">
        ${(s.banners || []).map((bn, i) => `
          <div style="border:1px solid #e7e7e7;border-radius:9px;padding:11px;margin-bottom:10px">
            <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">
              <img class="thumb" src="${esc(bn.img)}" style="width:56px;height:56px;object-fit:cover;border-radius:6px">
              <b style="font-size:13px">بانر ${i + 1}</b>
            </div>
            <div class="f2">
              <div class="field"><label>عنوان صغير</label><input data-bn="${i}" data-f="kicker" value="${esc(bn.kicker)}"></div>
              <div class="field"><label>العنوان الرئيسي</label><input data-bn="${i}" data-f="title" value="${esc(bn.title)}"></div>
              <div class="field"><label>السطر التوضيحي</label><input data-bn="${i}" data-f="sub" value="${esc(bn.sub)}"></div>
              <div class="field"><label>اللينك</label><input data-bn="${i}" data-f="link" value="${esc(bn.link)}" dir="ltr"></div>
              <div class="field"><label>نص الزر</label><input data-bn="${i}" data-f="cta" value="${esc(bn.cta || '')}"></div>
              <div class="field"><label>الصورة</label><input data-bn="${i}" data-f="img" value="${esc(bn.img)}"></div>
            </div>
          </div>`).join('')}
        <button class="btn btn-red btn-sm" onclick="saveBanners()">حفظ البانرات</button>
      </div>
    </div>

    <div class="dcard">
      <div class="dcard-h"><h3>البيانات والنسخ الاحتياطي</h3></div>
      <div class="dcard-b">
        <p class="muted" style="font-size:12.5px;margin-top:0">كل البيانات محفوظة في متصفحك (localStorage). استخدم التصدير لو عايز تحتفظ بنسخة، أو الاستيراد لاستعادتها.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" onclick="exportData()">⬇ تصدير البيانات (JSON)</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer">⬆ استيراد بيانات<input type="file" accept="application/json" id="imp-file" style="display:none"></label>
          <button class="btn btn-ghost btn-sm" style="color:#b3261e;border-color:#f3c6c3" onclick="resetAll()">🗑 إعادة ضبط كل البيانات</button>
        </div>
      </div>
    </div>`;
  const lf = el('s-logo-file');
  lf.onchange = () => { if (lf.files[0]) compressImage(lf.files[0], u => { el('s-logo').value = u; el('s-logo-prev').src = u; }); };
  el('imp-file').onchange = importData;
}
function saveSettings() {
  const s = DB.settings();
  s.brand = {
    ar: el('s-ar').value.trim(), en: el('s-en').value.trim(),
    phone: el('s-phone').value.trim(), whatsapp: el('s-wa').value.trim(),
    email: el('s-mail').value.trim(), address: el('s-addr').value.trim(),
    tagline: el('s-tag').value.trim(), logo: el('s-logo').value.trim() || 'assets/img/logo.png'
  };
  DB.setSettings(s); toast('تم حفظ الإعدادات — ظاهرة في المتجر'); viewSettings();
}
function saveBanners() {
  const s = DB.settings();
  s.banners.forEach((bn, i) => {
    ['kicker', 'title', 'sub', 'link', 'cta', 'img'].forEach(f => {
      const inp = document.querySelector(`[data-bn="${i}"][data-f="${f}"]`);
      if (inp) bn[f] = inp.value.trim();
    });
  });
  DB.setSettings(s); toast('تم حفظ البانرات'); viewSettings();
}
function exportData() {
  const dump = { products: DB.products(), categories: DB.categories(), orders: DB.orders(), shipping: DB.shipping(), settings: DB.settings() };
  const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'zanussi-eldahan-data.json'; a.click();
  toast('تم تصدير البيانات');
}
function importData(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (d.products) DB.setProducts(d.products);
      if (d.categories) DB.setCategories(d.categories);
      if (d.orders) DB.setOrders(d.orders);
      if (d.shipping) DB.setShipping(d.shipping);
      if (d.settings) DB.setSettings(d.settings);
      toast('تم استيراد البيانات'); route();
    } catch (err) { toast('الملف غير صالح'); }
  };
  r.readAsText(f);
}
function resetAll() {
  if (!confirm('هتتمسح كل البيانات وترجع للوضع الافتراضي. متأكد؟')) return;
  DB.resetAll(); toast('تم إعادة الضبط'); location.hash = '#overview'; route();
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const b = DB.settings().brand;
  el('sb-ar').textContent = b.ar;
  document.querySelectorAll('.side nav a').forEach(a => a.addEventListener('click', () => setTimeout(route, 10)));
  window.addEventListener('hashchange', route);
  route();
});
