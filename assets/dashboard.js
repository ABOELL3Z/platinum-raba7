(function () {
  var products = prLoad();
  var editingId = null;
  var pendingImg = null;
  var filterTerm = '';

  var rows = document.getElementById('rows');
  var form = document.getElementById('productForm');
  var fName = document.getElementById('fName');
  var fCat = document.getElementById('fCat');
  var fPrice = document.getElementById('fPrice');
  var fOld = document.getElementById('fOld');
  var fDesc = document.getElementById('fDesc');
  var fImg = document.getElementById('fImg');
  var fImgUrl = document.getElementById('fImgUrl');
  var thumb = document.getElementById('thumb');
  var formTitle = document.getElementById('formTitle');
  var modePill = document.getElementById('modePill');
  var submitBtn = document.getElementById('submitBtn');
  var cancelEdit = document.getElementById('cancelEdit');
  var toastEl = document.getElementById('toast');
  var tableSearch = document.getElementById('tableSearch');
  var toastTimer;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  function catOptions(selected) {
    var cats = PR_CATS.filter(function (c) { return c !== 'الكل'; });
    products.forEach(function (p) { if (p.cat && cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    return cats.map(function (c) {
      return '<option' + (c === selected ? ' selected' : '') + '>' + prEsc(c) + '</option>';
    }).join('');
  }

  function listed() {
    if (!filterTerm) return products;
    return products.filter(function (p) {
      return (p.name + ' ' + p.cat).toLowerCase().indexOf(filterTerm) > -1;
    });
  }

  function render() {
    document.getElementById('statCount').textContent = products.length;
    var avg = products.length ? Math.round(products.reduce(function (s, p) { return s + Number(p.price || 0); }, 0) / products.length) : 0;
    document.getElementById('statAvg').textContent = avg.toLocaleString('en-US');
    var cats = {};
    products.forEach(function (p) { cats[p.cat] = 1; });
    document.getElementById('statCats').textContent = Object.keys(cats).length;
    document.getElementById('statDeals').textContent = products.filter(function (p) { return p.old && p.old > p.price; }).length;
    document.getElementById('tableCount').textContent = products.length;

    var list = listed();
    rows.innerHTML = list.length ? list.map(function (p) {
      return '<tr>' +
        '<td><img src="' + prEsc(p.img) + '" alt=""></td>' +
        '<td style="font-weight:600">' + prEsc(p.name) + '</td>' +
        '<td><span class="pill">' + prEsc(p.cat) + '</span></td>' +
        '<td style="font-weight:700">' + prMoney(p.price) + '</td>' +
        '<td style="color:var(--muted)">' + (p.old ? prMoney(p.old) : '—') + '</td>' +
        '<td><div class="t-actions">' +
          '<button class="mini" data-edit="' + prEsc(p.id) + '">تعديل</button>' +
          '<button class="mini del" data-del="' + prEsc(p.id) + '">حذف</button>' +
        '</div></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px">مفيش منتجات مطابقة.</td></tr>';
  }

  function resetForm() {
    editingId = null;
    pendingImg = null;
    form.reset();
    fImgUrl.value = '';
    thumb.style.display = 'none';
    thumb.removeAttribute('src');
    formTitle.textContent = 'إضافة منتج';
    modePill.textContent = 'جديد';
    submitBtn.textContent = 'أضف المنتج';
    cancelEdit.style.display = 'none';
    fCat.innerHTML = catOptions(null);
  }

  function shrink(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900, w = img.width, h = img.height;
        if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        var canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { toast('مش قادر أقرا الصورة دي'); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  fImg.addEventListener('change', function () {
    var file = fImg.files && fImg.files[0];
    if (!file) return;
    shrink(file, function (dataUrl) {
      pendingImg = dataUrl;
      thumb.src = dataUrl;
      thumb.style.display = 'block';
    });
  });

  fImgUrl.addEventListener('input', function () {
    var v = fImgUrl.value.trim();
    if (v) { pendingImg = v; thumb.src = v; thumb.style.display = 'block'; }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var item = {
      id: editingId || 'p' + Date.now(),
      name: fName.value.trim(),
      cat: fCat.value,
      price: Number(fPrice.value) || 0,
      old: fOld.value ? Number(fOld.value) : null,
      desc: fDesc.value.trim(),
      specs: [],
      img: pendingImg || 'assets/img/p1s.jpg'
    };
    if (!item.name || !item.price) { toast('اكتب اسم وسعر المنتج'); return; }

    if (editingId) {
      var i = products.findIndex(function (p) { return p.id === editingId; });
      if (i > -1) { item.specs = products[i].specs || []; products[i] = item; }
      toast('اتعدل: ' + item.name);
    } else {
      products.unshift(item);
      toast('اتضاف للمتجر: ' + item.name);
    }
    prSave(products);
    render();
    resetForm();
  });

  cancelEdit.addEventListener('click', resetForm);

  tableSearch.addEventListener('input', function () {
    filterTerm = tableSearch.value.trim().toLowerCase();
    render();
  });

  rows.addEventListener('click', function (e) {
    var ed = e.target.closest('[data-edit]');
    if (ed) {
      var p = products.find(function (x) { return x.id === ed.getAttribute('data-edit'); });
      if (!p) return;
      editingId = p.id;
      pendingImg = null;
      fName.value = p.name;
      fCat.innerHTML = catOptions(p.cat);
      fPrice.value = p.price;
      fOld.value = p.old || '';
      fDesc.value = p.desc || '';
      fImgUrl.value = '';
      thumb.src = p.img;
      thumb.style.display = 'block';
      formTitle.textContent = 'تعديل منتج';
      modePill.textContent = 'تعديل';
      submitBtn.textContent = 'احفظ التعديل';
      cancelEdit.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    var del = e.target.closest('[data-del]');
    if (del) {
      var id = del.getAttribute('data-del');
      var prod = products.find(function (x) { return x.id === id; });
      if (!prod) return;
      if (!confirm('تحذف "' + prod.name + '" من المتجر؟')) return;
      products = products.filter(function (x) { return x.id !== id; });
      prSave(products);
      render();
      if (editingId === id) resetForm();
      toast('اتحذف من المتجر');
    }
  });

  document.getElementById('resetBtn').addEventListener('click', function () {
    if (!confirm('ترجع كل المنتجات زي الأصل؟ أي حاجة ضفتها هتتشال.')) return;
    prReset();
    products = prLoad();
    render();
    resetForm();
    toast('رجعت المنتجات الأصلية');
  });

  fCat.innerHTML = catOptions(null);
  render();
})();
