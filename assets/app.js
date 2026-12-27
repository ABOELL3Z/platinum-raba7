(function () {
  var products = prLoad();
  var activeCat = 'الكل';
  var term = '';
  var cart = [];

  var grid = document.getElementById('grid');
  var chips = document.getElementById('chips');
  var searchInput = document.getElementById('search');
  var cartCount = document.getElementById('cartCount');
  var drawer = document.getElementById('drawer');
  var drawerBody = document.getElementById('drawerBody');
  var drawerTotal = document.getElementById('drawerTotal');
  var modal = document.getElementById('modal');
  var modalBody = document.getElementById('modalBody');
  var dealRail = document.getElementById('dealRail');

  /* ---------- slider ---------- */
  var track = document.getElementById('track');
  var slides = track ? track.children.length : 0;
  var idx = 0;
  var timer = null;
  var dots = document.getElementById('dots');

  function go(i) {
    if (!slides) return;
    idx = (i + slides) % slides;
    track.style.transform = 'translateX(' + (idx * 100) + '%)';
    Array.prototype.forEach.call(dots.children, function (d, k) {
      d.classList.toggle('on', k === idx);
    });
  }

  function autoplay() {
    clearInterval(timer);
    timer = setInterval(function () { go(idx + 1); }, 6000);
  }

  if (slides) {
    for (var i = 0; i < slides; i++) {
      var b = document.createElement('button');
      b.className = 'dot' + (i === 0 ? ' on' : '');
      b.setAttribute('aria-label', 'شريحة ' + (i + 1));
      b.addEventListener('click', function (n) { return function () { go(n); autoplay(); }; }(i));
      dots.appendChild(b);
    }
    document.getElementById('nextBtn').addEventListener('click', function () { go(idx + 1); autoplay(); });
    document.getElementById('prevBtn').addEventListener('click', function () { go(idx - 1); autoplay(); });
    var sliderEl = document.getElementById('slider');
    sliderEl.addEventListener('mouseenter', function () { clearInterval(timer); });
    sliderEl.addEventListener('mouseleave', autoplay);
    go(0);
    autoplay();
  }

  /* ---------- helpers ---------- */
  function discount(p) {
    if (!p.old || p.old <= p.price) return 0;
    return Math.round((1 - p.price / p.old) * 100);
  }

  function visible() {
    return products.filter(function (p) {
      var okCat = activeCat === 'الكل' || p.cat === activeCat;
      var okTerm = !term || (p.name + ' ' + p.cat + ' ' + (p.desc || '')).toLowerCase().indexOf(term) > -1;
      return okCat && okTerm;
    });
  }

  function cardHTML(p) {
    var d = discount(p);
    return '<article class="card">' +
      '<div class="card-media" data-open="' + prEsc(p.id) + '">' +
        '<img src="' + prEsc(p.img) + '" alt="' + prEsc(p.name) + '" loading="lazy">' +
        (d ? '<span class="badge">-' + d + '%</span>' : '') +
        '<span class="badge cat">' + prEsc(p.cat) + '</span>' +
      '</div>' +
      '<div class="card-body">' +
        '<h3><a href="#" data-open="' + prEsc(p.id) + '">' + prEsc(p.name) + '</a></h3>' +
        '<div class="price-row">' +
          '<span class="price">' + prMoney(p.price) + '</span>' +
          (p.old && p.old > p.price ? '<span class="was">' + prMoney(p.old) + '</span>' : '') +
        '</div>' +
        '<button class="add" data-add="' + prEsc(p.id) + '">أضف للسلة</button>' +
      '</div>' +
    '</article>';
  }

  function renderDeals() {
    if (!dealRail) return;
    var deals = products.filter(function (p) { return p.old && p.old > p.price; })
      .sort(function (a, b) { return discount(b) - discount(a); }).slice(0, 6);
    dealRail.innerHTML = deals.map(function (p) {
      return '<div class="deal-card">' +
        '<div data-open="' + prEsc(p.id) + '" style="cursor:pointer"><img src="' + prEsc(p.img) + '" alt="' + prEsc(p.name) + '" loading="lazy"></div>' +
        '<div class="deal-body">' +
          '<h4>' + prEsc(p.name) + '</h4>' +
          '<div class="deal-price"><b>' + prMoney(p.price) + '</b><s>' + prMoney(p.old) + '</s></div>' +
          '<button class="add" data-add="' + prEsc(p.id) + '">أضف للسلة</button>' +
        '</div>' +
      '</div>';
    }).join('') || '<p style="color:var(--muted);font-size:14px">مفيش عروض حاليًا.</p>';
  }

  function render() {
    var list = visible();
    grid.innerHTML = list.length
      ? list.map(cardHTML).join('')
      : '<div class="empty">مفيش منتجات بالاسم ده. جرّب كلمة تانية.</div>';
    var c = document.getElementById('resultCount');
    if (c) c.textContent = list.length;
  }

  function renderChips() {
    chips.innerHTML = PR_CATS.map(function (c) {
      return '<button class="chip' + (c === activeCat ? ' active' : '') + '" data-cat="' + prEsc(c) + '">' + prEsc(c) + '</button>';
    }).join('');
  }

  function openModal(id) {
    var p = products.find(function (x) { return x.id === id; });
    if (!p) return;
    var d = discount(p);
    modalBody.innerHTML =
      '<img src="' + prEsc(p.img) + '" alt="' + prEsc(p.name) + '">' +
      '<div class="modal-info">' +
        '<span class="tag-eyebrow">' + prEsc(p.cat) + '</span>' +
        '<h3>' + prEsc(p.name) + '</h3>' +
        '<div class="price-row"><span class="price">' + prMoney(p.price) + '</span>' +
          (p.old && p.old > p.price ? '<span class="was">' + prMoney(p.old) + '</span><span class="badge" style="position:static">-' + d + '%</span>' : '') + '</div>' +
        '<p class="desc">' + prEsc(p.desc || '') + '</p>' +
        '<div class="spec">' + (p.specs || []).map(function (s) { return '<span>' + prEsc(s) + '</span>'; }).join('') + '</div>' +
        '<button class="btn btn-primary" data-add="' + prEsc(p.id) + '" style="margin-top:4px;justify-content:center">أضف للسلة</button>' +
        '<p class="note">نسخة تجريبية — الطلب مش هيتنفذ ومفيش دفع.</p>' +
      '</div>';
    modal.classList.add('open');
  }

  function addToCart(id) {
    var p = products.find(function (x) { return x.id === id; });
    if (!p) return;
    var line = cart.find(function (c) { return c.id === id; });
    if (line) line.qty++;
    else cart.push({ id: id, qty: 1 });
    renderCart();
    toast('اتضاف للسلة: ' + p.name);
  }

  function renderCart() {
    var n = cart.reduce(function (s, c) { return s + c.qty; }, 0);
    cartCount.textContent = n;
    var total = 0;
    drawerBody.innerHTML = cart.length ? cart.map(function (c) {
      var p = products.find(function (x) { return x.id === c.id; });
      if (!p) return '';
      total += p.price * c.qty;
      return '<div class="cart-item">' +
        '<img src="' + prEsc(p.img) + '" alt="">' +
        '<div style="flex:1">' +
          '<div class="ci-name">' + prEsc(p.name) + '</div>' +
          '<div class="ci-meta">' +
            '<span class="qty"><button data-qty="-1" data-id="' + prEsc(p.id) + '">−</button><span>' + c.qty + '</span><button data-qty="1" data-id="' + prEsc(p.id) + '">+</button></span>' +
            '<span>' + prMoney(p.price * c.qty) + '</span>' +
          '</div>' +
          '<button class="ci-remove" data-remove="' + prEsc(p.id) + '">شيل من السلة</button>' +
        '</div>' +
      '</div>';
    }).join('') : '<p style="color:var(--muted);font-size:13.5px;padding:18px 0">السلة فاضية. اختار من المنتجات اللي فوق.</p>';
    drawerTotal.textContent = prMoney(total);
  }

  var toastTimer;
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  document.addEventListener('click', function (e) {
    var jump = e.target.closest('[data-jump]');
    if (jump) {
      e.preventDefault();
      activeCat = jump.getAttribute('data-jump');
      renderChips(); render();
      document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
      return;
    }

    var open = e.target.closest('[data-open]');
    if (open) { e.preventDefault(); openModal(open.getAttribute('data-open')); return; }

    var add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); addToCart(add.getAttribute('data-add')); return; }

    var cat = e.target.closest('[data-cat]');
    if (cat) { activeCat = cat.getAttribute('data-cat'); renderChips(); render(); return; }

    var qty = e.target.closest('[data-qty]');
    if (qty) {
      var id = qty.getAttribute('data-id');
      var delta = Number(qty.getAttribute('data-qty'));
      var line = cart.find(function (c) { return c.id === id; });
      if (line) { line.qty += delta; if (line.qty < 1) cart = cart.filter(function (c) { return c.id !== id; }); }
      renderCart();
      return;
    }

    var rm = e.target.closest('[data-remove]');
    if (rm) { cart = cart.filter(function (c) { return c.id !== rm.getAttribute('data-remove'); }); renderCart(); return; }

    if (e.target.closest('[data-close-modal]') || e.target.classList.contains('modal-back')) {
      modal.classList.remove('open');
    }
  });

  document.getElementById('cartBtn').addEventListener('click', function () { drawer.classList.add('open'); });
  document.getElementById('drawerClose').addEventListener('click', function () { drawer.classList.remove('open'); });

  document.getElementById('searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    term = searchInput.value.trim().toLowerCase();
    render();
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  });
  searchInput.addEventListener('input', function () {
    term = searchInput.value.trim().toLowerCase();
    render();
  });

  renderChips();
  renderDeals();
  render();
  renderCart();
})();
