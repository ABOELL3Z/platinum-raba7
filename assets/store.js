/* بيانات المتجر — النسخة التجريبية */
const PR_KEY = 'pr_products_v1';

const PR_SEED = [
  {
    id: 'p1',
    name: 'طقم حلل استانلس ٧ قطع',
    cat: 'حلل استانلس',
    price: 4250,
    old: 4900,
    img: 'assets/img/p1s.jpg',
    desc: 'سبع قطع استانلس بغطيان محكمة وإيد معزولة، مقاسات من ١٦ لـ ٢٨ سم. مناسبة للاستخدام اليومي والمناسبات.',
    specs: ['٧ قطع', 'استانلس 18/10', 'غطيان استانلس']
  },
  {
    id: 'p2',
    name: 'طقم حلل استانلس ٣ قطع',
    cat: 'حلل استانلس',
    price: 2150,
    old: 2600,
    img: 'assets/img/p2s.jpg',
    desc: 'تلات حلل بقواعد تقيلة وغطيان شفافة، قاعدة مضغوطة بتوزع الحرارة على السطح كله.',
    specs: ['٣ قطع', 'قاعدة مضغوطة', 'غطاء شفاف']
  },
  {
    id: 'p3',
    name: 'طقم ألومنيوم الدهان ١٠ قطع',
    cat: 'ألومنيوم',
    price: 1890,
    old: 2300,
    img: 'assets/img/p3s.jpg',
    desc: 'طقم ألومنيوم خفيف على الإيد، عشر قطع بمقاسات مختلفة مع أغطية، مغلف قطعة قطعة.',
    specs: ['١٠ قطع', 'ألومنيوم', 'أغطية مع كل قطعة']
  },
  {
    id: 'p4',
    name: 'صينية ألومنيوم مستديرة ٤٠ سم',
    cat: 'صواني',
    price: 320,
    old: 400,
    img: 'assets/img/p4s.jpg',
    desc: 'صينية مستديرة بحرف مرفوع شوية، تنفع للفرن وللتقديم على السفرة.',
    specs: ['٤٠ سم', 'ألومنيوم', 'حرف مرفوع']
  },
  {
    id: 'p5',
    name: 'زبدية استانلس عميقة',
    cat: 'حلل استانلس',
    price: 185,
    old: null,
    img: 'assets/img/p5s.jpg',
    desc: 'زبدية عميقة استانلس بحرف لفة، للخلط والعجن وتقديم السلطات.',
    specs: ['قطعة واحدة', 'استانلس', 'حرف لفة']
  },
  {
    id: 'p6',
    name: 'صينية ألومنيوم ٤٥ سم',
    cat: 'صواني',
    price: 295,
    old: null,
    img: 'assets/img/p6s.jpg',
    desc: 'صينية كبيرة ٤٥ سم بسماكة محترمة، مش بتلتوي مع الحرارة العالية.',
    specs: ['٤٥ سم', 'ألومنيوم', 'سماكة عالية']
  },
  {
    id: 'p7',
    name: 'طاسة استانلس ٢٤ سم',
    cat: 'حلل استانلس',
    price: 240,
    old: 290,
    img: 'assets/img/p7s.jpg',
    desc: 'طاسة واسعة ٢٤ سم بقاعدة مزدوجة، تنفع على البوتاجاز والفرن.',
    specs: ['٢٤ سم', 'قاعدة مزدوجة', 'استانلس']
  }
];

const PR_CATS = ['الكل', 'حلل استانلس', 'ألومنيوم', 'صواني'];

function prLoad() {
  try {
    const raw = localStorage.getItem(PR_KEY);
    if (!raw) return PR_SEED.slice();
    const data = JSON.parse(raw);
    if (!Array.isArray(data) || !data.length) return PR_SEED.slice();
    return data;
  } catch (e) {
    return PR_SEED.slice();
  }
}

function prSave(list) {
  localStorage.setItem(PR_KEY, JSON.stringify(list));
}

function prReset() {
  localStorage.removeItem(PR_KEY);
}

function prMoney(n) {
  return Number(n || 0).toLocaleString('en-US') + ' ج.م';
}

function prEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
