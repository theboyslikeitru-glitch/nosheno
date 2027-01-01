(function () {
  'use strict';

  /* ============================================================
     Constants & reference data
     ============================================================ */

  var STORAGE_KEY = 'nosheno_market_v1';
  var ACCOUNT_INDEX_KEY = 'nosheno_accounts_v1';
  var ACCOUNT_STATE_PREFIX = 'nosheno_account_state_v1_';
  var RUB_RATE = 86.04;
  var MIN_FILTER_PRICE_RUB = 350;
  var MAX_FILTER_PRICE_RUB = 99000;
  var PAGE_SIZE = 50;
  var EXTRA_PRICES = { perfume: 5, video: 3 };
  var PLATFORM_FEE = 0.10;
  var MAX_LOT_PRICE = 1000;
  var MIN_LOT_PRICE_RUB = 430;
  var MAX_LOT_PRICE_RUB = Math.round(MAX_LOT_PRICE * RUB_RATE);
  var stateNeedsSave = false;

  /* One shared list keeps the catalog filters and the publish form in sync. */
  var CATEGORIES = [
    { id: 'panties', label: 'Трусики', subs: ['Слипы', 'Бразильяна', 'Стринги', 'Танга'] },
    { id: 'bras', label: 'Бюстгальтеры и бралетты', subs: ['Кружевные', 'Балконет', 'Бралетт'] },
    { id: 'sets', label: 'Комплекты белья', subs: ['Комплекты'] },
    { id: 'tops', label: 'Топы и майки', subs: ['Кроп-топы', 'Бюстье', 'Майки'] },
    { id: 'bodysuits', label: 'Боди и корсеты', subs: ['Боди', 'Корсеты'] },
    { id: 'stockings', label: 'Чулки и колготки', subs: ['Чулки', 'Колготки'] },
    { id: 'socks', label: 'Носки и гольфы', subs: ['Носки', 'Гольфы'] },
    { id: 'swim', label: 'Купальники', subs: ['Раздельные', 'Слитные'] },
    { id: 'accessories', label: 'Аксессуары к белью', subs: ['Пояса для чулок', 'Подвязки', 'Съёмные бретели'], note: 'Пояса для чулок, подвязки, съёмные бретели' },
    { id: 'other', label: 'Другое', subs: ['Другое'] }
  ];
  var CATEGORY_IDS = {};
  CATEGORIES.forEach(function (c) { CATEGORY_IDS[c.id] = true; });
  var PUBLISH_CATEGORY_OPTIONS = CATEGORIES.map(function (c) {
    return { id: c.id, label: c.label, category: c.id, subcategory: c.subs[0], note: c.note || '' };
  });
  var PUBLISH_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  var PUBLISH_FOOT_SIZES = PUBLISH_SIZES.slice();
  /* One wear-time scale for the catalog card, filters, profile and publish form. */
  var WEAR_SCALE = [
    { id: '24h', label: 'до 24 часов' },
    { id: '1-2', label: '1–2 дня' },
    { id: '3-4', label: '3–4 дня' },
    { id: '5+', label: '5+ дней' }
  ];
  var WEAR_IDS = {};
  WEAR_SCALE.forEach(function (w) { WEAR_IDS[w.id] = true; });
  var WEAR_ALIASES = { '1-3': '24h', '3-6': '24h', '6-12': '24h', '12+': '24h', '5-6': '5+', '7+': '5+' };
  var PUBLISH_WEAR = WEAR_SCALE;
  var PUBLISH_AUCTION_DURATIONS = [24, 48, 72];
  var PUBLISH_DELIVERY = [
    { id: 'ready', label: 'Уже готова, отправлю за 1–2 дня' },
    { id: 'after', label: 'Надену после оплаты +3–5 дней' }
  ];
  var PROFILE_BANNER_FALLBACK = 'assets/products/black2.jpg';
  var PLACEHOLDER_LOT_IMAGE = 'assets/brand/placeholder-hanger.webp';
  var PLACEHOLDER_CHAT_IMAGE = 'assets/brand/placeholder-camera.webp';
  var AGE_GATE_KEY = 'nosheno_age_gate_v1';
  var TELEGRAM_SUPPORT_URL = 'https://t.me/nosheno_help_bot';
  var TELEGRAM_CHANNEL_URL = 'https://t.me/nosheno_official';

  /* One clear scent list shared by filters and the publish form. */
  var SCENTS = [
    { id: 'none', label: 'Без аромата' },
    { id: 'natural', label: 'Естественный' },
    { id: 'fruit', label: 'Фруктовый' },
    { id: 'floral', label: 'Цветочный' },
    { id: 'vanilla', label: 'Ванильный' },
    { id: 'perfume', label: 'Парфюм' },
    { id: 'other', label: 'Другой' }
  ];
  var SCENT_IDS = {};
  SCENTS.forEach(function (s) { SCENT_IDS[s.id] = true; });
  var SCENT_ALIASES = { sport: 'other', home: 'other' };
  var PUBLISH_SCENTS = SCENTS;

  /* One shared vocabulary for the catalog filters and the buyer-request options. */
  var SCENARIO_LABELS = { masturbation: 'Мастурбация', urinate: 'Обписанные' };
  var SCENARIO_FILTER_OPTIONS = [
    { id: 'masturbation', label: SCENARIO_LABELS.masturbation },
    { id: 'urinate', label: SCENARIO_LABELS.urinate }
  ];
  var SCENARIO_FILTER_IDS = {};
  SCENARIO_FILTER_OPTIONS.forEach(function (opt) { SCENARIO_FILTER_IDS[opt.id] = true; });

  var WEAR_FILTERS = WEAR_SCALE.concat([{ id: 'all', label: 'Любой' }]);

  var WEAR_LABELS = {};
  WEAR_SCALE.forEach(function (w) { WEAR_LABELS[w.id] = w.label; });
  var ORDER_WEAR = WEAR_SCALE;
  var ORDER_WEAR_LABELS = WEAR_LABELS;
  var SCENT_LABELS = {};
  SCENTS.forEach(function (s) { SCENT_LABELS[s.id] = s.label; });

  function canonicalWear(id) {
    var value = String(id || '');
    if (WEAR_IDS[value]) return value;
    return WEAR_ALIASES[value] || '1-2';
  }
  function wearLabel(id) {
    return WEAR_LABELS[canonicalWear(id)] || '—';
  }
  function canonicalScent(id) {
    var value = String(id || '');
    if (SCENT_IDS[value]) return value;
    return SCENT_ALIASES[value] || 'none';
  }
  function scentLabel(id) {
    return SCENT_LABELS[canonicalScent(id)] || '—';
  }
  var CATEGORY_LABELS = {};
  CATEGORIES.forEach(function (c) { CATEGORY_LABELS[c.id] = c.label; });

  function canonicalCategoryId(category, subcategory) {
    var id = String(category || '');
    var sub = String(subcategory || '').toLowerCase();
    if (id === 'set') return 'sets';
    if (id === 'bra') return 'bras';
    if (id === 'thongs') return 'panties';
    if (CATEGORY_IDS[id]) {
      if (id === 'stockings' && /нос|гольф/.test(sub)) return 'socks';
      return id;
    }
    if (id === 'lingerie') {
      if (/трус|стринг/.test(sub)) return 'panties';
      if (/боди/.test(sub)) return 'bodysuits';
      if (/топ|майк|бюстье/.test(sub)) return 'tops';
      if (/бюст|брал|балкон/.test(sub)) return 'bras';
      return 'sets';
    }
    if (id === 'erotic') {
      if (/боди|корсет|костюм/.test(sub)) return 'bodysuits';
      return 'sets';
    }
    return 'other';
  }

  function canonicalSubcategory(category, subcategory, custom) {
    var id = canonicalCategoryId(category, subcategory);
    if (id === 'other') return String(custom || (subcategory && subcategory !== 'Другое' ? subcategory : '') || 'Другое').slice(0, 40);
    var cat = CATEGORIES.filter(function (c) { return c.id === id; })[0];
    var sub = String(subcategory || '');
    if (cat && cat.subs.indexOf(sub) !== -1) return sub;
    return (cat && cat.subs[0]) || 'Другое';
  }

  var SELLERS = {
    luna: { id: 'luna', userId: 'luna', name: 'LunaShop', avatar: 'assets/avatars/luna.jpg', verified: true, rating: 5.0, reviews: 12, online: true, followers: 1840, welcome: 'Здравствуйте! На связи обычно с 10:00 до 22:00 по МСК. Помогу с размером, составом и доставкой; обсуждаю только заказ и бережно отношусь к границам.' },
    dark: { id: 'dark', userId: 'dark', name: 'DarkLace', avatar: 'assets/avatars/dark.jpg', verified: true, rating: 4.9, reviews: 34, online: true, followers: 2260 },
    kitty: { id: 'kitty', userId: 'kitty', name: 'KittyDream', avatar: 'assets/avatars/kitty.jpg', verified: true, rating: 4.9, reviews: 28, online: true, followers: 3120 },
    sweet: { id: 'sweet', userId: 'sweet', name: 'SweetLace', avatar: 'assets/avatars/sweet.jpg', verified: true, rating: 4.8, reviews: 19, online: false, followers: 940 },
    roses: { id: 'roses', userId: 'roses', name: 'RosesShop', avatar: 'assets/avatars/roses.jpg', verified: true, rating: 4.9, reviews: 41, online: true, followers: 2740 },
    ardor: { id: 'ardor', userId: 'ardor', name: 'ArdorStore', avatar: 'assets/avatars/ardor.jpg', verified: true, rating: 4.8, reviews: 23, online: false, followers: 1180 },
    mira: { id: 'mira', userId: 'mira', name: 'MiraLace', avatar: 'assets/avatars/violet.jpg', verified: true, rating: 5.0, reviews: 4, online: true, followers: 760 }
  };

  var DEMO_LOTS = [
    {
      id: 'demo-1',
      demo: true,
      title: 'Нежный комплект с бантиками',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'floral',
      wear: '1-3',
      price: 62,
      sellerId: 'luna',
      rating: 4.9,
      reviews: 342,
      images: ['assets/products/pink1.jpg', 'assets/products/pink1-zoom.jpg', 'assets/products/pink2.jpg'],
      videoCover: 'assets/9.webm',
      video: 'assets/9.webm',
      boosted: true,
      paidOptions: [
        { title: 'Видео-знакомство', price: 6, on: true },
        { title: 'Дополнительное фото', price: 4, on: true }
      ],
      tags: ['Премиум качество', 'Мягкий шёлк', 'Сексуальный дизайн'],
      description: 'Нежный розовый комплект с кружевными бантиками. Носился до 24 часов: лёгкий цветочный аромат, следы носки отсутствуют. Идеален для особых вечеров и фотосессий.\nВ комплект входят бюстгальтер и трусики. Отправка в анонимной непрозрачной упаковке.',
      options: { perfume: true, video: true },
      extras: ['masturbation', 'urinate'],
      createdAt: Date.now() - 1000 * 60 * 60 * 26
    },
    {
      id: 'demo-2',
      demo: true,
      title: 'Чёрный кружевной комплект',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'vanilla',
      wear: '3-6',
      price: 59,
      sellerId: 'dark',
      rating: 4.8,
      reviews: 127,
      images: ['assets/products/black1.jpg', 'assets/products/black1-zoom.jpg', 'assets/products/black2.jpg'],
      tags: ['Кружево', 'Ванильный аромат', 'Анонимная доставка'],
      description: 'Классический чёрный комплект из мягкого кружева. Носился до 24 часов, аромат ванили держится на ткани до 14 дней благодаря герметичной упаковке.\nСостояние отличное, все элементы целы. Готов к отправке в день заказа.',
      options: { perfume: true, video: true },
      extras: ['masturbation'],
      createdAt: Date.now() - 1000 * 60 * 60 * 52
    },
    {
      id: 'demo-3',
      demo: true,
      title: 'Милый комплект с розовыми бантиками',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'fruit',
      wear: '6-12',
      price: 54,
      sellerId: 'kitty',
      rating: 4.9,
      reviews: 201,
      images: ['assets/products/white1.jpg', 'assets/products/white1-zoom.jpg', 'assets/products/white2.jpg'],
      tags: ['Нежный образ', 'Фруктовый аромат', 'Кружево'],
      description: 'Воздушный белый комплект с бантиками и кружевными вставками. Носился 6–12 часов, лёгкий фруктовый аромат. В комплекте бюстгальтер и трусики.\nОтправляю в день оплаты, трек-код приходит в чат. Все детали на фото.',
      options: { perfume: true, video: false },
      extras: ['urinate'],
      createdAt: Date.now() - 1000 * 60 * 60 * 18
    },
    {
      id: 'demo-4',
      demo: true,
      title: 'Сексуальный комплект «Heart»',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'none',
      wear: '12+',
      price: 69,
      sellerId: 'roses',
      rating: 4.9,
      reviews: 176,
      images: ['assets/products/red1.jpg', 'assets/products/red1-zoom.jpg', 'assets/products/black1.jpg'],
      tags: ['Эксклюзив', 'Без запаха', 'Долгая носка'],
      description: 'Красный кружевной комплект «Heart» с акцентными вырезами. Носился до 24 часов, без парфюма — сохранил натуральный аромат тела.\nДля коллекционеров и ценителей деталей. Упаковываю в двойную непрозрачную упаковку.',
      options: { perfume: true, video: true },
      extras: ['masturbation', 'urinate'],
      createdAt: Date.now() - 1000 * 60 * 60 * 70
    },
    {
      id: 'demo-5',
      demo: true,
      title: 'Боди с подвязками',
      category: 'bodysuits',
      subcategory: 'Боди',
      scent: 'other',
      wear: '1-3',
      price: 74,
      sellerId: 'ardor',
      rating: 4.8,
      reviews: 93,
      images: ['assets/products/black2.jpg', 'assets/products/black2-zoom.jpg', 'assets/products/black1.jpg'],
      tags: ['Боди', 'Кружево', 'Премиум качество'],
      description: 'Чёрное кружевное боди с регулируемыми подвязками. Носилось 1–3 часа, лёгкий мускусный аромат. Размер M, регулируемые застёжки.\nПолный комплект, отправка в анонимной упаковке.',
      options: { perfume: true, video: true },
      extras: ['masturbation'],
      createdAt: Date.now() - 1000 * 60 * 60 * 10
    },
    {
      id: 'demo-7',
      demo: true,
      title: 'Кружевной бюстгальтер Aurora',
      category: 'bras',
      subcategory: 'Кружевные',
      scent: 'floral',
      wear: '1-3',
      price: 48,
      sellerId: 'luna',
      rating: 4.9,
      reviews: 64,
      images: ['assets/products/white1.jpg', 'assets/products/white1-zoom.jpg', 'assets/products/white2.jpg'],
      tags: ['Кружево', 'Цветочный аромат', 'Размер M'],
      description: 'Кружевной бюстгальтер Aurora в нежном белом цвете. Носился 1–3 часа, лёгкий цветочный аромат. Размер M, регулируемые бретели.\nСостояние идеальное, без затяжек. Отправка в анонимной упаковке.',
      options: { perfume: true, video: true },
      extras: ['urinate'],
      createdAt: Date.now() - 1000 * 60 * 60 * 8
    },
    {
      id: 'demo-8',
      demo: true,
      title: 'Атласный топ с кружевом',
      category: 'tops',
      subcategory: 'Кроп-топы',
      scent: 'vanilla',
      wear: '3-6',
      price: 52,
      sellerId: 'kitty',
      rating: 4.8,
      reviews: 47,
      images: ['assets/products/lilac1.jpg', 'assets/products/lilac1-zoom.jpg', 'assets/products/pink2.jpg'],
      tags: ['Атлас', 'Кроп-топ', 'Ванильный аромат'],
      description: 'Атласный кроп-топ с кружевной отделкой по краю. Носился 3–6 часов, мягкий ванильный аромат. Размер M, тянется.\nОтлично сочетается с комплектом из каталога. Отправлю в день оплаты.',
      options: { perfume: true, video: false },
      createdAt: Date.now() - 1000 * 60 * 60 * 6
    },
    {
      id: 'demo-6',
      demo: true,
      title: 'Нежный лавандовый комплект',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'floral',
      wear: '3-6',
      price: 57,
      sellerId: 'sweet',
      rating: 4.9,
      reviews: 119,
      images: ['assets/products/lilac1.jpg', 'assets/products/lilac1-zoom.jpg', 'assets/products/pink1.jpg'],
      tags: ['Лаванда', 'Кружево', 'Цветочный аромат'],
      description: 'Лавандовый комплект из цветочного кружева. Носился 3–6 часов, нежный цветочный аромат. В комплекте бюстгальтер и трусики.\nСостояние идеальное, все бирки сохранены. Отправка СДЭК или Ozon.',
      options: { perfume: true, video: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 38
    },
    {
      id: 'demo-9',
      demo: true,
      title: 'Алый кружевной комплект',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'floral',
      wear: '24h',
      price: 64,
      sellerId: 'roses',
      rating: 4.9,
      reviews: 87,
      images: [
        'assets/2/AirBrush_20261222210657.png',
        'assets/2/AirBrush_20261222210705.png',
        'assets/2/AirBrush_20261222210713.png',
        'assets/2/AirBrush_20261222210721.png',
        'assets/2/AirBrush_20261222210729.png'
      ],
      tags: ['Красное кружево', 'Цветочный аромат', 'Размер S'],
      description: 'Алый кружевной комплект: бралетт и трусики с мягкой резинкой. Носился до 24 часов, лёгкий цветочный аромат. Размер S, посадка свободная.\nВ комплекте обе части, бирки сохранены. Отправляю в анонимной непрозрачной упаковке.',
      options: { perfume: true, video: true },
      extras: ['masturbation', 'urinate'],
      createdAt: Date.now() - 1000 * 60 * 60 * 4
    },
    {
      id: 'demo-10',
      demo: true,
      title: 'Чёрный кружевной комплект «Noir»',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'vanilla',
      wear: '1-2',
      price: 72,
      sellerId: 'dark',
      rating: 4.9,
      reviews: 158,
      images: [
        'assets/3/AirBrush_20261222210634.png',
        'assets/3/Screenshot_20261222_205428_Wildberries.png',
        'assets/3/Screenshot_20261222_205434_Wildberries.png',
        'assets/3/Screenshot_20261222_205440_Wildberries.png',
        'assets/3/Screenshot_20261222_205453_Wildberries.png',
        'assets/3/Screenshot_20261222_205056_Wildberries.png'
      ],
      videoCover: 'assets/3/video5284990376220862172.mp4',
      video: 'assets/3/video5284990376220862172.mp4',
      premium: {
        active: true,
        paidAt: Date.now() - 1000 * 60 * 60 * 5,
        approvedAt: Date.now() - 1000 * 60 * 60 * 5,
        until: Date.now() + 7 * 24 * 60 * 60 * 1000,
        priceRub: 149
      },
      promotion: {
        pin: {
          active: true,
          startedAt: Date.now() - 1000 * 60 * 60 * 5,
          until: Date.now() + 24 * 60 * 60 * 1000,
          priceRub: 169
        }
      },
      tags: ['Чёрное кружево', 'Premium', 'Видео'],
      description: 'Чёрный кружевной комплект с полупрозрачными чашечками и тонкими бретелями. Носился 1–2 дня, мягкий ванильный аромат держится на ткани.\nВ карточке есть видео: можно рассмотреть кружево и посадку в движении. Размер M, все элементы целы, отправка в день оплаты.',
      paidOptions: [
        { title: 'Видео-знакомство', price: 6, on: true },
        { title: 'Дополнительное фото', price: 4, on: true }
      ],
      options: { perfume: true, video: true },
      extras: ['masturbation'],
      createdAt: Date.now() - 1000 * 60 * 60 * 2
    },
    {
      id: 'demo-11',
      demo: true,
      title: 'Кружевные трусики с бантиком',
      category: 'panties',
      subcategory: 'Трусики',
      scent: 'fruit',
      wear: '24h',
      price: 34,
      sellerId: 'kitty',
      rating: 4.8,
      reviews: 73,
      images: [
        'assets/4/Screenshot_20261222_205604_Firefox.png',
        'assets/4/Screenshot_20261222_205611_Firefox.png',
        'assets/4/Screenshot_20261222_205617_Firefox.png',
        'assets/4/Screenshot_20261222_205624_Firefox.png'
      ],
      tags: ['Кружево', 'Бантик', '4 оттенка'],
      description: 'Кружевные трусики с бантиком и мягкими краями: белые, розовые и чёрные. Носились до 24 часов, лёгкий фруктовый аромат.\nНа фото — все оттенки из наличия. Размер S, тянутся. Отправка в анонимной упаковке.',
      options: { perfume: true, video: false },
      createdAt: Date.now() - 1000 * 60 * 60 * 7
    },
    {
      id: 'demo-12',
      demo: true,
      title: 'Трусики на каждый день',
      category: 'panties',
      subcategory: 'Трусики',
      scent: 'natural',
      wear: '24h',
      price: 29,
      sellerId: 'sweet',
      rating: 4.8,
      reviews: 61,
      images: [
        'assets/5/Screenshot_20261222_205651_Firefox.png',
        'assets/5/Screenshot_20261222_205657_Firefox.png',
        'assets/5/Screenshot_20261222_205712_Firefox.png',
        'assets/5/Screenshot_20261222_205719_Firefox.png',
        'assets/5/Screenshot_20261222_205745_Firefox.png',
        'assets/5/Screenshot_20261222_205756_Firefox.png',
        'assets/5/Screenshot_20261222_205801_Firefox.png'
      ],
      tags: ['Хлопок', 'Мягкая резинка', 'Набор оттенков'],
      description: 'Мягкие трусики на каждый день: белые, серые, чёрные и розовые. Носились до 24 часов, без парфюма — сохранился натуральный аромат.\nРазмер M, хлопковая ластовица, резинка не давит. Все фото сделаны на модели, отправляю в анонимной упаковке.',
      options: { perfume: true, video: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 9
    },
    {
      id: 'demo-13',
      demo: true,
      title: 'Красный бралетт и белые трусики',
      category: 'sets',
      subcategory: 'Комплекты',
      scent: 'floral',
      wear: '24h',
      price: 49,
      sellerId: 'roses',
      rating: 4.9,
      reviews: 94,
      images: [
        'assets/6/1.jpg',
        'assets/6/2.jpg',
        'assets/6/Screenshot_20261222_205809_Firefox.png',
        'assets/6/Screenshot_20261222_205815_Firefox.png',
        'assets/6/Screenshot_20261222_205822_Firefox.png'
      ],
      tags: ['Красный бралетт', 'Белые трусики', 'Кружево'],
      description: 'Красный кружевной бралетт с белыми трусиками — готовый образ на вечер. Носился до 24 часов, лёгкий цветочный аромат.\nНа фото есть крупные планы кружева и посадка на модели. Размер M, бретели регулируются. Отправляю в день оплаты.',
      options: { perfume: true, video: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 5
    },
    {
      id: 'demo-14',
      demo: true,
      title: 'Трусики с вишенками',
      category: 'panties',
      subcategory: 'Трусики',
      scent: 'fruit',
      wear: '1-2',
      price: 38,
      sellerId: 'kitty',
      rating: 4.8,
      reviews: 112,
      images: [
        'assets/7/Screenshot_20261222_205922_Firefox.png',
        'assets/7/Screenshot_20261222_205929_Firefox.png',
        'assets/7/Screenshot_20261222_205936_Firefox.png',
        'assets/7/Screenshot_20261222_205947_Firefox.png',
        'assets/7/Screenshot_20261222_205954_Firefox.png',
        'assets/7/Screenshot_20261222_210000_Firefox.png',
        'assets/7/Screenshot_20261222_210128_Firefox.png'
      ],
      videoCover: 'assets/7/video5284990376220862171.mp4',
      video: 'assets/7/video5284990376220862171.mp4',
      tags: ['Принт «вишня»', 'Видео', 'Хлопок'],
      description: 'Трусики с принтом вишен и кружевной отделкой: розовые и чёрные. Носились 1–2 дня, лёгкий фруктовый аромат.\nВидео в карточке показывает посадку в движении. Размер S, мягкий хлопок. Отправка в анонимной упаковке.',
      options: { perfume: true, video: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 3
    },
    {
      id: 'demo-15',
      demo: true,
      title: 'Топ-халтер с кольцом',
      category: 'tops',
      subcategory: 'Кроп-топы',
      scent: 'perfume',
      wear: '24h',
      price: 42,
      sellerId: 'luna',
      rating: 4.9,
      reviews: 56,
      images: [
        'assets/8/Screenshot_20261222_210245_Firefox.png',
        'assets/8/Screenshot_20261222_210255_Firefox.png',
        'assets/8/Screenshot_20261222_210300_Firefox.png',
        'assets/8/Screenshot_20261222_210350_Firefox.png',
        'assets/8/Screenshot_20261222_210356_Firefox.png',
        'assets/8/Screenshot_20261222_210403_Firefox.png',
        'assets/8/Screenshot_20261222_210410_Firefox.png'
      ],
      tags: ['Халтер', '4 цвета', 'Кольцо-акцент'],
      description: 'Топ-халтер с металлическим кольцом и открытой спиной: белый, чёрный, розовый и голубой. Носился до 24 часов, лёгкий парфюмерный аромат.\nРазмер M, ткань тянется, завязки регулируются. На фото — все цвета. Отправляю в день оплаты.',
      options: { perfume: true, video: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 11
    },
    {
      id: 'demo-16',
      demo: true,
      title: 'Чёрный купальник «Skull»',
      category: 'swim',
      subcategory: 'Раздельные',
      scent: 'none',
      wear: '1-2',
      price: 66,
      sellerId: 'dark',
      rating: 4.9,
      reviews: 133,
      images: [
        'assets/9/Screenshot_20261222_210437_Firefox.png',
        'assets/9/Screenshot_20261222_210447_Firefox.png',
        'assets/9/Screenshot_20261222_210502_Firefox.png',
        'assets/9/1.jpg',
        'assets/9/2.jpg'
      ],
      premium: {
        active: true,
        paidAt: Date.now() - 1000 * 60 * 60 * 3,
        approvedAt: Date.now() - 1000 * 60 * 60 * 3,
        until: Date.now() + 7 * 24 * 60 * 60 * 1000,
        priceRub: 149
      },
      promotion: {
        pin: {
          active: true,
          startedAt: Date.now() - 1000 * 60 * 60 * 3,
          until: Date.now() + 24 * 60 * 60 * 1000,
          priceRub: 169
        }
      },
      tags: ['Купальник', 'Принт «череп»', 'Premium'],
      description: 'Чёрный раздельный купальник с принтом-черепом, металлическими кольцами и завязками. Носился 1–2 дня, без аромата.\nВ наборе также кружевной образ с чулками — все детали на фото. Размер S, плавки и верх регулируются. Отправка в анонимной упаковке.',
      paidOptions: [
        { title: 'Видео-знакомство', price: 6, on: true },
        { title: 'Дополнительное фото', price: 4, on: true }
      ],
      options: { perfume: true, video: true },
      createdAt: Date.now() - 1000 * 60 * 60
    }
  ];

  var PICKUP_POINTS = [
    { provider: 'СДЭК', point: 'Постамат СДЭК №РZ739', address: 'г. Пенза, ул. Московская, д. 12', hours: '08:00 — 22:00' },
    { provider: 'СДЭК', point: 'Постамат СДЭК №MSK204', address: 'г. Москва, ул. Тверская, д. 8', hours: '09:00 — 21:00' },
    { provider: 'Ozon', point: 'Постамат Ozon №SPB118', address: 'г. Санкт-Петербург, Невский пр., д. 44', hours: '10:00 — 22:00' }
  ];

  var WALLET_ADDRESSES = {
    TRC20: { label: 'TRC-20', full: 'TQ8fR3kLmN2pQ7vX9cB4wY6hJ1sD5gA8tE', short: 'TQ8f...7kLm' },
    TON: { label: 'TON', full: 'UQDr8xK4mN9pL2vW7qZ1xY5cB3nM8kP4rT6sV9wX2yJ7hQ1aE', short: 'UQDr...Q1aE' }
  };

  var DLP_REGEX = /(?:\+7|8)[\s\-()]?\d{3}[\s\-()]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}|@[\w\d_]{3,}|(?:t\.me|telegram|телеграм|телега|(?<![0-9A-Za-zА-Яа-яЁё])тг(?![0-9A-Za-zА-Яа-яЁё])|whatsapp|ватсап|vk\.com|вконтакте|instagram|инстаграм|onlyfans)|https?:\/\/|www\./i;
  var WELCOME_FORBIDDEN_REGEX = /(?:https?:\/\/|www\.|(?:[a-z0-9-]+\.)+(?:ru|com|net|org|io|me|app|site|shop|xyz)\b|t\.me|telegram|телеграм|whatsapp|ватсап|instagram|инстаграм|onlyfans|tiktok|тикток|youtube|ютуб|discord|дискорд|(?<![0-9A-Za-zА-Яа-яЁё])(?:вк|vk)(?![0-9A-Za-zА-Яа-яЁё]))/i;

  var AVATAR_COLORS = ['#ff4d8d', '#c026d3', '#7c3aed', '#2563eb', '#0d9488', '#e11d48'];

  /* ============================================================
     SVG icons
     ============================================================ */

  var ICON_PATHS = {
    search: '<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.3-4.3"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    cart: '<path d="M6 7h12l1.3 12.1a1.8 1.8 0 0 1-1.8 1.9H6.5a1.8 1.8 0 0 1-1.8-1.9L6 7Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
    wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16V7H5"/><path d="M16 13h.01"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14M18 13l-6 6-6-6"/>',
    hanger: '<path d="M12 7a2.5 2.5 0 1 1 2.5 2.5c-.9 0-1.5.6-1.5 1.5v1"/><path d="m12 12-8 5.2A1.5 1.5 0 0 0 4.8 20h14.4a1.5 1.5 0 0 0 .8-2.8L12 12Z"/>',
    bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13V2Z"/>',
    star: '<polygon points="12 2.6 14.9 8.5 21.4 9.4 16.7 14 17.8 20.4 12 17.3 6.2 20.4 7.3 14 2.6 9.4 9.1 8.5 12 2.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 1.9"/>',
    shield: '<path d="M12 21.5s7.5-3.6 7.5-9.5V5.2L12 2.3 4.5 5.2V12c0 5.9 7.5 9.5 7.5 9.5Z"/>',
    shieldCheck: '<path d="M12 21.5s7.5-3.6 7.5-9.5V5.2L12 2.3 4.5 5.2V12c0 5.9 7.5 9.5 7.5 9.5Z"/><path d="m8.6 11.8 2.4 2.4 4.6-4.7"/>',
    lock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.2"/><path d="M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5"/><path d="M12 14.5v2.5"/>',
    check: '<path d="m4.5 12.5 5 5L20 6.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.7 2.7 5.4-5.5"/>',
    flame: '<path d="M12 22c4 0 7-2.7 7-6.7 0-3.1-2.1-5.5-3.8-7.3C13.9 6.6 13 4.3 13 2c-3 2-5 5-5 8-1-.8-1.7-1.9-2-3-1.3 2-2 4.1-2 6.3C4 19.3 8 22 12 22Z"/><path d="M12 22c1.8 0 3-1.3 3-3 0-1.4-.9-2.5-1.6-3.4-.6-.7-1.1-1.6-1.4-2.6-1.4 1-2 2.4-2 3.9 0 2.9 1 5.1 2 5.1Z"/>',
    sparkles: '<path d="m12 3 1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    sort: '<path d="M8 4v16m0 0-3.5-3.5M8 20l3.5-3.5M16 20V4m0 0-3.5 3.5M16 4l3.5 3.5"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.8 7.4-4.6M8.3 13.2l7.4 4.6"/>',
    link: '<path d="M10 13.5a4.5 4.5 0 0 0 6.4.3l2.4-2.4a4.5 4.5 0 0 0-6.4-6.4L11 6.4"/><path d="M14 10.5a4.5 4.5 0 0 0-6.4-.3l-2.4 2.4a4.5 4.5 0 0 0 6.4 6.4l1.4-1.4"/>',
    flag: '<path d="M5 21V3"/><path d="M5 4h11l-2.2 4L16 12H5"/>',
    more: '<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    play: '<path d="M7 4.5 19 12 7 19.5V4.5Z"/>',
    truck: '<path d="M14 17V6a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/><path d="M14 9h4l4 4v3a1 1 0 0 1-1 1h-1"/><circle cx="6.5" cy="17.5" r="2.2"/><circle cx="17.5" cy="17.5" r="2.2"/><path d="M8.7 17.5H15"/>',
    tag: '<path d="M20.6 13.4 12.6 21.4a2 2 0 0 1-2.8 0L3.6 15.2a2 2 0 0 1-.6-1.4V4.5A1.5 1.5 0 0 1 4.5 3h9.3a2 2 0 0 1 1.4.6l5.4 5.4a2 2 0 0 1 0 2.8Z"/><circle cx="8" cy="8" r="1.4"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    package: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    mapPin: '<path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
    pin: '<path d="M9 3h6l-1 7 4 4H6l4-4-1-7Z"/><path d="M12 14v7"/>',
    cat: '<path d="M6 13 4.5 5.5 10 9a11 11 0 0 1 4 0l5.5-3.5L18 13a7 7 0 0 1-12 0Z"/><path d="M9 14h.01M15 14h.01"/><path d="M9 18c2 2.4 4 2.4 6 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    expand: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    alert: '<path d="M10.3 3.6 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4.5M12 17.2h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    edit: '<path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4ZM20 14h-2a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-4Z"/><path d="M20 19v1a2 2 0 0 1-2 2h-3"/>',
    scale: '<path d="M12 3v18M7 21h10M5 7h14"/><path d="m5 7-2.5 5a2.8 2.8 0 0 0 5 0L5 7ZM19 7l-2.5 5a2.8 2.8 0 0 0 5 0L19 7Z"/>',
    diamond: '<path d="M12 3 21 9.5 12 21 3 9.5 12 3Z"/><path d="M3 9.5h18M12 3 8 9.5 12 21l4-11.5L12 3Z"/>',
    crown: '<path d="M3 18h18v2H3zM4 16l-1.5-9 5.5 3.5L12 4l4 6.5L21.5 7 20 16H4Z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13"/><path d="M12 8C10 8 7.5 7 7.5 5a2.5 2.5 0 0 1 4.5-1.5A2.5 2.5 0 0 1 16.5 5c0 2-2.5 3-4.5 3Z"/>',
    perfume: '<rect x="7" y="9" width="10" height="12" rx="2.2"/><path d="M9 9V6.2A1.2 1.2 0 0 1 10.2 5h3.6A1.2 1.2 0 0 1 15 6.2V9M10 3h4v2h-4z"/><path d="M10 13h4"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="m15.5 10.5 5-3v9l-5-3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
    paperclip: '<path d="m21.4 11.5-8.9 8.9a5.5 5.5 0 0 1-7.8-7.8l9.6-9.6a3.6 3.6 0 0 1 5.1 5.1l-9.6 9.6a1.8 1.8 0 0 1-2.6-2.6l8.9-8.9"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.2 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    telegram: '<path d="M21.5 3 2.8 10.4l5.8 2.3L10 20l3.4-4.1 5 3.6L21.5 3Z"/><path d="m8.6 12.7 9.3-6.5-5.3 8.2"/>',
    creditCard: '<rect x="2.5" y="5" width="19" height="14" rx="2.2"/><path d="M2.5 10h19M6 15h3"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z"/>',
    key: '<circle cx="7.5" cy="15.5" r="4"/><path d="m10.6 12.4 9.4-9.4M17 6l3 3M14.5 8.5l3 3"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6"/>',
    camera: '<path d="M20.5 7.5h-3l-1.5-2h-8l-1.5 2h-3A1.5 1.5 0 0 0 2 9v9a1.5 1.5 0 0 0 1.5 1.5h17A1.5 1.5 0 0 0 22 18V9a1.5 1.5 0 0 0-1.5-1.5Z"/><circle cx="12" cy="13.3" r="3.4"/>',
    upload: '<path d="M12 16V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    download: '<path d="M12 3v13M7 11l5 5 5-5"/><path d="M4 19v.5a1.5 1.5 0 0 0 1.5 1.5h13a1.5 1.5 0 0 0 1.5-1.5V19"/>',
    message: '<path d="M21 14.5a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9.5Z"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.7A17 17 0 0 0 2 12s3.6 7 10 7a10.6 10.6 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    receipt: '<path d="M5 3v18l3-2 4 2 4-2 3 2V3l-3 2-4-2-4 2-3-2Z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    box: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 11h18"/>',
    filter: '<path d="M4 5h16l-6.5 7.5V19l-3 1.5v-8L4 5Z"/>',
    refreshCw: '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
    gavel: '<path d="m14.5 12.5-8 8a2.1 2.1 0 0 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>',
    idCard: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><circle cx="8.5" cy="10.5" r="2"/><path d="M5 16c.8-1.7 2-2.5 3.5-2.5S11.2 14.3 12 16M14.5 9h4M14.5 12h4M14.5 15h2.5"/>',
    reply: '<path d="M9 17 4 12l5-5"/><path d="M4 12h9a7 7 0 0 1 7 7v1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0M16 5.2a3.4 3.4 0 0 1 0 5.6M17.5 20a6.2 6.2 0 0 0-2-4.6"/>',
    ton: '<path d="M12 2.6 21 6.7 12 21.4 3 6.7 12 2.6Z"/><path d="M3 6.7h18M7.2 6.7 12 14.8l4.8-8.1"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><path d="M14 14h3v3h-3zM20 14h1M14 20h3M20 18v3"/>',
    logout: '<path d="M9 4H5a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 5 20h4"/><path d="M15 8l4 4-4 4M19 12H9"/>',
    chart: '<path d="M4 20V11M10 20V5M16 20v-6M22 20H2"/>'
  };

  function icon(name, size, cls, strokeWidth) {
    var p = ICON_PATHS[name] || '';
    return '<svg class="' + (cls || '') + '" width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (strokeWidth || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  /* ============================================================
     Utilities
     ============================================================ */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function money(n) {
    var v = Math.round((Number(n) || 0) * 100) / 100;
    return v.toFixed(2);
  }

  function usdt(n) { return money(n) + ' USDT'; }

  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  function rub(n) {
    var value = Math.round((Number(n) || 0) * RUB_RATE);
    return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
  }

  function rubles(n) {
    var value = Math.round(Number(n) || 0);
    return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
  }

  /* USD is only a small reference next to the rouble price. */
  function usd(n) {
    var v = Math.round((Number(n) || 0) * 100) / 100;
    return '$' + new Intl.NumberFormat('en-US', {
      minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
      maximumFractionDigits: 2
    }).format(v);
  }

  function rubFieldToUsdt(value) {
    var n = Number(String(value == null ? '' : value).replace(/[^0-9]/g, ''));
    return n > 0 ? round2(n / RUB_RATE) : 0;
  }

  function usdtToRubField(value) {
    var n = Number(value) || 0;
    return n > 0 ? String(Math.round(n * RUB_RATE)) : '';
  }

  function ratingToneClass(value) {
    var v = Number(value);
    if (!isFinite(v)) return '';
    if (v < 3) return ' low';
    if (v < 4) return ' mid';
    return ' good';
  }

  function plural(n, forms) {
    var abs = Math.abs(n) % 100;
    var last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function formatFollowerCount(n) {
    return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function sellerFollowersValue(seller, followed) {
    if (!seller) return 0;
    var base = Math.max(0, Number(seller.followers) || 0);
    return base + (followed ? 1 : 0);
  }

  function formatDate(ts) {
    var d = new Date(ts);
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function formatDateShort(ts) {
    if (!ts) return '—';
    var d = new Date(Number(ts));
    if (isNaN(d.getTime())) return '—';
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
  }

  function formatTimeHM(ts) {
    var d = new Date(ts);
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function nextChatTs(chat) {
    var last = 0;
    var messages = (chat && chat.messages) || [];
    messages.forEach(function (m) {
      if (m && Number(m.ts) > last) last = Number(m.ts);
    });
    return Math.max(Date.now(), last + 60000);
  }

  function formatChatTime(ts) {
    var d = new Date(ts);
    var now = new Date();
    var startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var startOfThat = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var dayDiff = Math.round((startOfToday - startOfThat) / 86400000);
    if (dayDiff <= 0) return formatTimeHM(ts);
    if (dayDiff === 1) return 'Вчера';
    var days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    return days[d.getDay()];
  }

  /* Notifications are owner-scoped: another account's order and verification
     details must never leak into this list. */
  function notificationOwnerId() { return 'me'; }

  function visibleNotifications() {
    var owner = notificationOwnerId();
    return (state.notifications || []).filter(function (n) {
      return n && String(n.ownerId || 'me') === owner;
    }).sort(function (a, b) { return Number(b.ts) - Number(a.ts); });
  }

  function unreadNotifications() {
    return visibleNotifications().filter(function (n) { return !n.read; });
  }

  function notificationTime(ts) {
    var diff = Date.now() - Number(ts || 0);
    if (diff < 60000) return 'только что';
    if (diff < 3600000) return Math.max(1, Math.floor(diff / 60000)) + ' мин назад';
    var d = new Date(ts);
    var now = new Date();
    var startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var startThat = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var days = Math.round((startToday - startThat) / 86400000);
    if (days === 0) return formatTimeHM(ts);
    if (days === 1) return 'Вчера, ' + formatTimeHM(ts);
    return formatDateShort(ts) + ', ' + formatTimeHM(ts);
  }

  function notificationIcon(type) {
    if (type === 'deposit') return 'wallet';
    if (type === 'withdraw') return 'upload';
    if (type === 'verification') return 'checkCircle';
    if (type === 'order') return 'package';
    if (type === 'message') return 'message';
    if (type === 'buyer-request') return 'tag';
    return 'bell';
  }

  function pushNotification(data) {
    var n = Object.assign({
      id: uid('ntf'),
      ts: Date.now(),
      type: 'system',
      title: 'Уведомление',
      text: '',
      read: false,
      ownerId: notificationOwnerId(),
      link: '#/profile'
    }, data || {});
    state.notifications = [n].concat(state.notifications || []).slice(0, 60);
    refreshNotificationsUi();
    return n;
  }

  function markNotificationRead(id) {
    var changed = false;
    (state.notifications || []).forEach(function (n) {
      if (n && n.id === id && !n.read) { n.read = true; changed = true; }
    });
    if (changed) { saveState(); refreshNotificationsUi(); }
  }

  function markAllNotificationsRead() {
    var changed = false;
    (state.notifications || []).forEach(function (n) {
      if (n && String(n.ownerId || 'me') === notificationOwnerId() && !n.read) { n.read = true; changed = true; }
    });
    if (changed) { saveState(); refreshNotificationsUi(); }
  }

  function notificationListHtml() {
    var list = visibleNotifications();
    if (!list.length) {
      return '<div class="notif-empty empty-stagger"><span class="notif-empty-icon">' + icon('bell', 24) + '</span><strong>Нет новых уведомлений</strong><p>Здесь появятся подтверждения оплат, статусы заказов и результаты проверки.</p></div>';
    }
    var items = list.slice(0, 30);
    var hasUnread = items.some(function (n) { return !n.read; });
    var dividerShown = false;
    return items.map(function (n) {
      var divider = '';
      if (hasUnread && n.read && !dividerShown) {
        dividerShown = true;
        divider = '<div class="notif-divider" role="separator"><span>Прочитанные</span></div>';
      }
      return divider + '<button type="button" class="notif-item' + (n.read ? '' : ' is-unread') + '" data-action="notif-open" data-id="' + esc(n.id) + '">' +
        '<span class="notif-item-icon is-' + esc(n.type || 'system') + '">' + icon(notificationIcon(n.type), 16) + '</span>' +
        '<span class="notif-item-copy"><strong>' + esc(n.title) + '</strong><span>' + esc(n.text) + '</span><time>' + esc(notificationTime(n.ts)) + '</time></span>' +
        (n.read ? '' : '<span class="notif-item-dot" aria-label="Непрочитанное"></span>') +
      '</button>';
    }).join('');
  }

  function refreshNotificationsUi() {
    var btn = $('#notifButton');
    var dot = $('#notifDot');
    var panel = $('#notifPanel');
    var list = $('#notifList');
    var allBtn = $('#notifReadAll');
    var label = $('#notifUnreadLabel');
    var unread = unreadNotifications().length;
    if (btn) btn.classList.toggle('has-unread', unread > 0);
    if (dot) dot.classList.toggle('is-on', unread > 0);
    if (label) label.textContent = unread ? (unread + ' ' + plural(unread, ['новое', 'новых', 'новых'])) : 'Новых событий нет';
    if (list) list.innerHTML = notificationListHtml();
    if (allBtn) {
      allBtn.disabled = unread === 0;
      allBtn.classList.toggle('is-disabled', unread === 0);
    }
    if (panel && panel.classList.contains('is-open')) {
      panel.setAttribute('aria-hidden', 'false');
    }
  }

  function openNotificationsPanel() {
    if (!isAuthenticated()) { guardAuth({ href: '#/profile' }, AUTH_GATE_COPY.account); return; }
    var panel = $('#notifPanel');
    var btn = $('#notifButton');
    var backdrop = $('#notifBackdrop');
    if (!panel) return;
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (backdrop) backdrop.classList.add('is-open');
    document.body.classList.add('notif-open');
    state.ui.notifOpen = true;
    refreshNotificationsUi();
    var first = panel.querySelector('.notif-item, .notif-empty');
    if (first && window.innerWidth > 820) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }

  function closeNotificationsPanel() {
    var panel = $('#notifPanel');
    var btn = $('#notifButton');
    var backdrop = $('#notifBackdrop');
    if (panel) { panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true'); }
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (backdrop) backdrop.classList.remove('is-open');
    document.body.classList.remove('notif-open');
    state.ui.notifOpen = false;
  }

  function toggleNotificationsPanel() {
    var panel = $('#notifPanel');
    if (panel && panel.classList.contains('is-open')) closeNotificationsPanel();
    else openNotificationsPanel();
  }

  function openNotification(id) {
    var n = (state.notifications || []).filter(function (x) { return x && x.id === id; })[0];
    if (!n || String(n.ownerId || 'me') !== notificationOwnerId()) return;
    markNotificationRead(id);
    closeNotificationsPanel();
    var link = String(n.link || '#/profile');
    if (link.indexOf('#/') === 0) navigateTo(link);
    else if (link) location.href = link;
  }

  function formatChatDay(ts) {
    var d = new Date(ts);
    var now = new Date();
    var startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var startOfThat = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var dayDiff = Math.round((startOfToday - startOfThat) / 86400000);
    if (dayDiff <= 0) return 'Сегодня';
    if (dayDiff === 1) return 'Вчера';
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  var USER_ID_RESERVED = ['admin', 'support', 'escrow', 'nosheno', 'moderator'];
  function normalizeUserId(value) {
    return String(value || '').trim().toLowerCase();
  }
  function userIdLooksValid(value) {
    return /^[a-z0-9_-]{4,20}$/.test(normalizeUserId(value));
  }
  function userIdIsTaken(value) {
    var id = normalizeUserId(value);
    if (!id) return false;
    if (USER_ID_RESERVED.indexOf(id) !== -1) return true;
    return Object.keys(SELLERS).some(function (key) {
      return normalizeUserId(SELLERS[key].userId || SELLERS[key].id) === id;
    });
  }
  function generateUserId() {
    var id = '';
    do {
      id = 'nsh-' + (Math.random().toString(36) + '000000').slice(2, 8);
    } while (userIdIsTaken(id));
    return id;
  }

  function updateUserIdStatus(input) {
    if (!input) return;
    var box = input.id === 'settingsUserId' ? $('#settingsUserIdStatus') : $('#profileUserIdStatus');
    if (!box) return;
    var value = normalizeUserId(input.value);
    var message = '';
    var stateName = '';
    if (!value || value.length < 4) {
      message = 'Минимум 4 символа';
      stateName = 'is-bad';
    } else if (!userIdLooksValid(value)) {
      message = 'Только латиница, цифры, дефис и подчёркивание';
      stateName = 'is-bad';
    } else if (userIdIsTaken(value)) {
      message = 'Этот ID уже занят';
      stateName = 'is-bad';
    } else if (value === normalizeUserId(state.user.userId)) {
      message = 'Ваш текущий ID';
      stateName = 'is-ok';
    } else {
      message = 'ID свободен';
      stateName = 'is-ok';
    }
    box.textContent = message;
    box.classList.toggle('is-ok', stateName === 'is-ok');
    box.classList.toggle('is-bad', stateName === 'is-bad');
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function safeImage(url, fallback) {
    if (typeof url === 'string' && (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(url) || /^assets\/[a-z0-9/_.-]+$/i.test(url) || /^https:\/\//i.test(url))) return url;
    return fallback || placeholderImage();
  }

  function placeholderImage() {
    return PLACEHOLDER_LOT_IMAGE;
  }

  function imageFallbackFor(img) {
    if (!img || img.tagName !== 'IMG') return '';
    if (img.closest('.bubble-image, .ppv-card, .ppv-full-body')) return PLACEHOLDER_CHAT_IMAGE;
    if (img.closest('.product-media, .card-media-slide, .ref-gallery, .gallery-thumbs, .lightbox-figure, .auction-gallery, .auction-gallery-thumbs, .cart-item, .order-list-card, .order-item-row, .stats-lot-thumb')) return PLACEHOLDER_LOT_IMAGE;
    return '';
  }

  function installImageFallback() {
    document.addEventListener('error', function (event) {
      var img = event.target;
      var fallback = imageFallbackFor(img);
      if (!fallback || img.getAttribute('src') === fallback) return;
      img.src = fallback;
      img.classList.add('is-image-fallback');
    }, true);
  }

  function initialAvatar(name) {
    var letter = String(name || 'N').trim().charAt(0).toUpperCase() || 'N';
    var seed = 0;
    for (var i = 0; i < String(name || '').length; i++) seed += String(name).charCodeAt(i);
    var c1 = AVATAR_COLORS[seed % AVATAR_COLORS.length];
    var c2 = AVATAR_COLORS[(seed + 3) % AVATAR_COLORS.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<rect width="96" height="96" rx="48" fill="url(#g)"/><text x="48" y="61" text-anchor="middle" fill="#fff" font-family="Inter, sans-serif" font-size="40" font-weight="700">' + esc(letter) + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function avatarUrl(name, avatar) {
    return avatar ? safeImage(avatar, initialAvatar(name)) : initialAvatar(name);
  }

  function makeQrSvg(text) {
    var seed = 0;
    for (var i = 0; i < text.length; i++) seed = (seed * 31 + text.charCodeAt(i)) % 999983;
    var size = 25;
    var rects = '';
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var inTopLeft = x < 7 && y < 7;
        var inTopRight = x >= size - 7 && y < 7;
        var inBottomLeft = x < 7 && y >= size - 7;
        var draw = false;
        if (inTopLeft || inTopRight || inBottomLeft) {
          var lx = inTopRight ? x - (size - 7) : x;
          var ly = inBottomLeft ? y - (size - 7) : y;
          if (lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4)) draw = true;
        } else {
          seed = (seed * 1103515245 + 12345) % 2147483647;
          draw = (seed % 100) < 47;
        }
        if (draw) rects += '<rect x="' + (x * 5.2 + 6) + '" y="' + (y * 5.2 + 6) + '" width="4.7" height="4.7" fill="#0B080E"/>';
      }
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 142 142" width="142" height="142"><rect width="142" height="142" fill="#FFFFFF"/>' + rects + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function compressImage(file, maxWidth, maxHeight, quality, callback) {
    if (!file || !/^image\//.test(file.type)) { callback(null); return; }
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try { callback(canvas.toDataURL('image/jpeg', quality || 0.82)); } catch (e) { callback(null); }
      };
      img.onerror = function () { callback(null); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { callback(null); };
    reader.readAsDataURL(file);
  }

  function compressImagePair(file, maxSide, quality, callback) {
    if (!file) { callback(null); return; }
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        function scaled(max) {
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          return { w: Math.max(1, Math.round(img.width * scale)), h: Math.max(1, Math.round(img.height * scale)) };
        }
        function draw(size) {
          var canvas = document.createElement('canvas');
          canvas.width = size.w;
          canvas.height = size.h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, size.w, size.h);
          try { return canvas.toDataURL('image/jpeg', quality || 0.86); } catch (e) { return ''; }
        }
        var fullSize = scaled(maxSide || 1600);
        var thumbSize = scaled(480);
        var full = draw(fullSize);
        var thumb = draw(thumbSize);
        callback(full ? { url: full, thumb: thumb || full, width: fullSize.w, height: fullSize.h, thumbWidth: thumbSize.w, thumbHeight: thumbSize.h } : null);
      };
      img.onerror = function () { callback(null); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { callback(null); };
    reader.readAsDataURL(file);
  }

  /* Round 52: user-controlled cropping for avatars and profile banners. */
  var mediaCropOverlay = null;
  var mediaCropState = null;
  var mediaCropKeyHandler = null;
  /* The banner is 1224 × 282 at the widest profile layout. Using that exact
     ratio for both the crop window and the rendered banner keeps the chosen
     area pixel-for-pixel identical at every viewport width. */
  var PROFILE_BANNER_ASPECT = 1224 / 282;

  function closeMediaCropper() {
    document.removeEventListener('keydown', mediaCropKeyHandler, true);
    mediaCropKeyHandler = null;
    if (mediaCropOverlay && mediaCropOverlay.parentNode) mediaCropOverlay.parentNode.removeChild(mediaCropOverlay);
    mediaCropOverlay = null;
    mediaCropState = null;
    document.body.classList.remove('media-crop-open');
  }

  /* Round 54: a very light confetti burst behind a freshly saved avatar.
     One short canvas, 18 particles, removed as soon as the animation ends. */
  function playAvatarConfetti(host) {
    if (!host) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var hostRect = host.getBoundingClientRect();
    if (!hostRect.width || !hostRect.height) return;
    var old = document.querySelector('.avatar-confetti');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var pad = Math.max(20, Math.round(hostRect.width * 0.32));
    var width = Math.round(hostRect.width + pad * 2);
    var height = Math.round(hostRect.height + pad * 2);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var canvas = document.createElement('canvas');
    canvas.className = 'avatar-confetti';
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.left = Math.round(hostRect.left - pad) + 'px';
    canvas.style.top = Math.round(hostRect.top - pad) + 'px';
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var colors = ['#ff5c9a', '#ffd36e', '#9d7bff', '#63e6c3', '#ff8fbf'];
    var cx = width / 2;
    var cy = height / 2;
    var radius = Math.min(hostRect.width, hostRect.height) / 2;
    var particles = [];
    for (var i = 0; i < 20; i++) {
      var angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
      var speed = 46 + Math.random() * 62;
      var start = radius * (1.04 + Math.random() * 0.14);
      particles.push({
        x: cx + Math.cos(angle) * start,
        y: cy + Math.sin(angle) * start,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 24,
        size: 2.8 + Math.random() * 2.2,
        spin: (Math.random() - 0.5) * 9,
        color: colors[i % colors.length]
      });
    }
    var startedAt = null;
    var duration = 820;
    function frame(now) {
      if (startedAt === null) startedAt = now;
      var t = (now - startedAt) / duration;
      if (t >= 1 || !canvas.parentNode) { canvas.remove(); return; }
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1 - Math.pow(t, 2.2);
      for (var p = 0; p < particles.length; p++) {
        var part = particles[p];
        var x = part.x + part.vx * t;
        var y = part.y + part.vy * t + 74 * t * t;
        if (Math.hypot(x - cx, y - cy) < radius + 1) continue;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(part.spin * t);
        ctx.fillStyle = part.color;
        ctx.fillRect(-part.size / 2, -part.size / 2, part.size, part.size * 0.62);
        ctx.restore();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function openMediaCropper(kind, file, onApply) {
    if (!file || !/^image\//.test(file.type || '')) {
      toast('Выберите файл изображения', 'error');
      return;
    }
    closeMediaCropper();
    var isBanner = kind === 'banner';
    var bannerRatio = PROFILE_BANNER_ASPECT;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        if (!img.naturalWidth || !img.naturalHeight) {
          toast(isBanner ? 'Не удалось открыть баннер' : 'Не удалось открыть фото', 'error');
          return;
        }
        var overlay = document.createElement('div');
        overlay.className = 'media-crop-backdrop';
        overlay.id = 'mediaCropBackdrop';
        overlay.innerHTML =
          '<div class="media-crop-modal" role="dialog" aria-modal="true" aria-labelledby="mediaCropTitle">' +
            '<div class="media-crop-head">' +
              '<div><h3 id="mediaCropTitle">' + (isBanner ? 'Кадрирование баннера' : 'Кадрирование аватара') + '</h3>' +
              '<p>' + (isBanner ? 'Выберите видимую область баннера' : 'Выберите видимую область на фото') + '</p></div>' +
              '<button type="button" class="media-crop-close" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
            '</div>' +
            '<div class="media-crop-stage ' + (isBanner ? 'banner' : 'avatar') + '" id="mediaCropStage"' + (isBanner ? ' style="aspect-ratio:' + bannerRatio.toFixed(4) + '"' : '') + '>' +
              '<img id="mediaCropImage" alt="Выбранное фото" draggable="false">' +
              (isBanner ? '<span class="media-crop-hint">Перетащите фото, чтобы выбрать область</span>' : '') +
            '</div>' +
            '<div class="media-crop-controls">' +
              '<span class="media-crop-zoom-icon">' + icon('search', 16) + '</span>' +
              '<input type="range" id="mediaCropZoom" min="100" max="300" step="1" value="100" aria-label="Масштаб фото">' +
              '<output id="mediaCropZoomValue">100%</output>' +
            '</div>' +
            '<div class="media-crop-foot">' +
              '<button type="button" class="btn btn-secondary media-crop-cancel">Отмена</button>' +
              '<button type="button" class="btn btn-primary media-crop-apply">Применить</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(overlay);
        document.body.classList.add('media-crop-open');
        mediaCropOverlay = overlay;

        var stage = overlay.querySelector('#mediaCropStage');
        var imageEl = overlay.querySelector('#mediaCropImage');
        var zoomInput = overlay.querySelector('#mediaCropZoom');
        var zoomValue = overlay.querySelector('#mediaCropZoomValue');
        imageEl.src = ev.target.result;

        function layoutCrop() {
          var state = mediaCropState;
          if (!state || !stage) return;
          var viewW = stage.clientWidth;
          var viewH = stage.clientHeight;
          state.baseScale = Math.max(viewW / state.img.naturalWidth, viewH / state.img.naturalHeight);
          state.baseW = state.img.naturalWidth * state.baseScale;
          state.baseH = state.img.naturalHeight * state.baseScale;
          imageEl.style.width = state.baseW + 'px';
          imageEl.style.height = state.baseH + 'px';
          imageEl.style.marginLeft = (-state.baseW / 2) + 'px';
          imageEl.style.marginTop = (-state.baseH / 2) + 'px';
          applyCropTransform();
        }

        function applyCropTransform() {
          var state = mediaCropState;
          if (!state) return;
          var viewW = stage.clientWidth;
          var viewH = stage.clientHeight;
          var scaledW = state.baseW * state.zoom;
          var scaledH = state.baseH * state.zoom;
          var maxX = Math.max(0, (scaledW - viewW) / 2);
          var maxY = Math.max(0, (scaledH - viewH) / 2);
          state.offsetX = clamp(state.offsetX, -maxX, maxX);
          state.offsetY = clamp(state.offsetY, -maxY, maxY);
          imageEl.style.transform = 'translate(' + state.offsetX + 'px,' + state.offsetY + 'px) scale(' + state.zoom + ')';
          zoomValue.textContent = Math.round(state.zoom * 100) + '%';
        }

        mediaCropState = {
          kind: kind,
          img: img,
          zoom: 1,
          baseScale: 1,
          baseW: 1,
          baseH: 1,
          offsetX: 0,
          offsetY: 0
        };

        layoutCrop();

        zoomInput.addEventListener('input', function () {
          if (!mediaCropState) return;
          mediaCropState.zoom = clamp(Number(zoomInput.value) / 100 || 1, 1, 3);
          applyCropTransform();
        });

        stage.addEventListener('wheel', function (e) {
          if (!mediaCropState) return;
          e.preventDefault();
          var next = mediaCropState.zoom + (e.deltaY < 0 ? 0.08 : -0.08);
          mediaCropState.zoom = clamp(Math.round(next * 100) / 100, 1, 3);
          zoomInput.value = Math.round(mediaCropState.zoom * 100);
          applyCropTransform();
        }, { passive: false });

        var drag = null;
        stage.addEventListener('pointerdown', function (e) {
          if (!mediaCropState || (e.button !== undefined && e.button !== 0)) return;
          drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
          stage.classList.add('is-dragging');
          if (stage.setPointerCapture) {
            try { stage.setPointerCapture(e.pointerId); } catch (err) {}
          }
          e.preventDefault();
        });
        stage.addEventListener('pointermove', function (e) {
          if (!drag || drag.id !== e.pointerId || !mediaCropState) return;
          mediaCropState.offsetX += e.clientX - drag.x;
          mediaCropState.offsetY += e.clientY - drag.y;
          drag.x = e.clientX;
          drag.y = e.clientY;
          applyCropTransform();
        });
        function endDrag(e) {
          if (!drag || (e && drag.id !== e.pointerId)) return;
          drag = null;
          stage.classList.remove('is-dragging');
        }
        stage.addEventListener('pointerup', endDrag);
        stage.addEventListener('pointercancel', endDrag);
        stage.addEventListener('lostpointercapture', endDrag);

        overlay.querySelector('.media-crop-close').addEventListener('click', closeMediaCropper);
        overlay.querySelector('.media-crop-cancel').addEventListener('click', closeMediaCropper);
        overlay.addEventListener('mousedown', function (e) {
          if (e.target === overlay) closeMediaCropper();
        });
        overlay.querySelector('.media-crop-apply').addEventListener('click', function () {
          var state = mediaCropState;
          if (!state || overlay.classList.contains('is-closing')) return;
          var viewW = stage.clientWidth;
          var viewH = stage.clientHeight;
          var scale = state.baseScale * state.zoom;
          var sourceW = viewW / scale;
          var sourceH = viewH / scale;
          var sourceX = state.img.naturalWidth / 2 - state.offsetX / scale - sourceW / 2;
          var sourceY = state.img.naturalHeight / 2 - state.offsetY / scale - sourceH / 2;
          sourceX = clamp(sourceX, 0, Math.max(0, state.img.naturalWidth - sourceW));
          sourceY = clamp(sourceY, 0, Math.max(0, state.img.naturalHeight - sourceH));
          var outW = isBanner ? 1600 : 400;
          var outH = isBanner ? Math.max(320, Math.round(outW * viewH / viewW)) : 400;
          var canvas = document.createElement('canvas');
          canvas.width = outW;
          canvas.height = outH;
          var ctx = canvas.getContext('2d');
          try {
            ctx.fillStyle = '#0d0a11';
            ctx.fillRect(0, 0, outW, outH);
            ctx.drawImage(state.img, sourceX, sourceY, sourceW, sourceH, 0, 0, outW, outH);
            var data = canvas.toDataURL('image/jpeg', 0.9);
            overlay.classList.add('is-closing');
            setTimeout(function () {
              closeMediaCropper();
              if (typeof onApply === 'function') onApply(data, { width: outW, height: outH, aspect: outW / outH });
            }, 230);
          } catch (err) {
            toast('Не удалось сохранить кадрирование', 'error');
          }
        });

        mediaCropKeyHandler = function (e) {
          if (e.key === 'Escape' || e.key === 'Esc') {
            e.preventDefault();
            e.stopPropagation();
            closeMediaCropper();
          }
        };
        document.addEventListener('keydown', mediaCropKeyHandler, true);
        overlay.querySelector('.media-crop-apply').focus();
      };
      img.onerror = function () {
        toast(isBanner ? 'Не удалось открыть баннер' : 'Не удалось открыть фото', 'error');
      };
      img.src = ev.target.result;
    };
    reader.onerror = function () {
      toast(isBanner ? 'Не удалось прочитать баннер' : 'Не удалось прочитать фото', 'error');
    };
    reader.readAsDataURL(file);
  }

  function isHeicFile(file) {
    if (!file) return false;
    return /^image\/(heic|heif)$/i.test(file.type || '') || /\.(heic|heif)$/i.test(file.name || '');
  }

  function isSupportedPhoto(file) {
    if (!file) return false;
    return /^image\/(jpeg|jpg|png|webp)$/i.test(file.type || '') || /\.(jpe?g|png|webp)$/i.test(file.name || '') || isHeicFile(file);
  }

  function isSupportedVideo(file) {
    if (!file) return false;
    return /^video\/(mp4|quicktime|webm|x-m4v)$/i.test(file.type || '') || /\.(mp4|mov|m4v|webm)$/i.test(file.name || '');
  }

  function copyText(text, successMessage) {
    function done() { if (successMessage) toast(successMessage, 'success'); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (e) {
        toast('Не удалось скопировать', 'error');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  var TOAST_META = {
    success: { icon: 'checkCircle', label: 'Готово' },
    error: { icon: 'alert', label: 'Ошибка' },
    warning: { icon: 'alert', label: 'Внимание' },
    info: { icon: 'info', label: 'Информация' }
  };

  function toast(message, type, opts) {
    var root = $('#toastRoot');
    if (!root) return null;
    opts = opts || {};
    var kind = TOAST_META[type] ? type : 'success';
    var meta = TOAST_META[kind];
    var el = document.createElement('div');
    el.className = 'toast is-' + kind + (opts.actionLabel ? ' has-action' : '');
    el.setAttribute('role', kind === 'error' || kind === 'warning' ? 'alert' : 'status');
    el.innerHTML = '<span class="toast-icon">' + icon(meta.icon, 15) + '</span>' +
      '<span class="toast-copy"><span class="toast-label">' + meta.label + '</span>' +
      '<span class="toast-text">' + esc(message) + '</span></span>' +
      (opts.actionLabel
        ? '<button type="button" class="toast-action">' + esc(opts.actionLabel) + '</button>'
        : '');
    root.appendChild(el);
    var closed = false;
    function dismiss() {
      if (closed) return;
      closed = true;
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }
    var timer = setTimeout(dismiss, opts.duration || 3200);
    var actionBtn = el.querySelector('.toast-action');
    if (actionBtn) {
      actionBtn.addEventListener('click', function () {
        clearTimeout(timer);
        dismiss();
        if (typeof opts.onAction === 'function') opts.onAction();
      });
    }
    return el;
  }

  /* ============================================================
     Seed data
     ============================================================ */

  function atDayOffset(days, h, m) {
    var d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  }

  function seedOrder() {
    var now = Date.now();
    var created = new Date(2026, 11, 16, 14, 37, 0).getTime();
    return {
      id: '48273',
      createdAt: created,
      status: 'pickup',
      items: [{
        lotId: 'seed-order-item',
        title: 'Шёлковый комплект с кружевом',
        image: 'assets/products/black2.jpg',
        basePrice: 63,
        price: 70,
        qty: 1,
        options: { wear: '1-2', perfume: true, video: false },
        seller: { id: 'luna', name: 'LunaShop', avatar: 'assets/avatars/luna.jpg' }
      }],
      total: 70,
      delivery: {
        provider: 'СДЭК',
        tracking: '142681230',
        point: 'Постамат СДЭК №РZ739',
        address: 'г. Пенза, ул. Московская, д. 12',
        hours: '08:00 — 22:00'
      },
      deadline: now + 48 * 3600 * 1000,
      timeline: { frozenAt: created, shippedAt: created + 22 * 3600 * 1000, pickupAt: now - 2 * 3600 * 1000 },
      buyerConfirmed: false
    };
  }

  function seedBuyerRequests() {
    var now = Date.now();
    var day = 24 * 3600 * 1000;
    return [
      {
        id: 'brq-demo-1', buyerId: 'demo-mira', buyerName: 'Мира', category: 'sets', subcategory: 'Комплекты',
        size: 'M', footSize: '', wear: '1-2', scent: 'floral', budgetRub: 6200, city: 'Пенза',
        service: 'cdek', pickupPoint: 'СДЭК, Московская, 12', comment: 'Ищу мягкий комплект в пудровых тонах, размер M. Без жёсткого кружева.',
        status: 'published', createdAt: now - 3 * day, publishedAt: now - 3 * day + 6000, expiresAt: now + 11 * day
      },
      {
        id: 'brq-demo-2', buyerId: 'demo-nika', buyerName: 'Ника', category: 'bodysuits', subcategory: 'Боди',
        size: 'S', footSize: '', wear: '3-4', scent: 'vanilla', budgetRub: 6800, city: 'Москва',
        service: 'ozon', pickupPoint: 'Ozon, пункт выдачи № 74', comment: 'Нужно боди на вечер, можно с небольшими следами носки. Важен ванильный аромат.',
        status: 'published', createdAt: now - 2 * day, publishedAt: now - 2 * day + 6000, expiresAt: now + 12 * day
      },
      {
        id: 'brq-demo-3', buyerId: 'demo-lera', buyerName: 'Лера', category: 'stockings', subcategory: 'Чулки',
        size: '', footSize: 'M', wear: '1-2', scent: 'natural', budgetRub: 3400, city: 'Казань',
        service: '5post', pickupPoint: '', comment: 'Ищу чулки без потерь, размер M. Доставка в пункт выдачи.',
        status: 'published', createdAt: now - 1 * day, publishedAt: now - 1 * day + 6000, expiresAt: now + 13 * day
      },
      {
        id: 'brq-demo-4', buyerId: 'demo-sasha', buyerName: 'Саша', category: 'bras', subcategory: 'Кружевные',
        size: 'M', footSize: '', wear: '24h', scent: 'none', budgetRub: 4500, city: 'Санкт-Петербург',
        service: '', pickupPoint: '', comment: 'Ищу кружевной бюстгальтер без аромата, размер M.',
        status: 'published', createdAt: now - 10 * 3600 * 1000, publishedAt: now - 10 * 3600 * 1000 + 6000, expiresAt: now + 14 * day
      }
    ];
  }

  function seedChats() {
    return [
      {
        id: 'luna',
        sellerId: 'luna',
        orderId: '48273',
        unread: 1,
        updatedAt: atDayOffset(0, 15, 24),
        bannerDismissed: false,
        messages: [
          { id: 'm-l-1', type: 'text', from: 'seller', text: 'Привет! Да, комплект ещё доступен ♡', ts: atDayOffset(0, 15, 22) },
          { id: 'm-l-2', type: 'text', from: 'seller', text: 'Хорошо, отправляю сегодня ♡', ts: atDayOffset(0, 15, 24) },
          { id: 'm-l-3', type: 'text', from: 'me', text: 'А можно фото получше? ♡', ts: atDayOffset(0, 15, 25), read: true },
          { id: 'm-l-4', type: 'blocked', from: 'system', text: 'Попытка отправить контакт заблокирована', sub: 'Обмен контактами запрещён на платформе NOSHENO', ts: atDayOffset(0, 15, 25) },
          { id: 'm-l-5', type: 'ppv', title: 'Фото комплекта в деталях', from: 'seller', image: 'assets/products/pink1.jpg', price: 3, unlocked: false, ts: atDayOffset(0, 15, 26) }
        ]
      },
      {
        id: 'dark',
        sellerId: 'dark',
        lotId: 'demo-2',
        unread: 2,
        updatedAt: atDayOffset(0, 14, 52),
        bannerDismissed: false,
        messages: [
          { id: 'm-d-1', type: 'text', from: 'me', text: 'Привет! Комплект ещё в наличии?', ts: atDayOffset(0, 14, 40), read: true },
          { id: 'm-d-2', type: 'text', from: 'seller', text: 'Да, всё в порядке! ♡', ts: atDayOffset(0, 14, 52) },
          { id: 'm-d-3', type: 'text', from: 'seller', text: 'Могу отправить сегодня, если оформите до 18:00', ts: atDayOffset(0, 14, 52) }
        ]
      },
      {
        id: 'kitty',
        sellerId: 'kitty',
        lotId: 'demo-8',
        unread: 0,
        updatedAt: atDayOffset(0, 13, 37),
        bannerDismissed: false,
        messages: [
          { id: 'm-k-1', type: 'text', from: 'me', text: 'Спасибо, всё получила! Упаковка супер ♡', ts: atDayOffset(0, 13, 20), read: true },
          { id: 'm-k-2', type: 'text', from: 'seller', text: 'Спасибо за покупку! ♡', ts: atDayOffset(0, 13, 37) }
        ]
      },
      {
        id: 'sweet',
        sellerId: 'sweet',
        lotId: 'demo-6',
        unread: 0,
        updatedAt: atDayOffset(1, 18, 10),
        bannerDismissed: false,
        messages: [
          { id: 'm-s-1', type: 'text', from: 'me', text: 'Можно фото на себе?', ts: atDayOffset(1, 17, 50), read: true },
          { id: 'm-s-2', type: 'text', from: 'seller', text: 'Могу сделать фото без лица, отправлю вечером ♡', ts: atDayOffset(1, 18, 10) }
        ]
      },
      {
        id: 'roses',
        sellerId: 'roses',
        lotId: 'demo-4',
        unread: 0,
        updatedAt: atDayOffset(1, 12, 40),
        bannerDismissed: false,
        messages: [
          { id: 'm-r-1', type: 'text', from: 'seller', text: 'Отправила, проверьте ♡', ts: atDayOffset(1, 12, 40) },
          { id: 'm-r-2', type: 'text', from: 'me', text: 'Спасибо! Трек увидела', ts: atDayOffset(1, 12, 45), read: true }
        ]
      },
      {
        id: 'ardor',
        sellerId: 'ardor',
        lotId: 'demo-5',
        unread: 0,
        updatedAt: atDayOffset(5, 20, 5),
        bannerDismissed: false,
        messages: [
          { id: 'm-a-1', type: 'text', from: 'seller', text: 'Хорошего вечера! ♡', ts: atDayOffset(5, 20, 5) }
        ]
      }
    ];
  }

  /* A fresh seller with an unopened PPV proof — made for testing the paid-proof flow. */
  function seedProofChat() {
    var now = Date.now();
    return {
      id: 'mira',
      sellerId: 'mira',
      unread: 1,
      updatedAt: now - 4 * 60 * 1000,
      bannerDismissed: false,
      messages: [
        { id: 'm-p-1', type: 'text', from: 'seller', text: 'Привет! Я Mira, новенькая на NOSHENO ♡ Сделала для тебя свежий пруф — открой, если интересно.', ts: now - 9 * 60 * 1000 },
        { id: 'm-p-2', type: 'text', from: 'seller', text: 'Фото или видео без лица, всё анонимно. Если понравится — подскажу по размеру и доставке.', ts: now - 7 * 60 * 1000 },
        { id: 'm-p-3', type: 'ppv', title: 'Видео-пруф упаковки', from: 'seller', image: 'assets/products/lilac1.jpg', video: 'assets/11.webm', price: 4, unlocked: false, ts: now - 4 * 60 * 1000 }
      ]
    };
  }

  function seedTransactions() {
    return [
      {
        id: 'TXN482731', type: 'deposit', title: 'Пополнение (USDT)', amount: 50, status: 'success',
        ts: new Date(2026, 11, 16, 14, 20).getTime(), network: 'TRC-20'
      },
      {
        id: 'TXN482730', type: 'escrow_hold', title: 'Оплата заказа', amount: -70, status: 'hold',
        ts: new Date(2026, 11, 16, 14, 37).getTime(), ref: '#48273'
      },
      {
        id: 'TXN482729', type: 'withdraw', title: 'Вывод (USDT)', amount: -35, status: 'success',
        ts: new Date(2026, 11, 15, 10, 12).getTime(), network: 'TRC-20'
      },
      {
        id: 'TXN482728', type: 'deposit', title: 'Пополнение (USDT)', amount: 100, status: 'success',
        ts: new Date(2026, 11, 14, 19, 33).getTime(), network: 'TON'
      }
    ];
  }

  function defaultState() {
    return {
      v: 1,
      user: {
        nickname: 'anon48273',
        userId: generateUserId(),
        avatar: null,
        banner: null,
        bio: 'Красивое бельё, быстрая доставка',
        welcomeMessage: '',
        welcomePhoto: '',
        verified: true,
        joinedAt: new Date(2026, 10, 8).getTime(),
        rating: 4.9,
        reviews: 7,
        deals: 0,
        delivery: { '5post': true, yandex: true, cdek: true, ozon: true, russianpost: false },
        packaging: true
      },
      balance: 45,
      showDemo: true,
      lots: [],
      auctions: seedAuctions(),
      verification: {
        status: 'approved',
        photo: null,
        address: '',
        birthDate: '',
        documentType: 'passport',
        applicationId: '',
        decisionReason: '',
        submittedAt: null,
        decidedAt: null,
        reapplyAt: null
      },
      sellerApplications: [],
      sellerNotice: null,
      publishDraft: null,
      supportChat: { messages: [], greeted: false },
      wishlist: [],
      follows: [],
      cart: [],
      orders: [seedOrder()],
      deliveryRequests: [],
      statsViews: [],
      statsFavorites: [],
      buyerRequests: seedBuyerRequests(),
      buyerOffers: [],
      notifications: [],
      chats: [seedProofChat()],
      reviews: [],
      reviewPromptSeen: false,
      transactions: seedTransactions(),
      disputes: [],
      tickets: [],
      auth: {
        authenticated: false,
        hasAccount: false,
        accountId: '',
        nickname: '',
        email: '',
        passwordHash: '',
        salt: '',
        recoveryKey: '',
        method: null,
        pendingKey: false,
        attempts: 0,
        lockUntil: 0,
        ephemeral: false,
        ephemeralExpired: false,
        createdAt: null,
        migrated: false,
        purchaseAgeConfirmed: false
      },
      settings: {
        theme: 'dark',
        notifyMessages: true,
        notifyOrders: true,
        ageConfirmed: true,
        hideOnline: false,
        twoFactor: false
      },
      ui: {
        animTick: 0,
        query: '',
        sort: 'all',
        view: 'grid',
        page: 1,
        filters: { wear: 'all', categories: [], scents: [], extras: [], priceMin: '', priceMax: '' },
        orderFilter: 'all',
        statsPeriod: '30',
        statsSort: 'views',
        chatQuery: '',
        scentFilterOpen: true,
        auctionNew: false,
        notifOpen: false,
        favoritesSort: 'added'
      }
    };
  }

  function normalizeState(saved) {
    var base = defaultState();
    if (!saved || typeof saved !== 'object') return base;
    var s = saved;
    s.v = 1;
    s.user = Object.assign({}, base.user, s.user || {});
    s.user.welcomeMessage = String(s.user.welcomeMessage || '').slice(0, 500);
    if (!/^data:image\/(png|jpe?g|webp);base64,/i.test(String(s.user.welcomePhoto || ''))) s.user.welcomePhoto = '';
    s.user.delivery = Object.assign({}, base.user.delivery, s.user.delivery || {});
    var normalizedUserId = normalizeUserId(s.user.userId);
    if (!userIdLooksValid(normalizedUserId) || userIdIsTaken(normalizedUserId)) normalizedUserId = generateUserId();
    if (normalizedUserId !== s.user.userId) { s.user.userId = normalizedUserId; stateNeedsSave = true; }
    if (typeof s.user.bio !== 'string') s.user.bio = base.user.bio;
    if (s.user.banner === undefined) s.user.banner = base.user.banner;
    if (s.user.banner === PROFILE_BANNER_FALLBACK) { s.user.banner = null; stateNeedsSave = true; }
    /* Round 63: the average response time metric is no longer tracked. */
    if (s.user.responseTime !== undefined) { delete s.user.responseTime; stateNeedsSave = true; }
    if (s.user.nickname) {
      var legacyNickname = String(s.user.nickname);
      var cleanNickname = legacyNickname.replace(/[^0-9A-Za-zА-Яа-яЁё]/g, '');
      if (cleanNickname && cleanNickname !== legacyNickname) {
        s.user.nickname = cleanNickname;
        if (s.auth && String(s.auth.nickname || '') === legacyNickname) s.auth.nickname = cleanNickname;
        if (s.auth && String(s.auth.login || '') === legacyNickname) s.auth.login = cleanNickname;
        stateNeedsSave = true;
      }
    }
    var hadAuth = !!(s.auth && typeof s.auth === 'object');
    s.auth = Object.assign({}, base.auth, s.auth || {});
    if (!hadAuth && s.user && s.user.nickname) {
      /* Existing demo accounts created before the auth screen existed stay signed in. */
      s.auth.authenticated = true;
      s.auth.hasAccount = true;
      s.auth.nickname = s.user.nickname;
      s.auth.method = 'demo';
      s.auth.migrated = true;
    }
    if (s.auth.hasAccount && !s.auth.nickname) s.auth.nickname = s.user.nickname || '';
    if (s.auth.ephemeral && s.auth.authenticated) {
      /* "Чужой компьютер": a reload always ends the session and asks for login again. */
      s.auth.authenticated = false;
      s.auth.pendingKey = false;
      s.auth.ephemeralExpired = true;
    }
    s.settings = Object.assign({}, base.settings, s.settings || {});
    s.ui = Object.assign({}, base.ui, s.ui || {});
    if (['added', 'price_asc', 'price_desc'].indexOf(s.ui.favoritesSort) === -1) s.ui.favoritesSort = 'added';
    s.ui.filters = Object.assign({}, base.ui.filters, (s.ui && s.ui.filters) || {});
    var storedPriceMin = normalizeStoredFilterPrice(s.ui.filters.priceMin);
    var storedPriceMax = normalizeStoredFilterPrice(s.ui.filters.priceMax);
    if (storedPriceMin !== String(s.ui.filters.priceMin == null ? '' : s.ui.filters.priceMin)) stateNeedsSave = true;
    if (storedPriceMax !== String(s.ui.filters.priceMax == null ? '' : s.ui.filters.priceMax)) stateNeedsSave = true;
    if (storedPriceMin && storedPriceMax && Number(storedPriceMin) > Number(storedPriceMax)) {
      var swapPrice = storedPriceMin;
      storedPriceMin = storedPriceMax;
      storedPriceMax = swapPrice;
      stateNeedsSave = true;
    }
    s.ui.filters.priceMin = storedPriceMin;
    s.ui.filters.priceMax = storedPriceMax;
    ['lots', 'wishlist', 'follows', 'cart', 'orders', 'deliveryRequests', 'statsViews', 'statsFavorites', 'chats', 'reviews', 'transactions', 'disputes', 'tickets', 'auctions'].forEach(function (k) {
      if (!Array.isArray(s[k])) s[k] = base[k];
    });
    if (!Array.isArray(s.buyerRequests)) { s.buyerRequests = seedBuyerRequests(); stateNeedsSave = true; }
    if (!Array.isArray(s.buyerOffers)) { s.buyerOffers = []; stateNeedsSave = true; }
    /* Sizes are letter-only now. Quietly upgrade old numeric foot sizes so a
       saved draft, request or lot never shows a stale 36–41 value. */
    var legacySizeLetters = { '36': 'XS', '37': 'S', '38': 'M', '39': 'L', '40': 'XL', '41': 'XXL' };
    function upgradeLetterSize(value) { return legacySizeLetters[String(value || '')] || value; }
    function upgradeSizedItem(item) {
      if (!item) return;
      var nextSize = upgradeLetterSize(item.size);
      var nextFoot = upgradeLetterSize(item.footSize);
      if (nextSize !== item.size) { item.size = nextSize; stateNeedsSave = true; }
      if (nextFoot !== item.footSize) { item.footSize = nextFoot; stateNeedsSave = true; }
    }
    s.lots.forEach(upgradeSizedItem);
    s.auctions.forEach(upgradeSizedItem);
    s.buyerRequests.forEach(upgradeSizedItem);
    upgradeSizedItem(s.publishDraft);
    s.disputes.forEach(function (d) {
      if (!d || typeof d !== 'object') return;
      if (!d.number) d.number = 'NSH-' + String(d.id || Date.now()).slice(-6).toUpperCase();
      if (!d.kind) d.kind = 'support';
      if (!Array.isArray(d.screenshots)) d.screenshots = [];
    });
    /* Premium was removed from the product: strip its old state and history. */
    if (s.user && Object.prototype.hasOwnProperty.call(s.user, 'premium')) {
      delete s.user.premium;
      stateNeedsSave = true;
    }
    if (Array.isArray(s.transactions)) {
      var withoutPremium = s.transactions.filter(function (tx) { return !tx || tx.type !== 'premium'; });
      if (withoutPremium.length !== s.transactions.length) {
        s.transactions = withoutPremium;
        stateNeedsSave = true;
      }
    }
    /* Listing pause was removed: bring every paused lot back to active. */
    s.lots.forEach(function (lot) {
      if (lot && lot.status === 'paused') { lot.status = 'active'; stateNeedsSave = true; }
    });
    /* Categories were renamed; map legacy lots into the shared category list. */
    s.lots.forEach(function (lot) {
      if (!lot) return;
      var mapped = canonicalCategoryId(lot.category, lot.subcategory);
      if (mapped !== lot.category) { lot.category = mapped; stateNeedsSave = true; }
      if (mapped === 'other' && !lot.customCategory && lot.subcategory && lot.subcategory !== 'Другое') {
        lot.customCategory = String(lot.subcategory).slice(0, 40);
        stateNeedsSave = true;
      }
      if (mapped !== 'other') { lot.subcategory = canonicalSubcategory(mapped, lot.subcategory); }
    });
    s.auctions.forEach(function (auc) {
      if (!auc) return;
      var mappedA = canonicalCategoryId(auc.category, auc.subcategory);
      if (mappedA !== auc.category) { auc.category = mappedA; stateNeedsSave = true; }
      if (mappedA === 'other' && !auc.customCategory && auc.subcategory && auc.subcategory !== 'Другое') {
        auc.customCategory = String(auc.subcategory).slice(0, 40);
        stateNeedsSave = true;
      }
      if (mappedA !== 'other') { auc.subcategory = canonicalSubcategory(mappedA, auc.subcategory); }
    });
    /* One wear scale and one scent list: migrate old lots, auctions, orders and filters. */
    s.lots.forEach(function (lot) {
      if (!lot) return;
      var nextWear = canonicalWear(lot.wear);
      if (nextWear !== lot.wear) { lot.wear = nextWear; stateNeedsSave = true; }
      var nextScent = canonicalScent(lot.scent);
      if (nextScent !== lot.scent) { lot.scent = nextScent; stateNeedsSave = true; }
      if (lot.options && Object.prototype.hasOwnProperty.call(lot.options, 'vacuum')) {
        delete lot.options.vacuum;
        stateNeedsSave = true;
      }
      if (Object.prototype.hasOwnProperty.call(lot, 'packaging')) {
        delete lot.packaging;
        stateNeedsSave = true;
      }
    });
    s.auctions.forEach(function (auc) {
      if (!auc) return;
      var nextWearA = canonicalWear(auc.wear);
      if (nextWearA !== auc.wear) { auc.wear = nextWearA; stateNeedsSave = true; }
      var nextScentA = canonicalScent(auc.scent);
      if (nextScentA !== auc.scent) { auc.scent = nextScentA; stateNeedsSave = true; }
    });
    s.cart.forEach(function (entry) {
      if (!entry || !entry.options) return;
      var nextWearC = canonicalWear(entry.options.wear);
      if (entry.options.wear !== nextWearC) { entry.options.wear = nextWearC; stateNeedsSave = true; }
      if (Object.prototype.hasOwnProperty.call(entry.options, 'vacuum')) {
        delete entry.options.vacuum;
        stateNeedsSave = true;
      }
    });
    s.orders.forEach(function (order) {
      (order && order.items || []).forEach(function (item) {
        if (!item || !item.options) return;
        var nextWearO = canonicalWear(item.options.wear);
        if (item.options.wear !== nextWearO) { item.options.wear = nextWearO; stateNeedsSave = true; }
        if (Object.prototype.hasOwnProperty.call(item.options, 'vacuum')) {
          delete item.options.vacuum;
          stateNeedsSave = true;
        }
      });
    });
    if (s.ui && s.ui.filters) {
      if (s.ui.filters.wear && s.ui.filters.wear !== 'all') s.ui.filters.wear = canonicalWear(s.ui.filters.wear);
      if (Array.isArray(s.ui.filters.scents)) {
        s.ui.filters.scents = s.ui.filters.scents.map(canonicalScent).filter(function (id, i, arr) { return arr.indexOf(id) === i; });
      }
      s.ui.filters.extras = Array.isArray(s.ui.filters.extras)
        ? s.ui.filters.extras.filter(function (id, i, arr) { return SCENARIO_FILTER_IDS[id] && arr.indexOf(id) === i; })
        : [];
    }
    if (s.ui && s.ui.filters && Array.isArray(s.ui.filters.categories)) {
      var oldCategoryFilters = s.ui.filters.categories.join('|');
      var seenCats = {};
      var legacyCategoryIds = ['lingerie', 'erotic', 'set', 'bra', 'thongs'];
      s.ui.filters.categories = s.ui.filters.categories.map(function (id) {
        var rawId = String(id || '');
        if (!CATEGORY_IDS[rawId] && legacyCategoryIds.indexOf(rawId) === -1) return '';
        return canonicalCategoryId(rawId, '');
      }).filter(function (id) {
        if (!id || seenCats[id]) return false;
        seenCats[id] = true;
        return true;
      });
      if (s.ui.filters.categories.join('|') !== oldCategoryFilters) stateNeedsSave = true;
    }
    if (typeof s.reviewPromptSeen !== 'boolean') s.reviewPromptSeen = false;
    /* The proof-test chat is shipped once; a cleared history is never resurrected. */
    if (!s.chats.some(function (c) { return c && c.id === 'mira'; })) {
      s.chats.unshift(seedProofChat());
      stateNeedsSave = true;
    }
    s.verification = Object.assign({}, base.verification, s.verification || {});
    /* A rejected seller application never blocks the account itself. Older
       builds called this state 'blocked' and locked re-application for months;
       it is now a normal rejection with a reason and a new-application button. */
    if (s.verification.status === 'blocked') {
      s.verification.status = 'rejected';
      s.verification.reapplyAt = null;
      if (!s.verification.decisionReason) s.verification.decisionReason = 'Условия получения статуса продавца не подтверждены.';
      s.user.verified = false;
      stateNeedsSave = true;
    }
    if (s.verification.status === 'approved' && !s.user.verified) { s.user.verified = true; stateNeedsSave = true; }
    if (!Array.isArray(s.sellerApplications)) { s.sellerApplications = []; stateNeedsSave = true; }
    s.sellerApplications = s.sellerApplications.filter(function (app) { return app && typeof app === 'object'; }).map(function (app) {
      if (app.status === 'blocked') app.status = 'rejected';
      app.id = String(app.id || ('APP-' + Math.random().toString(36).slice(2, 8).toUpperCase()));
      app.status = String(app.status || 'pending');
      app.submittedAt = Number(app.submittedAt) || Date.now();
      app.updatedAt = Number(app.updatedAt) || app.submittedAt;
      app.ageChecked = !!app.ageChecked;
      app.citizenshipChecked = !!app.citizenshipChecked;
      app.citizenship = String(app.citizenship || 'РФ');
      app.reason = String(app.reason || '');
      app.internalNote = String(app.internalNote || '');
      if (!Array.isArray(app.history)) app.history = [];
      return app;
    });
    if (!s.verification.applicationId && s.sellerApplications.length) {
      s.verification.applicationId = s.sellerApplications[s.sellerApplications.length - 1].id;
      stateNeedsSave = true;
    }
    if (!s.sellerApplications.length && s.verification.submittedAt && ['pending', 'clarify', 'review', 'rejected'].indexOf(s.verification.status) !== -1) {
      var legacyApp = {
        id: 'APP-' + String(s.verification.submittedAt).slice(-6),
        status: s.verification.status,
        submittedAt: Number(s.verification.submittedAt),
        updatedAt: Number(s.verification.decidedAt) || Number(s.verification.submittedAt),
        documentType: s.verification.documentType || 'passport',
        photo: s.verification.photo || '',
        address: s.verification.address || '',
        birthDate: s.verification.birthDate || '',
        citizenship: 'РФ',
        ageChecked: false,
        citizenshipChecked: false,
        reason: s.verification.decisionReason || '',
        internalNote: '',
        history: []
      };
      s.sellerApplications.push(legacyApp);
      s.verification.applicationId = legacyApp.id;
      stateNeedsSave = true;
    }
    if (!s.sellerNotice || typeof s.sellerNotice !== 'object') s.sellerNotice = null;
    if (!s.publishDraft || typeof s.publishDraft !== 'object') s.publishDraft = null;
    if (s.settings.twoFactor) { s.settings.twoFactor = false; stateNeedsSave = true; }
    s.supportChat = Object.assign({}, base.supportChat, s.supportChat || {});
    if (!Array.isArray(s.supportChat.messages)) s.supportChat.messages = [];
    s.auctions.forEach(function (a) {
      if (!Array.isArray(a.bids)) a.bids = [];
    });
    if (typeof s.balance !== 'number' || isNaN(s.balance)) s.balance = 45;
    if (typeof s.showDemo !== 'boolean') s.showDemo = false;
    s.ui = Object.assign({}, base.ui, s.ui || {});
    if (['added', 'price_asc', 'price_desc'].indexOf(s.ui.favoritesSort) === -1) s.ui.favoritesSort = 'added';
    s.ui.view = 'grid';
    s.ui.filters = Object.assign({}, base.ui.filters, s.ui.filters || {});
    if (typeof s.ui.scentFilterOpen !== 'boolean') s.ui.scentFilterOpen = true;
    if (typeof s.ui.auctionNew !== 'boolean') s.ui.auctionNew = false;
    if (typeof s.ui.notifOpen !== 'boolean') s.ui.notifOpen = false;
    if (!Array.isArray(s.notifications)) s.notifications = [];
    s.notifications = s.notifications.filter(function (n) { return n && typeof n === 'object'; }).map(function (n) {
      n.id = String(n.id || ('ntf-' + Math.random().toString(36).slice(2, 9)));
      n.type = String(n.type || 'system');
      n.title = String(n.title || 'Уведомление');
      n.text = String(n.text || '');
      n.ts = Number(n.ts) || Date.now();
      n.read = !!n.read;
      n.ownerId = String(n.ownerId || 'me');
      n.link = String(n.link || '');
      return n;
    }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 60);
    s.chats.forEach(function (c) {
      if (!Array.isArray(c.messages)) c.messages = [];
      c.unread = Number(c.unread) || 0;
      if (!c.orderId && !c.lotId) {
        var relatedOrder = s.orders.filter(function (o) {
          return o && (o.items || []).some(function (it) { return it.seller && String(it.seller.id) === String(c.sellerId); });
        })[0];
        if (relatedOrder) c.orderId = relatedOrder.id;
      }
    });
    return s;
  }

  /* Multiple local accounts. Each account owns a snapshot, so a new
     registration never inherits the profile, orders or nickname of the
     previous account. */
  function loadAccountIndex() {
    try {
      var list = JSON.parse(localStorage.getItem(ACCOUNT_INDEX_KEY) || '[]');
      if (!Array.isArray(list)) return [];
      return list.filter(function (rec) { return !!(rec && rec.id && rec.nickname); });
    } catch (e) {
      return [];
    }
  }

  function saveAccountIndex(list) {
    try { localStorage.setItem(ACCOUNT_INDEX_KEY, JSON.stringify(list || [])); } catch (e) {}
  }

  function accountFindByLogin(login) {
    var q = String(login || '').trim().toLowerCase();
    if (!q) return null;
    var list = loadAccountIndex();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].nickname || '').toLowerCase() === q) return list[i];
      if (list[i].email && String(list[i].email).toLowerCase() === q) return list[i];
    }
    return null;
  }

  function accountFindById(id) {
    if (!id) return null;
    var list = loadAccountIndex();
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return list[i];
    return null;
  }

  function ensureActiveAccountRecord() {
    var auth = state && state.auth;
    if (!auth || !auth.hasAccount || !auth.nickname) return null;
    var list = loadAccountIndex();
    var rec = null;
    for (var i = 0; i < list.length; i++) {
      if (auth.accountId && String(list[i].id) === String(auth.accountId)) { rec = list[i]; break; }
    }
    if (!rec) {
      for (var j = 0; j < list.length; j++) {
        if (String(list[j].nickname || '').toLowerCase() === String(auth.nickname).toLowerCase()) { rec = list[j]; break; }
      }
    }
    if (!rec) {
      rec = { id: auth.accountId || uid('acc'), createdAt: Number(auth.createdAt) || Date.now() };
      list.push(rec);
    }
    rec.nickname = auth.nickname;
    rec.email = auth.email || '';
    rec.passwordHash = auth.passwordHash || '';
    rec.salt = auth.salt || '';
    rec.recoveryKey = auth.recoveryKey || '';
    rec.method = auth.method || 'nickname';
    rec.userId = (state.user && state.user.userId) || '';
    rec.createdAt = Number(auth.createdAt) || Number(rec.createdAt) || Date.now();
    rec.lastActiveAt = Date.now();
    auth.accountId = rec.id;
    saveAccountIndex(list);
    return rec;
  }

  function activeAccountSnapshot() {
    var snap = JSON.parse(JSON.stringify(state));
    snap.auth = Object.assign({}, snap.auth, {
      authenticated: false,
      pendingKey: false,
      attempts: 0,
      lockUntil: 0,
      ephemeral: false,
      ephemeralExpired: false
    });
    return snap;
  }

  function persistActiveAccount() {
    var rec = ensureActiveAccountRecord();
    if (!rec) return;
    try { localStorage.setItem(ACCOUNT_STATE_PREFIX + rec.id, JSON.stringify(activeAccountSnapshot())); } catch (e) {}
  }

  function bootstrapActiveAccount() {
    if (!state.auth || !state.auth.hasAccount || !state.auth.nickname) return;
    var before = state.auth.accountId || '';
    var rec = ensureActiveAccountRecord();
    if (rec && before !== rec.id) stateNeedsSave = true;
    persistActiveAccount();
  }

  function accountNicknameTaken(nickname) {
    var n = String(nickname || '').toLowerCase();
    if (!n) return false;
    if (AUTH_TAKEN.indexOf(n) >= 0) return true;
    var list = loadAccountIndex();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].nickname || '').toLowerCase() === n) return true;
    }
    return !!(state.auth && state.auth.hasAccount && String(state.auth.nickname || '').toLowerCase() === n);
  }

  function freshAccountState(auth) {
    var base = defaultState();
    var theme = state && state.settings ? state.settings.theme : 'dark';
    var clean = cleanAccountState();
    clean.auth = Object.assign({}, base.auth, auth || {});
    clean.user = Object.assign({}, base.user, {
      nickname: clean.auth.nickname || generatedAnonNickname(),
      userId: generateUserId(),
      avatar: null,
      banner: null,
      bio: '',
      verified: false,
      joinedAt: Date.now(),
      rating: 0,
      reviews: 0,
      deals: 0
    });
    clean.verification = Object.assign({}, base.verification, {
      status: 'none', photo: null, address: '', birthDate: '', documentType: 'passport',
      applicationId: '', decisionReason: '', submittedAt: null, decidedAt: null, reapplyAt: null
    });
    clean.sellerApplications = [];
    clean.sellerNotice = null;
    clean.settings = Object.assign({}, base.settings, {
      theme: theme,
      ageConfirmed: true,
      notifyMessages: true,
      notifyOrders: true
    });
    clean.balance = 0;
    clean.showDemo = true;
    return normalizeState(clean);
  }

  function loadAccountState(rec) {
    if (!rec) return false;
    var snap = null;
    try {
      var raw = localStorage.getItem(ACCOUNT_STATE_PREFIX + rec.id);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.v === 1) snap = normalizeState(parsed);
      }
    } catch (e) { snap = null; }
    if (!snap) snap = freshAccountState({
      accountId: rec.id,
      nickname: rec.nickname,
      hasAccount: true,
      method: rec.method || 'nickname'
    });
    snap.auth = Object.assign({}, snap.auth, {
      accountId: rec.id,
      hasAccount: true,
      authenticated: false,
      nickname: rec.nickname,
      email: rec.email || '',
      passwordHash: rec.passwordHash || '',
      salt: rec.salt || '',
      recoveryKey: rec.recoveryKey || '',
      method: rec.method || 'nickname',
      pendingKey: false,
      attempts: 0,
      lockUntil: 0,
      ephemeral: false,
      ephemeralExpired: false,
      createdAt: Number(rec.createdAt) || Date.now()
    });
    snap.user.nickname = rec.nickname;
    if (rec.userId) snap.user.userId = rec.userId;
    state = snap;
    return true;
  }

  function removeAccountRecord(id) {
    var list = loadAccountIndex().filter(function (rec) { return String(rec.id) !== String(id); });
    saveAccountIndex(list);
    try { localStorage.removeItem(ACCOUNT_STATE_PREFIX + id); } catch (e) {}
  }

  function clearAccountStore() {
    try {
      var list = loadAccountIndex();
      list.forEach(function (rec) { localStorage.removeItem(ACCOUNT_STATE_PREFIX + rec.id); });
      localStorage.removeItem(ACCOUNT_INDEX_KEY);
    } catch (e) {}
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.v === 1) return normalizeState(parsed);
      }
    } catch (e) { /* corrupted storage — start fresh */ }
    return defaultState();
  }

  function saveState() {
    if (state && state.auth && state.auth.hasAccount && state.auth.nickname) {
      var activeRecord = ensureActiveAccountRecord();
      if (activeRecord && activeRecord.id) state.auth.accountId = activeRecord.id;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      toast('Не удалось сохранить данные: хранилище заполнено', 'error');
    }
    persistActiveAccount();
  }

  var ageGateMemory = '';

  function ageGateStatus() {
    if (ageGateMemory) return ageGateMemory;
    try {
      var v = localStorage.getItem(AGE_GATE_KEY);
      if (v === 'adult' || v === 'blocked') return v;
    } catch (e) {}
    return 'unknown';
  }

  function setAgeGateStatus(value) {
    ageGateMemory = value;
    try { localStorage.setItem(AGE_GATE_KEY, value); } catch (e) {}
  }

  function renderAgeGatePage(blocked) {
    var root = $('#viewRoot');
    if (!root) return;
    document.body.classList.remove('auth-mode', 'auth-input-focus', 'filters-open');
    document.body.classList.add('age-gate-mode');
    document.body.classList.toggle('age-gate-blocked', !!blocked);
    document.documentElement.setAttribute('data-age-gate', blocked ? 'blocked' : 'ask');
    document.documentElement.removeAttribute('data-auth-boot');
    document.title = blocked ? 'Доступ закрыт — NOSHENO' : 'Подтверждение возраста — NOSHENO';
    root.className = '';
    root.setAttribute('data-route', 'age-gate');
    var photo = '<img class="age-gate-photo" src="assets/Задний фон.jpg" alt="" aria-hidden="true">';
    var mark = '<span class="age-gate-mark"><img src="assets/brand/icon-rounded-512.png" alt=""></span>';
    if (blocked) {
      root.innerHTML = '<main class="age-gate-screen" role="main">' +
        photo +
        '<div class="age-gate-glow"></div>' +
        '<section class="age-gate-card age-gate-card--blocked" role="alert">' +
          '<div class="age-gate-brand">' + mark + '<span class="age-gate-name">NOSHENO</span><span class="age-gate-18">18 лет</span></div>' +
          '<div class="age-gate-icon">' + icon('lock', 28) + '</div>' +
          '<h1>Этот сайт предназначен только для пользователей старше 18 лет.</h1>' +
        '</section>' +
      '</main>';
      return;
    }
    root.innerHTML = '<main class="age-gate-screen" role="main">' +
      photo +
      '<div class="age-gate-glow"></div>' +
      '<section class="age-gate-card">' +
        '<div class="age-gate-brand">' + mark + '<span class="age-gate-name">NOSHENO</span><span class="age-gate-18">18 лет</span></div>' +
        '<div class="age-gate-icon">' + icon('checkCircle', 30) + '</div>' +
        '<div class="age-gate-kicker">Приватный P2P-маркетплейс</div>' +
        '<h1>Площадка предназначена только для совершеннолетних</h1>' +
        '<p class="age-gate-lead">Подтверди, что тебе уже исполнилось 18 лет, чтобы продолжить.</p>' +
        '<div class="age-gate-actions">' +
          '<button type="button" class="age-gate-btn age-gate-btn--yes" data-action="age-gate-confirm">Мне есть 18 лет</button>' +
          '<button type="button" class="age-gate-btn age-gate-btn--no" data-action="age-gate-deny">Мне нет 18 лет</button>' +
        '</div>' +
        '<div class="age-gate-foot">' + icon('lock', 12) + 'Вход только для лиц старше 18 лет</div>' +
      '</section>' +
    '</main>';
  }

  var state = loadState();
  if (state.auth && state.auth.ephemeralExpired) stateNeedsSave = true;
  bootstrapActiveAccount();
  if (stateNeedsSave) saveState();

  var themeTimer = null;
  function applyTheme(theme, animate) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = next === 'light' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#f6f4f8' : '#08060a');
    var sun = $('#themeIconSun');
    var moon = $('#themeIconMoon');
    if (sun && moon) {
      sun.style.display = next === 'light' ? 'none' : '';
      moon.style.display = next === 'light' ? '' : 'none';
    }
    $$('.theme-toggle').forEach(function (btn) {
      btn.classList.toggle('is-light', next === 'light');
      btn.setAttribute('aria-checked', next === 'light' ? 'true' : 'false');
      var lbl = btn.querySelector('.theme-toggle-label');
      if (lbl) lbl.textContent = next === 'light' ? 'Светлая' : 'Тёмная';
    });
    if (animate) {
      document.documentElement.classList.add('theme-anim');
      if (themeTimer) clearTimeout(themeTimer);
      themeTimer = setTimeout(function () {
        document.documentElement.classList.remove('theme-anim');
        themeTimer = null;
      }, 680);
    }
  }

  function setTheme(theme) {
    state.settings.theme = theme === 'light' ? 'light' : 'dark';
    saveState();
    applyTheme(state.settings.theme, true);
    updateHeader();
  }

  applyTheme(state.settings.theme || 'dark');

  /* ============================================================
     Data helpers
     ============================================================ */

  function allLots() {
    return (state.showDemo ? DEMO_LOTS.slice() : []).concat(state.lots.slice());
  }

  function lotIsPublic(lot) {
    return !!lot && (lot.status || 'active') === 'active';
  }

  function publicLots() {
    return allLots().filter(lotIsPublic);
  }

  function getLotById(id) {
    if (!id) return null;
    var own = state.lots.filter(function (l) { return l.id === id; })[0];
    if (own) return own;
    if (state.showDemo) {
      var demo = DEMO_LOTS.filter(function (l) { return l.id === id; })[0];
      if (demo) return demo;
    }
    return null;
  }

  function sellerForLot(lot) {
    if (!lot) return null;
    if (lot.sellerId && SELLERS[lot.sellerId]) return SELLERS[lot.sellerId];
    if (lot.seller) return lot.seller;
    return {
      id: 'me',
      userId: state.user.userId || '',
      name: state.user.nickname,
      avatar: state.user.avatar,
      verified: state.user.verified,
      rating: state.user.rating,
      reviews: state.user.reviews,
      online: true
    };
  }

  function isOwnLot(lot) {
    if (!lot) return false;
    return lot.sellerId === 'me' || (lot.seller && lot.seller.id === 'me') || lot.owner === true;
  }

  function promoIsActive(promo) {
    if (!promo) return false;
    if (promo.active === false) return false;
    return !promo.until || Number(promo.until) > Date.now();
  }

  function isPremiumLot(lot) {
    if (!lot) return false;
    if (lot.premium === true) return true;
    if (lot.premiumUntil && Number(lot.premiumUntil) > Date.now()) return true;
    return promoIsActive(lot.premium && lot.premium.active !== undefined ? lot.premium : (lot.promotion && lot.promotion.premium));
  }

  function isPromotedLot(lot) {
    if (!lot) return false;
    var promo = lot.promotion || lot.promo;
    if (promo && (promo.pin || promo.boost === true || promo.boosted === true)) {
      var pin = promo.pin;
      if (pin) return promoIsActive(pin);
      return promoIsActive(promo);
    }
    /* Legacy demo flag: it is a pin, never the old HOT badge. */
    return lot.boosted === true;
  }

  function isBoostedLot(lot) { return isPromotedLot(lot); }

  var PREMIUM_PRICE_RUB = 149;
  var PREMIUM_DAYS = 7;
  var PIN_PRICES_RUB = { '12': 99, '24': 169 };

  function rubToUsdt(valueRub) { return round2(Number(valueRub || 0) / RUB_RATE); }
  function promotionCostRub(d) {
    if (!d) return 0;
    var total = 0;
    if (d.premium) total += PREMIUM_PRICE_RUB;
    if (d.pin && PIN_PRICES_RUB[String(d.pin)]) total += PIN_PRICES_RUB[String(d.pin)];
    return total;
  }
  function promotionCostUsdt(d) { return rubToUsdt(promotionCostRub(d)); }

  function premiumLimitInfo(category) {
    if (editingPublishLotId) {
      return { available: false, reason: 'Продвижение выбирается при публикации нового лота' };
    }
    var ownPremium = state.lots.filter(function (l) {
      return l && isPremiumLot(l) && (l.status || 'active') === 'active';
    }).length;
    if (ownPremium >= 1) {
      return { available: false, reason: 'У вас уже есть Premium-лот. Лимит — 1 на продавца.' };
    }
    var categoryLots = allLots().filter(function (l) { return l && l.category === category && (l.status || 'active') === 'active'; });
    var premiumLots = categoryLots.filter(isPremiumLot).length;
    /* 10% of active lots in the category, with one test slot for tiny categories. */
    var slots = Math.max(1, Math.floor(categoryLots.length * 0.1));
    if (premiumLots >= slots) {
      return { available: false, reason: 'Лимит Premium в категории занят — не более 10% активных лотов.' };
    }
    return { available: true, reason: '' };
  }

  function lotVideoSrc(lot) {
    if (!lot) return '';
    return String(lot.video || lot.videoCover || '');
  }

  function lotHasVideo(lot) {
    if (!lot) return false;
    return !!(lot.video || lot.videoCover);
  }

  function lotPaidOptions(lot) {
    if (!lot || !Array.isArray(lot.paidOptions)) return [];
    return lot.paidOptions.filter(function (o) {
      return o && o.on !== false && String(o.title || '').trim() && Number(o.price) > 0;
    });
  }

  function paidOptionsTotal(options) {
    if (!options || !Array.isArray(options.paid)) return 0;
    return round2(options.paid.reduce(function (sum, o) { return sum + (Number(o && o.price) || 0); }, 0));
  }

  function sellerById(id) {
    if (!id) return null;
    if (SELLERS[id]) return SELLERS[id];
    return {
      id: 'me', name: state.user.nickname, avatar: state.user.avatar, verified: state.user.verified,
      rating: state.user.rating, reviews: state.user.reviews, online: true
    };
  }

  function lotImages(lot) {
    if (!lot) return [placeholderImage()];
    var list = (lot.images || []).map(function (u) { return safeImage(u); }).filter(Boolean);
    if (!list.length) return [placeholderImage()];
    return list;
  }

  function lotGalleryCount(lot) {
    return lotImages(lot).length + (lotHasVideo(lot) ? 1 : 0);
  }

  function lotThumbImages(lot) {
    if (!lot) return [placeholderImage()];
    var list = (lot.thumbs || []).map(function (u) { return safeImage(u); }).filter(Boolean);
    if (list.length) return list;
    return lotImages(lot);
  }

  function productMediaSrc(lot) {
    return lotThumbImages(lot)[0] || lotImages(lot)[0];
  }

  function totalUnread() {
    return state.chats.reduce(function (sum, c) { return sum + (Number(c.unread) || 0); }, 0);
  }

  function activeOrders() {
    return state.orders.filter(function (o) { return o.status === 'escrow' || o.status === 'shipped' || o.status === 'pickup'; });
  }

  function escrowTotal() {
    return round2(state.orders.filter(function (o) {
      return o.status === 'escrow' || o.status === 'shipped' || o.status === 'pickup' || o.status === 'dispute';
    }).reduce(function (sum, o) { return sum + Number(o.total || 0); }, 0));
  }

  function orderById(id) {
    return state.orders.filter(function (o) { return String(o.id) === String(id); })[0] || null;
  }

  function chatById(id) {
    return state.chats.filter(function (c) { return String(c.id) === String(id); })[0] || null;
  }

  function disputeById(id) {
    return state.disputes.filter(function (d) { return d.id === id; })[0] || null;
  }

  function pruneCart() {
    var before = (state.cart || []).length;
    state.cart = (state.cart || []).filter(function (entry) {
      var lot = getLotById(entry.lotId);
      return !!lot && !lotIsUnavailable(lot) && !isOwnLot(lot);
    });
    if (state.cart.length !== before) {
      saveState();
      return true;
    }
    return false;
  }

  function cartCount() {
    pruneCart();
    return state.cart.reduce(function (sum, item) { return sum + (Number(item.qty) || 1); }, 0);
  }

  function cartItems() {
    pruneCart();
    var out = [];
    state.cart.forEach(function (entry) {
      var lot = getLotById(entry.lotId);
      if (!lot) return;
      var opts = entry.options || {};
      var base = round2(lot.price);
      var extras = 0;
      Object.keys(EXTRA_PRICES).forEach(function (k) {
        if (opts[k] && (!lot.options || lot.options[k] !== false)) extras += EXTRA_PRICES[k];
      });
      extras += paidOptionsTotal(opts);
      out.push({
        lot: lot,
        qty: entry.qty || 1,
        options: opts,
        basePrice: base,
        price: round2(base + extras),
        extras: extras,
        seller: sellerForLot(lot)
      });
    });
    return out;
  }

  function calcItemPrice(lot, options) {
    var base = round2(lot.price);
    var extras = 0;
    Object.keys(EXTRA_PRICES).forEach(function (k) {
      if (options && options[k] && (!lot.options || lot.options[k] !== false)) extras += EXTRA_PRICES[k];
    });
    extras += paidOptionsTotal(options);
    return { base: base, extras: round2(extras), total: round2(base + extras) };
  }

  function optionsText(opts, lot) {
    var parts = [];
    if (opts) {
      if (opts.wear) parts.push('Срок носки: ' + wearLabel(opts.wear));
      if (Array.isArray(opts.paid)) opts.paid.forEach(function (o) { if (o && o.title) parts.push(o.title); });
    }
    return parts.join(' · ');
  }

  function addTransaction(data) {
    var tx = Object.assign({
      id: 'TXN' + Math.floor(100000 + Math.random() * 899999),
      ts: Date.now(),
      status: 'success',
      type: 'deposit',
      title: 'Операция',
      amount: 0
    }, data || {});
    state.transactions.unshift(tx);
    return tx;
  }

  function nextOrderId() {
    var max = 48273;
    state.orders.forEach(function (o) {
      var n = parseInt(String(o.id).replace(/\D/g, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return String(max + 1);
  }

  /* ============================================================
     Router & shared render
     ============================================================ */

  var currentRoute = { name: 'catalog', id: null };
  var galleryState = { lotId: null, index: 0 };
  var priceFilterTimer = null;
  var priceSliderTimer = null;
  var productTotalsAnim = { lotId: null, total: null, extras: null };
  var lightboxState = { lotId: null, index: 0 };
  var lastRouteKey = null;
  var lastAnimTick = -1;
  var authSlideTimer = null;
  var authSlideIndex = 0;
  var lastChatAtToast = 0;
  var authUi = {
    mode: 'signup',
    step: 'form',
    signupStep: 'form',
    open: false,
    gateText: '',
    forceLogin: false,
    returnHash: '',
    openEmail: false,
    error: '',
    loading: false,
    emailSent: false,
    emailTarget: '',
    demoCode: '482731',
    loginFormOpen: false,
    ageOk: false,
    fieldErrors: {},
    showPassword: false,
    lockUntil: 0,
    values: {}
  };
  var pendingAuthAction = null;
  var authResizeTimer = null;
  var authEnterTimer = null;
  var authCopyTimer = null;
  var authConsentTimer = null;
  var sellPhotos = [];
  var sellInitialized = false;
  var replyTimers = {};

  function parseRoute() {
    var hash = (location.hash || '').replace(/^#\/?/, '');
    var parts = hash.split('/').filter(Boolean);
    var name = parts[0] || 'catalog';
    var id = parts[1] || null;
    if (name === 'escrow') {
      name = 'how-orders-work';
      try { history.replaceState(null, '', '#/how-orders-work'); } catch (e) {}
    }
    var known = ['catalog', 'product', 'favorites', 'messages', 'orders', 'order', 'disputes', 'dispute', 'profile', 'seller', 'settings', 'support', 'sell', 'how-orders-work', 'auctions', 'auction', 'verify', 'requests', 'journal', 'stats'];
    if (name === 'disputes' && id) name = 'dispute';
    if (name === 'dispute' && !id) name = 'disputes';
    if (name === 'auctions' && id) name = 'auction';
    if (name === 'auction' && !id) name = 'auctions';
    if (known.indexOf(name) === -1) { name = 'catalog'; id = null; }
    return { name: name, id: id };
  }

  function navigateTo(path) {
    if (location.hash === path) {
      render();
    } else {
      location.hash = path;
    }
  }

  var softNavTimer = null;
  function softNavigateTo(path, opts) {
    opts = opts || {};
    var root = $('#viewRoot');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!root || reduced || (currentRoute.name !== 'messages' && !opts.soft)) {
      navigateTo(path);
      return;
    }
    if (softNavTimer) clearTimeout(softNavTimer);
    root.classList.add('is-soft-leaving');
    softNavTimer = setTimeout(function () {
      root.classList.remove('is-soft-leaving');
      softNavTimer = null;
      navigateTo(path);
    }, 170);
  }

  function closeMobileSortMenus() {
    $$('.mobile-sort-wrap.is-open').forEach(function (wrap) {
      wrap.classList.remove('is-open');
      var btn = wrap.querySelector('.mobile-sort-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function navGroupFor(name) {
    if (name === 'catalog' || name === 'product' || name === 'sell' || name === 'verify' || name === 'how-orders-work') return 'catalog';
    if (name === 'journal') return 'journal';
    if (name === 'auctions' || name === 'auction') return 'auctions';
    if (name === 'favorites') return 'favorites';
    if (name === 'messages') return 'messages';
    if (name === 'requests') return 'requests';
    return 'profile';
  }

  function updateHeader() {
    var group = navGroupFor(currentRoute.name);
    $$('.nav-link[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === group);
    });
    $$('.tab-link[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === group || (group === 'catalog' && a.getAttribute('data-nav') === 'catalog'));
    });

    var authed = isAuthenticated();
    var sellerMode = authed && currentUserIsSeller();
    var requestsNav = $('#navRequests');
    if (requestsNav) {
      requestsNav.classList.toggle('hidden', !authed);
      if (authed) {
        var requestsLabel = $('#navRequestsLabel');
        if (requestsLabel) requestsLabel.textContent = sellerMode ? 'Запросы покупателей' : 'Мои запросы';
        requestsNav.setAttribute('data-action', sellerMode ? 'open-seller-requests' : 'open-buyer-requests');
        requestsNav.setAttribute('aria-label', sellerMode ? 'Запросы покупателей' : 'Мои запросы');
        var publishedRequests = (state.buyerRequests || []).filter(function (r) {
          return r && r.buyerId !== 'me' && ['published', 'offers'].indexOf(r.status) !== -1;
        }).length;
        var requestsBadge = $('#navRequestsBadge');
        if (requestsBadge) {
          var requestsCount = sellerMode ? publishedRequests : activeBuyerRequestCount();
          requestsBadge.textContent = requestsCount;
          requestsBadge.classList.toggle('hidden', requestsCount === 0);
          requestsBadge.classList.toggle('is-on', requestsCount > 0);
        }
      }
    }
    var headerRequest = $('#headerRequestButton');
    if (headerRequest) headerRequest.classList.toggle('hidden', !authed || sellerMode);
    var headerSellerRequests = $('#headerSellerRequests');
    if (headerSellerRequests) headerSellerRequests.classList.toggle('hidden', !authed || !sellerMode);
    var loginBtn = $('#headerLoginButton');
    if (loginBtn) loginBtn.classList.toggle('hidden', authed);
    var avatarBtn = $('#avatarButton');
    if (avatarBtn) avatarBtn.classList.toggle('hidden', !authed);
    var notifWrap = $('#notifWrap');
    if (notifWrap) notifWrap.classList.toggle('hidden', !authed);
    if (!authed) closeNotificationsPanel();

    var unread = authed ? totalUnread() : 0;
    var navBadge = $('#navMessagesBadge');
    if (navBadge) {
      navBadge.textContent = unread;
      navBadge.classList.remove('hidden');
      navBadge.classList.toggle('is-on', unread > 0);
    }
    var mobBadge = $('#mobileMessagesBadge');
    if (mobBadge) {
      mobBadge.textContent = unread;
      mobBadge.classList.remove('hidden');
      mobBadge.classList.toggle('is-on', unread > 0);
    }
    var cartBadge = $('#cartBadge');
    if (cartBadge) {
      cartBadge.textContent = cartCount();
      cartBadge.classList.toggle('hidden', cartCount() === 0);
    }

    /* The red auctions dot is an event marker, not permanent decoration. */
    var liveAuctions = (state.auctions || []).filter(function (a) { return auctionStatus(a) === 'live'; }).length;
    var auctionDot = $('.nav-live-dot');
    if (auctionDot) auctionDot.classList.toggle('is-on', !!state.ui.auctionNew && liveAuctions > 0);
    var auctionNav = $('.nav-link[data-nav="auctions"]');
    if (auctionNav) auctionNav.classList.toggle('has-new-auction', !!state.ui.auctionNew && liveAuctions > 0);

    refreshNotificationsUi();
    var notifLabel = $('#notifUnreadLabel');
    if (notifLabel) {
      var nUnread = unreadNotifications().length;
      notifLabel.textContent = nUnread ? (nUnread + ' ' + plural(nUnread, ['новое', 'новых', 'новых'])) : 'Новых событий нет';
    }

    var blocked = isSellBlocked();
    var sellBtn = $('#headerSellButton');
    if (sellBtn) sellBtn.classList.toggle('hidden', blocked);
    document.body.classList.toggle('sell-blocked', blocked);

    var headerOnlineDot = document.querySelector('#avatarButton .online-dot');
    if (headerOnlineDot) headerOnlineDot.classList.toggle('hidden', !!state.settings.hideOnline);
    var media = $('#headerAvatarMedia');
    if (media) {
      if (state.user.avatar) {
        media.innerHTML = '<img src="' + esc(safeImage(state.user.avatar, initialAvatar(state.user.nickname))) + '" alt="Аватар">';
      } else {
        media.textContent = String(state.user.nickname || 'N').charAt(0).toUpperCase();
      }
    }

    var search = $('#globalSearch');
    if (search && search.value !== state.ui.query) search.value = state.ui.query;
    var searchMobile = $('#globalSearchMobile');
    if (searchMobile && searchMobile.value !== state.ui.query) searchMobile.value = state.ui.query;
    var clear = $('#searchClear');
    if (clear) clear.classList.toggle('hidden', !state.ui.query);
  }

  function closeAllModals() {
    stopPublishAutosave();
    var root = $('#modalRoot');
    if (root) root.innerHTML = '';
    document.body.classList.remove('modal-open');
    document.body.classList.remove('cart-drawer-open');
    document.body.classList.remove('support-chat-open');
    supportReplyTo = null;
    profileSettingsDirty = false;
    profileSettingsSaving = false;
  }

  function openModal(innerHtml, opts) {
    opts = opts || {};
    closeAllModals();
    var root = $('#modalRoot');
    var wrap = document.createElement('div');
    wrap.className = 'modal-backdrop' + (opts.drawer ? ' drawer' : '');
    wrap.setAttribute('data-modal-backdrop', '');
    if (opts.drawer) {
      wrap.innerHTML = innerHtml;
    } else {
      wrap.innerHTML = '<div class="modal ' + (opts.wide ? 'wide' : '') + ' ' + (opts.narrow ? 'narrow' : '') + (opts.className ? ' ' + opts.className : '') + '" role="dialog" aria-modal="true">' + innerHtml + '</div>';
    }
    root.appendChild(wrap);
    document.body.classList.add('modal-open');
    initCardMediaCarousels();
    var focusable = wrap.querySelector('input, select, textarea, button');
    if (focusable && !opts.noFocus) {
      setTimeout(function () { try { focusable.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
  }

  function closeModal() {
    var settingsModal = document.querySelector('.profile-settings-modal');
    if (settingsModal && !profileSettingsSaving) {
      var settingsForm = settingsModal.querySelector('form[data-form="profile-settings"]');
      if (profileSettingsDirty && settingsForm) {
        saveProfileSettings(settingsForm, { auto: true });
        return;
      }
      closeProfileSettingsAnimated();
      return;
    }
    if (document.querySelector('.publish-modal') && publishDraftState) savePublishDraft(true);
    var publishBackdrop = document.querySelector('.modal-backdrop .publish-modal') ? document.querySelector('#modalRoot .modal-backdrop') : null;
    if (publishBackdrop) {
      if (publishBackdrop.classList.contains('publish-closing')) return;
      publishBackdrop.classList.add('publish-closing');
      setTimeout(function () { closeAllModals(); }, 180);
      document.body.classList.remove('auth-input-focus');
      return;
    }
    closeAllModals();
    document.body.classList.remove('auth-input-focus');
  }

  function closeProfileSettingsAnimated() {
    var backdrop = document.querySelector('#modalRoot .modal-backdrop');
    if (!backdrop) { closeAllModals(); return; }
    backdrop.classList.add('settings-closing');
    setTimeout(function () { closeAllModals(); }, 180);
  }

  function setPage(viewName) {
    document.body.setAttribute('data-view', viewName);
    document.body.classList.remove('filters-open');
  }

  /* ============================================================
     Authentication & onboarding
     ============================================================ */

  var AUTH_MEDIA_DIR = 'assets/auth/';
  var AUTH_MEDIA_MANIFEST = AUTH_MEDIA_DIR + 'manifest.json';
  var AUTH_MEDIA_AUTODETECT = 23;
  var AUTH_MEDIA_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
  var AUTH_MEDIA = [];
  var authMediaFiles = null;
  var authMediaLoadPromise = null;
  var authMediaOrder = null;
  var authLastFirstSrc = null;
  var AUTH_TAKEN = ['luna', 'dark', 'kitty', 'sweet', 'roses', 'ardor', 'anon48273', 'anon_48273', 'admin', 'nosheno', 'moderator', 'support', 'escrow'];
  var AUTH_DOC_TITLES = {
    terms: 'Условия использования',
    privacy: 'Политика конфиденциальности',
    rules: 'Правила площадки',
    anonymity: 'Политика анонимности'
  };

  function isAuthenticated() {
    return !!(state.auth && state.auth.authenticated);
  }

  var AUTH_ROUTE_GUARDS = ['messages', 'orders', 'order', 'disputes', 'dispute', 'profile', 'settings', 'sell', 'verify', 'favorites', 'requests', 'stats'];
  var AUTH_GATE_COPY = {
    checkout: 'Войдите или создайте аккаунт, чтобы оформить заказ.',
    delivery: 'Войдите, чтобы отправить продавцу запрос на расчёт доставки.',
    bid: 'Войдите, чтобы сделать ставку на аукционе.',
    sell: 'Войдите, чтобы разместить объявление.',
    chat: 'Войдите, чтобы открыть чат с продавцом.',
    ppv: 'Войдите, чтобы открыть платный контент.',
    account: 'Войдите, чтобы открыть этот раздел.',
    complaint: 'Войдите, чтобы отправить жалобу.',
    support: 'Войдите, чтобы написать в поддержку.',
    general: 'Войдите в аккаунт или создайте новый — это займёт минуту.'
  };

  function routeRequiresAuth(route) {
    return AUTH_ROUTE_GUARDS.indexOf(route && route.name) !== -1;
  }

  function primeAuthGate(pending, text) {
    closeAllModals();
    pendingAuthAction = pending || null;
    authUi.open = true;
    authUi.started = true;
    authUi.mode = state.auth.hasAccount ? 'login' : 'signup';
    authUi.loginFormOpen = false;
    authUi.step = 'form';
    authUi.signupStep = 'form';
    authUi.error = '';
    authUi.loading = false;
    authUi.fieldErrors = {};
    authUi.ageOk = false;
    authUi.registrationAgeConfirmed = false;
    authUi.openEmail = false;
    authUi.values = {};
    authUi.gateText = text || AUTH_GATE_COPY.general;
    authUi.forceLogin = !!(pending && pending.forceLogin);
    authUi.returnHash = (location.hash || '#/catalog');
  }

  function openAuthGate(pending, text) {
    if (ageGateStatus() !== 'adult') { render(); return false; }
    if (isAuthenticated()) return false;
    authMediaOrder = null;
    primeAuthGate(pending, text);
    render();
    return true;
  }

  function guardAuth(pending, text) {
    if (isAuthenticated()) return false;
    openAuthGate(pending || { href: location.hash || '#/catalog' }, text || AUTH_GATE_COPY.general);
    return true;
  }

  function closeAuthGate() {
    if (authUi.forceLogin || (state.auth.pendingKey && state.auth.recoveryKey)) return;
    authUi.open = false;
    authUi.gateText = '';
    authUi.forceLogin = false;
    pendingAuthAction = null;
    if (routeRequiresAuth(parseRoute())) {
      navigateTo('#/catalog');
    } else {
      render();
    }
  }

  function runPendingAuthAction(pending) {
    if (!pending) return;
    if (pending.href && location.hash !== pending.href) {
      try { history.replaceState(null, '', pending.href); } catch (e) { location.hash = pending.href; }
    }
    if (pending.type === 'delivery-request' && pending.lotId) {
      openDeliveryRequestModal(pending.lotId);
    } else if (pending.type === 'checkout-lot' && pending.lotId) {
      openCheckoutForLot(pending.lotId);
    } else if (pending.type === 'checkout-cart') {
      openCheckoutForCart();
    } else if (pending.type === 'bid' && pending.id) {
      var route = parseRoute();
      if (route.name !== 'auction' || route.id !== pending.id) {
        navigateTo('#/auction/' + encodeURIComponent(pending.id));
        setTimeout(function () { openAuctionBidModal(pending.id); }, 180);
      } else {
        openAuctionBidModal(pending.id);
      }
    } else if (pending.type === 'auction-checkout' && pending.id) {
      openAuctionCheckout(pending.id, pending.mode || 'win');
    } else if (pending.type === 'chat' && pending.sellerId) {
      openChatWithSeller(pending.sellerId, pending.lotId);
    } else if (pending.type === 'ppv' && pending.chatId) {
      buyPpvModal(pending.chatId, pending.msgId);
    } else if (pending.type === 'complaint') {
      openComplaintModal(pending.sellerId, pending.chatId);
    } else if (pending.type === 'support') {
      openSupportTelegram();
    } else if (pending.type === 'publish') {
      openPublishModal();
    } else if (pending.type === 'profile') {
      openProfileSettings();
    } else if (pending.type === 'buyer-request') {
      openBuyerRequestModal();
    }
  }

  function authMediaUrl(name) {
    return AUTH_MEDIA_DIR + encodeURIComponent(String(name || '').trim());
  }

  function authMediaNameValid(name) {
    name = String(name || '').trim();
    return !!name && name.indexOf('/') === -1 && /\.(?:jpe?g|png|webp)$/i.test(name);
  }

  function probeAuthMediaName(name) {
    var url = authMediaUrl(name);
    var viaImage = function () {
      return new Promise(function (resolve) {
        var img = new Image();
        img.onload = function () { resolve(true); };
        img.onerror = function () { resolve(false); };
        img.src = url;
      });
    };
    if (!window.fetch) return viaImage();
    /* A HEAD request checks the numbered slot without downloading the
       full-resolution photo. The file itself loads only when its slide
       approaches the screen. */
    return window.fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function (res) {
      if (res && res.ok) return true;
      if (res && res.status === 405) return viaImage();
      return false;
    }).catch(viaImage);
  }

  function probeAuthMediaFiles(names) {
    return Promise.all(names.map(probeAuthMediaName)).then(function (results) {
      return names.filter(function (_, i) { return results[i]; });
    });
  }

  function firstAuthMediaName(names) {
    var attempt = function (e) {
      if (e >= names.length) return Promise.resolve(null);
      return probeAuthMediaName(names[e]).then(function (ok) {
        return ok ? names[e] : attempt(e + 1);
      });
    };
    return attempt(0);
  }

  function authMediaNumber(i, padded) {
    return (padded && i < 10 ? '0' : '') + i;
  }

  function authMediaSlotNames(i, padded) {
    var base = authMediaNumber(i, padded);
    return AUTH_MEDIA_EXTENSIONS.map(function (ext) { return base + '.' + ext; });
  }

  function discoverAuthMediaFiles() {
    var firstNames = [];
    AUTH_MEDIA_EXTENSIONS.forEach(function (ext) {
      firstNames.push('01.' + ext, '1.' + ext);
    });
    /* Numbered sets start at 01 or 1. The first frame reveals the naming
       style, so the other slots are probed with one pattern only. */
    return firstAuthMediaName(firstNames).then(function (first) {
      if (!first) return [];
      var padded = first.charAt(0) === '0';
      var slots = [];
      for (var i = 2; i <= AUTH_MEDIA_AUTODETECT; i++) {
        slots.push(authMediaSlotNames(i, padded));
      }
      return Promise.all(slots.map(firstAuthMediaName)).then(function (rest) {
        return [first].concat(rest.filter(Boolean));
      });
    });
  }

  function loadAuthMedia() {
    if (authMediaFiles) return Promise.resolve(AUTH_MEDIA);
    if (authMediaLoadPromise) return authMediaLoadPromise;
    var fallback = function () {
      return discoverAuthMediaFiles();
    };
    var request = window.fetch ? window.fetch(AUTH_MEDIA_MANIFEST, { cache: 'no-store' }).then(function (res) {
      return res && res.ok ? res.json() : null;
    }).then(function (data) {
      var declared = data && Array.isArray(data.files) ? data.files.filter(authMediaNameValid) : [];
      return declared.length ? probeAuthMediaFiles(declared) : fallback();
    }).catch(fallback) : fallback();
    authMediaLoadPromise = request.then(function (files) {
      authMediaFiles = files;
      AUTH_MEDIA = files.map(function (name) {
        return { src: authMediaUrl(name), type: 'image', pos: 'center 42%' };
      });
      authMediaOrder = null;
      return AUTH_MEDIA;
    });
    return authMediaLoadPromise;
  }

  function authMediaShuffled() {
    if (!authMediaOrder) {
      authMediaOrder = AUTH_MEDIA.slice();
      for (var i = authMediaOrder.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = authMediaOrder[i];
        authMediaOrder[i] = authMediaOrder[j];
        authMediaOrder[j] = tmp;
      }
      var previousFirst = authLastFirstSrc;
      if (!previousFirst) {
        try { previousFirst = sessionStorage.getItem('nosheno_auth_first_frame'); } catch (e) {}
      }
      if (authMediaOrder.length > 1 && authMediaOrder[0].src === previousFirst) {
        var swap = 1 + Math.floor(Math.random() * (authMediaOrder.length - 1));
        var keep = authMediaOrder[0];
        authMediaOrder[0] = authMediaOrder[swap];
        authMediaOrder[swap] = keep;
      }
      authLastFirstSrc = authMediaOrder.length ? authMediaOrder[0].src : null;
      try { if (authLastFirstSrc) sessionStorage.setItem('nosheno_auth_first_frame', authLastFirstSrc); } catch (e) {}
    }
    return authMediaOrder;
  }

  function authSlidesMarkup(media) {
    return (media || []).map(function (shot, i) {
      var eager = i < 3;
      var pos = shot.pos || 'center 42%';
      var image = eager
        ? ' style="background-image:url(\'' + shot.src + '\');background-position:' + pos + '"'
        : ' data-auth-bg="' + esc(shot.src) + '" data-auth-pos="' + esc(pos) + '"';
      return '<div class="auth-slide auth-slide--image' + (i === 0 ? ' is-active' : '') + '">' +
        '<div class="auth-slide-image"' + image + '></div>' +
      '</div>';
    }).join('');
  }

  function authBarsMarkup(media) {
    return (media || []).map(function (_, i) {
      return '<button type="button" class="auth-slide-bar' + (i === 0 ? ' is-active' : '') + '" data-action="auth-slide" data-index="' + i + '" aria-label="Кадр ' + (i + 1) + '" aria-current="' + (i === 0 ? 'true' : 'false') + '"><span></span></button>';
    }).join('');
  }

  function refreshAuthMedia() {
    var host = document.querySelector('.auth-slides[data-auth-slides]');
    if (!host || !authMediaFiles || !authMediaFiles.length) return;
    var media = authMediaShuffled();
    host.classList.remove('is-empty');
    host.innerHTML = authSlidesMarkup(media);
    var barsHost = document.querySelector('.auth-slide-bars');
    if (barsHost) barsHost.innerHTML = authBarsMarkup(media);
    setAuthSlide(0);
  }

  function stopAuthSlider() {
    if (authSlideTimer) {
      clearTimeout(authSlideTimer);
      authSlideTimer = null;
    }
  }

  function scheduleAuthSlide(index) {
    stopAuthSlider();
    var slide = document.querySelectorAll('.auth-slide')[index];
    if (!slide) return;
    authSlideTimer = setTimeout(function () {
      setAuthSlide(authSlideIndex + 1);
    }, 9500);
  }

  function setAuthSlide(index) {
    var slides = document.querySelectorAll('.auth-slide');
    var bars = document.querySelectorAll('.auth-slide-bar');
    if (!slides.length) return;
    stopAuthSlider();
    var next = ((index % slides.length) + slides.length) % slides.length;
    var outgoing = null;
    for (var j = 0; j < slides.length; j++) {
      if (slides[j].classList.contains('is-active') && j !== next) outgoing = slides[j];
      slides[j].classList.remove('is-leaving');
    }
    authSlideIndex = next;
    for (var p = 0; p < 3; p++) {
      var upcoming = slides[(next + p) % slides.length];
      var upcomingImage = upcoming && upcoming.querySelector('.auth-slide-image');
      if (upcomingImage && !upcomingImage.style.backgroundImage && upcomingImage.getAttribute('data-auth-bg')) {
        upcomingImage.style.backgroundImage = "url('" + upcomingImage.getAttribute('data-auth-bg') + "')";
        upcomingImage.style.backgroundPosition = upcomingImage.getAttribute('data-auth-pos') || 'center 42%';
      }
    }
    for (var i = 0; i < slides.length; i++) {
      slides[i].classList.toggle('is-active', i === next);
      if (i === next) { void slides[i].offsetWidth; }
    }
    if (outgoing) {
      outgoing.classList.add('is-leaving');
      setTimeout(function () { outgoing.classList.remove('is-leaving'); }, 3000);
    }
    for (var b = 0; b < bars.length; b++) {
      bars[b].classList.toggle('is-active', b === next);
      bars[b].setAttribute('aria-current', b === next ? 'true' : 'false');
    }
    scheduleAuthSlide(next);
  }

  function startAuthSlider() {
    stopAuthSlider();
    if (!document.querySelector('.auth-slides[data-auth-slides]')) return;
    if (!authMediaFiles) {
      loadAuthMedia().then(refreshAuthMedia);
      return;
    }
    if (!AUTH_MEDIA.length) return;
    setAuthSlide(0);
  }

  function restartAuthSliderFrom(index) {
    setAuthSlide(index);
  }

  function resetAuthUi() {
    authUi = {
      mode: 'signup',
      step: 'form',
      signupStep: 'form',
      open: false,
      gateText: '',
      forceLogin: false,
      returnHash: '',
      openEmail: false,
      error: '',
      loading: false,
      emailSent: false,
      emailTarget: '',
      demoCode: '482731',
      loginFormOpen: false,
      ageOk: false,
      fieldErrors: {},
      showPassword: false,
      lockUntil: 0,
      values: {}
    };
  }

  function authNicknameStatus(value) {
    var nick = String(value || '').trim().toLowerCase();
    if (nick.length < 3) return null;
    return accountNicknameTaken(nick) ? 'taken' : 'free';
  }

  function authNicknameValid(value) {
    return /^[a-zA-Zа-яА-ЯЁё0-9]{3,24}$/.test(String(value || '').trim());
  }

  function authPasswordScore(value) {
    var pw = String(value || '');
    var score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Za-zА-Яа-я]/.test(pw) && /\d/.test(pw)) score++;
    if (pw.length >= 10) score++;
    if (/[^A-Za-zА-Яа-я0-9]/.test(pw) || (/[A-Z]/.test(pw) && /[a-z]/.test(pw))) score++;
    return Math.min(4, score);
  }

  function authPasswordValid(value) {
    var pw = String(value || '');
    return pw.length >= 8 && /[A-Za-zА-Яа-я]/.test(pw) && /\d/.test(pw);
  }

  function authEmailValid(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
  }

  function authStrengthMarkup(value) {
    var score = authPasswordScore(value);
    var labels = ['Минимум 8 символов, буквы и цифры', 'Слабый пароль', 'Средний пароль', 'Хороший пароль', 'Надёжный пароль'];
    var cls = score ? ' score-' + score : '';
    return '<div class="auth-strength' + cls + '" id="authStrength">' +
      '<div class="auth-strength-bars">' +
        [0, 1, 2, 3].map(function (i) { return '<span class="' + (i < score ? 'is-on' : '') + '"></span>'; }).join('') +
      '</div>' +
      '<div class="auth-strength-label" id="authStrengthLabel">' + labels[score] + '</div>' +
    '</div>';
  }

  function authFieldClass(name) {
    return 'auth-field' + ((authUi.fieldErrors && authUi.fieldErrors[name]) ? ' is-error' : '');
  }

  function clearAuthFieldError(field) {
    if (!field) return;
    field.classList.remove('is-error');
    var msg = field.querySelector('.auth-field-error');
    if (msg) msg.remove();
  }

  function authErrorMarkup() {
    var msg = authUi.error || '';
    return '<div class="auth-error' + (msg ? ' is-show' : '') + '" role="alert">' + (msg ? icon('alert', 15) + '<span>' + esc(msg) + '</span>' : '') + '</div>';
  }

  function authAgeMarkup(id, checked, compact) {
    return '<div class="auth-agree-row' + (compact ? ' is-compact' : '') + '">' +
      '<label class="auth-check" aria-label="Мне исполнилось 18 лет">' +
        '<input type="checkbox" id="' + id + '" data-auth-age="' + id + '" aria-label="Мне исполнилось 18 лет" ' + (checked ? 'checked' : '') + '>' +
        '<span class="auth-check-box">' + icon('check', 12, '', 2.4) + '</span>' +
      '</label>' +
      '<div class="auth-agree-text"><label class="auth-age-label" for="' + id + '">Мне исполнилось 18 лет, и я принимаю</label> ' +
        '<button type="button" class="auth-legal" data-action="auth-legal" data-doc="rules">Правила площадки</button> и ' +
        '<button type="button" class="auth-legal" data-action="auth-legal" data-doc="anonymity">Политику анонимности</button>' +
      '</div>' +
    '</div>';
  }

  function authConsentMarkup(id, checked, compact) {
    return '<div class="auth-consent' + (compact ? ' is-compact' : '') + '">' +
      '<label class="auth-consent-check" for="' + id + '">' +
        '<input type="checkbox" id="' + id + '" data-auth-consent="' + id + '" aria-label="Согласие с условиями и подтверждение 18 лет" ' + (checked ? 'checked' : '') + '>' +
        '<span class="auth-consent-box">' + icon('check', 12, '', 2.6) + '</span>' +
      '</label>' +
      '<div class="auth-consent-text">Продолжая, вы подтверждаете, что вам есть 18 лет, и принимаете ' +
        '<button type="button" class="auth-legal" data-action="auth-legal" data-doc="terms">Условия использования</button> и ' +
        '<button type="button" class="auth-legal" data-action="auth-legal" data-doc="privacy">Политику конфиденциальности</button>' +
      '</div>' +
    '</div>';
  }

  function authConsentChecked(scope) {
    var input = (scope || document).querySelector('[data-auth-consent]');
    return !!(input && input.checked);
  }

  function authConsentError(scope) {
    var root = scope || document;
    var row = root.querySelector('.auth-consent');
    if (!row) return false;
    row.classList.remove('is-error', 'is-shake');
    void row.offsetWidth;
    row.classList.add('is-error', 'is-shake');
    if (authConsentTimer) clearTimeout(authConsentTimer);
    authConsentTimer = setTimeout(function () {
      var live = document.querySelector('.auth-consent.is-shake');
      if (live) live.classList.remove('is-shake');
    }, 1250);
    var input = row.querySelector('[data-auth-consent]');
    if (input) {
      try { input.focus({ preventScroll: true }); } catch (e) {}
    }
    try { row.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    return true;
  }

  function authLegalNoteMarkup() {
    return '<p class="auth-legal-note">Продолжая, вы подтверждаете, что вам есть 18 лет, и принимаете ' +
      '<button type="button" class="auth-legal" data-action="auth-legal" data-doc="terms">Условия использования</button> и ' +
      '<button type="button" class="auth-legal" data-action="auth-legal" data-doc="privacy">Политику конфиденциальности</button>.</p>';
  }

  function authLogoMarkup(modifier) {
    return '<div class="auth-logo ' + (modifier || '') + '">' +
      '<span class="auth-logo-mark">N</span>' +
      '<span class="auth-logo-text">NOSHENO</span>' +
    '</div>';
  }

  function authRefLogoMarkup() {
    return '<div class="auth-ref-logo">' +
      '<span class="auth-ref-heart">' + icon('heart', 32) + '</span>' +
      '<span class="auth-ref-word">НОШЕНО</span>' +
    '</div>';
  }

  function authRefTopSwitch() {
    var signup = authUi.mode === 'signup';
    return '<button type="button" class="auth-ref-switch" data-action="auth-mode" data-mode="' + (signup ? 'login' : 'signup') + '">' +
      '<span>' + (signup ? 'Уже есть аккаунт?' : 'Ещё нет аккаунта?') + '</span>' +
      '<b>' + (signup ? 'Войти' : 'Создать') + '</b>' + icon('arrowRight', 15) +
    '</button>';
  }

  function authRefHeader() {
    return '<div class="auth-ref-head">' + authRefLogoMarkup() + authRefTopSwitch() + '</div>';
  }

  function renderAuthVisual() {
    var media = authMediaShuffled();
    var compact = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;
    var slides = authSlidesMarkup(media);
    var bars = authBarsMarkup(media);
    return '<section class="auth-visual" aria-label="О площадке">' +
      '<div class="auth-slides' + (media.length ? '' : ' is-empty') + '" data-auth-slides>' + slides + '</div>' +
      '<div class="auth-visual-shade"></div>' +
      '<div class="auth-brand">' + authLogoMarkup() +
        '<span class="auth-brand-tag">P2P • 18+</span>' +
      '</div>' +
      '<div class="auth-mobile-slogan">Для взрослых, которые знают, что ищут. • 18+</div>' +
      (compact ? '' : '<div class="auth-promo">' +
        '<div class="auth-promo-kicker"><span class="auth-live-dot"></span>Приватно по умолчанию</div>' +
        '<h1>Для взрослых, которые знают, <em>что ищут.</em></h1>' +
        '<p class="auth-promo-lead">НОШЕНО — нишевый маркетплейс ношеных вещей для личных предпочтений. Осознанный выбор и уважение к границам.</p>' +
        '<div class="auth-benefits">' +
          '<div class="auth-benefit">' + icon('checkCircle', 17) + '<span>Оплата рублями<br><b>или USDT</b></span></div>' +
          '<div class="auth-benefit">' + icon('lock', 16) + '<span>Без телефона<br><b>и паспорта</b></span></div>' +
          '<div class="auth-benefit">' + icon('truck', 17) + '<span>Доставка<br><b>по всей России</b></span></div>' +
        '</div>' +
        '<div class="auth-slide-bars">' + bars + '</div>' +
      '</div>') +
    '</section>';
  }

  function renderAuthTabs() {
    return '<div class="auth-tabs" role="tablist" aria-label="Регистрация или вход">' +
      '<button type="button" role="tab" aria-selected="' + (authUi.mode === 'signup' ? 'true' : 'false') + '" class="auth-tab' + (authUi.mode === 'signup' ? ' is-active' : '') + '" data-action="auth-mode" data-mode="signup">' + icon('user', 19) + 'Регистрация</button>' +
      '<button type="button" role="tab" aria-selected="' + (authUi.mode === 'login' ? 'true' : 'false') + '" class="auth-tab' + (authUi.mode === 'login' ? ' is-active' : '') + '" data-action="auth-mode" data-mode="login">' + icon('logout', 19) + 'Вход</button>' +
    '</div>';
  }

  function renderAuthQuickButtons() {
    var reg = authUi.mode === 'signup';
    return '<div class="auth-quick">' +
      '<button type="button" class="auth-quick-btn" data-action="auth-quick" data-method="telegram">' +
        '<span class="auth-quick-icon is-telegram">' + icon('telegram', 17) + '</span>' +
        '<span class="auth-quick-copy"><b>' + (reg ? 'Продолжить через Telegram' : 'Войти через Telegram') + '</b><small>Бот пришлёт код подтверждения</small></span>' +
        '<span class="auth-quick-arrow">' + icon('arrowRight', 15) + '</span>' +
      '</button>' +
      '<button type="button" class="auth-quick-btn" data-action="auth-quick" data-method="ton">' +
        '<span class="auth-quick-icon is-ton">' + icon('ton', 17) + '</span>' +
        '<span class="auth-quick-copy"><b>' + (reg ? 'Подключить TON-кошелёк' : 'Войти через TON-кошелёк') + '</b><small>Tonkeeper · Telegram Wallet · QR</small></span>' +
        '<span class="auth-quick-arrow">' + icon('arrowRight', 15) + '</span>' +
      '</button>' +
    '</div>';
  }

  function renderAuthSocialButtons() {
    return '<div class="auth-social-row">' +
      '<button type="button" class="auth-social-btn" data-action="auth-quick" data-method="telegram">' +
        '<span class="auth-social-icon is-telegram">' + icon('telegram', 18) + '</span><span>Telegram</span>' +
      '</button>' +
      '<button type="button" class="auth-social-btn" data-action="auth-quick" data-method="ton">' +
        '<span class="auth-social-icon is-ton">' + icon('ton', 18) + '</span><span>TON Wallet</span>' +
      '</button>' +
    '</div>';
  }

  function authGateMarkup() {
    /* The login screen opens directly; the old "login to open this section"
       notice box is intentionally gone. */
    return '';
  }

  function renderAuthSignupSingleForm() {
    var v = authUi.values || {};
    var nick = v.signupNickname || '';
    var email = v.signupEmail || '';
    var nicStatus = authNicknameStatus(nick);
    return '<form class="auth-form auth-signup-single" data-form="auth-signup" data-step="single" novalidate>' +
      '<div class="' + authFieldClass('nickname') + '">' +
        '<label class="sr-only" for="authNickname">Никнейм</label>' +
        '<div class="auth-input-wrap">' + icon('user', 16, 'auth-input-icon') +
          '<input class="auth-input" id="authNickname" name="nickname" maxlength="24" autocomplete="username" spellcheck="false" placeholder="Ваш никнейм" aria-label="Никнейм" value="' + esc(nick) + '" data-auth-autofocus>' +
          '<span class="auth-nick-status' + (nicStatus ? ' is-' + nicStatus : '') + '" id="authNickStatus" aria-live="polite">' + (nicStatus === 'free' ? icon('checkCircle', 15) + 'Свободен' : nicStatus === 'taken' ? icon('alert', 15) + 'Занят' : '') + '</span>' +
        '</div>' +
        (authUi.fieldErrors && authUi.fieldErrors.nickname ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.nickname) + '</div>' : '') +
      '</div>' +
      '<div class="' + authFieldClass('email') + '">' +
        '<label class="sr-only" for="authSignupEmail">Электронная почта</label>' +
        '<div class="auth-input-wrap">' + icon('mail', 16, 'auth-input-icon') +
          '<input class="auth-input" id="authSignupEmail" name="email" type="email" autocomplete="email" inputmode="email" placeholder="Ваша электронная почта" aria-label="Ваша электронная почта" value="' + esc(email) + '">' +
        '</div>' +
        (authUi.fieldErrors && authUi.fieldErrors.email ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.email) + '</div>' : '') +
      '</div>' +
      '<div class="' + authFieldClass('password') + '">' +
        '<label class="sr-only" for="authPassword">Пароль</label>' +
        '<div class="auth-input-wrap">' + icon('lock', 16, 'auth-input-icon') +
          '<input class="auth-input" id="authPassword" name="password" type="password" autocomplete="new-password" placeholder="Придумайте пароль" aria-label="Придумайте пароль">' +
          '<button type="button" class="auth-eye" data-action="auth-toggle-password" data-target="authPassword" aria-label="Показать пароль">' + icon('eye', 16) + '</button>' +
        '</div>' +
        (authUi.fieldErrors && authUi.fieldErrors.password ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.password) + '</div>' : '') +
        authStrengthMarkup('') +
      '</div>' +
      '<div class="' + authFieldClass('confirmPassword') + '">' +
        '<label class="sr-only" for="authPasswordConfirm">Подтвердите пароль</label>' +
        '<div class="auth-input-wrap">' + icon('lock', 16, 'auth-input-icon') +
          '<input class="auth-input" id="authPasswordConfirm" name="confirmPassword" type="password" autocomplete="new-password" placeholder="Подтвердите пароль" aria-label="Подтвердите пароль">' +
          '<button type="button" class="auth-eye" data-action="auth-toggle-password" data-target="authPasswordConfirm" aria-label="Показать пароль">' + icon('eye', 16) + '</button>' +
        '</div>' +
        (authUi.fieldErrors && authUi.fieldErrors.confirmPassword ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.confirmPassword) + '</div>' : '') +
      '</div>' +
      authConsentMarkup('authConsent', false, false) +
      authErrorMarkup() +
      '<button type="submit" class="auth-submit auth-submit--arrow' + (authUi.loading ? ' is-loading' : '') + '"' + (authUi.loading ? ' disabled' : '') + '>' +
        (authUi.loading ? '<span class="auth-spinner"></span>Создаём аккаунт…' : 'Зарегистрироваться ' + icon('arrowRight', 15)) +
      '</button>' +
    '</form>';
  }

  function renderAuthSignupForm() {
    var v = authUi.values || {};
    var nick = v.signupNickname || '';
    if (authUi.signupStep === 'password') {
      return '<form class="auth-form auth-step-form" data-form="auth-signup" data-step="password" novalidate>' +
        '<div class="auth-chosen-user"><span>Ваш никнейм</span><b>' + esc(nick) + '</b><button type="button" data-action="auth-signup-back">Изменить</button></div>' +
        '<div class="' + authFieldClass('password') + '">' +
          '<label class="auth-label" for="authPassword">Пароль</label>' +
          '<div class="auth-input-wrap">' + icon('lock', 16, 'auth-input-icon') +
            '<input class="auth-input" id="authPassword" name="password" type="password" autocomplete="new-password" placeholder="Минимум 8 символов" data-auth-autofocus>' +
            '<button type="button" class="auth-eye" data-action="auth-toggle-password" data-target="authPassword" aria-label="Показать пароль">' + icon('eye', 16) + '</button>' +
          '</div>' +
          (authUi.fieldErrors && authUi.fieldErrors.password ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.password) + '</div>' : '') +
          authStrengthMarkup('') +
        '</div>' +
        authAgeMarkup('authAge', authUi.ageOk, false) +
        authErrorMarkup() +
        '<button type="submit" class="auth-submit' + (authUi.loading ? ' is-loading' : '') + '"' + (authUi.loading ? ' disabled' : '') + '>' +
          (authUi.loading ? '<span class="auth-spinner"></span>Создаём аккаунт…' : 'Создать аккаунт') +
        '</button>' +
        authLegalNoteMarkup() +
      '</form>';
    }
    var nicStatus = authNicknameStatus(nick);
    return '<form class="auth-form auth-step-form" data-form="auth-signup" data-step="nickname" novalidate>' +
      '<div class="' + authFieldClass('nickname') + '">' +
        '<label class="auth-label" for="authNickname">Никнейм</label>' +
        '<div class="auth-input-wrap">' + icon('user', 16, 'auth-input-icon') +
          '<input class="auth-input" id="authNickname" name="nickname" maxlength="24" autocomplete="username" spellcheck="false" placeholder="например, nightflower" value="' + esc(nick) + '" data-auth-autofocus>' +
          '<span class="auth-nick-status' + (nicStatus ? ' is-' + nicStatus : '') + '" id="authNickStatus" aria-live="polite">' + (nicStatus === 'free' ? icon('checkCircle', 15) + 'Свободен' : nicStatus === 'taken' ? icon('alert', 15) + 'Занят' : '') + '</span>' +
        '</div>' +
        (authUi.fieldErrors && authUi.fieldErrors.nickname ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.nickname) + '</div>' : '<div class="auth-hint">Только буквы и цифры, 3–24 символов. Не используйте настоящее имя.</div>') +
      '</div>' +
      authErrorMarkup() +
      '<button type="submit" class="auth-submit">Продолжить ' + icon('arrowRight', 15) + '</button>' +
      '<p class="auth-step-note">Пароль придумаем на следующем шаге.</p>' +
    '</form>';
  }

  function renderAuthAnonChoice() {
    return '<button type="button" class="auth-method-card" data-action="auth-signup-anon">' +
      '<span class="auth-method-icon">' + icon('user', 19) + '</span>' +
      '<span class="auth-method-copy"><b>Анонимная регистрация</b><small>Никнейм и пароль. Email по желанию, телефон и паспорт не нужны.</small></span>' +
      '<span class="auth-quick-arrow">' + icon('arrowRight', 15) + '</span>' +
    '</button>' +
    '<p class="auth-method-note">' + icon('checkCircle', 12) + 'Резервный ключ выдадим после создания аккаунта.</p>';
  }

  function renderAuthLoginForm() {
    var v = authUi.values || {};
    /* An existing account already accepted the terms at sign-up. Keeping the
       login consent on by default avoids a silent submit block on phones. */
    return '<form class="auth-form" data-form="auth-login" novalidate>' +
      '<div class="' + authFieldClass('login') + '">' +
        '<label class="auth-label" for="authLoginId">Никнейм</label>' +
        '<div class="auth-input-wrap">' + icon('user', 16, 'auth-input-icon') +
          '<input class="auth-input" id="authLoginId" name="login" autocomplete="username" spellcheck="false" placeholder="Ваш никнейм" value="' + esc(v.loginId || '') + '" data-auth-autofocus>' +
        '</div>' +
        (authUi.fieldErrors && authUi.fieldErrors.login ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.login) + '</div>' : '') +
      '</div>' +
      '<div class="' + authFieldClass('loginPassword') + '">' +
        '<label class="auth-label" for="authLoginPassword">Пароль</label>' +
        '<div class="auth-input-wrap">' + icon('lock', 16, 'auth-input-icon') +
          '<input class="auth-input" id="authLoginPassword" name="password" type="password" autocomplete="current-password" placeholder="Ваш пароль">' +
          '<button type="button" class="auth-eye" data-action="auth-toggle-password" data-target="authLoginPassword" aria-label="Показать пароль">' + icon('eye', 16) + '</button>' +
        '</div>' +
        (authUi.fieldErrors && authUi.fieldErrors.loginPassword ? '<div class="auth-field-error">' + esc(authUi.fieldErrors.loginPassword) + '</div>' : '') +
      '</div>' +
      '<div class="auth-login-row">' +
        '<label class="auth-remember" title="Потребуется войти снова после перезагрузки"><input type="checkbox" name="ephemeral" ' + ((authUi.values && typeof authUi.values.ephemeral === 'boolean') ? (authUi.values.ephemeral ? 'checked' : '') : (state.auth.ephemeral ? 'checked' : '')) + '><span class="auth-check-box">' + icon('check', 11, '', 2.4) + '</span><span>Чужой компьютер</span></label>' +
        '<button type="button" class="auth-forgot-link" data-action="auth-forgot">Забыли пароль?</button>' +
      '</div>' +
      authConsentMarkup('loginConsent', true, true) +
      authErrorMarkup() +
      '<button type="submit" class="auth-submit' + (authUi.loading ? ' is-loading' : '') + '"' + (authUi.loading ? ' disabled' : '') + '>' +
        (authUi.loading ? '<span class="auth-spinner"></span>Проверяем…' : 'Войти ' + icon('arrowRight', 15)) +
      '</button>' +
    '</form>';
  }

  function renderAuthRecoveryScreen() {
    var key = state.auth.recoveryKey || 'NSN-XXXX-XXXX-XXXX';
    return '<div class="auth-key-screen">' +
      '<div class="auth-key-badge">' + icon('key', 25) + '</div>' +
      '<div class="auth-kicker">Аккаунт создан</div>' +
      '<h2>Сохраните секретный ключ</h2>' +
      '<p class="auth-key-lead">Резервный способ восстановить доступ, если вы забудете пароль. Ключ не показывается в профиле.</p>' +
      '<div class="auth-key-box"><span id="authRecoveryKey">' + esc(key) + '</span><span class="auth-key-shine"></span></div>' +
      '<div class="auth-key-actions">' +
        '<button type="button" class="auth-key-btn" data-action="auth-copy-key">' + icon('copy', 15) + 'Копировать код</button>' +
        '<button type="button" class="auth-key-btn" data-action="auth-download-key">' + icon('download', 15) + 'Скачать .txt</button>' +
      '</div>' +
      '<div class="auth-key-warning">' + icon('alert', 15) + '<span>Никому не передавайте ключ. При потере ключа и пароля доступ восстановить нельзя.</span></div>' +
      '<div class="auth-key-confirm">' +
        '<label class="auth-check" aria-label="Я сохранил ключ">' +
          '<input type="checkbox" id="authKeySaved" data-key-saved aria-label="Я сохранил(а) ключ в надёжном месте">' +
          '<span class="auth-check-box">' + icon('check', 12, '', 2.4) + '</span>' +
        '</label>' +
        '<label class="auth-key-saved-text" for="authKeySaved">Я сохранил(а) ключ в надёжном месте</label>' +
      '</div>' +
      '<button type="button" class="auth-submit" id="authKeyEnter" data-action="auth-enter" disabled>Войти на маркетплейс</button>' +
      '<p class="auth-legal-note">Ключ понадобится для входа на новом устройстве и смены пароля.</p>' +
    '</div>';
  }

  function renderAuthForgot() {
    return '<div class="auth-forgot-head"><button type="button" class="auth-back-link" data-action="auth-back">' + icon('arrowLeft', 15) + 'Назад</button><div class="auth-kicker">Восстановление доступа</div><h2>Вернитесь в аккаунт</h2><p>Без звонков и писем. Только секретный ключ, который выдали при регистрации.</p></div>' +
      '<form class="auth-form" data-form="auth-forgot-key" novalidate>' +
        '<div class="auth-field"><label class="auth-label" for="authForgotNick">Никнейм</label><div class="auth-input-wrap">' + icon('user', 16, 'auth-input-icon') + '<input class="auth-input" id="authForgotNick" name="nickname" autocomplete="username" placeholder="Ваш никнейм" data-auth-autofocus></div></div>' +
        '<div class="auth-field"><label class="auth-label" for="authForgotKey">Секретный ключ</label><div class="auth-input-wrap">' + icon('key', 16, 'auth-input-icon') + '<input class="auth-input auth-mono" id="authForgotKey" name="key" placeholder="NSN-XXXX-XXXX-XXXX" autocomplete="off" spellcheck="false"></div><div class="auth-hint">Формат: NSN-8K4M-9P2V-7Q1X</div></div>' +
        '<div class="auth-field"><label class="auth-label" for="authForgotNew">Новый пароль</label><div class="auth-input-wrap">' + icon('lock', 16, 'auth-input-icon') + '<input class="auth-input" id="authForgotNew" name="password" type="password" autocomplete="new-password" placeholder="Минимум 8 символов"></div>' + authStrengthMarkup('') + '</div>' +
        authErrorMarkup() +
        '<button type="submit" class="auth-submit">Сбросить пароль</button>' +
      '</form>';
  }

  function renderAuthPage() {
    if (!authUi.started) {
      authUi.started = true;
      if (state.auth.hasAccount && !state.auth.authenticated && !state.auth.pendingKey) authUi.mode = 'login';
    }
    var isRecovery = !!(state.auth.pendingKey && state.auth.recoveryKey);
    if (isRecovery) authUi.step = 'recovery';
    if (authUi.step === 'recovery' && !isRecovery) authUi.step = 'form';
    var card = '';
    var canClose = authUi.open && !authUi.forceLogin && !isRecovery;
    if (authUi.step === 'recovery') {
      card = '<div class="auth-card auth-card-ref auth-card-key">' + authRefLogoMarkup() + renderAuthRecoveryScreen() + '</div>';
    } else if (authUi.step === 'forgot') {
      card = '<div class="auth-card auth-card-ref auth-card-forgot">' + authRefLogoMarkup() + renderAuthForgot() + '</div>';
    } else if (authUi.mode === 'login') {
      card = '<div class="auth-card auth-card-ref auth-card-login">' +
        authRefHeader() +
        renderAuthTabs() +
        authGateMarkup() +
        '<div class="auth-heading"><h2>С возвращением <span class="auth-heart">' + icon('heart', 21) + '</span></h2><p>Войдите через Telegram, TON-кошелёк или по логину.</p></div>' +
        renderAuthQuickButtons() +
        '<button type="button" class="auth-login-reveal' + (authUi.loginFormOpen ? ' is-open' : '') + '" data-action="auth-login-toggle" aria-expanded="' + (authUi.loginFormOpen ? 'true' : 'false') + '" aria-controls="authLoginPanel">' +
          icon('logout', 17) + '<span>Войти по логину и паролю</span>' + icon('chevronDown', 16, 'auth-login-chevron') +
        '</button>' +
        '<div class="auth-login-panel' + (authUi.loginFormOpen ? ' is-open' : '') + '" id="authLoginPanel"' + (authUi.loginFormOpen ? '' : ' inert') + '>' +
          '<div class="auth-divider"><span>или по логину</span></div>' +
          renderAuthLoginForm() +
        '</div>' +
        '<div class="auth-switch">Нет аккаунта? <button type="button" data-action="auth-mode" data-mode="signup">Создать новый</button></div>' +
      '</div>';
    } else if (authUi.signupStep === 'form' || !authUi.signupStep) {
      card = '<div class="auth-card auth-card-ref auth-card-signup">' +
        authRefHeader() +
        renderAuthTabs() +
        authGateMarkup() +
        '<div class="auth-heading auth-heading--hero"><h2>Регистрация <span class="auth-heart">' + icon('heart', 22) + '</span></h2><p>Создайте аккаунт, чтобы покупать и продавать под ником.</p></div>' +
        renderAuthSignupSingleForm() +
        '<div class="auth-divider"><span>или зарегистрируйтесь через</span></div>' +
        renderAuthSocialButtons() +
        '<div class="auth-switch">Уже есть аккаунт? <button type="button" data-action="auth-mode" data-mode="login">Войти ' + icon('arrowRight', 13) + '</button></div>' +
      '</div>';
    } else if (authUi.signupStep === 'nickname' || authUi.signupStep === 'password') {
      var isPasswordStep = authUi.signupStep === 'password';
      card = '<div class="auth-card auth-card-ref auth-card-step">' +
        authRefLogoMarkup() +
        renderAuthTabs() +
        authGateMarkup() +
        '<div class="auth-step-top"><button type="button" class="auth-back-link" data-action="auth-signup-back">' + icon('arrowLeft', 14) + (isPasswordStep ? 'Назад к никнейму' : 'Способы регистрации') + '</button><span class="auth-step-count">Шаг ' + (isPasswordStep ? '2' : '1') + ' из 2</span></div>' +
        '<div class="auth-heading"><h2>' + (isPasswordStep ? 'Придумайте пароль' : 'Придумайте никнейм') + '</h2><p>' + (isPasswordStep ? 'Минимум 8 символов, буквы и цифры.' : 'Под этим именем вас увидят покупатели.') + '</p></div>' +
        renderAuthSignupForm() +
      '</div>';
    } else {
      card = '<div class="auth-card auth-card-ref auth-card-choose">' +
        authRefLogoMarkup() +
        renderAuthTabs() +
        authGateMarkup() +
        '<div class="auth-heading"><h2>Создать анонимный аккаунт</h2><p>Выберите способ — без паспорта и лишних вопросов.</p></div>' +
        renderAuthQuickButtons() +
        '<div class="auth-divider"><span>или под никнеймом</span></div>' +
        renderAuthAnonChoice() +
        '<div class="auth-switch">Уже есть аккаунт? <button type="button" data-action="auth-mode" data-mode="login">Войти</button></div>' +
      '</div>';
    }
    return '<main class="auth-screen auth-screen--ref">' +
      renderAuthVisual() +
      (canClose ? '<button type="button" class="auth-close" data-action="auth-close" aria-label="Закрыть и вернуться на сайт">' + icon('x', 18) + '</button>' : '') +
      '<section class="auth-panel auth-panel--ref">' +
        card +
        '<div class="auth-panel-foot"><span>' + icon('lock', 12) + 'Соединение защищено</span><span>Оплата через НОШЕНО · USDT · 18+</span></div>' +
      '</section>' +
    '</main>';
  }

  function updateAuthStrengthDom(value, scope) {
    var wrap = (scope || document).querySelector('#authStrength');
    if (!wrap) return;
    var score = authPasswordScore(value);
    var labels = ['Минимум 8 символов, буквы и цифры', 'Слабый пароль', 'Средний пароль', 'Хороший пароль', 'Надёжный пароль'];
    wrap.className = 'auth-strength' + (score ? ' score-' + score : '');
    var bars = wrap.querySelectorAll('.auth-strength-bars span');
    for (var i = 0; i < bars.length; i++) bars[i].classList.toggle('is-on', i < score);
    var label = wrap.querySelector('#authStrengthLabel');
    if (label) label.textContent = labels[score];
  }

  function lockAuthWhileLoading(root) {
    if (!authUi.loading || !root) return;
    var controls = root.querySelectorAll('.auth-card button, .auth-card input');
    for (var i = 0; i < controls.length; i++) controls[i].disabled = true;
  }

  function renderAuthNow() {
    var root = $('#viewRoot');
    if (!root || isAuthenticated()) return;
    var oldCard = root.querySelector('.auth-card');
    var oldHeight = oldCard ? oldCard.getBoundingClientRect().height : 0;
    document.body.classList.remove('auth-input-focus');
    document.body.classList.add('auth-mode');
    document.documentElement.setAttribute('data-auth-boot', '');
    document.title = 'Вход и регистрация — NOSHENO';
    currentRoute = { name: 'auth', id: null };
    setPage('auth');
    var oldVisual = root.querySelector('.auth-visual');
    var oldPanel = root.querySelector('.auth-panel');
    var firstMount = !oldVisual;
    var newPage = renderAuthPage();
    if (oldVisual && oldPanel) {
      /* Keep the left showcase alive across registration/login switches:
         the photos, order and zoom animation must never restart. */
      var holder = document.createElement('div');
      holder.innerHTML = newPage;
      var nextPanel = holder.querySelector('.auth-panel');
      var oldClose = root.querySelector('.auth-close');
      var nextClose = holder.querySelector('.auth-close');
      if (nextPanel) oldPanel.replaceWith(nextPanel);
      if (nextClose && oldClose) oldClose.replaceWith(nextClose);
      else if (nextClose) root.insertBefore(nextClose, nextPanel);
      else if (oldClose) oldClose.remove();
    } else {
      root.innerHTML = newPage;
      startAuthSlider();
    }
    root.classList.remove('route-enter', 'anim-cards');
    root.setAttribute('data-route', 'auth');
    if (firstMount) {
      try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
      root.classList.remove('auth-enter');
      void root.offsetWidth;
      root.classList.add('auth-enter');
      if (authEnterTimer) clearTimeout(authEnterTimer);
      authEnterTimer = setTimeout(function () {
        root.classList.remove('auth-enter');
        authEnterTimer = null;
      }, 380);
    }
    var newCard = root.querySelector('.auth-card');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (oldHeight && newCard && !reduceMotion) {
      var newHeight = newCard.getBoundingClientRect().height;
      if (Math.abs(newHeight - oldHeight) > 2) {
        newCard.style.height = oldHeight + 'px';
        newCard.style.overflow = 'hidden';
        newCard.style.transition = 'none';
        void newCard.offsetHeight;
        newCard.style.transition = 'height .34s cubic-bezier(.22, .9, .3, 1)';
        newCard.style.height = newHeight + 'px';
        if (authResizeTimer) clearTimeout(authResizeTimer);
        authResizeTimer = setTimeout(function () {
          newCard.style.height = '';
          newCard.style.overflow = '';
          newCard.style.transition = '';
        }, 380);
      }
    }
    lockAuthWhileLoading(root);
    var focusEl = (authUi.mode === 'login' && !authUi.loginFormOpen) ? null : root.querySelector('[data-auth-autofocus]');
    if (focusEl && window.innerWidth > 900 && !authUi.loading) {
      setTimeout(function () { try { focusEl.focus({ preventScroll: true }); } catch (e) {} }, 80);
    }
  }

  function generateRecoveryKey() {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var parts = [];
    for (var p = 0; p < 3; p++) {
      var chunk = '';
      for (var i = 0; i < 4; i++) {
        var n;
        if (window.crypto && window.crypto.getRandomValues) {
          n = window.crypto.getRandomValues(new Uint8Array(1))[0] % alphabet.length;
        } else {
          n = Math.floor(Math.random() * alphabet.length);
        }
        chunk += alphabet.charAt(n);
      }
      parts.push(chunk);
    }
    return 'NSN-' + parts.join('-');
  }

  function makeAuthSalt() {
    return String(Date.now().toString(36)) + Math.random().toString(36).slice(2, 10);
  }

  function hashAuthPassword(password, salt) {
    var str = String(salt) + '|' + String(password) + '|nosheno-auth-v1';
    var h1 = 2166136261;
    var h2 = 5381;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
      h2 = (Math.imul(h2, 33) + c) >>> 0;
    }
    return ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
  }

  function normalizeAuthKey(value) {
    return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function authNicknameTaken(nickname) {
    return accountNicknameTaken(nickname);
  }

  function generatedAnonNickname() {
    var n = 'anon' + String(Math.floor(10000 + Math.random() * 89999));
    return authNicknameTaken(n) ? 'anon' + String(Date.now()).slice(-5) : n;
  }

  function fireConfetti() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    var old = document.querySelector('.confetti-layer');
    if (old) old.remove();
    var colors = ['#ff2f78', '#ffc247', '#a78bfa', '#2fd67b', '#ff8db4', '#ffffff'];
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 48; i++) {
      var piece = document.createElement('i');
      piece.className = 'confetti-piece';
      piece.style.setProperty('--confetti-x', (4 + Math.random() * 92).toFixed(2) + '%');
      piece.style.setProperty('--confetti-delay', (Math.random() * .18).toFixed(2) + 's');
      piece.style.setProperty('--confetti-duration', (1.35 + Math.random() * .75).toFixed(2) + 's');
      piece.style.setProperty('--confetti-drift', (-70 + Math.random() * 140).toFixed(0) + 'px');
      piece.style.setProperty('--confetti-rotate', Math.round(Math.random() * 360) + 'deg');
      piece.style.setProperty('--confetti-color', colors[i % colors.length]);
      if (i % 7 === 0) { piece.style.width = '5px'; piece.style.height = '14px'; }
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3000);
  }

  function completeAuthEntry(message, opts) {
    opts = opts || {};
    var celebrate = !!state.auth.justRegistered;
    state.auth.justRegistered = false;
    var pending = pendingAuthAction;
    pendingAuthAction = null;
    state.auth.authenticated = true;
    state.auth.hasAccount = true;
    state.auth.method = state.auth.method || 'nickname';
    state.auth.pendingKey = false;
    state.auth.attempts = 0;
    state.auth.lockUntil = 0;
    state.auth.ephemeralExpired = false;
    if (!state.auth.nickname) state.auth.nickname = state.user.nickname || generatedAnonNickname();
    state.user.nickname = state.auth.nickname;
    if (state.settings) state.settings.ageConfirmed = true;
    saveState();
    resetAuthUi();
    document.body.classList.remove('auth-mode');
    document.body.classList.remove('auth-input-focus');
    stopAuthSlider();
    if (opts.redirect) {
      try { history.replaceState(null, '', opts.redirect); } catch (e) { location.hash = opts.redirect; }
      try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
    } else if (pending && pending.href) {
      try { history.replaceState(null, '', pending.href); } catch (e) { location.hash = pending.href; }
    } else if (!location.hash || location.hash.indexOf('#/auth') === 0) {
      try { history.replaceState(null, '', '#/catalog'); } catch (e) { location.hash = '#/catalog'; }
    }
    syncAccessBlockOverlay();
    render();
    if (message) toast(message, 'success');
    if (celebrate) setTimeout(fireConfetti, 180);
    if (pending) setTimeout(function () { runPendingAuthAction(pending); }, 160);
  }

  function authError(message) {
    authUi.error = message;
    authUi.loading = false;
    renderAuthNow();
  }

  function authInlineError(form, field, message) {
    if (field) {
      field.classList.add('is-error');
      var fieldWrap = field.closest('.auth-field') || field.closest('.auth-email-field');
      if (fieldWrap) fieldWrap.classList.add('is-error');
      try {
        field.focus({ preventScroll: true });
        field.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch (e) {}
    }
    var box = form.querySelector('.auth-error');
    if (box) {
      box.innerHTML = icon('alert', 15) + '<span>' + esc(message) + '</span>';
      box.classList.add('is-show');
    }
  }

  function setAuthFormLoading(form) {
    authUi.loading = true;
    authUi.error = '';
    var card = form.closest('.auth-card') || form;
    var controls = card.querySelectorAll('button, input');
    for (var i = 0; i < controls.length; i++) controls[i].disabled = true;
    var btn = form.querySelector('.auth-submit');
    if (btn) {
      var isLogin = form.getAttribute('data-form') === 'auth-login';
      btn.classList.add('is-loading');
      btn.innerHTML = '<span class="auth-spinner"></span>' + (isLogin ? 'Проверяем…' : 'Создаём аккаунт…');
    }
    form.setAttribute('aria-busy', 'true');
  }

  var pendingRegistrationAge = null;

  function openRegistrationAgeModal(callback) {
    pendingRegistrationAge = callback || null;
    openModal('<div class="registration-age-ref">' +
        '<button type="button" class="registration-age-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 20) + '</button>' +
        '<div class="registration-age-badge">' + icon('checkCircle', 46) + '</div>' +
        '<h2 class="registration-age-title">Подтвердите возраст</h2>' +
        '<p class="registration-age-sub">Это подтверждение нужно при регистрации<br>каждого нового аккаунта.</p>' +
        '<form data-form="registration-age" novalidate>' +
          '<label class="registration-age-consent" for="registrationAgeConsent">' +
            '<input type="checkbox" id="registrationAgeConsent" data-auth-consent="registrationAgeConsent" aria-label="Подтверждаю, что мне исполнилось 18 лет">' +
            '<span class="registration-age-box">' + icon('check', 17, '', 2.6) + '</span>' +
            '<span class="registration-age-copy">Подтверждаю, что мне исполнилось <b>18 лет</b><br>и я принимаю правила площадки.</span>' +
          '</label>' +
          '<p class="registration-age-note">' + icon('info', 18) + '<span>Аккаунт создаётся только после подтверждения возраста.</span></p>' +
          '<div class="auth-error" role="alert"></div>' +
          '<div class="registration-age-actions">' +
            '<button type="submit" class="registration-age-submit">Подтвердить и создать аккаунт ' + icon('arrowRight', 17) + '</button>' +
          '</div>' +
        '</form>' +
      '</div>', { narrow: true, className: 'registration-age-modal registration-age-ref-modal' });
  }

  function finishNicknameSignup(form, nickname, password, email) {
    openRegistrationAgeModal(function () {
      finishNicknameSignupAfterAge(form, nickname, password, email);
    });
  }

  function finishNicknameSignupAfterAge(form, nickname, password, email) {
    setAuthFormLoading(form);
    setTimeout(function () {
      var salt = makeAuthSalt();
      /* Keep the signed-in account intact before creating the next one. */
      persistActiveAccount();
      var auth = {
        accountId: uid('acc'),
        authenticated: false,
        hasAccount: true,
        nickname: nickname,
        email: email || '',
        passwordHash: hashAuthPassword(password, salt),
        salt: salt,
        recoveryKey: generateRecoveryKey(),
        method: 'nickname',
        pendingKey: true,
        attempts: 0,
        lockUntil: 0,
        ephemeral: false,
        ephemeralExpired: false,
        createdAt: Date.now(),
        migrated: false,
        session30: true,
        purchaseAgeConfirmed: false,
        justRegistered: true
      };
      state = freshAccountState(auth);
      state.auth.pendingKey = true;
      state.auth.justRegistered = true;
      state.user.nickname = nickname;
      state.showDemo = true;
      authUi.loading = false;
      authUi.signupStep = 'form';
      document.body.classList.remove('auth-input-focus');
      authUi.ageOk = false;
      authUi.values = {};
      saveState();
      render();
    }, 900);
  }

  function handleAuthSignup(form) {
    var step = form.getAttribute('data-step') || 'nickname';
    var nickname = String((form.querySelector('[name="nickname"]') || {}).value || (authUi.values && authUi.values.signupNickname) || '').trim();
    var password = String((form.querySelector('[name="password"]') || {}).value || '');
    authUi.error = '';
    authUi.fieldErrors = {};

    if (step === 'single') {
      var email = String((form.querySelector('[name="email"]') || {}).value || '').trim();
      var confirm = String((form.querySelector('[name="confirmPassword"]') || {}).value || '');
      authUi.values = { signupNickname: nickname, signupEmail: email };
      if (!nickname) {
        authInlineError(form, form.querySelector('[name="nickname"]'), 'Введите никнейм.');
        return;
      }
      if (!authNicknameValid(nickname)) {
        authInlineError(form, form.querySelector('[name="nickname"]'), 'Никнейм: 3–24 символов, только буквы и цифры. Без пробелов, подчёркиваний и спецсимволов.');
        return;
      }
      if (authNicknameTaken(nickname)) {
        authInlineError(form, form.querySelector('[name="nickname"]'), 'Никнейм «' + nickname + '» уже занят. Придумайте другой.');
        return;
      }
      if (email && !authEmailValid(email)) {
        authInlineError(form, form.querySelector('[name="email"]'), 'Проверьте электронную почту: похоже, в адресе ошибка.');
        return;
      }
      if (!authPasswordValid(password)) {
        authInlineError(form, form.querySelector('[name="password"]'), 'Слишком простой пароль. Нужно минимум 8 символов, буква и цифра.');
        return;
      }
      if (!confirm) {
        authInlineError(form, form.querySelector('[name="confirmPassword"]'), 'Подтвердите пароль.');
        return;
      }
      if (password !== confirm) {
        authInlineError(form, form.querySelector('[name="confirmPassword"]'), 'Пароли не совпадают.');
        return;
      }
      if (!authConsentChecked(form)) {
        authConsentError(form);
        return;
      }
      finishNicknameSignup(form, nickname, password, email);
      return;
    }

    if (step === 'nickname') {
      if (!authNicknameValid(nickname)) {
        authInlineError(form, form.querySelector('[name="nickname"]'), 'Никнейм: 3–24 символов, только буквы и цифры. Без пробелов, подчёркиваний и спецсимволов.');
        return;
      }
      if (authNicknameTaken(nickname)) {
        authInlineError(form, form.querySelector('[name="nickname"]'), 'Никнейм «' + nickname + '» уже занят. Придумайте другой.');
        return;
      }
      authUi.values = Object.assign({}, authUi.values, { signupNickname: nickname });
      authUi.signupStep = 'password';
      authUi.ageOk = false;
      renderAuthNow();
      return;
    }

    if (!authNicknameValid(nickname)) {
      authUi.signupStep = 'nickname';
      authUi.fieldErrors = { nickname: 'Вернитесь к первому шагу и проверьте никнейм.' };
      renderAuthNow();
      return;
    }
    if (!authPasswordValid(password)) {
      authInlineError(form, form.querySelector('[name="password"]'), 'Слишком простой пароль. Нужно минимум 8 символов, буква и цифра.');
      return;
    }
    if (!authUi.ageOk) {
      var ageRow = form.querySelector('.auth-agree-row');
      var ageError = form.querySelector('.auth-error');
      if (ageRow) ageRow.classList.add('is-error');
      if (ageError) {
        ageError.innerHTML = icon('alert', 15) + '<span>Подтвердите, что вам исполнилось 18 лет, и примите правила площадки.</span>';
        ageError.classList.add('is-show');
      }
      return;
    }
    finishNicknameSignup(form, nickname, password, '');
  }

  function handleAuthLogin(form) {
    var login = String((form.querySelector('[name="login"]') || {}).value || '').trim();
    var password = String((form.querySelector('[name="password"]') || {}).value || '');
    var ephemeral = !!(form.querySelector('[name="ephemeral"]') || {}).checked;
    authUi.values = { loginId: login, ephemeral: ephemeral };
    authUi.fieldErrors = {};
    authUi.error = '';
    if (!authConsentChecked(form)) {
      authConsentError(form);
      return;
    }
    if (!login) {
      authUi.fieldErrors.login = 'Введите никнейм.';
      authError('Заполните поле входа.');
      return;
    }
    var target = accountFindByLogin(login);
    if (!target && state.auth.hasAccount) {
      var sameNickname = String(state.auth.nickname || '').toLowerCase() === login.toLowerCase();
      var sameEmail = !!(state.auth.email && String(state.auth.email).toLowerCase() === login.toLowerCase());
      if (sameNickname || sameEmail) target = ensureActiveAccountRecord();
    }
    if (!target) {
      /* Returning user on a new device: the demo has no shared server, so
         restore a local session from the nickname and password instead of
         blocking the login with a device-specific error. */
      var restoreNickname = login.indexOf('@') > 0 ? login.split('@')[0] : login;
      if (!authNicknameValid(restoreNickname)) {
        authInlineError(form, form.querySelector('[name="login"]'), 'Введите никнейм, с которым регистрировались.');
        return;
      }
      if (!password) {
        authUi.fieldErrors.loginPassword = 'Введите пароль.';
        authError('Введите пароль от аккаунта.');
        return;
      }
      setAuthFormLoading(form);
      setTimeout(function () {
        persistActiveAccount();
        var salt = makeAuthSalt();
        state = freshAccountState({
          accountId: uid('acc'),
          authenticated: false,
          hasAccount: true,
          nickname: restoreNickname,
          email: '',
          passwordHash: hashAuthPassword(password, salt),
          salt: salt,
          recoveryKey: '',
          method: 'nickname',
          pendingKey: false,
          attempts: 0,
          lockUntil: 0,
          ephemeral: false,
          ephemeralExpired: false,
          createdAt: Date.now(),
          migrated: false,
          session30: true,
          purchaseAgeConfirmed: false,
          restoredFromDevice: true
        });
        state.user.nickname = restoreNickname;
        ensureActiveAccountRecord();
        state.auth.ephemeral = ephemeral;
        state.auth.session30 = !ephemeral;
        saveState();
        authUi.loading = false;
        completeAuthEntry('Аккаунт восстановлен. Добро пожаловать, ' + state.auth.nickname);
      }, 780);
      return;
    }
    /* Switch to the selected account before checking its password and attempts. */
    if (String(state.auth.accountId || '') !== String(target.id)) loadAccountState(target);
    if (state.auth.lockUntil && Date.now() >= Number(state.auth.lockUntil)) {
      state.auth.attempts = 0;
      state.auth.lockUntil = 0;
    }
    if (authUi.lockUntil && Date.now() >= Number(authUi.lockUntil)) authUi.lockUntil = 0;
    var loginLockUntil = Math.max(Number(state.auth.lockUntil) || 0, Number(authUi.lockUntil) || 0);
    if (loginLockUntil && Date.now() < loginLockUntil) {
      authError('Слишком много попыток. Подождите 30 секунд и попробуйте снова.');
      return;
    }
    if (!state.auth.hasAccount) {
      authError('Не удалось открыть аккаунт. Попробуйте войти ещё раз.');
      return;
    }
    if (!state.auth.passwordHash) {
      authInlineError(form, form.querySelector('[name="password"]'), 'В этом аккаунте нет пароля. Войдите через Telegram или TON.');
      return;
    }
    if (!password) {
      authUi.fieldErrors.loginPassword = 'Введите пароль.';
      authError('Введите пароль от аккаунта.');
      return;
    }
    setAuthFormLoading(form);
    setTimeout(function () {
      if (hashAuthPassword(password, state.auth.salt) !== state.auth.passwordHash) {
        state.auth.attempts = (Number(state.auth.attempts) || 0) + 1;
        if (state.auth.attempts >= 5) {
          state.auth.lockUntil = Date.now() + 30000;
          authUi.lockUntil = state.auth.lockUntil;
        }
        authUi.loading = false;
        authUi.error = state.auth.attempts >= 5
          ? 'Слишком много попыток. Вход заблокирован на 30 секунд.'
          : 'Неверный пароль. Осталось попыток: ' + (5 - state.auth.attempts) + '.';
        authUi.fieldErrors = { loginPassword: 'Неверный пароль.' };
        saveState();
        renderAuthNow();
        return;
      }
      state.auth.attempts = 0;
      state.auth.lockUntil = 0;
      authUi.lockUntil = 0;
      state.auth.method = 'nickname';
      state.auth.ephemeral = ephemeral;
      state.auth.ephemeralExpired = false;
      state.auth.session30 = !ephemeral;
      completeAuthEntry('С возвращением, ' + state.auth.nickname);
    }, 950);
  }

  function handleAuthForgotKey(form) {
    var nickname = String((form.querySelector('[name="nickname"]') || {}).value || '').trim();
    var key = normalizeAuthKey((form.querySelector('[name="key"]') || {}).value || '');
    var password = String((form.querySelector('[name="password"]') || {}).value || '');
    authUi.error = '';
    var target = accountFindByLogin(nickname);
    if (!target) {
      authError('Не удалось найти аккаунт. Проверьте никнейм.');
      return;
    }
    if (String(state.auth.accountId || '') !== String(target.id)) loadAccountState(target);
    if (!state.auth.hasAccount) {
      authError('Проверьте никнейм и секретный ключ.');
      return;
    }
    if (!state.auth.recoveryKey) {
      authError('У этого аккаунта нет секретного ключа. Войдите через Telegram или TON.');
      return;
    }
    if (!key) {
      authInlineError(form, form.querySelector('[name="key"]'), 'Введите секретный ключ NSN-… из сохранённого файла.');
      return;
    }
    if (nickname.toLowerCase() !== String(state.auth.nickname || '').toLowerCase()) {
      authInlineError(form, form.querySelector('[name="nickname"]'), 'Никнейм не совпадает с аккаунтом. Проверьте написание.');
      return;
    }
    if (key !== normalizeAuthKey(state.auth.recoveryKey)) {
      authInlineError(form, form.querySelector('[name="key"]'), 'Ключ не подошёл. Проверьте секретный ключ NSN-…');
      return;
    }
    if (!authPasswordValid(password)) {
      authInlineError(form, form.querySelector('[name="password"]'), 'Новый пароль: минимум 8 символов, буквы и цифры.');
      return;
    }
    var salt = makeAuthSalt();
    state.auth.salt = salt;
    state.auth.passwordHash = hashAuthPassword(password, salt);
    state.auth.attempts = 0;
    state.auth.ephemeral = false;
    state.auth.ephemeralExpired = false;
    state.auth.session30 = true;
    authUi.step = 'form';
    completeAuthEntry('Пароль изменён. Вы вошли в аккаунт');
  }

  function openLegalSheet(doc) {
    doc = AUTH_DOC_TITLES[doc] ? doc : 'rules';
    var tabs = ['terms', 'privacy', 'rules', 'anonymity'].map(function (id) {
      return '<button type="button" class="auth-legal-tab' + (id === doc ? ' is-active' : '') + '" data-action="auth-legal" data-doc="' + id + '">' + AUTH_DOC_TITLES[id] + '</button>';
    }).join('');
    var content = {
      terms: [
        'Сервис доступен только пользователям 18 лет и старше. Регистрируясь, вы подтверждаете свой возраст.',
        'NOSHENO — площадка объявлений. Оплату принимает и хранит платформа; продавец получает средства после завершения сделки.',
        'Запрещены товары и услуги, ограниченные законом, а также любые действия, раскрывающие личность участников без их согласия.',
        'Обращение в поддержку рассматривается по видео вскрытия посылки и переписке в чате площадки. Пока идёт разбор, средства остаются на НОШЕНО; возврат рассматривается по правилам сервиса.',
        'Аккаунт можно удалить в любой момент в настройках. Удаление необратимо: профиль, переписка и платёжные данные стираются.'
      ],
      privacy: [
        'Мы собираем минимум данных: никнейм, пароль в виде хеша, секретный ключ восстановления и историю сделок.',
        'Телефон, настоящее имя и адрес не запрашиваются. Способ доставки и необходимые для отправки данные покупатель и продавец согласуют до оплаты.',
        'Данные верификации продавца хранятся отдельно, в зашифрованном виде, и доступны только модерации. Их можно удалить.',
        'Платёжные адреса и суммы видны только вам и участникам конкретной сделки. Мы не продаём данные третьим лицам.',
        'Удаление аккаунта стирает профиль, переписку и платёжные идентификаторы. Обезличенная статистика может сохраняться.'
      ],
      rules: [
        'Не публикуйте настоящие имя, телефон, адрес, ссылки на мессенджеры и социальные сети. Для связи используйте чат NOSHENO.',
        'Один человек — один аккаунт. Передача аккаунта и обход блокировок запрещены.',
        'Оплата проходит через НОШЕНО. Проверяйте продавца и фиксируйте договорённости в чате: площадка хранит средства до завершения сделки.',
        'Продавец обязан отправить товар в непрозрачной упаковке и передать трек-номер в течение 72 часов.',
        'За попытку вывести сделку за пределы площадки чат блокируется, а повторное нарушение ведёт к блокировке аккаунта.'
      ],
      anonymity: [
        'В профиле нет настоящих имени и фамилии. Отображается только никнейм и статистика сделок.',
        'Доставка по договорённости: постамат, пункт выдачи или курьер. Получатель в накладной — обезличенный код, без вашего телефона и адреса.',
        'Фотографии товара публикуются без EXIF-данных и геолокации. Мы удаляем метаданные автоматически.',
        'Верификация продавца нужна для доступа к продажам, но документы не показываются покупателям и удаляются по запросу.',
        'Секретный ключ восстановления виден только вам и не отображается в профиле.'
      ]
    }[doc];
    var bullets = content.map(function (t) { return '<li>' + icon('check', 13) + '<span>' + t + '</span></li>'; }).join('');
    openModal('<div class="modal-head"><div class="modal-head-text"><div class="modal-title">' + AUTH_DOC_TITLES[doc] + '</div><div class="modal-sub">Коротко и по делу · полная редакция появится позже</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body auth-legal-sheet"><div class="auth-legal-tabs">' + tabs + '</div>' +
      '<ul class="auth-legal-list">' + bullets + '</ul>' +
      '<p class="auth-legal-foot">Это сокращённая демонстрационная версия документа. Она не заменяет полные Условия, Политику конфиденциальности и Правила площадки.</p></div>', { narrow: true, className: 'auth-legal-modal' });
  }

  function openQuickAuth(method) {
    var cardConsent = document.querySelector('.auth-card .auth-consent');
    if (cardConsent && !authConsentChecked(document)) {
      authConsentError(document);
      return;
    }
    var isSignup = authUi.mode === 'signup';
    var title = isSignup
      ? (method === 'ton' ? 'Регистрация через TON' : 'Регистрация через Telegram')
      : (method === 'ton' ? 'Вход через TON' : 'Вход через Telegram');
    var sub = method === 'ton' ? 'Tonkeeper, Telegram Wallet или QR-код' : 'Код из официального бота NOSHENO';
    var visual = method === 'ton'
      ? '<div class="auth-ton-visual"><img src="assets/qr-ton.svg" alt="QR для подключения TON-кошелька" width="156" height="156"><div class="auth-ton-copy"><span class="auth-quick-icon is-ton">' + icon('ton', 18) + '</span><b>Подключите кошелёк</b><small>Отсканируйте QR в Tonkeeper или нажмите кнопку ниже. Подпись не требует перевода средств.</small></div></div>'
      : '<div class="auth-telegram-visual"><span class="auth-quick-icon is-telegram">' + icon('telegram', 24) + '</span><div><b>Откройте @nosheno_bot</b><small>Отправьте команду /login, введите код из ответа бота и вернитесь на сайт.</small></div></div>';
    var codeField = method === 'telegram'
      ? '<div class="auth-field"><label class="auth-label" for="authQuickCode">Код из Telegram</label><div class="auth-input-wrap">' + icon('checkCircle', 16, 'auth-input-icon') + '<input class="auth-input auth-mono auth-code" id="authQuickCode" name="code" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code"></div><div class="auth-hint">Демо-режим: подойдёт любой 6-значный код.</div></div>'
      : '';
    openModal('<div class="modal-head"><div class="modal-head-text"><div class="modal-title">' + title + '</div><div class="modal-sub">' + sub + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<form data-form="auth-quick" data-method="' + method + '" novalidate><div class="modal-body auth-quick-modal-body">' +
        visual + codeField +
        authConsentMarkup('quickConsent', true, true) +
        '<div class="auth-quick-error" id="quickAuthError" role="alert"></div>' +
        '<button type="submit" class="auth-submit">' + (method === 'ton' ? 'Подключить кошелёк' : 'Подтвердить код') + '</button>' +
        '<div class="auth-demo-note">' + icon('info', 12) + 'Демо-режим: подключение имитируется, реальные средства не списываются.</div>' +
      '</div></form>', { narrow: true, className: 'auth-quick-modal' });
  }

  function showQuickAuthError(message, field) {
    var el = $('#quickAuthError');
    if (el) {
      el.textContent = message;
      el.classList.add('is-show');
    }
    if (field) {
      field.classList.add('is-error');
      try { field.focus(); } catch (e) {}
    }
  }

  function handleQuickAuth(form) {
    var method = form.getAttribute('data-method') || 'telegram';
    var isSignup = authUi.mode === 'signup';
    var consent = form.querySelector('[data-auth-consent]');
    if (!consent || !consent.checked) {
      authConsentError(form);
      showQuickAuthError('Отметьте галочку согласия с условиями.');
      return;
    }
    if (method === 'telegram') {
      var codeInput = form.querySelector('[name="code"]');
      var code = String((codeInput || {}).value || '').replace(/\s/g, '');
      if (!/^\d{6}$/.test(code)) {
        showQuickAuthError('Введите 6-значный код из бота.', codeInput);
        return;
      }
    }
    if (isSignup && !authUi.registrationAgeConfirmed) {
      openRegistrationAgeModal(function () {
        authUi.registrationAgeConfirmed = true;
        handleQuickAuth(form);
      });
      return;
    }
    authUi.registrationAgeConfirmed = false;
    if (isSignup) {
      /* Social sign-up always starts a separate account, even if another
         account is already stored on this device. */
      persistActiveAccount();
      var nickname = generatedAnonNickname();
      state = freshAccountState({
        accountId: uid('acc'),
        authenticated: false,
        hasAccount: true,
        nickname: nickname,
        email: '',
        passwordHash: '',
        salt: '',
        recoveryKey: '',
        method: method,
        pendingKey: false,
        attempts: 0,
        lockUntil: 0,
        ephemeral: false,
        ephemeralExpired: false,
        createdAt: Date.now(),
        migrated: false,
        session30: true,
        purchaseAgeConfirmed: false
      });
      state.auth.method = method;
      state.auth.justRegistered = true;
      state.showDemo = true;
      closeModal();
      completeAuthEntry('Аккаунт создан. Добро пожаловать, ' + state.auth.nickname, { redirect: '#/catalog' });
      return;
    }
    var target = accountFindById(state.auth.accountId);
    if (!target) {
      var known = loadAccountIndex().sort(function (a, b) { return (Number(b.lastActiveAt) || 0) - (Number(a.lastActiveAt) || 0); });
      target = known[0] || null;
    }
    if (!target) {
      showQuickAuthError('Аккаунт не найден. Сначала зарегистрируйтесь.');
      return;
    }
    if (String(state.auth.accountId || '') !== String(target.id)) loadAccountState(target);
    state.auth.method = method;
    state.auth.pendingKey = false;
    state.auth.ephemeral = false;
    state.auth.ephemeralExpired = false;
    state.auth.session30 = true;
    closeModal();
    completeAuthEntry('С возвращением, ' + state.auth.nickname);
  }

  function downloadRecoveryKeyFile() {
    var key = state.auth.recoveryKey || '';
    if (!key) return;
    var text = 'NOSHENO — секретный ключ восстановления\n\n' +
      key + '\n\nНикому не передавайте этот ключ.\nОн понадобится для входа на новом устройстве и смены пароля.\n';
    try {
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'nosheno-recovery-key.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      toast('Файл с ключом скачан', 'success');
    } catch (e) {
      copyText(key, 'Ключ скопирован');
    }
  }

  function openLogoutModal() {
    var returnNote = state.auth.passwordHash
      ? 'Чтобы вернуться, понадобится пароль. Если вы его не помните — используйте секретный ключ.'
      : 'В этом аккаунте нет пароля. Вернуться можно через Telegram или TON.';
    openModal('<button type="button" class="logout-confirm-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 20) + '</button>' +
      '<div class="logout-confirm-body">' +
        '<div class="logout-confirm-icon">' + icon('logout', 48) + '</div>' +
        '<h2 class="logout-confirm-title">Выйти из аккаунта?</h2>' +
        '<p class="logout-confirm-lead">Корзина и сохранённые лоты останутся на этом устройстве.</p>' +
        '<div class="logout-confirm-note"><span class="logout-confirm-note-icon">' + icon('lock', 18) + '</span><span>' + returnNote + '</span></div>' +
        '<div class="logout-confirm-hint">' + icon('info', 15) + '<span>Аккаунт и данные не удаляются — вы сможете войти снова.</span></div>' +
      '</div>' +
      '<div class="logout-confirm-actions"><button type="button" class="logout-confirm-btn is-secondary" data-action="close-modal">Остаться</button><button type="button" class="logout-confirm-btn is-primary" data-action="confirm-logout">Выйти ' + icon('arrowRight', 18) + '</button></div>', { className: 'logout-confirm-modal' });
  }

  function authLogout() {
    state.auth.authenticated = false;
    state.auth.pendingKey = false;
    state.auth.ephemeralExpired = false;
    state.auth.ephemeral = false;
    saveState();
    resetAuthUi();
    pendingAuthAction = null;
    closeAllModals();
    document.body.classList.remove('auth-mode');
    document.body.classList.remove('auth-input-focus');
    document.documentElement.removeAttribute('data-auth-boot');
    if (routeRequiresAuth(parseRoute())) {
      navigateTo('#/catalog');
    } else {
      render();
    }
    toast('Вы вышли из аккаунта', 'info');
  }

  function openDeleteAccountModal() {
    openModal('<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Удалить аккаунт?</div><div class="modal-sub">Профиль, чаты и платёжные данные будут стёрты</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<form data-form="delete-account"><div class="modal-body">' +
        '<div class="auth-empty-note is-danger">' + icon('alert', 20) + '<span>Это необратимо. Профиль, чаты, корзина и платёжные данные будут стёрты. Секретный ключ перестанет работать.</span></div>' +
        '<div class="auth-field"><label class="auth-label" for="deleteAccountConfirm">Введите <b>' + esc(state.user.nickname) + '</b>, чтобы подтвердить</label><div class="auth-input-wrap">' + icon('user', 16, 'auth-input-icon') + '<input class="auth-input" id="deleteAccountConfirm" name="confirm" autocomplete="off" placeholder="' + esc(state.user.nickname) + '"></div></div>' +
        '<div class="auth-quick-error" id="deleteAccountError" role="alert"></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-danger-outline">' + icon('trash', 14) + 'Удалить аккаунт</button></div>' +
      '</form>', { narrow: true, className: 'auth-delete-modal' });
  }

  function cleanAccountState() {
    var clean = defaultState();
    clean.orders = [];
    clean.chats = [];
    clean.transactions = [];
    clean.disputes = [];
    clean.tickets = [];
    clean.wishlist = [];
    clean.done = [];
    clean.cart = [];
    clean.lots = [];
    clean.balance = 0;
    clean.showDemo = false;
    clean.supportChat = { messages: [], greeted: false };
    return normalizeState(clean);
  }

  function deleteAccount() {
    closeAllModals();
    var deletedRecord = ensureActiveAccountRecord();
    if (deletedRecord) removeAccountRecord(deletedRecord.id);
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = cleanAccountState();
    state.showDemo = true;
    saveState();
    applyTheme(state.settings.theme || 'dark');
    resetAuthUi();
    pendingAuthAction = null;
    stopAuthSlider();
    document.body.classList.remove('auth-mode');
    document.body.classList.remove('auth-input-focus');
    document.documentElement.removeAttribute('data-auth-boot');
    lastRouteKey = null;
    if (location.hash && location.hash !== '#/catalog') {
      try { history.replaceState(null, '', '#/catalog'); } catch (e) {}
    }
    render();
    toast('Аккаунт удалён. Данные стёрты с этого устройства', 'info');
  }

  function syncRobotsMeta(name) {
    var meta = document.getElementById('robotsMeta');
    if (meta) meta.setAttribute('content', (name === 'requests' || name === 'stats') ? 'noindex,nofollow' : 'index,follow');
  }

  function render() {
    var ageStatus = ageGateStatus();
    if (ageStatus !== 'adult') {
      renderAgeGatePage(ageStatus === 'blocked');
      return;
    }
    document.documentElement.removeAttribute('data-age-gate');
    document.body.classList.remove('age-gate-mode', 'age-gate-blocked');

    var route = parseRoute();
    if (/^#\/wallet(?:\/|$)/.test(location.hash || '')) {
      try { history.replaceState(null, '', '#/catalog'); } catch (e) { location.hash = '#/catalog'; }
      route = parseRoute();
    }
    currentRoute = route;
    syncRobotsMeta(route.name);
    setPage(route.name);
    if (route.name === 'auctions' && state.ui.auctionNew) {
      state.ui.auctionNew = false;
      saveState();
      updateHeader();
    }

    var root = $('#viewRoot');
    var forceKey = !!(state.auth.pendingKey && state.auth.recoveryKey && !isAuthenticated());
    var ephemeralEnded = !!(state.auth.ephemeralExpired && state.auth.hasAccount && !isAuthenticated());

    if (ephemeralEnded && !authUi.open && !forceKey) {
      primeAuthGate({ type: 'route', href: location.hash || '#/catalog', forceLogin: true }, 'Режим «Чужой компьютер»: после перезагрузки нужно войти снова.');
      authUi.mode = 'login';
      authUi.forceLogin = true;
    }

    if (forceKey) {
      authUi.open = true;
      authUi.step = 'recovery';
      authUi.forceLogin = true;
      authUi.gateText = '';
    }

    if (!isAuthenticated() && !authUi.open && routeRequiresAuth(route)) {
      primeAuthGate({ type: 'route', href: location.hash || '#/catalog' }, route.name === 'sell' ? AUTH_GATE_COPY.sell : AUTH_GATE_COPY.account);
    }

    if (!isAuthenticated() && (authUi.open || forceKey)) {
      currentRoute = { name: 'auth', id: null };
      setPage('auth');
      lastRouteKey = 'auth/' + (state.auth.pendingKey ? 'key' : authUi.mode + '/' + authUi.signupStep);
      lastAnimTick = Number(state.ui.animTick) || 0;
      var wasAuthMode = document.body.classList.contains('auth-mode');
      document.body.classList.add('auth-mode');
      if (!wasAuthMode) {
        try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
      }
      document.documentElement.setAttribute('data-auth-boot', '');
      document.title = 'Вход и регистрация — NOSHENO';
      if (root) {
        root.innerHTML = renderAuthPage();
        root.classList.remove('route-enter', 'anim-cards');
        root.setAttribute('data-route', 'auth');
        if (!wasAuthMode) {
          root.classList.remove('auth-enter');
          void root.offsetWidth;
          root.classList.add('auth-enter');
          if (authEnterTimer) clearTimeout(authEnterTimer);
          authEnterTimer = setTimeout(function () {
            root.classList.remove('auth-enter');
            authEnterTimer = null;
          }, 380);
        }
        startAuthSlider();
        lockAuthWhileLoading(root);
        var authFocus = root.querySelector('[data-auth-autofocus]');
        if (authFocus && window.innerWidth > 900 && !authUi.loading) {
          setTimeout(function () { try { authFocus.focus({ preventScroll: true }); } catch (e) {} }, 90);
        }
      }
      return;
    }

    authUi.open = false;
    document.body.classList.remove('auth-mode');
    document.body.classList.remove('auth-input-focus');
    document.documentElement.removeAttribute('data-auth-boot');
    stopAuthSlider();
    document.title = route.name === 'journal' ? (route.id ? 'Журнал НОШЕНО — статья' : 'Журнал НОШЕНО') : route.name === 'requests' ? (currentUserIsSeller() ? 'Запросы покупателей — NOSHENO' : 'Мои запросы — NOSHENO') : route.name === 'stats' ? 'Статистика — NOSHENO' : 'НОШЕНО — бельё 18+';
    updateRouteMeta(route);

    var routeKey = route.name + '/' + (route.id || '');
    var routeChanged = routeKey !== lastRouteKey;
    var animTick = Number(state.ui.animTick) || 0;
    var tickChanged = animTick !== lastAnimTick;
    lastRouteKey = routeKey;
    lastAnimTick = animTick;

    /* Round 64: keep the filter reset button in the DOM so it can fade out. */
    catalogResetHint = !!document.querySelector('.catalog-sidebar .btn-reset.is-visible');

    var html = '';

    switch (route.name) {
      case 'catalog': html = renderCatalogPage(); break;
      case 'product': html = renderProductPage(route.id); break;
      case 'favorites': html = renderFavoritesPage(); break;
      case 'messages': html = renderMessagesPage(route.id); break;
      case 'orders': html = renderOrdersPage(); break;
      case 'order': html = renderOrderPage(route.id); break;
      case 'disputes': html = renderDisputesPage(); break;
      case 'dispute': html = renderDisputeDetailPage(route.id); break;
      case 'profile': html = renderProfilePage(); break;
      case 'seller': html = renderSellerPage(route.id); break;
      case 'settings': html = renderSettingsPage(); break;
      case 'support': html = renderSupportPage(); break;
      case 'stats': html = renderSellerStatsPage(); break;
      case 'sell': html = renderSellGate(); break;
      case 'verify': html = renderVerificationPage(); break;
      case 'auctions': html = renderAuctionsPage(); break;
      case 'auction': html = renderAuctionPage(route.id); break;
      case 'how-orders-work': html = renderEscrowPage(); break;
      case 'requests': html = renderBuyerRequestsPage(route.id); break;
      case 'journal': html = route.id ? renderJournalArticlePage(route.id) : renderJournalPage(); break;
      default: html = renderCatalogPage();
    }

    root.innerHTML = html;
    root.classList.remove('route-enter', 'anim-cards');
    root.setAttribute('data-route', route.name);
    syncCatalogResetButton();
    if (routeChanged) root.classList.add('route-enter');
    if (routeChanged || tickChanged) {
      void root.offsetWidth;
      root.classList.add('anim-cards');
    }
    updateHeader();
    afterRender(route);
  }

  function afterRender(route) {
    if (route.name === 'stats') bindStatsLots();
    var activeAccountLink = document.querySelector('.account-nav .account-link.active');
    if (activeAccountLink) {
      var accountNav = activeAccountLink.parentElement;
      if (accountNav && accountNav.scrollWidth > accountNav.clientWidth + 4) {
        accountNav.scrollLeft = Math.max(0, activeAccountLink.offsetLeft - 8);
      }
    }
    if (route.name === 'product') {
      var viewedLot = getLotById(route.id);
      if (viewedLot) recordLotView(viewedLot);
      if (galleryState.lotId !== route.id) {
        galleryState = { lotId: route.id, index: 0 };
        productTotalsAnim = { lotId: route.id, total: null, extras: null };
        var galleryMain = $('#galleryMainImg');
        if (galleryMain) {
          var lot = getLotById(route.id);
          if (lot) galleryMain.src = lotImages(lot)[0];
        }
      }
      bindGalleryZoom();
      requestAnimationFrame(syncGalleryDots);
      /* Seed the counter with the price already rendered on the page so the
         very first paid-option toggle rolls the numbers instead of snapping. */
      updateProductTotals(false);
    }

    if (route.name === 'journal') {
      bindJournalCoverFallback();
      if (route.id) bindJournalArticleUi();
      else { unbindJournalArticleUi(); syncJournalActiveCategory(); }
    } else {
      unbindJournalArticleUi();
    }

    if (route.name === 'messages') {
      if (chatReplyTo && (!route.id || chatReplyTo.chatId !== route.id)) chatReplyTo = null;
      var chat = route.id ? chatById(route.id) : null;
      if (chat && chat.unread) {
        chat.unread = 0;
        saveState();
        updateHeader();
      }
      bindChatStreamAutoScroll();
      if (route.id === 'support') {
        var supStream = $('#supportChatStream');
        if (supStream) supStream.scrollTop = supStream.scrollHeight;
      }
      var chatInput = $('#chatInput');
      if (chatInput && window.innerWidth > 920) {
        setTimeout(function () { try { chatInput.focus({ preventScroll: true }); } catch (e) {} }, 80);
      }
    }

    if (route.name === 'sell') {
      if (!sellInitialized) {
        sellPhotos = [];
        sellInitialized = true;
      }
      updateSellPreview();
    } else {
      sellInitialized = false;
    }

    initCardMediaCarousels();
    updateSortTabsFade();
    updateCountdowns();
  }

  function startCountdownTicker() {
    setInterval(updateCountdowns, 1000);
  }

  function updateCountdowns() {
    var nodes = $$('[data-countdown]');
    if (!nodes.length) return;
    var justEnded = null;
    nodes.forEach(function (el) {
      var deadline = Number(el.getAttribute('data-countdown'));
      var diff = Math.max(0, deadline - Date.now());
      var totalSeconds = Math.floor(diff / 1000);
      var hours = Math.floor(totalSeconds / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;
      var h = $('[data-cd="h"]', el);
      var m = $('[data-cd="m"]', el);
      var sec = $('[data-cd="s"]', el);
      if (h) h.textContent = pad(hours);
      if (m) m.textContent = pad(minutes);
      if (sec) sec.textContent = pad(seconds);
      var expired = el.querySelector('[data-cd-expired]');
      if (expired) expired.classList.toggle('hidden', diff > 0);
      if (diff <= 0 && !el.getAttribute('data-ended')) {
        el.setAttribute('data-ended', '1');
        el.classList.add('is-ended');
        if (el.hasAttribute('data-auction-timer') && !justEnded) justEnded = el;
      }
    });
    if (justEnded) {
      setTimeout(function () {
        if (currentRoute.name === 'auctions' || currentRoute.name === 'auction') render();
      }, 700);
    }
  }

  /* ============================================================
     Shared UI fragments
     ============================================================ */

  function accountSidebar(active) {
    var disputesCount = state.disputes.filter(supportRequestOpen).length;
    return '' +
      '<aside class="account-sidebar">' +
        '<nav class="account-nav">' +
          '<a class="account-link ' + (active === 'profile' ? 'active' : '') + '" href="#/profile">' + icon('user', 18) + '<span>Профиль</span></a>' +
          '<a class="account-link ' + (active === 'orders' ? 'active' : '') + '" href="#/orders">' + icon('package', 18) + '<span>Мои заказы</span><span class="link-count ' + (activeOrders().length ? '' : 'hidden') + '">' + activeOrders().length + '</span></a>' +
          (sellerStatsAllowed() ? '<a class="account-link ' + (active === 'stats' ? 'active' : '') + '" href="#/stats">' + icon('chart', 18) + '<span>Моя статистика</span></a>' : '') +
          '<a class="account-link ' + (active === 'settings' ? 'active' : '') + '" href="#/settings">' + icon('settings', 18) + '<span>Настройки</span></a>' +
          '<a class="account-link ' + (active === 'support' ? 'active' : '') + '" href="#/support">' + icon('headset', 18) + '<span>Связаться с нами</span></a>' +
        '</nav>' +
        '<div class="escrow-promo">' +
          '<div class="escrow-promo-icon">' + icon('headset', 22) + '</div>' +
          '<div class="escrow-promo-title">Поддержка НОШЕНО</div>' +
          '<p class="escrow-promo-text">Поможем с заказом, оплатой и правилами площадки</p>' +
          '<a class="escrow-promo-btn" href="#/support">Написать в поддержку ' + icon('arrowRight', 12) + '</a>' +
        '</div>' +
      '</aside>';
  }

  function normalizeStoredFilterPrice(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw) return '';
    var usd = Number(raw);
    if (!isFinite(usd) || usd <= 0) return '';
    var rub = usd * RUB_RATE;
    if (rub < MIN_FILTER_PRICE_RUB) return String(round2(MIN_FILTER_PRICE_RUB / RUB_RATE));
    if (rub > MAX_FILTER_PRICE_RUB) return String(round2(MAX_FILTER_PRICE_RUB / RUB_RATE));
    return raw;
  }

  function showPriceFilterError(input, message) {
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      var field = input.closest('.price-field');
      if (field) field.classList.add('is-invalid');
    }
    var box = document.getElementById('priceFilterError');
    if (box) {
      box.textContent = message;
      box.hidden = false;
    }
  }

  function clearPriceFilterError(input) {
    if (input) {
      input.removeAttribute('aria-invalid');
      var field = input.closest('.price-field');
      if (field) field.classList.remove('is-invalid');
    }
    var box = document.getElementById('priceFilterError');
    if (!box) return;
    if (!document.querySelector('.price-field.is-invalid')) {
      box.textContent = '';
      box.hidden = true;
    }
  }

  function validatePriceFilterInput(input) {
    if (!input) return true;
    var raw = String(input.value || '').trim();
    if (!raw) { clearPriceFilterError(input); return true; }
    var value = Number(raw);
    if (!isFinite(value)) {
      showPriceFilterError(input, 'Введите сумму цифрами.');
      return false;
    }
    if (value < MIN_FILTER_PRICE_RUB) {
      showPriceFilterError(input, 'Минимальная сумма — 350 ₽.');
      return false;
    }
    if (value > MAX_FILTER_PRICE_RUB) {
      showPriceFilterError(input, 'Максимальная сумма — 99 000 ₽.');
      return false;
    }
    var whichBound = input.getAttribute('data-filter-price');
    var otherInput = document.querySelector('[data-filter-price="' + (whichBound === 'min' ? 'max' : 'min') + '"]');
    var otherValue = otherInput && String(otherInput.value || '').trim() !== '' ? Number(otherInput.value) : null;
    if (otherValue != null && isFinite(otherValue) && ((whichBound === 'min' && value > otherValue) || (whichBound === 'max' && value < otherValue))) {
      showPriceFilterError(input, 'Минимум не может быть больше максимума.');
      return false;
    }
    clearPriceFilterError(input);
    return true;
  }

  function updatePriceSliderVisual(slider, minValue, maxValue) {
    if (!slider) return;
    var fill = slider.querySelector('.price-slider-fill');
    if (!fill) return;
    var span = MAX_FILTER_PRICE_RUB - MIN_FILTER_PRICE_RUB;
    var left = ((minValue - MIN_FILTER_PRICE_RUB) / span) * 100;
    var right = ((maxValue - MIN_FILTER_PRICE_RUB) / span) * 100;
    left = Math.max(0, Math.min(100, left));
    right = Math.max(0, Math.min(100, right));
    fill.style.left = left + '%';
    fill.style.right = (100 - right) + '%';
  }

  function handlePriceSliderInput(input) {
    var slider = input.closest('.price-slider');
    if (!slider) return;
    var which = input.getAttribute('data-price-range');
    var minRange = slider.querySelector('[data-price-range="min"]');
    var maxRange = slider.querySelector('[data-price-range="max"]');
    if (!minRange || !maxRange) return;
    var minValue = Number(minRange.value);
    var maxValue = Number(maxRange.value);
    if (!isFinite(minValue)) minValue = MIN_FILTER_PRICE_RUB;
    if (!isFinite(maxValue)) maxValue = MAX_FILTER_PRICE_RUB;
    minValue = Math.min(MAX_FILTER_PRICE_RUB, Math.max(MIN_FILTER_PRICE_RUB, minValue));
    maxValue = Math.min(MAX_FILTER_PRICE_RUB, Math.max(MIN_FILTER_PRICE_RUB, maxValue));
    if (which === 'min' && minValue > maxValue) minValue = maxValue;
    if (which === 'max' && maxValue < minValue) maxValue = minValue;
    minRange.value = String(minValue);
    maxRange.value = String(maxValue);
    updatePriceSliderVisual(slider, minValue, maxValue);
    if (which === 'min') {
      state.ui.filters.priceMin = String(round2(minValue / RUB_RATE));
      var minField = document.querySelector('[data-filter-price="min"]');
      if (minField) { minField.value = String(minValue); clearPriceFilterError(minField); }
    } else {
      state.ui.filters.priceMax = String(round2(maxValue / RUB_RATE));
      var maxField = document.querySelector('[data-filter-price="max"]');
      if (maxField) { maxField.value = String(maxValue); clearPriceFilterError(maxField); }
    }
    state.ui.page = 1;
    if (priceFilterTimer) { clearTimeout(priceFilterTimer); priceFilterTimer = null; }
  }

  var catalogResetHint = false;

  function syncCatalogResetButton() {
    var btn = document.querySelector('.catalog-sidebar .btn-reset');
    if (!btn) { catalogResetHint = false; return; }
    var shouldShow = hasActiveFilters();
    if (shouldShow) {
      if (!btn.classList.contains('is-visible')) {
        void btn.offsetWidth;
        btn.classList.add('is-visible');
      }
      btn.removeAttribute('aria-hidden');
      btn.removeAttribute('tabindex');
    } else {
      if (btn.classList.contains('is-visible')) {
        void btn.offsetWidth;
        btn.classList.remove('is-visible');
      }
      btn.setAttribute('aria-hidden', 'true');
      btn.setAttribute('tabindex', '-1');
    }
    catalogResetHint = false;
  }

  function hasActiveFilters() {
    var f = (state.ui && state.ui.filters) || {};
    return (f.wear && f.wear !== 'all') ||
      (Array.isArray(f.categories) && f.categories.length > 0) ||
      (Array.isArray(f.scents) && f.scents.length > 0) ||
      (Array.isArray(f.extras) && f.extras.length > 0) ||
      String(f.priceMin || '').trim() !== '' ||
      String(f.priceMax || '').trim() !== '';
  }

  function filterSidebar(total) {
    var lots = publicLots();
    var catCounts = {};
    var scentCounts = {};
    var extraCounts = {};
    CATEGORIES.forEach(function (c) { catCounts[c.id] = 0; });
    SCENTS.forEach(function (s) { scentCounts[s.id] = 0; });
    SCENARIO_FILTER_OPTIONS.forEach(function (opt) { extraCounts[opt.id] = 0; });
    lots.forEach(function (lot) {
      if (catCounts[lot.category] != null) catCounts[lot.category]++;
      if (scentCounts[lot.scent] != null) scentCounts[lot.scent]++;
      (lot.extras || []).forEach(function (key) {
        if (extraCounts[key] != null) extraCounts[key]++;
      });
    });
    var filters = state.ui.filters;
    var sliderMinRub = filters.priceMin === '' || filters.priceMin == null ? MIN_FILTER_PRICE_RUB : Math.round(Number(filters.priceMin) * RUB_RATE);
    var sliderMaxRub = filters.priceMax === '' || filters.priceMax == null ? MAX_FILTER_PRICE_RUB : Math.round(Number(filters.priceMax) * RUB_RATE);
    if (!isFinite(sliderMinRub)) sliderMinRub = MIN_FILTER_PRICE_RUB;
    if (!isFinite(sliderMaxRub)) sliderMaxRub = MAX_FILTER_PRICE_RUB;
    sliderMinRub = Math.min(MAX_FILTER_PRICE_RUB, Math.max(MIN_FILTER_PRICE_RUB, sliderMinRub));
    sliderMaxRub = Math.min(MAX_FILTER_PRICE_RUB, Math.max(MIN_FILTER_PRICE_RUB, sliderMaxRub));
    if (sliderMinRub > sliderMaxRub) sliderMinRub = sliderMaxRub;
    var sliderSpan = MAX_FILTER_PRICE_RUB - MIN_FILTER_PRICE_RUB;
    var sliderMinPct = ((sliderMinRub - MIN_FILTER_PRICE_RUB) / sliderSpan) * 100;
    var sliderMaxPct = ((sliderMaxRub - MIN_FILTER_PRICE_RUB) / sliderSpan) * 100;

    var catHtml = CATEGORIES.map(function (c) {
      var checked = filters.categories.indexOf(c.id) !== -1;
      return '' +
        '<label class="check-row">' +
          '<input type="checkbox" data-filter-cat="' + c.id + '" ' + (checked ? 'checked' : '') + '>' +
          '<span class="check-box">' + icon('check', 10, '', 2.4) + '</span>' +
          '<span class="check-label">' + esc(c.label) + (c.note ? '<small>' + esc(c.note) + '</small>' : '') + '</span>' +
          '<span class="check-count">' + catCounts[c.id] + '</span>' +
        '</label>';
    }).join('');

    var scentHtml = SCENTS.map(function (s) {
      var checked = filters.scents.indexOf(s.id) !== -1;
      return '' +
        '<label class="check-row">' +
          '<input type="checkbox" data-filter-scent="' + s.id + '" ' + (checked ? 'checked' : '') + '>' +
          '<span class="check-box">' + icon('check', 10, '', 2.4) + '</span>' +
          '<span class="check-label">' + esc(s.label) + '</span>' +
          '<span class="check-count">' + scentCounts[s.id] + '</span>' +
        '</label>';
    }).join('');

    var extraHtml = SCENARIO_FILTER_OPTIONS.map(function (opt) {
      var checked = (filters.extras || []).indexOf(opt.id) !== -1;
      return '' +
        '<label class="check-row">' +
          '<input type="checkbox" data-filter-extra="' + opt.id + '" ' + (checked ? 'checked' : '') + '>' +
          '<span class="check-box">' + icon('check', 10, '', 2.4) + '</span>' +
          '<span class="check-label">' + esc(opt.label) + '</span>' +
          '<span class="check-count">' + (extraCounts[opt.id] || 0) + '</span>' +
        '</label>';
    }).join('');

    var wearHtml = WEAR_FILTERS.map(function (w) {
      return '<button type="button" class="wear-pill ' + (filters.wear === w.id ? 'active' : '') + '" data-action="filter-wear" data-wear="' + w.id + '">' + w.label + '</button>';
    }).join('');

    return '' +
      '<aside class="catalog-sidebar" id="catalogSidebar">' +
        '<div class="sidebar-head">' +
          '<div class="sidebar-title">' + icon('sliders', 18) + '<span>Фильтры</span></div>' +
          '<button type="button" class="btn-reset' + (catalogResetHint ? ' is-visible' : '') + '" data-action="reset-filters"' + (catalogResetHint ? '' : ' aria-hidden="true" tabindex="-1"') + '>Сбросить все</button>' +
          '<button type="button" class="sidebar-close" data-action="close-filters" aria-label="Закрыть фильтры">' + icon('x', 16) + '</button>' +
        '</div>' +
        '<div class="filter-group">' +
          '<div class="filter-label">' + icon('clock', 15) + 'Срок носки</div>' +
          '<div class="wear-pills">' + wearHtml + '</div>' +
        '</div>' +
        '<div class="filter-group">' +
          '<div class="filter-label">' + icon('wallet', 15) + 'Цена, ₽</div>' +
          '<div class="price-range">' +
            '<label class="price-field"><span>От</span><input type="number" inputmode="numeric" min="' + MIN_FILTER_PRICE_RUB + '" max="' + MAX_FILTER_PRICE_RUB + '" step="50" placeholder="350" aria-label="Минимальная цена в рублях" aria-describedby="priceFilterError" data-filter-price="min" value="' + esc(filters.priceMin === '' || filters.priceMin == null ? '' : Math.round(Number(filters.priceMin) * RUB_RATE)) + '"></label>' +
            '<span class="price-range-sep">—</span>' +
            '<label class="price-field"><span>До</span><input type="number" inputmode="numeric" min="' + MIN_FILTER_PRICE_RUB + '" max="' + MAX_FILTER_PRICE_RUB + '" step="50" placeholder="99 000" aria-label="Максимальная цена в рублях" aria-describedby="priceFilterError" data-filter-price="max" value="' + esc(filters.priceMax === '' || filters.priceMax == null ? '' : Math.round(Number(filters.priceMax) * RUB_RATE)) + '"></label>' +
          '</div>' +
          '<div class="price-slider" data-price-slider>' +
            '<div class="price-slider-track"><span class="price-slider-fill" style="left:' + sliderMinPct + '%;right:' + (100 - sliderMaxPct) + '%"></span></div>' +
            '<input type="range" min="' + MIN_FILTER_PRICE_RUB + '" max="' + MAX_FILTER_PRICE_RUB + '" step="50" value="' + sliderMinRub + '" data-price-range="min" aria-label="Минимальная цена, ползунок">' +
            '<input type="range" min="' + MIN_FILTER_PRICE_RUB + '" max="' + MAX_FILTER_PRICE_RUB + '" step="50" value="' + sliderMaxRub + '" data-price-range="max" aria-label="Максимальная цена, ползунок">' +
          '</div>' +
          '<div class="price-range-error" id="priceFilterError" role="status" hidden></div>' +
          '<div class="price-range-note">Допустимый диапазон: 350–99 000 ₽</div>' +
        '</div>' +
        '<div class="filter-group">' +
          '<div class="filter-label">' + icon('hanger', 15) + 'Категории</div>' +
          '<div class="check-list">' + catHtml + '</div>' +
        '</div>' +
        '<div class="filter-group filter-collapse' + (state.ui.scentFilterOpen ? ' is-open' : '') + '" id="scentFilterGroup">' +
          '<button type="button" class="filter-collapse-head" data-action="toggle-scent-filter" aria-expanded="' + (state.ui.scentFilterOpen ? 'true' : 'false') + '" aria-controls="scentFilterBody">' +
            icon('perfume', 15) + '<span>Аромат</span>' +
            (filters.scents.length ? '<span class="filter-scent-count">' + filters.scents.length + '</span>' : '') +
            icon('chevronDown', 14, 'filter-collapse-chevron') +
          '</button>' +
          '<div class="filter-collapse-body" id="scentFilterBody"><div class="filter-collapse-inner"><div class="check-list">' + scentHtml + '</div></div></div>' +
        '</div>' +
        '<div class="filter-group">' +
          '<div class="filter-label">' + icon('heart', 15) + 'Опции</div>' +
          '<div class="check-list">' + extraHtml + '</div>' +
        '</div>' +
      '</aside>';
  }

  function staleFavoriteCardHtml(lot, statusOverride, wishId) {
    var seller = lot ? sellerForLot(lot) : null;
    var title = lot ? lot.title : 'Объявление недоступно';
    var status = statusOverride || (lot ? profileStatusLabel(lot) : 'Снято с продажи');
    var img = lot ? lotImages(lot)[0] : placeholderImage();
    var priceHtml = lot ? '<span class="product-price">' + rub(lot.price) + '</span><span class="product-price-usd">≈ ' + usd(lot.price) + '</span>' : '<span class="product-price stale-price">—</span>';
    /* Unavailable lots still have to be removable, otherwise they clutter
       favourites forever — the corner button appears only in that context. */
    var removeHtml = wishId
      ? '<button type="button" class="fav-btn is-remove is-stale-remove" data-action="toggle-wish" data-id="' + esc(wishId) + '" aria-label="Убрать из избранного" title="Убрать из избранного">' + icon('x', 15) + '</button>'
      : '';
    return '' +
      '<article class="product-card is-stale" data-lot-card="' + esc(lot ? lot.id : '') + '"' + (wishId ? '' : ' aria-disabled="true"') + '>' +
        '<div class="product-media">' +
          (img ? '<img src="' + esc(img) + '" alt="' + esc(title) + '" loading="lazy" decoding="async">' : '<span class="stale-media-empty">' + icon('image', 34) + '</span>') +
          '<span class="stale-media-cover"><span class="stale-pill">' + esc(status) + '</span><span>Товар больше недоступен</span></span>' +
        '</div>' +
        removeHtml +
        '<div class="product-body">' +
          '<div class="product-title-row"><span class="product-title">' + esc(title) + '</span></div>' +
          '<div class="product-seller">' +
            (seller ? '<img class="seller-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' : '') +
            '<span class="seller-name">' + esc(seller ? seller.name : 'NOSHENO') + '</span>' +
          '</div>' +
          '<div class="product-bottom"><div class="product-price-wrap">' + priceHtml + '</div><span class="stale-note">' + icon('lock', 12) + 'Недоступно</span></div>' +
        '</div>' +
      '</article>';
  }

  function cardMediaItems(lot, preview) {
    var images = lotImages(lot);
    var cover = lot.videoCover || '';
    var items = [];
    if (preview) {
      if (cover) items.push({ type: 'video', src: cover, poster: images[0] || '', autoplay: true });
      else items.push({ type: 'image', src: images[0] || placeholderImage() });
      return items;
    }
    if (cover) items.push({ type: 'video', src: cover, poster: images[0] || '', autoplay: true });
    images.forEach(function (src) {
      if (cover && src === cover) return;
      items.push({ type: 'image', src: src });
    });
    if (lot.video && lot.video !== cover) {
      items.push({ type: 'video', src: lot.video, poster: images[0] || '', autoplay: false });
    }
    if (!items.length) items.push({ type: 'image', src: placeholderImage() });
    return items;
  }

  function cardMediaSlideHtml(item, lot) {
    if (item.type === 'video') {
      return '<div class="card-media-slide is-video">' +
        '<video class="product-card-video" src="' + esc(item.src) + '"' +
          (item.poster ? ' poster="' + esc(item.poster) + '"' : '') +
          ' muted loop playsinline disablepictureinpicture preload="none"></video>' +
      '</div>';
    }
    return '<div class="card-media-slide"><img src="' + esc(item.src) + '" alt="' + esc(lot.title) + '" loading="lazy" draggable="false"></div>';
  }

  function cardMediaIndex(track) {
    if (!track || !track.children.length) return 0;
    return clamp(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)), 0, track.children.length - 1);
  }

  function updateCardMediaState(media) {
    if (!media) return;
    var track = media.querySelector('.card-media-track');
    if (!track) return;
    var index = cardMediaIndex(track);
    media.setAttribute('data-media-current', String(index));
    $$('.card-media-dot', media).forEach(function (dot, i) {
      dot.classList.toggle('active', i === index);
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    var rect = media.getBoundingClientRect();
    var onScreen = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
    $$('video', track).forEach(function (video, i) {
      if (i === index && onScreen) {
        if (video.preload === 'none') video.preload = 'auto';
        if (video.paused) {
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () {});
        }
      } else if (!video.paused) {
        video.pause();
      }
    });
  }

  function scrollCardMedia(media, target, absolute) {
    if (!media) return;
    var track = media.querySelector('.card-media-track');
    if (!track) return;
    var count = track.children.length;
    if (count < 2) return;
    var index = absolute ? Number(target) : cardMediaIndex(track) + Number(target);
    index = (index % count + count) % count;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: index * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  }

  function updateSortTabsFade(tabs) {
    tabs = tabs || $('#sortTabs');
    if (!tabs) return;
    var maxScroll = Math.max(0, tabs.scrollWidth - tabs.clientWidth);
    var left = Math.max(0, tabs.scrollLeft);
    tabs.classList.toggle('has-more-left', left > 2);
    tabs.classList.toggle('has-more-right', maxScroll - left > 2);
  }

  var cardVideoObserver = null;

  function initCardVideoAutoplay() {
    var videos = $$('.product-card-video');
    if (!videos.length) return;
    if (!('IntersectionObserver' in window)) {
      videos.forEach(function (video) { video.preload = 'auto'; video.muted = true; });
      return;
    }
    if (!cardVideoObserver) {
      cardVideoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var video = entry.target;
          if (!video.isConnected) { cardVideoObserver.unobserve(video); return; }
          if (!entry.isIntersecting) {
            if (!video.paused) video.pause();
            return;
          }
          /* Load only the clip approaching the viewport, never the whole feed. */
          if (video.preload === 'none') video.preload = 'auto';
          if (video.readyState === 0) {
            try { video.load(); } catch (e) {}
          }
          var slide = video.closest('.card-media-slide');
          if (slide) {
            var track = slide.parentElement;
            var index = Array.prototype.indexOf.call(track.children, slide);
            if (index !== cardMediaIndex(track)) return;
          }
          if (entry.intersectionRatio < 0.35) return;
          video.muted = true;
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () {});
        });
      }, { rootMargin: '220px 0px', threshold: [0, 0.35, 0.6] });
    }
    videos.forEach(function (video) {
      if (video._cardAutoplayBound) return;
      video._cardAutoplayBound = true;
      video.muted = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      cardVideoObserver.observe(video);
    });
  }

  function initMediaLoadingStates() {
    $$('.product-media').forEach(function (media) {
      if (media._loaderBound) return;
      media._loaderBound = true;
      media.classList.add('has-media-loader');
      var firstSlide = media.querySelector('.card-media-slide') || media;
      var assets = $$('img, video', firstSlide);
      var pending = assets.length;
      function done() {
        pending -= 1;
        if (pending <= 0) media.classList.add('is-media-ready');
      }
      if (!pending) { media.classList.add('is-media-ready'); return; }
      assets.forEach(function (asset) {
        if (asset.tagName === 'IMG') {
          if (asset.complete && asset.naturalWidth) done();
          else {
            asset.addEventListener('load', done, { once: true });
            asset.addEventListener('error', done, { once: true });
          }
        } else if (asset.readyState >= 2) {
          done();
        } else {
          asset.addEventListener('loadeddata', done, { once: true });
          asset.addEventListener('error', done, { once: true });
        }
      });
    });
  }

  function initCardMediaCarousels() {
    initCardVideoAutoplay();
    initMediaLoadingStates();
    $$('.product-media[data-card-media]').forEach(function (media) {
      if (media._mediaBound) return;
      var track = media.querySelector('.card-media-track');
      if (!track) return;
      media._mediaBound = true;
      var frame = 0;
      track.addEventListener('scroll', function () {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = 0;
          updateCardMediaState(media);
        });
      }, { passive: true });
      var down = false;
      var startedAt = 0;
      var startLeft = 0;
      var startIndex = 0;
      var dragDx = 0;
      var moved = false;
      media.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.pointerType === 'touch' && e.isPrimary === false) return;
        if (e.target.closest('[data-action="card-media-prev"], [data-action="card-media-next"], [data-action="card-media-dot"]')) return;
        down = true;
        moved = false;
        dragDx = 0;
        media.classList.remove('is-swiping');
        if (media._swipeDotsTimer) { clearTimeout(media._swipeDotsTimer); media._swipeDotsTimer = null; }
        startedAt = e.clientX;
        startLeft = track.scrollLeft;
        startIndex = Math.round(startLeft / Math.max(1, track.clientWidth));
        try { media.setPointerCapture(e.pointerId); } catch (err) {}
      });
      media.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - startedAt;
        if (!moved && Math.abs(dx) > 5) {
          moved = true;
          media.classList.add('is-dragging');
          track.classList.add('is-dragging');
          track.style.scrollBehavior = 'auto';
        }
        if (!moved) return;
        dragDx = dx;
        e.preventDefault();
        track.scrollLeft = startLeft - dx;
      });
      function finishDrag(e) {
        if (!down) return;
        down = false;
        media.classList.remove('is-dragging');
        if (moved) {
          media._suppressClick = true;
          track.classList.remove('is-dragging');
          track.style.scrollBehavior = '';
          var target = cardMediaIndex(track);
          if (Math.abs(dragDx) > 40) target = startIndex + (dragDx < 0 ? 1 : -1);
          scrollCardMedia(media, target, true);
          dragDx = 0;
          media.classList.add('is-swiping');
          if (media._swipeDotsTimer) clearTimeout(media._swipeDotsTimer);
          media._swipeDotsTimer = setTimeout(function () {
            media.classList.remove('is-swiping');
            media._swipeDotsTimer = null;
          }, 1100);
          setTimeout(function () { media._suppressClick = false; }, 350);
        }
        try { media.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      media.addEventListener('pointerup', finishDrag);
      media.addEventListener('pointercancel', finishDrag);
      media.addEventListener('touchend', finishDrag);
      media.addEventListener('touchcancel', finishDrag);
      media.addEventListener('click', function (e) {
        if (media._suppressClick) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
      media.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var lotId = media.getAttribute('data-id');
        if (!lotId) return;
        e.preventDefault();
        navigateTo('#/product/' + encodeURIComponent(lotId));
      });
      updateCardMediaState(media);
    });
  }

  function productCardHtml(lot, opts) {
    opts = opts || {};
    var seller = sellerForLot(lot);
    var wished = opts.preview ? !!publishPreviewWished : state.wishlist.indexOf(lot.id) !== -1;
    var inCart = state.cart.some(function (c) { return c.lotId === lot.id; });
    var cardReviewCount = Number(lot.reviews) || 0;
    var cardRatingValue = Number(lot.rating) || 0;
    if (!cardReviewCount) {
      var cardSeller = sellerForLot(lot);
      cardReviewCount = sellerVisibleReviewCount(cardSeller);
      cardRatingValue = sellerRatingValue(cardSeller);
    }
    var cardRatingHtml = cardReviewCount
      ? '<span class="product-rating rating-tone' + ratingToneClass(cardRatingValue) + '">' + icon('star', 12) + money(cardRatingValue) + ' <span>(' + cardReviewCount + ')</span></span>'
      : '';
    var cardImage = productMediaSrc(lot);
    var owner = !!opts.owner;
    var preview = !!opts.preview;
    var own = !preview && (owner || isOwnLot(lot));
    var premium = isPremiumLot(lot);
    var promoted = isPromotedLot(lot);
    var views = owner ? lotViewCount(lot) : 0;
    var favs = owner ? Math.max(0, Number(lot.favorites) || 0) : 0;
    var mediaItems = cardMediaItems(lot, preview);
    var mediaCount = mediaItems.length;
    var carousel = !preview && mediaCount > 1;
    var mediaOpen = preview
      ? '<div class="product-media" aria-hidden="true">'
      : (carousel
        ? '<div class="product-media has-card-media" data-card-media data-action="open-lot" data-id="' + esc(lot.id) + '" role="link" tabindex="0" aria-label="' + esc(lot.title) + '">'
        : '<a class="product-media" href="#/product/' + encodeURIComponent(lot.id) + '" aria-label="' + esc(lot.title) + '">');
    var mediaClose = preview ? '</div>' : (carousel ? '</div>' : '</a>');
    var firstItem = mediaItems[0];
    var media = carousel
      ? '<div class="card-media-track">' + mediaItems.map(function (item) { return cardMediaSlideHtml(item, lot); }).join('') + '</div>'
      : (firstItem.type === 'video'
        ? '<video class="product-card-video" src="' + esc(firstItem.src) + '"' +
          (firstItem.poster ? ' poster="' + esc(firstItem.poster) + '"' : '') +
          ' muted loop playsinline disablepictureinpicture preload="none"></video>'
        : '<img src="' + esc(firstItem.src) + '" alt="' + esc(lot.title) + '" loading="lazy" draggable="false">');
    var mediaControls = '';
    if (carousel) {
      mediaControls = '<button type="button" class="card-media-nav prev" data-action="card-media-prev" aria-label="Предыдущее медиа">' + icon('chevronLeft', 16) + '</button>' +
        '<button type="button" class="card-media-nav next" data-action="card-media-next" aria-label="Следующее медиа">' + icon('chevronRight', 16) + '</button>' +
        '<div class="card-media-dots" role="group" aria-label="Медиа лота">' +
          mediaItems.map(function (item, i) {
            return '<button type="button" class="card-media-dot' + (i === 0 ? ' active' : '') + '" data-action="card-media-dot" data-index="' + i + '" aria-label="Медиа ' + (i + 1) + ' из ' + mediaCount + '"' + (i === 0 ? ' aria-current="true"' : '') + '></button>';
          }).join('') +
        '</div>';
    }
    var cardCls = 'product-card' + (owner ? ' owner-card' : '') + (own ? ' is-own-lot' : '') + (premium ? ' is-premium' : '') + (promoted ? ' is-promoted' : '');
    var cardBadges = '';
    if (premium) cardBadges += '<span class="premium-badge">' + icon('star', 9) + 'Premium</span>';
    if (promoted) cardBadges += '<span class="promoted-mark">' + icon('pin', 9) + 'Продвигается</span>';
    var titleHtml = preview
      ? '<span class="product-title" data-preview-title>' + esc(lot.title) + '</span>'
      : '<a class="product-title" href="#/product/' + encodeURIComponent(lot.id) + '">' + esc(lot.title) + '</a>';
    var sellerAvatarHtml = preview
      ? '<span class="product-seller-avatar-link"><img class="seller-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt=""></span>'
      : '<a class="product-seller-avatar-link" href="#/seller/' + encodeURIComponent(seller.id) + '" data-action="seller-profile" data-seller="' + esc(seller.id) + '" aria-label="' + esc(seller.name) + '"><img class="seller-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt=""></a>';
    var sellerNameHtml = preview
      ? '<span class="seller-name">' + esc(seller.name) + '</span>'
      : '<a class="seller-name" href="#/seller/' + encodeURIComponent(seller.id) + '" data-action="seller-profile" data-seller="' + esc(seller.id) + '">' + esc(seller.name) + '</a>';
    var favoriteContext = !!opts.favorites;
    var favLabel = wished ? 'Убрать из избранного' : 'В избранное';
    var favHtml = own ? '' : (preview
      ? '<span class="fav-btn is-preview-disabled" aria-hidden="true">' + icon('heart', 17) + '</span>'
      : '<button type="button" class="fav-btn ' + (wished ? 'active' : '') + (favoriteContext ? ' is-remove' : '') + '" data-action="toggle-wish" data-id="' + esc(lot.id) + '" aria-label="' + favLabel + '" aria-pressed="' + (wished ? 'true' : 'false') + '" title="' + favLabel + '">' + icon('heart', 17) + (favoriteContext ? icon('x', 14, 'fav-x') : '') + '</button>');
    var cartHtml = preview
      ? '<span class="btn-cart' + (premium ? ' premium-cta' : '') + '">' + icon('cart', 15) + 'В корзину</span>'
      : (own
        ? '<span class="btn-cart is-own-lot">' + icon('user', 14) + 'Ваше объявление</span>'
        : (inCart ? '<button type="button" class="cart-btn-remove" data-action="remove-cart" data-inline="1" data-id="' + esc(lot.id) + '" aria-label="Убрать из корзины">' + icon('minus', 14) + '</button>' : '') +
          '<button type="button" class="btn-cart ' + (inCart ? 'added' : '') + (premium ? ' premium-cta' : '') + '" data-action="add-to-cart" data-id="' + esc(lot.id) + '">' + icon('cart', 15) + (inCart ? 'В корзине' : 'В корзину') + '</button>');
    return '' +
      '<article class="' + cardCls + (preview ? ' is-preview-card' : '') + '"' + (preview ? '' : ' data-lot-card="' + esc(lot.id) + '"') + '>' +
        mediaOpen +
          media +
          (cardBadges ? '<span class="media-badges">' + cardBadges + '</span>' : '') +
          '<span class="media-bottom-badges">' +
            '<span class="wear-badge">' + icon('clock', 11) + '<span data-preview-wear>' + esc(wearLabel(lot.wear)) + '</span></span>' +
          '</span>' +
          mediaControls +
        mediaClose +
        favHtml +
        (owner ? '<button type="button" class="owner-card-menu" data-action="profile-lot-menu" data-id="' + esc(lot.id) + '" aria-label="Действия с объявлением">' + icon('more', 17) + '</button>' : '') +
        '<div class="product-body">' +
          '<div class="product-title-row">' + titleHtml + '</div>' +
          '<div class="product-seller">' +
            sellerAvatarHtml +
            sellerNameHtml +
            (seller.verified ? '<span class="verified-mark" title="Проверены личность, возраст и адрес доставки">' + icon('check', 9, '', 3) + '</span>' : '') +
            cardRatingHtml +
          '</div>' +
          '<div class="product-bottom">' +
            '<div class="product-price-wrap"><span class="product-price" data-preview-price>' + rub(lot.price) + '</span><span class="product-price-usd" data-preview-rub>≈ ' + usd(lot.price) + '</span></div>' +
            '<div class="cart-btn-wrap">' + cartHtml + '</div>' +
          '</div>' +
          (owner ? '<div class="owner-card-stats"><span title="Уникальные открытия карточки за 24 часа">' + icon('eye', 12) + views + '</span><span>' + icon('heart', 12) + favs + '</span><span class="owner-card-status">' + profileStatusBadge(lot) + '</span></div>' : '') +
        '</div>' +
      '</article>';
  }

  /* ============================================================
     Journal NOSHENO
     ============================================================ */

  var JOURNAL_THEMES = [
    { id: 'preferences', title: 'Личные предпочтения', short: 'Предпочтения', lead: 'Почему разные взрослые люди выбирают разное — и почему это не требует оправданий.' },
    { id: 'privacy', title: 'Приватность и безопасность', short: 'Приватность', lead: 'Как говорить о желаниях, уважать «нет» и не превращать личное в публичное.' },
    { id: 'materials', title: 'Материалы и фактуры', short: 'Материалы', lead: 'Кружево, шёлк и хлопок: как читать состав, свет и характер ткани.' },
    { id: 'care', title: 'Уход и хранение', short: 'Уход', lead: 'Спокойные правила, которые сохраняют форму, цвет и мягкость любимых вещей.' },
    { id: 'community', title: 'Истории сообщества', short: 'Сообщество', lead: 'О людях, границах и внимании друг к другу — без лиц, имён и лишних подробностей.' },
    { id: 'culture', title: 'Культура и эстетика', short: 'Культура', lead: 'О красоте вещей, честном кадре и вкусе, который не зависит от глянца.' },
    { id: 'delivery', title: 'Покупка и доставка', short: 'Доставка', lead: 'Из чего складывается цена, как проходит заказ и что действительно доступно.' }
  ];

  var JOURNAL_SETTINGS_KEY = 'nosheno_journal_settings_v1';
  var JOURNAL_FEATURED_SLUG = 'personal-preferences';
  var JOURNAL_EDITOR_PICKS = ['care-lace-silk', 'community-anonymity-not-loneliness'];
  var JOURNAL_ISSUE_LABEL = 'Декабрь 2026 · Выпуск 01';

  function journalReadSettings() {
    try {
      var data = JSON.parse(localStorage.getItem(JOURNAL_SETTINGS_KEY) || 'null');
      return data && typeof data === 'object' ? data : {};
    } catch (e) { return {}; }
  }

  function journalFeaturedSlug() {
    var slug = journalReadSettings().featuredSlug;
    return typeof slug === 'string' && journalArticleBySlug(slug) ? slug : JOURNAL_FEATURED_SLUG;
  }

  function journalIssueLabel() {
    var label = journalReadSettings().issueLabel;
    return typeof label === 'string' && label.trim() ? label.trim() : JOURNAL_ISSUE_LABEL;
  }

  var JOURNAL_ARTICLES = [
    {
      slug: 'personal-preferences', theme: 'preferences', title: 'Это нормально — интересоваться ношеными вещами?',
      excerpt: 'Короткий ответ: да, если это остаётся личным выбором взрослых людей и не нарушает чужих границ.',
      read: '4 мин', publishedAt: '2026-12-18', author: 'Редакция НОШЕНО',
      image: 'assets/Ношено.jpg', imageFallbacks: ['assets/Ношено.png', 'assets/Ношено.webp', 'assets/Ношено.jpeg'],
      imageAlt: 'Кружевная вещь в мягком вечернем свете', caption: 'Съёмка для редакции НОШЕНО. Фактура и свет важнее глянца.',
      body: [
        { type: 'p', text: 'Если вам интересны ношеные вещи, это не делает вас странным, больным или «неправильным». Взрослые люди устроены по-разному: одним важен вид ткани, другим — запах, третьим — ощущение близости или приватности. У каждого может быть своя причина, и она не обязана совпадать с чужой.' },
        { type: 'figure', src: 'assets/journal/fabric-hero.jpg', webp: 'assets/journal/webp/culture-honest-frame.webp', alt: 'Крупный план ткани с мягкими складками', caption: 'Ткань, свет и тень — детали, из которых складывается личное впечатление.' },
        { type: 'h', text: 'Возможные причины — не универсальный список' },
        { type: 'list', items: ['Эстетика: фактура кружева, шёлка или хлопка, следы времени, цвет и посадка.', 'Телесность: естественный запах и ощущение, что вещь уже была в контакте с человеком.', 'Приватность: личная история, которую не нужно показывать всем.', 'Фантазия: игра воображения, в которой важны детали, а не публичность.', 'Выбор: желание получить именно эту вещь, а не «как у всех».'] },
        { type: 'p', text: 'Это возможные объяснения, а не доказанные причины для всех. Ни один список не описывает человека целиком. Если вам комфортно и вы не причиняете вреда другим, вам не нужно подбирать себе оправдание.' },
        { type: 'h', text: 'Где заканчивается личное' },
        { type: 'p', text: 'Личное предпочтение не отменяет согласия. Взрослый человек, который продаёт или покупает вещь, должен понимать, что происходит, и сохранять право в любой момент сказать «нет». Уважение к границам — не формальность, а условие спокойной сделки.' },
        { type: 'quote', text: 'Личное — это не то, что нужно скрывать. Это то, что вы выбираете сами и не навязываете другим.' },
        { type: 'p', text: 'Материал не является медицинской или психологической рекомендацией. Если тема вызывает тревогу, которую трудно вынести, имеет смысл поговорить с профильным специалистом — без стыда и диагнозов из интернета.' }
      ]
    },
    {
      slug: 'texture-and-story', theme: 'materials', title: 'Фактура, запах и личная история',
      excerpt: 'Вещь может быть интересна не только внешне. Иногда важны материал, следы носки и ощущение личной истории.',
      read: '3 мин', publishedAt: '2026-12-16', author: 'Редакция НОШЕНО',
      image: 'assets/Фактура.jpg', imageAlt: 'Кружево и мягкая ткань крупным планом', caption: 'Фактура читается вблизи: важны плотность, рельеф и способ плетения.',
      body: [
        { type: 'p', text: 'В разговорах о ношеных вещах часто остаётся только одна тема — запах. Но впечатление складывается из многого: как ткань лежит на теле, насколько она мягкая, что осталось от прежней носки, как вещь упакована и что о ней честно рассказал продавец.' },
        { type: 'figure', src: 'assets/journal/fabric-blush.jpg', webp: 'assets/journal/webp/care-lace-silk.webp', alt: 'Нежная ткань с мягкими складками', caption: 'Мягкий свет показывает рельеф ткани без лишней декоративности.' },
        { type: 'p', text: 'Кому-то важен именно натуральный аромат. Кому-то — нейтральный, без парфюма. Кому-то — только фактура и посадка. Это разные предпочтения, и ни одно из них не делает человека лучше или хуже.' },
        { type: 'h', text: 'Честность важнее эффекта' },
        { type: 'p', text: 'Хорошее описание не пытается удивить. В нём есть срок носки, аромат, состояние, размер и понятные детали. Если продавец пишет «идеально», но не уточняет, что именно проверял, это повод задать вопрос. Спокойная конкретика обычно убедительнее громких обещаний.' },
        { type: 'p', text: 'Покупателю тоже стоит быть точным: что для вас важно, а что неприемлемо. Такой разговор экономит время обоим и снижает риск разочарования.' }
      ]
    },
    {
      slug: 'care-lace-silk', theme: 'care', title: 'Как ухаживать за кружевом, шёлком и хлопком',
      excerpt: 'Кружево не любит спешки: несколько спокойных правил сохраняют форму, цвет и мягкость намного дольше.',
      read: '5 мин', publishedAt: '2026-12-15', author: 'Редакция НОШЕНО',
      image: 'assets/journal/fabric-blush.jpg', imageAlt: 'Кружево и тонкая ткань в мягком свете', caption: 'Деликатная ткань требует не силы, а внимания к деталям.',
      body: [
        { type: 'p', text: 'Кружево, шёлк и тонкий хлопок выглядят хрупкими, но всё решает не сила, а аккуратность. Горячая вода, агрессивный порошок и сушилка разрушают волокна быстрее, чем обычная носка.' },
        { type: 'h', text: 'Начните с ярлыка' },
        { type: 'p', text: 'Состав и рекомендации производителя важнее универсальных советов. Если на ярлыке указана только ручная стирка, не стоит проверять машину «на деликатном режиме». У разных тканей разная терпимость к воде, трению и температуре.' },
        { type: 'list', items: ['Кружево и шёлк — ручная стирка в прохладной воде.', 'Хлопок выдерживает более активный режим, но теряет форму в горячей воде.', 'Кружево с жёсткой фурнитурой стирайте отдельно или в мешке.', 'Не замачивайте надолго: краситель и эластан не любят долгого контакта с водой.'] },
        { type: 'h', text: 'Стирка без агрессии' },
        { type: 'p', text: 'Используйте жидкое средство для деликатных тканей и не лейте его прямо на кружево. Растворите средство в воде, аккуратно погрузите вещь и оставьте на несколько минут. Трите только самые загрязнённые места — мягко, подушечками пальцев, без щётки.' },
        { type: 'p', text: 'Полощите в воде той же температуры: резкий перепад может деформировать волокна. Не выкручивайте вещь. Лучше завернуть её в махровое полотенце и аккуратно прижать, чтобы ткань отдала лишнюю воду.' },
        { type: 'quote', text: 'Уход — это не про идеальную вещь. Это про уважение к тому, что уже живёт в вашем шкафу.' },
        { type: 'h', text: 'Сушка и хранение' },
        { type: 'list', items: ['Сушите вдали от радиатора, батареи и прямого солнца.', 'Придайте вещи форму руками и оставьте на горизонтальной сушилке.', 'Храните кружево в дышащем мешке, отдельно от вещей с крючками и молниями.', 'Чашки бюстгальтера складывайте одна в другую, не перегибая косточки.'] },
        { type: 'p', text: 'Деликатность не требует отдельной полки и специальной лаборатории. Достаточно прохладной воды, свободного места и привычки не торопиться. Вещь отвечает тем же: дольше сохраняет форму и тот самый вид, за который её выбрали.' },
        { type: 'figure', src: 'assets/journal/fabric-plum.jpg', webp: 'assets/journal/webp/community-anonymity-not-loneliness.webp', alt: 'Тёмная ткань с мягкими складками', caption: 'Свободное место и спокойный свет — лучшая среда для хранения.' }
      ]
    },
    {
      slug: 'consent-and-boundaries', theme: 'privacy', coverStyle: 'icon', title: 'Согласие начинается с разговора',
      excerpt: 'Как обсуждать желания, задавать вопросы и слышать «нет» — без давления и лишних подробностей.',
      read: '4 мин', publishedAt: '2026-12-14', author: 'Редакция НОШЕНО',
      image: 'assets/Чат.png', imageAlt: 'Интерфейс приватного чата НОШЕНО', caption: 'Разговор в чате площадки остаётся в границах сделки.',
      body: [
        { type: 'p', text: 'Согласие — это не один формальный вопрос в начале. Это возможность каждого взрослого участника понимать, что происходит, и в любой момент изменить решение. В покупке вещи тоже есть границы: что человек готов рассказать, что готов отправить и на что не согласен.' },
        { type: 'h', text: 'Что помогает разговору' },
        { type: 'list', items: ['Коротко объяснить, что вы ищете, не требуя личных подробностей.', 'Спросить о том, что важно: состояние, аромат, срок носки, упаковка.', 'Уважать ответ «нет» без уговоров и «ну пожалуйста».', 'Не переводить общение в другие каналы, если площадка этого не предполагает.', 'Не давить на скорость: спокойное решение лучше поспешного.'] },
        { type: 'p', text: 'Если собеседник уходит от прямого ответа, меняет условия или пытается получить контакты, это не «загадочность», а сигнал остановиться. Внимание к границам — часть уважения, а не дополнительная услуга.' },
        { type: 'quote', text: '«Нет» не нужно расшифровывать. Достаточно принять его и не возвращаться с тем же вопросом.' }
      ]
    },
    {
      slug: 'privacy-as-respect', theme: 'privacy', coverStyle: 'icon', title: 'Приватность — часть уважения',
      excerpt: 'Почему на площадке нет телефонов и точных адресов — и как это защищает обе стороны.',
      read: '3 мин', publishedAt: '2026-12-12', author: 'Редакция НОШЕНО',
      image: 'assets/Приватность.png', imageAlt: 'Спокойная композиция о приватности', caption: 'Приватность — это возможность выбирать, что о вас знают другие.',
      body: [
        { type: 'p', text: 'Приватность нужна не для того, чтобы что-то скрыть. Она даёт человеку возможность выбирать, что о нём знают другие. На НОШЕНО покупатель показывает продавцу город и параметры запроса, но не домашний адрес, телефон или почту.' },
        { type: 'p', text: 'Это защищает обе стороны. Покупатель не рискует получить нежелательные сообщения за пределами площадки. Продавец не берёт на себя лишнюю ответственность за чужие контакты. Общение остаётся в одном месте, где видны условия и история.' },
        { type: 'h', text: 'Что не стоит публиковать' },
        { type: 'list', items: ['Телефон, почту, мессенджеры и ссылки на профили.', 'Точный адрес квартиры или дома.', 'Данные документов и платёжные реквизиты.', 'Чужие фотографии и личные истории без разрешения.'] },
        { type: 'p', text: 'Если вам нужно уточнить деталь, используйте чат и общие формулировки. Пункт выдачи можно обсудить без адреса проживания. Это не бюрократия, а способ сохранить спокойствие и уважение.' }
      ]
    },
    {
      slug: 'culture-honest-frame', theme: 'culture', title: 'Фактура, свет и честный кадр',
      excerpt: 'Почему хорошая фотография вещи начинается не с фильтра, а с уважения к материалу и реальности.',
      read: '4 мин', publishedAt: '2026-12-11', author: 'Редакция НОШЕНО',
      image: 'assets/journal/fabric-hero.jpg', imageAlt: 'Складки ткани в мягком рассеянном свете', caption: 'Рассеянный свет показывает рельеф, не превращая вещь в глянцевую картинку.',
      body: [
        { type: 'p', text: 'Фотография вещи — это не украшение объявления, а способ показать материал. Кружево, шёлк и хлопок выглядят по-разному в зависимости от света, фона и угла. Хороший кадр не приукрашивает, а объясняет.' },
        { type: 'h', text: 'Свет важнее эффекта' },
        { type: 'p', text: 'Мягкий свет из окна обычно работает лучше вспышки: он показывает рельеф ткани и не съедает оттенки. Прямой солнечный луч может сделать белое кружево плоским, а чёрное — провалиться в тень. Если света мало, лучше подождать или использовать рассеиватель, чем усиливать контраст фильтром.' },
        { type: 'figure', src: 'assets/journal/fabric-plum.jpg', webp: 'assets/journal/webp/community-anonymity-not-loneliness.webp', alt: 'Ткань в приглушённом свете', caption: 'Приглушённый свет оставляет видимыми и цвет, и фактуру.' },
        { type: 'h', text: 'Кадр, которому можно доверять' },
        { type: 'list', items: ['Покажите вещь целиком и крупно — общий план и деталь.', 'Снимите швы, резинку и фурнитуру: именно там видно состояние.', 'Оставьте в кадре ориентир масштаба, но без лишних предметов.', 'Не прячьте заметные следы носки: честность снижает риск спора.', 'Проверьте цвет на экране при обычной яркости — не только в редакторе.'] },
        { type: 'h', text: 'Красота без глянца' },
        { type: 'p', text: 'Глянцевая обработка делает все вещи похожими. Живая фотография оставляет место характеру: небольшой неровности, мягкой тени, следу времени. Это не недостаток, а информация, по которой покупатель принимает решение.' },
        { type: 'quote', text: 'Честный кадр не делает вещь менее красивой. Он делает её понятной.' },
        { type: 'p', text: 'Именно поэтому редакция выбирает спокойный свет и простой фон. Они не соревнуются с вещью за внимание — они дают ей быть собой.' }
      ]
    },
    {
      slug: 'how-price-works', theme: 'delivery', coverStyle: 'icon', title: 'Из чего складывается цена',
      excerpt: 'Товар, доставка и итог — три разные строки. Их полезно видеть до принятия предложения.',
      read: '3 мин', publishedAt: '2026-12-09', author: 'Редакция НОШЕНО',
      image: 'assets/Рубль.png', imageAlt: 'Редакционная иллюстрация о стоимости и расчётах', caption: 'Цена товара и доставка — разные строки, которые складываются в итог.',
      body: [
        { type: 'p', text: 'В предложении продавца есть три понятные суммы: цена товара, стоимость доставки и итог. Цена товара берётся из опубликованного лота и не меняется в момент предложения. Стоимость доставки продавец рассчитывает по службе и пункту выдачи. Итог — это сумма двух строк.' },
        { type: 'p', text: 'Пока покупатель не принял предложение, ничего не закреплено. После принятия цена товара и доставки фиксируется, другие предложения по запросу закрываются, а лот резервируется. Так покупатель видит, за что платит, а продавец — что именно откладывает.' },
        { type: 'h', text: 'Что проверить перед принятием' },
        { type: 'list', items: ['Совпадает ли лот с запросом по категории, размеру и описанию.', 'Понятна ли служба доставки и пункт выдачи.', 'Не истёк ли срок предложения.', 'Устраивает ли итоговая сумма, а не только цена товара.'] },
        { type: 'p', text: 'Сайт может показывать демонстрационные данные и не проводить реальный платёж. Если оплата не подключена, это должно быть прямо написано — а не спрятано за словом «оплачено».' }
      ]
    },
    {
      slug: 'community-anonymity-not-loneliness', theme: 'community', title: 'Анонимность — это не одиночество',
      excerpt: 'Почему сообщество, где не показывают лиц, может быть внимательным и поддерживающим.',
      read: '4 мин', publishedAt: '2026-12-08', author: 'Редакция НОШЕНО',
      image: 'assets/journal/fabric-plum.jpg', imageAlt: 'Тёмная ткань с мягкими складками', caption: 'Тишина и границы не мешают вниманию друг к другу.',
      body: [
        { type: 'p', text: 'Анонимность часто представляют как стену между людьми. Но у неё другая задача: убрать лишнее и оставить главное. На площадке не нужно показывать лицо, чтобы договориться о вещи, задать вопрос или получить поддержку.' },
        { type: 'h', text: 'Уважение без личных данных' },
        { type: 'p', text: 'Когда никто не знает настоящего имени и адреса, разговор строится вокруг сделки, а не вокруг статуса или внешности. Это не отменяет эмпатию. Наоборот, требует её: за ником тоже стоит человек, у которого есть границы, сомнения и право передумать.' },
        { type: 'h', text: 'Что объединяет сообщество' },
        { type: 'list', items: ['Общие правила: не публиковать чужие данные и не выводить сделку за пределы площадки.', 'Возможность говорить о желаниях без страха, что это станет известно вне разговора.', 'Право передумать в любой момент — без объяснений и уговоров.', 'Поддержка, когда что-то пошло не так: не поиск виноватого, а решение вопроса.'] },
        { type: 'p', text: 'У сообщества нет общего портрета, потому что оно состоит из разных взрослых людей. Их объединяет не одинаковость, а согласие соблюдать границы друг друга.' },
        { type: 'quote', text: 'Анонимность убирает лишнее, но не отменяет внимание. Она оставляет место уважению.' },
        { type: 'h', text: 'Границы начинаются с языка' },
        { type: 'p', text: 'Спокойный тон, конкретный вопрос и умение остановиться — уже часть культуры. Не нужно знать имя собеседника, чтобы относиться к нему бережно. Достаточно помнить, что за экраном находится взрослый человек, который выбрал остаться без лица.' },
        { type: 'p', text: 'Поэтому редакция пишет о сообществе без пересказа чужих личных историй. Мы говорим о принципах, которые делают пространство безопасным, и оставляем людям право на тишину.' }
      ]
    },
    {
      slug: 'delivery-without-surprises', theme: 'delivery', coverStyle: 'icon', title: 'Доставка без сюрпризов',
      excerpt: 'Как выбрать службу, что уточнить у продавца и почему анонимная упаковка — нормальная часть сервиса.',
      read: '3 мин', publishedAt: '2026-12-06', author: 'Редакция НОШЕНО',
      image: 'assets/Доставка.png', imageAlt: 'Редакционная иллюстрация о доставке', caption: 'Спокойная доставка начинается с понятного способа и согласованной стоимости.',
      body: [
        { type: 'p', text: 'Доставка начинается не с трек-номера, а с вопроса: какой способ действительно доступен. У продавца могут быть подключены СДЭК, Ozon, 5Post, Яндекс Доставка или Почта России. Если служба не указана, лучше уточнить её до принятия предложения.' },
        { type: 'p', text: 'Пункт выдачи удобнее выбирать рядом с работой или домом, но не указывать домашний адрес в публичном запросе. Для получения обычно достаточно города и выбранного пункта. Анонимная упаковка без описания содержимого — обычная практика, а не признак чего-то подозрительного.' },
        { type: 'h', text: 'Перед отправкой' },
        { type: 'list', items: ['Сверьте адрес пункта и его часы работы.', 'Уточните срок отправки и способ упаковки.', 'Сохраните трек-номер в чате или заказе.', 'Проверьте вещь при получении, если это возможно.'] },
        { type: 'p', text: 'Спокойная доставка — это когда обе стороны понимают, кто отправляет, куда и когда. Всё остальное можно обсудить в чате, не выходя за границы приватности.' }
      ]
    }
  ];

  var journalState = { category: 'all', limit: 3 };

  function journalArticleBySlug(slug) {
    return JOURNAL_ARTICLES.filter(function (a) { return a.slug === slug; })[0] || null;
  }

  function journalThemeById(id) {
    return JOURNAL_THEMES.filter(function (t) { return t.id === id; })[0] || JOURNAL_THEMES[0];
  }

  function journalDateLabel(iso) {
    if (!iso) return '';
    var parts = String(iso).split('-');
    var months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var month = months[Number(parts[1]) - 1] || '';
    return Number(parts[2]) + ' ' + month + ' ' + parts[0];
  }

  function journalArticlesSorted() {
    return JOURNAL_ARTICLES.slice().sort(function (a, b) {
      return String(b.publishedAt || '').localeCompare(String(a.publishedAt || ''));
    });
  }

  function journalFeaturedArticle() {
    return journalArticleBySlug(journalFeaturedSlug()) || journalArticlesSorted()[0] || null;
  }

  function journalEditorPicks() {
    var activeFeatured = journalFeaturedSlug();
    var picks = JOURNAL_EDITOR_PICKS.filter(function (slug) { return slug !== activeFeatured; }).map(journalArticleBySlug).filter(Boolean);
    if (picks.length < 2) {
      journalArticlesSorted().forEach(function (a) {
        if (picks.length < 2 && picks.indexOf(a) === -1 && (!journalFeaturedArticle() || a.slug !== journalFeaturedArticle().slug)) picks.push(a);
      });
    }
    return picks.slice(0, 2);
  }

  function journalCategoryCount(id) {
    if (id === 'all') return JOURNAL_ARTICLES.length;
    return JOURNAL_ARTICLES.filter(function (a) { return a.theme === id; }).length;
  }

  function journalFilteredPool() {
    var featured = journalFeaturedArticle();
    var pickSlugs = journalEditorPicks().map(function (a) { return a.slug; });
    return journalArticlesSorted().filter(function (a) {
      if (journalState.category === 'all') {
        if (featured && a.slug === featured.slug) return false;
        return pickSlugs.indexOf(a.slug) === -1;
      }
      return a.theme === journalState.category;
    });
  }

  function journalRelatedArticles(article, count) {
    var featured = journalFeaturedArticle();
    var list = journalArticlesSorted().filter(function (a) {
      if (a.slug === article.slug) return false;
      return !featured || a.slug !== featured.slug;
    });
    list.sort(function (a, b) {
      var aSame = a.theme === article.theme ? 1 : 0;
      var bSame = b.theme === article.theme ? 1 : 0;
      return bSame - aSame;
    });
    return list.slice(0, count || 3);
  }

  var JOURNAL_COVER_FALLBACK = 'assets/journal/fabric-blush.jpg';

  function journalCoverSources(article) {
    if (!article) return [JOURNAL_COVER_FALLBACK];
    var sources = [article.image].concat(article.imageFallbacks || []).filter(Boolean);
    if (sources.indexOf(JOURNAL_COVER_FALLBACK) === -1) sources.push(JOURNAL_COVER_FALLBACK);
    return sources;
  }

  function journalCoverImgHtml(article, attrs) {
    return '<img src="' + esc(journalCoverSources(article)[0]) + '" data-journal-cover="' + esc(article.slug) + '"' + (attrs ? ' ' + attrs : '') + '>';
  }

  function journalCoverPictureHtml(article, eager) {
    if (!article) return '';
    var webp = 'assets/journal/webp/' + article.slug + '.webp';
    var cls = 'journal-picture' + (article.coverStyle === 'icon' ? ' is-illustration' : '');
    return '<picture class="' + cls + '">' +
      '<source type="image/webp" srcset="' + esc(webp) + '">' +
      journalCoverImgHtml(article, 'alt="' + esc(article.imageAlt || article.title) + '" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async"' + (eager ? ' fetchpriority="high"' : '')) +
    '</picture>';
  }

  function bindJournalCoverFallback() {
    Array.prototype.forEach.call(document.querySelectorAll('img[data-journal-cover]'), function (img) {
      var article = journalArticleBySlug(img.getAttribute('data-journal-cover'));
      if (!article) return;
      img.onerror = function () {
        var sources = journalCoverSources(article);
        var index = sources.indexOf(this.getAttribute('src'));
        var next = index === -1 ? sources[1] : sources[index + 1];
        if (next) this.src = next;
        else this.onerror = null;
      };
    });
  }

  function journalArticleCardHtml(article) {
    if (!article) return '';
    var theme = journalThemeById(article.theme);
    return '<a class="journal-card" href="#/journal/' + encodeURIComponent(article.slug) + '" aria-label="Читать статью: ' + esc(article.title) + '">' +
      '<span class="journal-card-media">' + journalCoverPictureHtml(article, false) +
        '<span class="journal-card-flag">' + esc(theme.short) + '</span>' +
      '</span>' +
      '<span class="journal-card-body">' +
        '<span class="journal-card-meta"><span>' + icon('clock', 11) + esc(article.read) + '</span><span class="journal-dot"></span><time datetime="' + esc(article.publishedAt) + '">' + esc(journalDateLabel(article.publishedAt)) + '</time></span>' +
        '<strong class="journal-card-title">' + esc(article.title) + '</strong>' +
        '<span class="journal-card-excerpt">' + esc(article.excerpt) + '</span>' +
        '<span class="journal-card-foot"><span>Читать материал</span><span class="journal-card-more">' + icon('arrowRight', 14) + '</span></span>' +
      '</span>' +
    '</a>';
  }

  function journalFeatureHtml(article) {
    if (!article) return '';
    var theme = journalThemeById(article.theme);
    return '<article class="journal-feature-card">' +
      '<a href="#/journal/' + encodeURIComponent(article.slug) + '" aria-label="Главный материал: ' + esc(article.title) + '">' +
        '<span class="journal-feature-media">' + journalCoverPictureHtml(article, true) +
          '<span class="journal-feature-label">' + icon('sparkles', 12) + 'Главный материал</span>' +
        '</span>' +
        '<span class="journal-feature-copy">' +
          '<span class="journal-feature-kicker"><span>' + esc(theme.title) + '</span><span class="journal-dot"></span><time datetime="' + esc(article.publishedAt) + '">' + esc(journalDateLabel(article.publishedAt)) + '</time></span>' +
          '<h2>' + esc(article.title) + '</h2>' +
          '<p>' + esc(article.excerpt) + '</p>' +
          '<span class="journal-feature-meta"><span>' + icon('clock', 12) + esc(article.read) + '</span><span>' + esc(article.author || 'Редакция НОШЕНО') + '</span></span>' +
          '<span class="journal-feature-cta">Читать статью' + icon('arrowRight', 16) + '</span>' +
        '</span>' +
      '</a>' +
    '</article>';
  }

  function journalPickHtml(article, index) {
    if (!article) return '';
    var theme = journalThemeById(article.theme);
    return '<a class="journal-pick" href="#/journal/' + encodeURIComponent(article.slug) + '" aria-label="Редакционный выбор: ' + esc(article.title) + '">' +
      '<span class="journal-pick-index">0' + (index + 1) + '</span>' +
      '<span class="journal-pick-media">' + journalCoverPictureHtml(article, false) + '</span>' +
      '<span class="journal-pick-copy"><span class="journal-pick-theme">' + esc(theme.short) + '</span><strong>' + esc(article.title) + '</strong><span class="journal-pick-date">' + esc(journalDateLabel(article.publishedAt)) + ' · ' + esc(article.read) + '</span></span>' +
      '<span class="journal-pick-arrow">' + icon('arrowRight', 16) + '</span>' +
    '</a>';
  }

  function journalCategoryButtonsHtml() {
    var all = '<button type="button" class="journal-category' + (journalState.category === 'all' ? ' is-active' : '') + '" data-action="journal-category" data-category="all" aria-pressed="' + (journalState.category === 'all' ? 'true' : 'false') + '">Все статьи<span class="journal-category-count">' + journalCategoryCount('all') + '</span></button>';
    return all + JOURNAL_THEMES.map(function (theme) {
      var active = journalState.category === theme.id;
      return '<button type="button" class="journal-category' + (active ? ' is-active' : '') + '" data-action="journal-category" data-category="' + esc(theme.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(theme.title) + '<span class="journal-category-count">' + journalCategoryCount(theme.id) + '</span></button>';
    }).join('');
  }

  function journalEmptyHtml() {
    return '<div class="journal-empty"><span class="journal-empty-icon">' + icon('search', 24) + '</span><h3>В этом разделе пока нет публикаций</h3><p>Мы готовим новые материалы. Вернитесь к другим разделам журнала — там уже есть что почитать.</p><button type="button" class="journal-empty-reset" data-action="journal-category" data-category="all">Показать все статьи' + icon('arrowRight', 14) + '</button></div>';
  }

  function journalFeedBodyHtml() {
    var pool = journalFilteredPool();
    var visible = pool.slice(0, Math.max(3, journalState.limit || 3));
    if (!visible.length) return journalEmptyHtml();
    var more = pool.length > visible.length
      ? '<div class="journal-load-wrap"><button type="button" class="journal-load-more" data-action="journal-load-more"><span class="journal-load-label">Показать ещё</span><span class="journal-load-count">' + (pool.length - visible.length) + '</span>' + icon('plus', 14) + '</button></div>'
      : '';
    var density = visible.length <= 2 ? ' is-' + visible.length : '';
    return '<div class="journal-feed-grid' + density + '">' + visible.map(journalArticleCardHtml).join('') + '</div>' + more;
  }

  function journalLatestHeading() {
    var theme = journalState.category !== 'all' ? journalThemeById(journalState.category) : null;
    return theme ? theme.title : 'Последние публикации';
  }

  function journalResultLabel() {
    var pool = journalFilteredPool();
    var visible = Math.min(pool.length, Math.max(3, journalState.limit || 3));
    var noun = pool.length % 10 === 1 && pool.length % 100 !== 11 ? 'материала' : 'материалов';
    return visible + ' из ' + pool.length + ' ' + noun;
  }

  function syncJournalActiveCategory() {
    var list = document.querySelector('.journal-category-list');
    if (!list) return;
    var active = list.querySelector('.journal-category.is-active');
    if (!active || list.scrollWidth <= list.clientWidth) return;
    var listBox = list.getBoundingClientRect();
    var activeBox = active.getBoundingClientRect();
    var next = list.scrollLeft + activeBox.left - listBox.left - (list.clientWidth - activeBox.width) / 2;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollTo({ left: Math.max(0, next), behavior: reduce ? 'auto' : 'smooth' });
  }

  function journalRefreshFeed(animate) {
    var body = $('#journalFeedBody');
    if (body) {
      body.innerHTML = journalFeedBodyHtml();
      if (animate !== false) {
        body.classList.remove('is-refreshing');
        void body.offsetWidth;
        body.classList.add('is-refreshing');
      }
    }
    var label = $('#journalResultLabel');
    if (label) label.textContent = journalResultLabel();
    Array.prototype.forEach.call(document.querySelectorAll('.journal-category'), function (btn) {
      var active = btn.getAttribute('data-category') === journalState.category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    var picks = $('#journalPicks');
    if (picks) picks.hidden = journalState.category !== 'all';
    var feature = $('#journalFeature');
    if (feature) feature.hidden = journalState.category !== 'all';
    var heading = $('#journalLatestTitle');
    if (heading) heading.textContent = journalLatestHeading();
    syncJournalActiveCategory();
  }

  function journalSections(article) {
    var n = 0;
    return (article.body || []).filter(function (part) { return part.type === 'h'; }).map(function (part) {
      n += 1;
      return { id: 'journal-' + article.slug + '-' + n, text: part.text };
    });
  }

  function journalBodyHtml(article) {
    var headingIndex = 0;
    return (article.body || []).map(function (part) {
      if (part.type === 'h') {
        headingIndex += 1;
        return '<h2 class="journal-subhead" id="journal-' + esc(article.slug) + '-' + headingIndex + '">' + esc(part.text) + '</h2>';
      }
      if (part.type === 'list') return '<ul class="journal-list">' + part.items.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('') + '</ul>';
      if (part.type === 'quote') return '<blockquote class="journal-quote"><span class="journal-quote-mark" aria-hidden="true">“</span>' + esc(part.text) + '</blockquote>';
      if (part.type === 'figure') return '<figure class="journal-inline-figure"><picture>' + (part.webp ? '<source type="image/webp" srcset="' + esc(part.webp) + '">' : '') + '<img src="' + esc(part.src) + '" alt="' + esc(part.alt || '') + '" loading="lazy" decoding="async"></picture><figcaption>' + esc(part.caption || '') + '</figcaption></figure>';
      return '<p class="journal-paragraph">' + esc(part.text) + '</p>';
    }).join('');
  }

  function renderJournalPage() {
    if (!JOURNAL_ARTICLES.length) {
      return '<div class="journal-page"><div class="journal-error"><span class="journal-empty-icon">' + icon('alert', 24) + '</span><h1>Журнал временно недоступен</h1><p>Не удалось загрузить публикации. Обновите страницу или зайдите чуть позже.</p><button type="button" class="journal-empty-reset" data-action="journal-reload">Обновить страницу' + icon('refresh', 14) + '</button></div></div>';
    }
    var featured = journalFeaturedArticle();
    var themes = JOURNAL_THEMES;
    var picks = journalEditorPicks();
    return '<div class="journal-page">' +
      '<section class="journal-hero">' +
        '<div class="journal-hero-top"><span class="journal-eyebrow">' + icon('sparkles', 13) + 'Закрытый редакционный клуб · 18+</span><span class="journal-issue">' + esc(journalIssueLabel()) + '</span></div>' +
        '<div class="journal-hero-main">' +
          '<h1 class="journal-title"><span>Журнал</span><em>НОШЕНО</em></h1>' +
          '<div class="journal-hero-side"><p>Тексты о личном выборе, границах и спокойных покупках. Без громких обещаний и чужих решений за вас.</p>' +
            '<div class="journal-hero-stats"><span><strong>' + JOURNAL_ARTICLES.length + '</strong>материалов</span><span><strong>' + themes.length + '</strong>разделов</span><span><strong>18+</strong>только для взрослых</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="journal-feature" id="journalFeature"' + (journalState.category === 'all' ? '' : ' hidden') + ' aria-labelledby="journalFeaturedLabel">' +
        '<span class="sr-only" id="journalFeaturedLabel">Главная публикация</span>' + journalFeatureHtml(featured) +
      '</section>' +
      '<div class="journal-category-shell">' +
        '<div class="journal-category-head"><span class="journal-section-kicker">Разделы журнала</span><span class="journal-category-hint">Выберите тему</span></div>' +
        '<div class="journal-category-list" role="group" aria-label="Фильтр журнала по темам">' + journalCategoryButtonsHtml() + '</div>' +
      '</div>' +
      '<section class="journal-latest" aria-labelledby="journalLatestTitle">' +
        '<div class="journal-section-head"><div><span class="journal-section-kicker">Свежие материалы</span><h2 id="journalLatestTitle">' + esc(journalLatestHeading()) + '</h2></div><span class="journal-result-label" id="journalResultLabel">' + journalResultLabel() + '</span></div>' +
        '<div id="journalFeedBody">' + journalFeedBodyHtml() + '</div>' +
      '</section>' +
      '<section class="journal-picks" id="journalPicks" aria-labelledby="journalPicksTitle">' +
        '<div class="journal-section-head"><div><span class="journal-section-kicker">Редакционный выбор</span><h2 id="journalPicksTitle">С чего продолжить</h2></div><span class="journal-result-label">Два текста для спокойного чтения</span></div>' +
        '<div class="journal-picks-grid">' + picks.map(journalPickHtml).join('') + '</div>' +
      '</section>' +
      '<div class="journal-disclaimer">' + icon('info', 14) + '<span>Материалы журнала — редакционные тексты, а не медицинская или психологическая рекомендация. Мы не приводим выдуманную статистику и не ставим диагнозы.</span></div>' +
    '</div>';
  }

  function renderJournalArticlePage(slug) {
    var article = journalArticleBySlug(slug);
    if (!article) {
      return '<div class="journal-article"><div class="journal-article-crumbs"><a href="#/journal">' + icon('arrowLeft', 13) + 'Журнал</a></div><div class="journal-error"><span class="journal-empty-icon">' + icon('search', 24) + '</span><h1>Статья не найдена</h1><p>Возможно, текст переехал или ссылка устарела.</p><a class="journal-empty-reset" href="#/journal">Вернуться в журнал' + icon('arrowRight', 14) + '</a></div></div>';
    }
    var theme = journalThemeById(article.theme);
    var related = journalRelatedArticles(article, 3);
    var sections = journalSections(article);
    var toc = sections.length > 1
      ? '<nav class="journal-toc" aria-label="Содержание статьи"><span class="journal-toc-kicker">В этой статье</span><ol>' + sections.map(function (s) {
          return '<li><a href="#' + esc(s.id) + '" data-journal-toc="' + esc(s.id) + '">' + esc(s.text) + '</a></li>';
        }).join('') + '</ol></nav>'
      : '';
    return '<article class="journal-article">' +
      '<div class="journal-progress" id="journalProgress" aria-hidden="true"><span></span></div>' +
      '<div class="journal-article-crumbs"><a href="#/journal">' + icon('arrowLeft', 13) + 'Журнал</a><span>' + icon('chevronRight', 11) + '</span><span>' + esc(theme.title) + '</span></div>' +
      '<header class="journal-article-head">' +
        '<div class="journal-article-kicker"><a href="#/journal">' + esc(theme.title) + '</a><span class="journal-dot"></span><time datetime="' + esc(article.publishedAt) + '">' + esc(journalDateLabel(article.publishedAt)) + '</time><span class="journal-dot"></span><span>' + esc(article.read) + ' чтения</span></div>' +
        '<h1>' + esc(article.title) + '</h1>' +
        '<p class="journal-article-dek">' + esc(article.excerpt) + '</p>' +
        '<div class="journal-byline"><span class="journal-byline-mark">' + icon('sparkles', 15) + '</span><span class="journal-byline-copy"><strong>' + esc(article.author || 'Редакция НОШЕНО') + '</strong><span>Текст и редактура</span></span><span class="journal-byline-read">' + icon('clock', 12) + esc(article.read) + '</span></div>' +
      '</header>' +
      '<figure class="journal-article-hero">' + journalCoverPictureHtml(article, true) + '<figcaption><span>' + esc(article.caption || '') + '</span><span>Иллюстрация: редакция НОШЕНО</span></figcaption></figure>' +
      '<div class="journal-article-layout">' + toc + '<div class="journal-article-body">' + journalBodyHtml(article) + '</div></div>' +
      '<div class="journal-article-foot"><a class="journal-back-link" href="#/journal">' + icon('arrowLeft', 14) + 'Все тексты журнала</a><span class="journal-foot-note">' + icon('lock', 12) + 'Спокойно, по делу, без осуждения</span></div>' +
      '<section class="journal-related" aria-labelledby="journalRelatedTitle"><div class="journal-section-head"><div><span class="journal-section-kicker">Читать дальше</span><h2 id="journalRelatedTitle">Похожие публикации</h2></div><a class="journal-related-all" href="#/journal">Весь журнал' + icon('arrowRight', 13) + '</a></div><div class="journal-related-grid">' + related.map(journalArticleCardHtml).join('') + '</div></section>' +
    '</article>';
  }

  function siteAbsolute(path) {
    var base = 'https://theboyslikeitru-glitch.github.io/nosheno/';
    if (!path) return base;
    if (/^https?:\/\//.test(path)) return path;
    return base + encodeURI(String(path).replace(/^\.?\//, ''));
  }

  function setMetaContent(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute('content', value || '');
  }

  function setCanonical(url) {
    var link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  function removeJournalSchema() {
    ['journalArticleSchema', 'journalIndexSchema'].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.remove();
    });
  }

  function restoreDefaultMeta() {
    var description = 'NOSHENO — приватный P2P-маркетплейс ношеных вещей, авторского контента и индивидуальных заказов. Оплата через НОШЕНО, расчёты в USDT.';
    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:title"]', 'NOSHENO — приватный маркетплейс');
    setMetaContent('meta[property="og:description"]', 'Приватный P2P-маркетплейс для совершеннолетних: лоты, аукционы и индивидуальные заказы. Оплата через НОШЕНО.');
    setMetaContent('meta[property="og:url"]', 'https://theboyslikeitru-glitch.github.io/nosheno/');
    setMetaContent('meta[property="og:image"]', 'https://theboyslikeitru-glitch.github.io/nosheno/assets/brand/og-default.jpg');
    setMetaContent('meta[property="og:image:alt"]', 'NOSHENO — приватный маркетплейс. 18+');
    setMetaContent('meta[name="twitter:title"]', 'NOSHENO — приватный маркетплейс');
    setMetaContent('meta[name="twitter:description"]', 'Приватный P2P-маркетплейс для совершеннолетних: лоты, аукционы и индивидуальные заказы. Оплата через НОШЕНО.');
    setMetaContent('meta[name="twitter:image"]', 'https://theboyslikeitru-glitch.github.io/nosheno/assets/brand/og-default.jpg');
    setMetaContent('meta[property="og:type"]', 'website');
    setCanonical('https://theboyslikeitru-glitch.github.io/nosheno/');
    removeJournalSchema();
  }

  function applyJournalIndexMeta() {
    var title = 'Журнал НОШЕНО — личный выбор, приватность и эстетика';
    var description = 'Редакционные тексты НОШЕНО о личных предпочтениях, приватности, материалах, уходе и культуре. Спокойное чтение для взрослых.';
    var url = 'https://theboyslikeitru-glitch.github.io/nosheno/#/journal';
    document.title = title;
    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:title"]', title);
    setMetaContent('meta[property="og:description"]', description);
    setMetaContent('meta[property="og:url"]', url);
    setMetaContent('meta[property="og:image"]', siteAbsolute('assets/journal/fabric-hero.jpg'));
    setMetaContent('meta[property="og:image:alt"]', 'Журнал НОШЕНО — редакционная подборка');
    setMetaContent('meta[name="twitter:title"]', title);
    setMetaContent('meta[name="twitter:description"]', description);
    setMetaContent('meta[name="twitter:image"]', siteAbsolute('assets/journal/fabric-hero.jpg'));
    setMetaContent('meta[property="og:type"]', 'website');
    setCanonical(url);
    removeJournalSchema();
    var schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.id = 'journalIndexSchema';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Журнал НОШЕНО',
      description: description,
      url: url,
      inLanguage: 'ru-RU',
      isPartOf: { '@type': 'WebSite', name: 'НОШЕНО', url: 'https://theboyslikeitru-glitch.github.io/nosheno/' },
      hasPart: journalArticlesSorted().map(function (a) {
        return { '@type': 'Article', headline: a.title, url: url.replace(/#\/journal$/, '#/journal/' + a.slug), datePublished: a.publishedAt };
      })
    });
    document.head.appendChild(schema);
  }

  function applyJournalArticleMeta(article) {
    var theme = journalThemeById(article.theme);
    var url = 'https://theboyslikeitru-glitch.github.io/nosheno/#/journal/' + encodeURIComponent(article.slug);
    document.title = article.title + ' — Журнал НОШЕНО';
    setMetaContent('meta[name="description"]', article.excerpt);
    setMetaContent('meta[property="og:title"]', article.title);
    setMetaContent('meta[property="og:description"]', article.excerpt);
    setMetaContent('meta[property="og:url"]', url);
    setMetaContent('meta[property="og:image"]', siteAbsolute(article.image));
    setMetaContent('meta[property="og:image:alt"]', article.imageAlt || article.title);
    setMetaContent('meta[name="twitter:title"]', article.title);
    setMetaContent('meta[name="twitter:description"]', article.excerpt);
    setMetaContent('meta[name="twitter:image"]', siteAbsolute(article.image));
    setMetaContent('meta[property="og:type"]', 'article');
    setCanonical(url);
    removeJournalSchema();
    var schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.id = 'journalArticleSchema';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: article.title,
          description: article.excerpt,
          image: [siteAbsolute(article.image)],
          datePublished: article.publishedAt + 'T09:00:00+03:00',
          dateModified: article.publishedAt + 'T09:00:00+03:00',
          inLanguage: 'ru-RU',
          articleSection: theme.title,
          isAccessibleForFree: true,
          author: { '@type': 'Organization', name: article.author || 'Редакция НОШЕНО' },
          publisher: { '@type': 'Organization', name: 'НОШЕНО', logo: { '@type': 'ImageObject', url: siteAbsolute('assets/brand/icon-512.png') } },
          mainEntityOfPage: { '@type': 'WebPage', '@id': url }
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'НОШЕНО', item: 'https://theboyslikeitru-glitch.github.io/nosheno/' },
            { '@type': 'ListItem', position: 2, name: 'Журнал', item: 'https://theboyslikeitru-glitch.github.io/nosheno/#/journal' },
            { '@type': 'ListItem', position: 3, name: article.title, item: url }
          ]
        }
      ]
    });
    document.head.appendChild(schema);
  }

  function updateRouteMeta(route) {
    if (route.name !== 'journal') { restoreDefaultMeta(); return; }
    if (!route.id) { applyJournalIndexMeta(); return; }
    var article = journalArticleBySlug(route.id);
    if (article) applyJournalArticleMeta(article);
    else applyJournalIndexMeta();
  }

  var journalProgressHandler = null;
  var journalTocObserver = null;

  function unbindJournalArticleUi() {
    if (journalProgressHandler) {
      window.removeEventListener('scroll', journalProgressHandler);
      window.removeEventListener('resize', journalProgressHandler);
      journalProgressHandler = null;
    }
    if (journalTocObserver) {
      journalTocObserver.disconnect();
      journalTocObserver = null;
    }
  }

  function bindJournalArticleUi() {
    unbindJournalArticleUi();
    var article = document.querySelector('.journal-article');
    var progress = document.querySelector('#journalProgress span');
    if (!article || !progress) return;
    var updateProgress = function () {
      var rect = article.getBoundingClientRect();
      var start = window.scrollY + rect.top - 110;
      var end = window.scrollY + rect.bottom - window.innerHeight * 0.72;
      var ratio = end > start ? (window.scrollY - start) / (end - start) : 0;
      ratio = Math.max(0, Math.min(1, ratio));
      progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
    journalProgressHandler = updateProgress;
    window.addEventListener('scroll', journalProgressHandler, { passive: true });
    window.addEventListener('resize', journalProgressHandler);
    updateProgress();

    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('[data-journal-toc]'));
    var headings = Array.prototype.slice.call(document.querySelectorAll('.journal-subhead[id]'));
    if (!tocLinks.length || !headings.length || !('IntersectionObserver' in window)) return;
    journalTocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('data-journal-toc') === entry.target.id);
        });
      });
    }, { rootMargin: '-112px 0px -62% 0px', threshold: 0 });
    headings.forEach(function (heading) { journalTocObserver.observe(heading); });
  }

  function homeJournalBlockHtml() {
    return '<section class="home-journal" aria-labelledby="homeJournalTitle">' +
      '<div class="home-journal-mark" aria-hidden="true">' + icon('sparkles', 20) + '</div>' +
      '<div class="home-journal-copy"><span class="home-journal-kicker">Журнал НОШЕНО</span><h2 id="homeJournalTitle">Это нормально — интересоваться ношеными вещами?</h2><p>Личные предпочтения у разных взрослых людей могут быть разными. Важны согласие, границы и уважение. Разбираем без диагнозов и громких обещаний.</p></div>' +
      '<a class="home-journal-link" href="#/journal/personal-preferences">Читать в журнале ' + icon('arrowRight', 14) + '</a>' +
    '</section>';
  }

  /* ============================================================
     Catalog
     ============================================================ */

  function getCatalogResults() {
    var q = state.ui.query.trim().toLowerCase();
    var f = state.ui.filters;
    var results = publicLots().filter(function (lot) {
      if (f.wear !== 'all' && lot.wear !== f.wear) return false;
      if (f.categories.length && f.categories.indexOf(lot.category) === -1) return false;
      if (f.scents.length && f.scents.indexOf(lot.scent) === -1) return false;
      if (Array.isArray(f.extras) && f.extras.length && !(lot.extras || []).some(function (key) { return f.extras.indexOf(key) !== -1; })) return false;
      var pMin = f.priceMin === '' || f.priceMin == null ? null : Number(f.priceMin);
      var pMax = f.priceMax === '' || f.priceMax == null ? null : Number(f.priceMax);
      if (pMin != null && !isNaN(pMin) && lot.price < pMin) return false;
      if (pMax != null && !isNaN(pMax) && lot.price > pMax) return false;
      if (q) {
        var seller = sellerForLot(lot);
        var haystack = [lot.title, lot.description, lot.subcategory, CATEGORY_LABELS[lot.category], scentLabel(lot.scent), seller && seller.name, (lot.tags || []).join(' ')].join(' ').toLowerCase();
        if (haystack.indexOf(q) === -1) return false;
      }
      return true;
    });

    switch (state.ui.sort) {
      case 'popular':
        results.sort(function (a, b) { return (b.rating * b.reviews) - (a.rating * a.reviews); });
        break;
      case 'new':
        results.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
        break;
      case 'price_asc':
        results.sort(function (a, b) { return a.price - b.price; });
        break;
      case 'price_desc':
        results.sort(function (a, b) { return b.price - a.price; });
        break;
      default:
        results.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    }
    /* A paid pin is shown above free lots only inside its own category or
       matching search. Multiple pinned lots rotate instead of one always
       winning the first slot. Premium never changes ranking. */
    var hasPromotionContext = !!q || (f.categories && f.categories.length > 0);
    if (hasPromotionContext) {
      var promoted = results.filter(isPromotedLot);
      if (promoted.length) {
        var hourBucket = Math.floor(Date.now() / 3600000);
        promoted.sort(function (a, b) {
          function rank(lot) {
            var seed = 0;
            String(lot.id || '').split('').forEach(function (ch) { seed = (seed * 31 + ch.charCodeAt(0)) % 9973; });
            return (seed + hourBucket) % 9973;
          }
          return rank(a) - rank(b);
        });
        var regular = results.filter(function (lot) { return !isPromotedLot(lot); });
        results = promoted.concat(regular);
      }
    }
    return results;
  }

  function paginationHtml(totalPages, current) {
    if (totalPages <= 1) {
      return '<div class="pagination">' +
        '<button type="button" class="page-btn" disabled aria-label="Назад">' + icon('chevronLeft', 14) + '</button>' +
        '<button type="button" class="page-btn active">1</button>' +
        '<button type="button" class="page-btn" disabled aria-label="Вперёд">' + icon('chevronRight', 14) + '</button>' +
      '</div>';
    }
    var pages = [];
    for (var i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - current) <= 1) pages.push(i);
      else if (pages[pages.length - 1] !== '...') pages.push('...');
    }
    var html = '<div class="pagination">';
    html += '<button type="button" class="page-btn" data-action="catalog-page" data-page="' + (current - 1) + '" ' + (current <= 1 ? 'disabled' : '') + ' aria-label="Назад">' + icon('chevronLeft', 14) + '</button>';
    pages.forEach(function (p) {
      if (p === '...') html += '<span class="page-dots">…</span>';
      else html += '<button type="button" class="page-btn ' + (p === current ? 'active' : '') + '" data-action="catalog-page" data-page="' + p + '">' + p + '</button>';
    });
    html += '<button type="button" class="page-btn" data-action="catalog-page" data-page="' + (current + 1) + '" ' + (current >= totalPages ? 'disabled' : '') + ' aria-label="Вперёд">' + icon('chevronRight', 14) + '</button>';
    return html + '</div>';
  }

  function renderCatalogPage() {
    var results = getCatalogResults();
    var total = results.length;
    var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    state.ui.page = clamp(state.ui.page || 1, 1, totalPages);
    var page = state.ui.page;
    var visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    var hasAnyLots = publicLots().length > 0;
    var hasFilters = state.ui.query.trim() || state.ui.filters.wear !== 'all' || state.ui.filters.categories.length || state.ui.filters.scents.length || state.ui.filters.extras.length || state.ui.filters.priceMin !== '' || state.ui.filters.priceMax !== '';
    var isHomeView = !hasFilters && page === 1;

    var sortItems = [
      { id: 'all', label: 'Все товары', icon: 'grid' },
      { id: 'popular', label: 'Популярные', icon: 'flame' },
      { id: 'new', label: 'Новые', icon: 'sparkles' },
      { id: 'price_asc', label: 'Сначала дешёвые', icon: 'arrowDown' },
      { id: 'price_desc', label: 'Сначала дорогие', icon: 'arrowUp' }
    ];
    var activeSort = sortItems.filter(function (s) { return s.id === state.ui.sort; })[0] || sortItems[0];
    var sortHtml = sortItems.map(function (s) {
      return '<button type="button" class="sort-tab ' + (state.ui.sort === s.id ? 'active' : '') + '" data-action="sort" data-sort="' + s.id + '">' + icon(s.icon, 14) + s.label + '</button>';
    }).join('');
    var sortMenuHtml = sortItems.map(function (s) {
      var selected = state.ui.sort === s.id;
      return '<button type="button" role="menuitem" class="sort-menu-item' + (selected ? ' active' : '') + '" data-action="sort" data-sort="' + s.id + '"' + (selected ? ' aria-current="true"' : '') + '>' +
        icon(s.icon, 15) + '<span>' + s.label + '</span>' + icon('check', 14, 'sort-menu-check') +
      '</button>';
    }).join('');

    var content;
    var filteredSingle = hasFilters && total === 1;
    if (!hasAnyLots) {
      content = '' +
        '<div class="catalog-empty-stack">' +
          '<div class="empty-state empty-stagger is-catalog-empty">' +
            '<div class="empty-orbit">' + icon('sparkles', 34) + '</div>' +
            '<h2 class="empty-title">Объявлений пока нет</h2>' +
            '<p class="empty-text">Здесь появятся лоты продавцов. Разместите объявление — и оно сразу окажется в каталоге. Или посмотрите, как выглядит заполненная витрина на демо-товарах</p>' +
            '<div class="empty-actions catalog-empty-actions">' +
              '<button type="button" class="btn btn-primary" data-action="open-publish">' + icon('plus', 16) + 'Разместить объявление</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else if (!visible.length) {
      content = '' +
        '<div class="search-empty" role="status">' +
          '<div class="search-empty-write"><h2 class="search-empty-title">Ничего не найдено</h2></div>' +
          '<p class="search-empty-text">Попробуйте изменить фильтры или поисковый запрос.</p>' +
          '<div class="empty-actions"><button type="button" class="btn btn-secondary" data-action="reset-filters">Сбросить фильтры</button></div>' +
        '</div>';
    } else {
      var cards = visible.map(productCardHtml);
      content = '' +
        (filteredSingle
          ? '<div class="catalog-filter-summary" role="status">' +
              '<div><strong>Найден 1 лот</strong><span>По выбранным фильтрам</span></div>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-filters">Сбросить фильтры</button>' +
            '</div>'
          : '') +
        '<div class="product-grid" id="catalogGrid">' + cards.join('') + '</div>';
    }

    var found = total + ' ' + plural(total, ['товар', 'товара', 'товаров']);
    var pageLabel = total > PAGE_SIZE
      ? 'Показано ' + visible.length + ' из ' + total + ' ' + plural(total, ['товара', 'товаров', 'товаров']) + ' · страница ' + page + ' из ' + totalPages
      : 'Найдено: ' + found;
    var demoBanner = state.showDemo ? '' +
      '<div class="demo-banner">' +
        icon('sparkles', 15) +
        '<span><strong>Демо-витрина.</strong> Товары добавлены для примера — их можно скрыть в любой момент.</span>' +
        '<span class="badge badge-pink">DEMO</span>' +
        '<button type="button" data-action="hide-demo">Скрыть демо</button>' +
      '</div>' : '';

    return '' +
      '<div class="catalog-layout">' +
        '<div class="filter-backdrop" data-action="close-filters"></div>' +
        filterSidebar(total) +
        '<section class="catalog-main">' +
          demoBanner +
          '<div class="catalog-toolbar">' +
            '<div class="toolbar-left">' +
              '<div class="mobile-sort-wrap">' +
                '<button type="button" class="mobile-sort-btn" data-action="toggle-sort-menu" aria-haspopup="menu" aria-expanded="false" aria-controls="mobileSortMenu" aria-label="Сортировка лотов">' +
                  icon('sort', 16) +
                  '<span class="mobile-sort-label" id="mobileSortLabel">' + activeSort.label + '</span>' +
                  icon('chevronDown', 14, 'mobile-sort-chevron') +
                '</button>' +
                '<div class="mobile-sort-menu" id="mobileSortMenu" role="menu" aria-label="Сортировка лотов">' + sortMenuHtml + '</div>' +
              '</div>' +
              '<button type="button" class="mobile-filter-btn" data-action="toggle-filters">' + icon('filter', 15) + 'Фильтры</button>' +
              '<div class="sort-tabs" id="sortTabs">' + sortHtml + '</div>' +
            '</div>' +
            '<div class="toolbar-right">' +
              '<button type="button" class="catalog-demo-btn' + (state.showDemo ? ' is-active' : '') + '" data-action="' + (state.showDemo ? 'hide-demo' : 'load-demo') + '" title="' + (state.showDemo ? 'Скрыть витрину-пример' : 'Открыть витрину-пример') + '" aria-label="' + (state.showDemo ? 'Скрыть витрину-пример' : 'Открыть витрину-пример') + '">' +
                icon(state.showDemo ? 'eyeOff' : 'eye', 14) +
                '<span class="catalog-demo-label">' + (state.showDemo ? 'Скрыть пример' : 'Витрина-пример') + '</span>' +
                '<span class="catalog-demo-label-mobile">Пример</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          content +
          (hasAnyLots && total > 0
            ? '<div class="catalog-footer">' +
                '<span class="found-label' + (total > PAGE_SIZE ? ' found-label--page' : '') + '"><strong>' + pageLabel + '</strong></span>' +
                (totalPages > 1 ? paginationHtml(totalPages, page) : '') +
              '</div>'
            : '') +
        '</section>' +
      '</div>' +
      buyerRequestEntryHtml() +
      (isHomeView ? homeJournalBlockHtml() : '');
  }

  /* ============================================================
     Product page
     ============================================================ */

  function otherSellerLotsHtml(lot, seller) {
    if (!lot || !seller) return '';
    var lots = allLots().filter(function (other) {
      if (!other || String(other.id) === String(lot.id)) return false;
      var otherSeller = sellerForLot(other);
      return otherSeller && String(otherSeller.id) === String(seller.id) && !lotIsUnavailable(other) && (other.status || 'active') === 'active';
    }).sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); }).slice(0, 4);
    if (!lots.length) return '';
    return '<section class="other-lots" aria-labelledby="otherLotsTitle">' +
      '<div class="other-lots-head"><div><span class="other-lots-kicker">' + icon('hanger', 13) + 'Тот же продавец</span><h2 id="otherLotsTitle">Другие объявления продавца</h2></div><a class="other-lots-all" href="#/seller/' + encodeURIComponent(seller.id) + '">Все лоты ' + icon('arrowRight', 13) + '</a></div>' +
      '<div class="product-grid other-lots-grid">' + lots.map(productCardHtml).join('') + '</div>' +
    '</section>';
  }

  function renderProductPage(lotId) {
    var lot = getLotById(lotId);
    if (!lot) {
      return '<div class="page-wrap"><div class="empty-state compact">' +
        '<div class="empty-orbit">' + icon('search', 24) + '</div>' +
        '<h2 class="empty-title">Товар не найден</h2>' +
        '<p class="empty-text">Объявление могло быть снято с продажи.</p>' +
        '<div class="empty-actions"><a class="btn btn-primary" href="#/catalog">Вернуться в каталог</a></div>' +
      '</div></div>';
    }

    if (!lotIsPublic(lot)) {
      var ownUnpublished = isOwnLot(lot);
      return '<div class="page-wrap"><div class="empty-state compact">' +
        '<div class="empty-orbit">' + icon('clock', 24) + '</div>' +
        '<h2 class="empty-title">Объявление недоступно</h2>' +
        '<p class="empty-text">' + (ownUnpublished ? 'Оно ещё не опубликовано: проверьте статус в профиле.' : 'Оно на проверке или снято с продажи.') + '</p>' +
        '<div class="empty-actions"><a class="btn btn-primary" href="' + (ownUnpublished ? '#/profile' : '#/catalog') + '">' + (ownUnpublished ? 'В профиль' : 'Вернуться в каталог') + '</a></div>' +
      '</div></div>';
    }

    var seller = sellerForLot(lot);
    var images = lotImages(lot);
    var videoSrc = lot.video || lot.videoCover || '';
    var mediaCount = images.length + (videoSrc ? 1 : 0);
    var index = galleryState.lotId === lot.id ? clamp(galleryState.index, 0, mediaCount - 1) : 0;
    if (galleryState.lotId !== lot.id) galleryState = { lotId: lot.id, index: 0 };
    var videoSlide = !!videoSrc && index === images.length;
    var wished = state.wishlist.indexOf(lot.id) !== -1;
    var followed = (state.follows || []).indexOf(seller.id) !== -1;
    var ownLot = isOwnLot(lot);
    var canChat = !ownLot && canMessageSeller(seller.id);
    var category = CATEGORY_LABELS[lot.category] || 'Каталог';
    var sub = lot.subcategory || (CATEGORIES.filter(function (c) { return c.id === lot.category; })[0] || {}).subs[0] || 'Другое';
    var tags = lot.tags || [];
    var descParas = String(lot.description || '').split(/\n+/).filter(Boolean);
    var descRichHtml = lot.descriptionHtml ? sanitizeRichTextHtml(lot.descriptionHtml) : '';

    var thumbs = images.map(function (src, i) {
      return '<button type="button" class="gallery-thumb ' + (i === index ? 'active' : '') + '" data-action="gallery-thumb" data-index="' + i + '" aria-label="Фото ' + (i + 1) + '"><img src="' + esc(src) + '" alt=""></button>';
    }).join('');
    if (videoSrc) {
      thumbs += '<button type="button" class="gallery-thumb video-tile ' + (videoSlide ? 'active' : '') + '" data-action="gallery-thumb" data-index="' + images.length + '" aria-label="Видео объявления"><img src="' + esc(images[0]) + '" alt=""><span class="video-tile-icon">' + icon('play', 12) + '</span><span class="video-tile-label">Видео</span></button>';
    }

    var optionRows = '';
    var paidOpts = lotPaidOptions(lot);
    paidOpts.forEach(function (opt, i) {
      optionRows += '' +
        '<div class="option-row paid-option-row">' +
          '<span class="option-icon">' + icon('sparkles', 16) + '</span>' +
          '<div class="option-text">' +
            '<div class="option-name">' + esc(opt.title) + '</div>' +
            '<div class="option-price">+ ' + rub(opt.price) + '</div>' +
          '</div>' +
          '<label class="switch">' +
            '<input type="checkbox" data-option="paid" data-paid-index="' + i + '" data-price="' + esc(opt.price) + '">' +
            '<span class="switch-track"></span>' +
          '</label>' +
        '</div>';
    });
    var sellerDelivery = sellerDeliveryLabels(seller);
    var details = [
      { icon: 'clock', label: 'Срок носки', value: wearLabel(lot.wear) },
      { icon: 'perfume', label: 'Аромат', value: scentLabel(lot.scent) },
      { icon: 'package', label: 'Категория', value: category + (sub ? ' · ' + sub : '') },
      { icon: 'checkCircle', label: 'Состояние', value: 'Отличное, проверено продавцом' },
      { icon: 'truck', label: 'Доставка', value: sellerDelivery.length ? sellerDelivery.join(' · ') : 'Способ доставки уточнит продавец' }
    ].map(function (d) {
      return '<div class="ref-detail-row"><span class="ref-detail-icon">' + icon(d.icon, 14) + '</span><span class="ref-detail-label">' + d.label + '</span><span class="ref-detail-value">' + esc(d.value) + '</span></div>';
    }).join('');
    var chipItems = (tags.length ? tags.slice() : [category, sub, scentLabel(lot.scent)]).filter(function (t, i, arr) {
      return t && arr.indexOf(t) === i;
    }).slice(0, 4);

    return '' +
      '<div class="product-page product-page--ref">' +
        '<a class="ref-mobile-back" href="#/catalog">' + icon('arrowLeft', 15) + '<span>Назад в каталог</span></a>' +
        '<div class="crumbs ref-crumbs">' +
          '<a href="#/">Главная</a>' +
          '<span class="crumb-sep">' + icon('chevronRight', 11) + '</span>' +
          '<a href="#/catalog">Каталог</a>' +
          '<span class="crumb-sep">' + icon('chevronRight', 11) + '</span>' +
          '<a href="#/catalog">' + esc(category) + '</a>' +
          (sub ? '<span class="crumb-sep">' + icon('chevronRight', 11) + '</span><span class="crumb-current">' + esc(sub) + '</span>' : '') +
        '</div>' +

        '<div class="ref-product-layout">' +
          '<div class="ref-gallery">' +
            '<div class="gallery-main ref-gallery-stage" data-action="gallery-open" role="button" tabindex="0" aria-label="Открыть медиа на весь экран">' +
              '<img id="galleryMainImg" src="' + esc(images[videoSlide ? 0 : index]) + '" alt="' + esc(lot.title) + '"' + (videoSlide ? ' style="display:none"' : '') + '>' +
              (videoSrc ? '<video id="galleryMainVideo" class="gallery-main-video" src="' + esc(videoSrc) + '" poster="' + esc(images[0]) + '" controls playsinline preload="metadata"' + (videoSlide ? '' : ' style="display:none"') + '></video>' : '') +
              '<span class="ref-age-chip status-badge status-age">18+</span>' +
              '<div class="ref-gallery-tools"><button type="button" class="ref-gallery-expand" data-action="gallery-open" aria-label="На весь экран">' + icon('expand', 16) + '</button></div>' +
            '</div>' +
            '<div class="ref-gallery-controls">' +
              '<button type="button" class="ref-gallery-nav prev" data-action="gallery-prev" aria-label="Предыдущее фото или видео">' + icon('chevronLeft', 20) + '</button>' +
              '<div class="ref-gallery-status"><span class="gallery-counter" id="galleryCounter" aria-live="polite">' + (index + 1) + '/' + mediaCount + '</span><span class="ref-gallery-status-label">фото и видео</span></div>' +
              '<button type="button" class="ref-gallery-nav next" data-action="gallery-next" aria-label="Следующее фото или видео">' + icon('chevronRight', 20) + '</button>' +
            '</div>' +
            '<div class="gallery-thumbs ref-gallery-thumbs" style="grid-template-columns:repeat(' + mediaCount + ',minmax(0,1fr))">' + thumbs + '</div>' +
          '</div>' +

          '<div class="ref-info">' +
            '<div class="ref-seller-card" data-action="seller-profile" data-seller="' + esc(seller.id) + '">' +
              '<img class="ref-seller-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="' + esc(seller.name) + '">' +
              '<div class="ref-seller-main">' +
                '<div class="ref-seller-name">' + esc(seller.name) + (seller.verified ? '<span class="verified-mark" title="Проверены личность, возраст и адрес доставки">' + icon('check', 9, '', 3) + '</span>' : '') + '</div>' +
                (function () {
                  var sellerReviewCount = sellerVisibleReviewCount(seller);
                  var sellerRatingText = sellerReviewCount
                    ? '<span class="ref-rating"><span class="ref-star">' + icon('star', 12) + '</span>' + money(sellerRatingValue(seller)) + '<small>(' + sellerReviewCount + ' ' + plural(sellerReviewCount, ['отзыв', 'отзыва', 'отзывов']) + ')</small></span>'
                    : '<span class="ref-rating ref-rating-empty">—</span>';
                  return '<div class="ref-seller-meta"><span class="ref-online"><span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' + (seller.online ? 'В сети' : 'Не в сети') + '</span>' + sellerRatingText + '</div>';
                })() +
              '</div>' +
              '<span class="ref-seller-chevron">' + icon('chevronRight', 16) + '</span>' +
            '</div>' +

            '<div class="ref-seller-actions">' +
              (ownLot
                ? '<a class="ref-action-btn" href="#/profile">' + icon('settings', 16) + '<span>Управлять объявлением</span></a>' +
                  '<button type="button" class="ref-action-btn" data-action="share-product" data-id="' + esc(lot.id) + '">' + icon('share', 16) + '<span>Поделиться</span></button>'
                : (canChat ? '<button type="button" class="ref-action-btn" data-action="chat-seller" data-seller="' + esc(seller.id) + '" data-lot="' + esc(lot.id) + '">' + icon('message', 16) + '<span>Написать продавцу</span></button>' : '') +
                  '<button type="button" class="ref-action-btn ref-follow-btn' + (followed ? ' is-active' : '') + '" data-action="toggle-follow" data-seller="' + esc(seller.id) + '">' + icon('heart', 16) + '<span class="ref-follow-label">' + (followed ? 'Вы подписаны' : 'Подписаться') + '</span></button>') +
            '</div>' +

            '<h1 class="ref-product-title">' + esc(lot.title) + '</h1>' +

            (chipItems.length ? '<div class="ref-chips">' + chipItems.map(function (t) { return '<span class="ref-chip">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +

            '<div class="ref-price-line"><strong class="ref-price-main">' + rub(lot.price) + '</strong><span class="ref-price-usd">≈ ' + usd(lot.price) + '</span></div>' +

            '<div class="ref-delivery-note">' +
              '<span class="ref-delivery-note-icon">' + icon('truck', 16) + '</span>' +
              '<div class="ref-delivery-note-copy"><p><strong>Доставка не включена в стоимость.</strong> Продавец сообщит её стоимость и итоговую сумму до оплаты.</p><small>Цена на карточке — только цена самого товара.</small></div>' +
            '</div>' +

            '<hr class="ref-divider">' +
            '<div class="product-desc ref-desc">' + (descRichHtml ? '<div class="product-desc-rich">' + descRichHtml + '</div>' : descParas.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')) + '</div>' +
            '<div class="ref-details">' + details + '</div>' +
          '</div>' +

          '<aside class="ref-aside">' +
            '<div class="ref-config-card">' +
              '<div class="ref-config-title">' + icon('package', 17) + '<span>Параметры лота</span></div>' +
              '<div class="ref-sum-row"><span>Цена товара</span><strong id="sumBase">' + rub(lot.price) + '</strong></div>' +
              '<div class="ref-sum-row"><span>Доп. опции</span><strong id="sumOptions">0 ₽</strong></div>' +
              (optionRows ? '<div class="ref-options" id="optionList">' + optionRows + '</div>' : '') +
              '<div class="ref-sum-total">' +
                '<span class="ref-sum-label">Итого</span>' +
                '<div class="ref-total-line"><strong id="sumTotal">' + rub(lot.price) + '</strong></div>' +
                '<small class="ref-total-usd" id="sumTotalUsd">≈ ' + usd(lot.price) + '</small>' +
              '</div>' +
              (ownLot
                ? '<a class="ref-order-btn is-owner" href="#/profile">' + icon('settings', 16) + 'Перейти в профиль</a>'
                : '<button type="button" class="ref-order-btn" data-action="request-order" data-id="' + esc(lot.id) + '">Запросить заказ ' + icon('arrowRight', 17) + '</button>' +
                  '<div class="ref-order-hint">Сначала продавец рассчитает доставку и пришлёт итоговую стоимость. Отправка запроса не обязывает к оплате.' + (canChat ? '' : ' Чат с продавцом откроется после отправки запроса.') + '</div>' +
                  (canChat ? '<button type="button" class="ref-order-chat" data-action="chat-seller" data-seller="' + esc(seller.id) + '" data-lot="' + esc(lot.id) + '">' + icon('message', 15) + 'Написать продавцу</button>' : '')) +
            '</div>' +

            '<div class="ref-actions-card">' +
              (ownLot ? '' : '<button type="button" class="ref-actions-row' + (wished ? ' is-active' : '') + '" data-action="toggle-wish" data-id="' + esc(lot.id) + '">' + icon('heart', 17) + '<span class="ref-wish-label">' + (wished ? 'В избранном' : 'Добавить в избранное') + '</span></button>') +
              '<button type="button" class="ref-actions-row" data-action="share-product" data-id="' + esc(lot.id) + '">' + icon('share', 17) + '<span>Поделиться</span></button>' +
              (ownLot ? '' : '<button type="button" class="ref-actions-row" data-action="seller-complaint" data-seller="' + esc(seller.id) + '">' + icon('flag', 17) + '<span>Пожаловаться</span></button>') +
            '</div>' +
          '</aside>' +
        '</div>' +
        otherSellerLotsHtml(lot, seller) +
      '</div>';
  }

  function bindGalleryZoom() {
    var box = $('.gallery-main');
    if (!box || box.getAttribute('data-zoom-bound')) return;
    box.setAttribute('data-zoom-bound', '1');
    var target = 1;
    var resetTimer = 0;

    function paint() {
      box.style.setProperty('--zoom-scale', target.toFixed(3));
      box.classList.toggle('is-zooming', target > 1.005);
    }
    function setOrigin(ev) {
      var r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var x = Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100));
      var y = Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100));
      box.style.setProperty('--zoom-x', x.toFixed(2) + '%');
      box.style.setProperty('--zoom-y', y.toFixed(2) + '%');
    }
    function resetZoom() {
      target = 1;
      paint();
    }

    box.__resetZoom = function () {
      clearTimeout(resetTimer);
      resetZoom();
    };

    box.addEventListener('pointermove', function (ev) {
      if (ev.pointerType === 'touch') return;
      setOrigin(ev);
    });
    box.addEventListener('pointerenter', function (ev) {
      clearTimeout(resetTimer);
      if (ev.pointerType !== 'touch') setOrigin(ev);
    });
    box.addEventListener('pointerleave', function () {
      if (target <= 1.005) return;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(resetZoom, 420);
    });
    box.addEventListener('wheel', function (ev) {
      var video = $('#galleryMainVideo');
      if (video && video.style.display !== 'none') return;
      /* At normal size a downward wheel leaves the page scroll untouched. */
      if (target <= 1.005 && ev.deltaY > 0 && !ev.ctrlKey) return;
      ev.preventDefault();
      setOrigin(ev);
      var next = target * Math.exp(-ev.deltaY * 0.00115);
      target = Math.max(1, Math.min(2.35, Math.round(next * 1000) / 1000));
      paint();
    }, { passive: false });
  }

  function animateNumber(el, from, to, render, duration) {
    if (!el) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || from == null || Math.abs(to - from) < 0.005) {
      el.textContent = render(to);
      return;
    }
    if (el._moneyRaf) cancelAnimationFrame(el._moneyRaf);
    var start = performance.now();
    el.classList.add('is-counting');
    function frame(now) {
      var p = Math.min(1, (now - start) / (duration || 480));
      var eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      el.textContent = render(from + (to - from) * eased);
      if (p < 1) {
        el._moneyRaf = requestAnimationFrame(frame);
      } else {
        el._moneyRaf = null;
        el.textContent = render(to);
        el.classList.remove('is-counting');
      }
    }
    el._moneyRaf = requestAnimationFrame(frame);
  }

  function updateProductTotals(animate) {
    var lotId = galleryState.lotId;
    var lot = getLotById(lotId);
    if (!lot) return;
    var baseEl = $('#sumBase');
    if (!baseEl) return;
    var extras = 0;
    $$('#optionList [data-option]').forEach(function (input) {
      if (!input.checked) return;
      var attrPrice = Number(input.getAttribute('data-price'));
      if (input.getAttribute('data-paid-index') !== null && isFinite(attrPrice)) extras += attrPrice;
      else extras += EXTRA_PRICES[input.getAttribute('data-option')] || 0;
    });
    extras = round2(extras);
    var base = round2(lot.price);
    var sumOptions = $('#sumOptions');
    var total = $('#sumTotal');
    var prev = productTotalsAnim.lotId === lotId ? productTotalsAnim : null;
    baseEl.textContent = rub(base);
    var totalUsd = $('#sumTotalUsd');
    if (totalUsd) totalUsd.textContent = '≈ ' + usd(base + extras);
    if (animate && prev) {
      animateNumber(sumOptions, prev.extras, extras, function (v) {
        return (v > 0.004 ? '+ ' : '') + rub(v);
      }, 430);
      animateNumber(total, prev.total, base + extras, function (v) { return rub(v); }, 520);
      total.classList.remove('burst');
      void total.offsetWidth;
      total.classList.add('burst');
      setTimeout(function () { total.classList.remove('burst'); }, 620);
    } else {
      sumOptions.textContent = (extras > 0 ? '+ ' : '') + rub(extras);
      total.textContent = rub(base + extras);
    }
    productTotalsAnim = { lotId: lotId, total: base + extras, extras: extras };
  }

  function readProductOptions() {
    var lot = getLotById(galleryState.lotId);
    var opts = { wear: canonicalWear(lot && lot.wear), perfume: false, video: false, paid: [] };
    var paidOpts = lotPaidOptions(lot);
    $$('#optionList [data-option]').forEach(function (input) {
      var key = input.getAttribute('data-option');
      if (key === 'paid') {
        if (!input.checked) return;
        var idx = Number(input.getAttribute('data-paid-index'));
        var opt = paidOpts[idx];
        if (opt) opts.paid.push({ title: opt.title, price: Number(opt.price) || 0 });
        return;
      }
      opts[key] = !!input.checked;
    });
    return opts;
  }

  function setGalleryIndex(i) {
    var lot = getLotById(galleryState.lotId);
    if (!lot) return;
    var images = lotImages(lot);
    var videoSrc = lot.video || lot.videoCover || '';
    var mediaCount = images.length + (videoSrc ? 1 : 0);
    var index = (i + mediaCount) % mediaCount;
    var videoSlide = !!videoSrc && index === images.length;
    galleryState.index = index;
    var stage = $('.gallery-main');
    if (stage && stage.__resetZoom) stage.__resetZoom();
    var main = $('#galleryMainImg');
    var video = $('#galleryMainVideo');
    if (video && !videoSlide) { try { video.pause(); } catch (e) {} }
    if (video) video.style.display = videoSlide ? '' : 'none';
    if (main) {
      main.style.display = videoSlide ? 'none' : '';
      if (!videoSlide && main.getAttribute('src') !== images[index]) {
        main.style.opacity = '0';
        setTimeout(function () {
          main.src = images[index];
          main.style.opacity = '1';
        }, 90);
      }
    }
    var counter = $('#galleryCounter');
    if (counter) counter.textContent = (index + 1) + '/' + mediaCount;
    $$('.gallery-thumb').forEach(function (thumb) {
      var idx = thumb.getAttribute('data-index');
      if (idx !== null) thumb.classList.toggle('active', Number(idx) === index);
    });
    $$('.gallery-dot').forEach(function (dot) {
      var d = Number(dot.getAttribute('data-index'));
      dot.classList.toggle('active', d === index);
      dot.setAttribute('aria-selected', d === index ? 'true' : 'false');
    });
    syncGalleryDots();
    if (lightboxState.lotId === lot.id && $('#lightboxImg')) {
      lightboxState.index = index;
      updateLightbox();
    }
  }

  function syncGalleryDots() {
    var wrap = $('#galleryDots');
    var indicator = $('#galleryDotIndicator');
    if (!wrap || !indicator) return;
    var active = wrap.querySelector('.gallery-dot.active');
    if (!active) return;
    var target = active.offsetLeft + active.offsetWidth / 2 - 9;
    indicator.style.transform = 'translateX(' + Math.max(0, target) + 'px)';
  }

  function galleryLightboxHtml() {
    var lot = getLotById(lightboxState.lotId);
    if (!lot) return '';
    var images = lotImages(lot);
    var videoSrc = lot.video || lot.videoCover || '';
    var mediaCount = images.length + (videoSrc ? 1 : 0);
    var index = clamp(lightboxState.index, 0, mediaCount - 1);
    var videoSlide = !!videoSrc && index === images.length;
    return '<div class="lightbox-ui">' +
      '<button type="button" class="lightbox-close" data-action="lightbox-close" aria-label="Закрыть">' + icon('x', 22) + '</button>' +
      '<div class="lightbox-stage">' +
        '<button type="button" class="lightbox-nav prev" data-action="lightbox-prev" aria-label="Предыдущее медиа">' + icon('chevronLeft', 24) + '</button>' +
        '<figure class="lightbox-figure">' +
          '<img id="lightboxImg" src="' + esc(images[videoSlide ? 0 : index]) + '" alt="' + esc(lot.title) + '" draggable="false"' + (videoSlide ? ' style="display:none"' : '') + '>' +
          (videoSrc ? '<video id="lightboxVideo" class="gallery-main-video lightbox-video" src="' + esc(videoSrc) + '" poster="' + esc(images[0]) + '" controls playsinline' + (videoSlide ? '' : ' style="display:none"') + '></video>' : '') +
          '<figcaption><span>' + esc(lot.title) + '</span><strong id="lightboxCounter">' + (index + 1) + ' / ' + mediaCount + '</strong></figcaption>' +
        '</figure>' +
        '<button type="button" class="lightbox-nav next" data-action="lightbox-next" aria-label="Следующее медиа">' + icon('chevronRight', 24) + '</button>' +
      '</div>' +
      '<div class="lightbox-dots" id="lightboxDots">' + images.map(function (src, i) {
        return '<button type="button" class="lightbox-dot ' + (i === index ? 'active' : '') + '" data-action="lightbox-dot" data-index="' + i + '" aria-label="Фото ' + (i + 1) + '"><img src="' + esc(src) + '" alt=""></button>';
      }).join('') + (videoSrc ? '<button type="button" class="lightbox-dot is-video ' + (videoSlide ? 'active' : '') + '" data-action="lightbox-dot" data-index="' + images.length + '" aria-label="Видео"><img src="' + esc(images[0]) + '" alt=""><span>' + icon('play', 10) + '</span></button>' : '') + '</div>' +
    '</div>';
  }

  function openGalleryLightbox(index) {
    var lot = getLotById(galleryState.lotId);
    if (!lot) return;
    var mediaCount = lotGalleryCount(lot);
    lightboxState = { lotId: lot.id, index: clamp(index == null ? galleryState.index : index, 0, mediaCount - 1) };
    openModal(galleryLightboxHtml(), { className: 'gallery-lightbox-modal' });
    initLightboxSwipe();
  }

  function initLightboxSwipe() {
    var stage = document.querySelector('.lightbox-stage');
    if (!stage || stage._swipeBound) return;
    var figure = stage.querySelector('.lightbox-figure');
    if (!figure) return;
    stage._swipeBound = true;
    var active = false;
    var locked = false;
    var startX = 0;
    var startY = 0;
    var dx = 0;
    var pointerId = null;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      if (e.target.closest('button, video, a')) return;
      active = true;
      locked = false;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      pointerId = e.pointerId;
      try { stage.setPointerCapture(pointerId); } catch (err) {}
      figure.style.transition = 'none';
    });
    stage.addEventListener('pointermove', function (e) {
      if (!active) return;
      dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!locked) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          active = false;
          figure.style.transition = '';
          figure.style.transform = '';
          figure.style.opacity = '';
          return;
        }
        locked = true;
      }
      e.preventDefault();
      figure.style.transform = 'translateX(' + (dx * .72) + 'px)';
      figure.style.opacity = String(Math.max(.55, 1 - Math.abs(dx) / 420));
    }, { passive: false });
    function finishSwipe() {
      if (pointerId != null) {
        try { stage.releasePointerCapture(pointerId); } catch (err) {}
        pointerId = null;
      }
      if (!active) return;
      active = false;
      figure.style.transition = 'transform .24s cubic-bezier(.2, .8, .25, 1), opacity .2s ease';
      figure.style.transform = '';
      figure.style.opacity = '1';
      if (locked && Math.abs(dx) > 45) {
        var count = lotGalleryCount(getLotById(lightboxState.lotId));
        if (count > 1) {
          lightboxState.index = (lightboxState.index + (dx < 0 ? 1 : -1) + count) % count;
          updateLightbox();
        }
      }
      dx = 0;
      setTimeout(function () {
        if (!stage.isConnected) return;
        figure.style.transition = '';
        figure.style.transform = '';
        figure.style.opacity = '';
      }, 260);
    }
    stage.addEventListener('pointerup', finishSwipe);
    stage.addEventListener('pointercancel', finishSwipe);
    stage.addEventListener('lostpointercapture', finishSwipe);
  }

  function updateLightbox() {
    var lot = getLotById(lightboxState.lotId);
    if (!lot) return;
    var images = lotImages(lot);
    var videoSrc = lot.video || lot.videoCover || '';
    var mediaCount = images.length + (videoSrc ? 1 : 0);
    var index = (lightboxState.index + mediaCount) % mediaCount;
    var videoSlide = !!videoSrc && index === images.length;
    lightboxState.index = index;
    var img = $('#lightboxImg');
    var video = $('#lightboxVideo');
    if (video && !videoSlide) { try { video.pause(); } catch (e) {} }
    if (video) video.style.display = videoSlide ? '' : 'none';
    if (img) {
      img.style.display = videoSlide ? 'none' : '';
      if (!videoSlide) {
        img.classList.add('switching');
        setTimeout(function () {
          img.src = images[index];
          img.classList.remove('switching');
        }, 110);
      }
    }
    var counter = $('#lightboxCounter');
    if (counter) counter.textContent = (index + 1) + ' / ' + mediaCount;
    $$('.lightbox-dot').forEach(function (dot) {
      dot.classList.toggle('active', Number(dot.getAttribute('data-index')) === index);
    });
  }

  /* ============================================================
     Favorites & cart
     ============================================================ */

  function sadCatIllustration() {
    /* WebP is ~10× lighter than the PNG and keeps the alpha outline crisp. */
    return '<picture class="sad-cat-art">' +
      '<source type="image/webp" srcset="assets/SadCat.webp">' +
      '<img class="sad-cat-illustration" src="assets/SadCat.png" alt="" aria-hidden="true" decoding="async" width="720" height="646">' +
    '</picture>';
  }

  function lotIsUnavailable(lot) {
    if (!lot) return true;
    if (Number(lot.stock) === 0) return true;
    if (lot.reserved) return true;
    return ['sold', 'archived', 'draft', 'moderation', 'hidden'].indexOf(lot.status || 'active') !== -1;
  }

  var FAVORITES_SORTS = [
    { id: 'added', label: 'Добавленные', icon: 'clock' },
    { id: 'price_asc', label: 'Дешевле', icon: 'arrowDown' },
    { id: 'price_desc', label: 'Дороже', icon: 'arrowUp' }
  ];
  /* Sorting is only worth the extra row of controls once the list gets long. */
  var FAVORITES_SORT_MIN = 4;
  var favoritesLastCount = null;

  function favoritesSort() {
    var stored = state.ui && state.ui.favoritesSort;
    return FAVORITES_SORTS.some(function (s) { return s.id === stored; }) ? stored : 'added';
  }

  function sortedFavoriteEntries(entries) {
    var sort = favoritesSort();
    var list = entries.slice();
    if (sort === 'price_asc' || sort === 'price_desc') {
      var dir = sort === 'price_asc' ? 1 : -1;
      return list.sort(function (a, b) {
        var pa = a.lot ? Number(a.lot.price) : NaN;
        var pb = b.lot ? Number(b.lot.price) : NaN;
        /* Lots that lost their price (sold, removed) always sink to the end. */
        var va = isFinite(pa) && pa > 0 ? pa : null;
        var vb = isFinite(pb) && pb > 0 ? pb : null;
        if (va === null && vb === null) return b.order - a.order;
        if (va === null) return 1;
        if (vb === null) return -1;
        if (va === vb) return b.order - a.order;
        return (va - vb) * dir;
      });
    }
    /* «Добавленные»: the freshest save comes first, like the catalogue's «Новые». */
    return list.sort(function (a, b) { return b.order - a.order; });
  }

  function favoritesArtHtml() {
    return '<div class="fav-art" aria-hidden="true">' +
      '<span class="fav-art-halo"></span>' +
      '<span class="fav-art-ring"></span>' +
      '<span class="fav-art-ring is-inner"></span>' +
      '<span class="fav-art-floor"></span>' +
      '<span class="fav-art-cat">' + sadCatIllustration() + '</span>' +
      '<span class="fav-art-heart">' + icon('heart', 17) + '</span>' +
      '<span class="fav-art-heart is-small">' + icon('heart', 10) + '</span>' +
      '<span class="fav-art-spark is-a">' + icon('sparkles', 15) + '</span>' +
      '<span class="fav-art-spark is-b">' + icon('sparkles', 11) + '</span>' +
    '</div>';
  }

  function renderFavoritesPage() {
    var entries = state.wishlist.map(function (id, index) { return { id: id, lot: getLotById(id), order: index }; });
    var ordered = {};
    (state.orders || []).forEach(function (order) {
      (order.items || []).forEach(function (item) {
        if (item && item.lotId) ordered[item.lotId] = true;
      });
    });
    var count = entries.length;
    var cards = sortedFavoriteEntries(entries).map(function (entry) {
      if (!entry.lot) return staleFavoriteCardHtml(entry.lot, '', entry.id);
      if (ordered[entry.id]) return staleFavoriteCardHtml(entry.lot, 'Заказан', entry.id);
      if (lotIsUnavailable(entry.lot)) return staleFavoriteCardHtml(entry.lot, '', entry.id);
      return productCardHtml(entry.lot, { favorites: true });
    }).join('');

    var word = plural(count, ['товар', 'товара', 'товаров']);
    var countBumped = favoritesLastCount !== null && favoritesLastCount !== count;
    favoritesLastCount = count;

    var sortHtml = count >= FAVORITES_SORT_MIN
      ? '<div class="fav-sort" role="group" aria-label="Сортировка избранного">' +
          FAVORITES_SORTS.map(function (item) {
            var active = favoritesSort() === item.id;
            return '<button type="button" class="sort-tab' + (active ? ' active' : '') + '" data-action="favorites-sort" data-sort="' + item.id + '" aria-pressed="' + active + '">' +
              icon(item.icon, 14) + '<span>' + item.label + '</span>' +
            '</button>';
          }).join('') +
        '</div>'
      : '';

    var head = '<header class="favorites-head">' +
      '<div class="fav-head-main">' +
        '<span class="fav-kicker">' + icon('heart', 12) + 'Личная подборка</span>' +
        '<h1 class="fav-title">Избранное</h1>' +
        '<div class="fav-count' + (countBumped ? ' is-bumping' : '') + '" role="status" aria-live="polite">' +
          '<strong>' + count + '</strong><span class="fav-count-word">' + word + '</span>' +
          (count ? '<span class="fav-count-sep"></span><span class="fav-count-note">сохранено для себя</span>' : '') +
        '</div>' +
      '</div>' +
      (sortHtml ? '<div class="fav-head-aside">' + sortHtml + '</div>' : '') +
    '</header>';

    var content;
    if (count) {
      content = '<div class="fav-grid-wrap">' +
        '<div class="product-grid favorites-grid' + (count <= 3 ? ' is-sparse' : '') + '">' + cards + '</div>' +
        '<div class="fav-tail">' +
          '<span class="fav-tail-note">' + icon('heart', 13) + 'Здесь хранится всё, что вам понравилось</span>' +
          '<a class="fav-tail-link" href="#/catalog">Смотреть каталог' + icon('arrowRight', 13) + '</a>' +
        '</div>' +
      '</div>';
    } else {
      content = '<section class="fav-empty empty-stagger" aria-labelledby="favEmptyTitle">' +
        favoritesArtHtml() +
        '<h2 class="fav-empty-title" id="favEmptyTitle">Здесь пока пусто</h2>' +
        '<p class="fav-empty-text">Сохраняйте понравившиеся товары, чтобы легко находить их и возвращаться к ним позже.</p>' +
        '<a class="btn btn-primary fav-empty-cta" href="#/catalog">' + icon('grid', 16) + '<span>Перейти в каталог</span>' + icon('arrowRight', 15, 'fav-cta-arrow') + '</a>' +
      '</section>';
    }

    return '<div class="full-layout favorites-page">' + head + content + '</div>';
  }

  function restoreFavorite(lotId, index) {
    if (!lotId || state.wishlist.indexOf(lotId) !== -1) return;
    var at = Math.max(0, Math.min(Number(index) || 0, state.wishlist.length));
    state.wishlist.splice(at, 0, lotId);
    var lot = getLotById(lotId);
    if (lot) lot.favorites = Math.max(0, (Number(lot.favorites) || 0) + 1);
    saveState();
    if (currentRoute.name === 'favorites') render();
    toast('Товар вернулся в избранное', 'success', { duration: 2600 });
  }

  function addToCart(lotId) {
    var lot = getLotById(lotId);
    if (!lot) return;
    if (isOwnLot(lot)) {
      toast('Это ваше объявление — добавить его в корзину нельзя', 'info');
      return;
    }
    if (lotIsUnavailable(lot)) {
      toast('Объявление больше недоступно', 'info');
      return;
    }
    var existing = state.cart.filter(function (c) { return c.lotId === lotId; })[0];
    if (existing) {
      openCartDrawer();
      return;
    }
    state.cart.push({ lotId: lot.id, qty: 1, options: { wear: canonicalWear(lot.wear), perfume: false, video: false, paid: [] } });
    saveState();
    updateHeader();
    var btn = document.querySelector('[data-action="add-to-cart"][data-id="' + lotId + '"]');
    if (btn) {
      btn.classList.add('added');
      btn.innerHTML = icon('check', 14) + 'В корзине';
      var cartWrap = btn.closest('.cart-btn-wrap');
      if (cartWrap && !cartWrap.querySelector('.cart-btn-remove')) {
        cartWrap.insertAdjacentHTML('afterbegin', '<button type="button" class="cart-btn-remove" data-action="remove-cart" data-inline="1" data-id="' + esc(lotId) + '" aria-label="Убрать из корзины">' + icon('minus', 14) + '</button>');
      }
    }
  }

  function openCartDrawer(opts) {
    opts = opts || {};
    var items = cartItems();
    var total = round2(items.reduce(function (sum, it) { return sum + it.price * it.qty; }, 0));
    var body = '';
    if (!items.length) {
      body = '<div class="empty-state compact empty-stagger cart-empty">' +
        '<div class="empty-orbit empty-orbit--icons">' +
          '<span class="empty-orbit-main">' + icon('cart', 26) + '</span>' +
          '<span class="empty-orbit-mini is-1">' + icon('tag', 13) + '</span>' +
          '<span class="empty-orbit-mini is-2">' + icon('heart', 13) + '</span>' +
          '<span class="empty-orbit-mini is-3">' + icon('package', 13) + '</span>' +
        '</div>' +
        '<h2 class="empty-title">Корзина пуста</h2>' +
        '<p class="empty-text">Добавьте товары из каталога, чтобы оформить заказ.</p>' +
        '<div class="empty-actions"><a class="btn btn-secondary" href="#/catalog" data-action="close-modal">В каталог</a></div>' +
      '</div>';
    } else {
      body = items.map(function (item) {
        return '<div class="cart-item">' +
          '<img class="cart-thumb" src="' + esc(lotImages(item.lot)[0]) + '" alt="">' +
          '<div class="cart-info">' +
            '<div class="cart-title">' + esc(item.lot.title) + '</div>' +
            '<div class="cart-meta">' + esc(item.seller.name) + (optionsText(item.options, item.lot) ? ' · ' + esc(optionsText(item.options, item.lot)) : '') + '</div>' +
            '<div class="cart-price">' + rub(item.price * item.qty) + '<span class="cart-price-usd">≈ ' + usd(item.price * item.qty) + '</span></div>' +
          '</div>' +
          '<button type="button" class="cart-remove" data-action="remove-cart" data-id="' + esc(item.lot.id) + '" aria-label="Удалить">' + icon('trash', 15) + '</button>' +
        '</div>';
      }).join('');
    }

    var html = '<div class="drawer-panel">' +
      '<div class="drawer-head"><h2>Корзина</h2><span class="count">' + cartCount() + ' шт.</span><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="drawer-body">' + body + '</div>' +
      (items.length ? '<div class="drawer-foot">' +
        '<div class="cart-total-line"><span>Товары</span><span>' + items.length + ' шт.</span></div>' +
        '<div class="drawer-total"><span>Итого</span><strong>' + rub(total) + '</strong><small>≈ ' + usd(total) + '</small></div>' +
        '<button type="button" class="btn btn-primary btn-block btn-lg" data-action="checkout-cart">' + icon('cart', 16) + 'Оформить заказ</button>' +
        '<div class="drawer-note">' + icon('alert', 11) + 'Финальная стоимость может измениться после уточнения деталей доставки</div>' +
      '</div>' : '') +
    '</div>';

    var openPanel = document.querySelector('.modal-backdrop.drawer .drawer-panel');
    if (opts.inPlace && openPanel) {
      /* Removing an item must update the open cart in place. Re-opening the
         modal made the drawer visibly jump on phones. */
      var oldBody = openPanel.querySelector('.drawer-body');
      var prevScroll = oldBody ? oldBody.scrollTop : 0;
      openPanel.outerHTML = html;
      var freshPanel = document.querySelector('.modal-backdrop.drawer .drawer-panel');
      if (freshPanel) {
        freshPanel.classList.add('is-inplace-update');
        var freshBody = freshPanel.querySelector('.drawer-body');
        if (freshBody && prevScroll) freshBody.scrollTop = prevScroll;
      }
      document.body.classList.add('cart-drawer-open');
      initCardMediaCarousels();
      return;
    }
    openModal(html, { drawer: true });
    document.body.classList.add('cart-drawer-open');
  }

  function removeCartItem(id, opts) {
    opts = opts || {};
    state.cart = state.cart.filter(function (c) { return c.lotId !== id; });
    saveState();
    updateHeader();
    if (opts.drawer !== false) openCartDrawer({ inPlace: true });
    if (currentRoute.name === 'catalog' || currentRoute.name === 'product') {
      var btn = document.querySelector('[data-action="add-to-cart"][data-id="' + id + '"]');
      if (btn) {
        btn.classList.remove('added');
        btn.innerHTML = icon('cart', 14) + 'В корзину';
      }
      $$('.cart-btn-remove[data-id="' + id + '"]').forEach(function (b) { b.remove(); });
    }
  }

  /* ============================================================
     Checkout
     ============================================================ */

  var pendingCheckout = null;
  var pendingPurchaseAge = null;

  function ensurePurchaseAge(callback) {
    if (state.auth && state.auth.purchaseAgeConfirmed) return true;
    pendingPurchaseAge = callback || null;
    openModal('<div class="age-confirm-head">' +
        '<div class="age-confirm-heading"><h2 class="age-confirm-title">Подтвердите возраст</h2><p class="age-confirm-sub">Один раз на аккаунт — перед первой покупкой</p></div>' +
        '<button type="button" class="age-confirm-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 21) + '</button>' +
      '</div>' +
      '<form data-form="purchase-age" novalidate><div class="age-confirm-body">' +
        '<div class="age-confirm-icon">' + icon('checkCircle', 46) + '</div>' +
        '<div class="auth-consent age-confirm-consent">' +
          '<label class="auth-consent-check" for="purchaseAgeConsent">' +
            '<input type="checkbox" id="purchaseAgeConsent" data-auth-consent="purchaseAgeConsent" aria-label="Подтверждаю, что мне исполнилось 18 лет">' +
            '<span class="auth-consent-box">' + icon('check', 20, '', 3) + '</span>' +
          '</label>' +
          '<div class="auth-consent-text">Подтверждаю, что мне исполнилось 18 лет и я оформляю заказ самостоятельно.</div>' +
        '</div>' +
        '<p class="age-confirm-note">Совершать покупки на НОШЕНО могут только совершеннолетние.</p>' +
        '<div class="auth-error" role="alert"></div>' +
        '<button type="submit" class="auth-submit age-confirm-submit">Продолжить к оплате</button>' +
      '</div></form>', { className: 'purchase-age-modal age-confirm-modal' });
    return false;
  }

  function confirmPurchaseAge(form) {
    var checkbox = form.querySelector('[data-auth-consent]');
    if (!checkbox || !checkbox.checked) {
      authConsentError(form);
      var box = form.querySelector('.auth-error');
      if (box) {
        box.innerHTML = icon('alert', 15) + '<span>Отметьте подтверждение возраста.</span>';
        box.classList.add('is-show');
      }
      return;
    }
    state.auth.purchaseAgeConfirmed = true;
    saveState();
    closeModal();
    var callback = pendingPurchaseAge;
    pendingPurchaseAge = null;
    if (callback) setTimeout(callback, 190);
  }

  function buildSnapshotItem(lot, options, qty) {
    var price = calcItemPrice(lot, options);
    var seller = sellerForLot(lot);
    var units = qty || 1;
    var grossRub = round2(price.total * units * RUB_RATE);
    var commissionRub = round2(grossRub * PLATFORM_FEE);
    return {
      lotId: lot.id,
      title: lot.title,
      image: lotImages(lot)[0],
      basePrice: price.base,
      price: price.total,
      qty: units,
      options: Object.assign({}, options),
      wear: lot.wear || '',
      seller: { id: seller.id, name: seller.name, avatar: seller.avatar },
      /* Fixed at checkout: later price or commission changes must not
         rewrite already earned amounts. */
      sellerGrossRub: grossRub,
      sellerCommissionRub: commissionRub,
      sellerNetRub: round2(grossRub - commissionRub)
    };
  }

  function openCheckoutForLot(lotId) {
    var lot = getLotById(lotId);
    if (!lot) return;
    if (isOwnLot(lot)) { toast('Нельзя оформить заказ на своё объявление', 'info'); return; }
    if (lotIsUnavailable(lot)) { toast('Объявление больше недоступно', 'info'); return; }
    if (!ensurePurchaseAge(function () { openCheckoutForLot(lotId); })) return;
    var options = readProductOptions();
    var item = buildSnapshotItem(lot, options, 1);
    openCheckout({
      source: 'lot',
      items: [item],
      total: round2(item.price * item.qty)
    });
  }

  function openCheckoutForCart() {
    if (!ensurePurchaseAge(function () { openCheckoutForCart(); })) return;
    var items = cartItems().map(function (it) {
      return buildSnapshotItem(it.lot, it.options, it.qty);
    });
    if (!items.length) { toast('Корзина пуста', 'error'); return; }
    var total = round2(items.reduce(function (sum, it) { return sum + it.price * it.qty; }, 0));
    openCheckout({ source: 'cart', items: items, total: total });
  }

  function pickupOptionsHtml(selected) {
    return PICKUP_POINTS.map(function (p, i) {
      return '<option value="' + i + '" ' + (i === (selected || 0) ? 'selected' : '') + '>' + esc(p.provider) + ' · ' + esc(p.point) + ' — ' + esc(p.address) + '</option>';
    }).join('');
  }

  function openCheckout(data) {
    pendingCheckout = data;
    var items = data.items;
    var total = data.total;
    var canPay = state.balance >= total;
    var itemsHtml = items.map(function (it) {
      var meta = [esc(it.seller.name)];
      if (it.wear) meta.push('Срок носки: ' + esc(wearLabel(it.wear)));
      else if (optionsText(it.options)) meta.push(esc(optionsText(it.options)));
      meta.push(it.qty + ' шт.');
      return '<div class="checkout-item">' +
        '<img src="' + esc(safeImage(it.image)) + '" alt="">' +
        '<div class="checkout-item-main"><div class="checkout-item-title">' + esc(it.title) + '</div>' +
        '<div class="checkout-item-sub">' + meta.join(' · ') + '</div></div>' +
        '<div class="checkout-item-price">' + rub(it.price * it.qty) + '<small>≈ ' + usd(it.price * it.qty) + '</small></div>' +
      '</div>';
    }).join('');

    var html = '' +
      '<div class="checkout-head">' +
        '<div class="checkout-heading">' +
          '<h2 class="checkout-title">Оформление заказа</h2>' +
          '<p class="checkout-sub">Финальная стоимость может измениться после уточнения деталей доставки</p>' +
        '</div>' +
        '<button type="button" class="checkout-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 21) + '</button>' +
      '</div>' +
      '<form data-form="checkout">' +
        '<div class="checkout-body">' +
          '<section class="checkout-section">' +
            '<h3 class="checkout-section-title">Состав заказа</h3>' +
            '<div class="checkout-items">' + itemsHtml + '</div>' +
          '</section>' +
          '<section class="checkout-section">' +
            '<h3 class="checkout-section-title">Способ доставки</h3>' +
            '<div class="checkout-select-wrap">' +
              '<span class="checkout-select-icon">' + icon('mapPin', 23) + '</span>' +
              '<select class="checkout-select" id="checkoutPickup" name="pickup">' + pickupOptionsHtml(0) + '</select>' +
              '<span class="checkout-select-chevron">' + icon('chevronDown', 19) + '</span>' +
            '</div>' +
            '<div class="checkout-hint">' + icon('info', 17) + '<span>Анонимная отправка · получатель не видит данные продавца</span></div>' +
          '</section>' +
          '<div class="checkout-receipt">' +
            '<div class="checkout-receipt-row"><span class="checkout-receipt-icon">' + icon('tag', 22) + '</span><span class="checkout-receipt-label">Товары</span><strong class="checkout-receipt-value">' + rub(total) + '</strong></div>' +
            '<div class="checkout-receipt-row"><span class="checkout-receipt-icon">' + icon('truck', 22) + '</span><span class="checkout-receipt-label">Доставка</span><strong class="checkout-receipt-value">Бесплатно</strong></div>' +
            '<div class="checkout-receipt-row"><span class="checkout-receipt-icon">' + icon('percent', 22) + '</span><span class="checkout-receipt-label">Комиссия сервиса</span><strong class="checkout-receipt-value checkout-receipt-muted">10% · оплачивает продавец</strong></div>' +
            '<div class="checkout-receipt-divider"></div>' +
            '<div class="checkout-total-row"><span>Итого<small>≈ ' + usd(total) + '</small></span><strong>' + rub(total) + '</strong></div>' +
          '</div>' +
          '<details class="checkout-balance">' +
            '<summary><span class="checkout-balance-icon">' + icon('scale', 23) + '</span><span class="checkout-balance-label">Доступный баланс</span><strong class="' + (canPay ? '' : 'low') + '">' + money(state.balance) + ' USDT</strong><span class="checkout-balance-chevron">' + icon('chevronDown', 19) + '</span></summary>' +
            '<div class="checkout-balance-body"><span>Доступный баланс для оплаты заказа.</span></div>' +
          '</details>' +
          '<div class="insufficient-note ' + (canPay ? '' : 'show') + '" id="insufficientNote">Недостаточно средств: не хватает ' + rub(Math.max(0, total - state.balance)) + '.</div>' +
        '</div>' +
        '<div class="checkout-pay-area">' +
          '<div class="checkout-direct-warning">' + icon('alert', 15) + '<span><b>Важно:</b> оплата проходит через НОШЕНО: площадка принимает и хранит средства до завершения сделки и рассматривает возврат по правилам сервиса.</span></div>' +
          (canPay
            ? '<button type="submit" class="checkout-pay-btn">' + icon('creditCard', 21) + 'Оплатить ' + rub(total) + '</button>'
            : '<button type="submit" class="checkout-pay-btn" disabled>' + icon('wallet', 21) + 'Недостаточно средств</button>') +
        '</div>' +
      '</form>';

    openModal(html, { className: 'checkout-modal' });
  }

  function createOrderFromCheckout() {
    if (!pendingCheckout) return null;
    var total = round2(pendingCheckout.total);
    if (state.balance < total) {
      var note = $('#insufficientNote');
      if (note) note.classList.add('show');
      toast('Недостаточно средств на балансе', 'error');
      return null;
    }
    var pickupIndex = Number(($('#checkoutPickup') || {}).value || 0);
    var pickup = PICKUP_POINTS[clamp(pickupIndex, 0, PICKUP_POINTS.length - 1)];
    var now = Date.now();
    var order = {
      id: nextOrderId(),
      createdAt: now,
      status: 'escrow',
      items: pendingCheckout.items,
      total: total,
      paymentStatus: 'paid',
      commissionRate: PLATFORM_FEE,
      delivery: {
        provider: pickup.provider,
        tracking: String(Math.floor(100000000 + Math.random() * 899999999)),
        point: pickup.point,
        address: pickup.address,
        hours: pickup.hours
      },
      deadline: now + 48 * 3600 * 1000,
      timeline: { frozenAt: now, shippedAt: null, pickupAt: null },
      buyerConfirmed: false
    };
    state.orders.unshift(order);
    state.balance = round2(state.balance - total);
    addTransaction({ type: 'escrow_hold', title: 'Оплата заказа', amount: -total, status: 'hold', ref: '#' + order.id });
    if (pendingCheckout.source === 'cart') {
      state.cart = [];
    }
    if (pendingCheckout.source === 'auction' && pendingCheckout.auctionId) {
      var auc = auctionById(pendingCheckout.auctionId);
      if (auc) {
        auc.status = 'paid';
        auc.orderId = order.id;
        auc.winner = 'Вы';
        auc.paidAt = now;
      }
    }
    var sellerOwner = order.items[0] && order.items[0].seller ? order.items[0].seller.id : '';
    if (sellerOwner) {
      pushNotification({
        type: 'order',
        ownerId: String(sellerOwner),
        title: 'Поступил новый оплаченный заказ',
        text: 'Заказ #' + order.id + ' · ' + rub(total) + '. Детали доступны только продавцу.',
        link: '#/order/' + order.id
      });
    }
    saveState();
    pendingCheckout = null;
    closeModal();
    updateHeader();
    toast('Заказ #' + order.id + ' создан. Средства хранятся на НОШЕНО до завершения сделки', 'success');
    /* The buyer lands in the seller chat right away: proof, size and delivery questions. */
    var orderSeller = order.items[0] && order.items[0].seller ? order.items[0].seller.id : null;
    var orderChat = orderSeller && SELLERS[orderSeller] ? ensureChat(orderSeller) : null;
    if (orderChat) {
      orderChat.orderId = order.id;
      orderChat.lotId = order.items[0] ? order.items[0].lotId : null;
      var orderMsgTs = nextChatTs(orderChat);
      orderChat.messages.push({
        id: uid('msg'),
        type: 'system',
        from: 'system',
        text: 'Заказ №' + order.id + ' создан. Средства хранятся на НОШЕНО — согласуйте детали отправки.',
        ts: orderMsgTs
      });
      orderChat.updatedAt = orderMsgTs;
      orderChat.unread = 0;
      saveState();
      navigateTo('#/messages/' + orderChat.id);
    } else {
      navigateTo('#/order/' + order.id);
    }
    return order;
  }

  /* ============================================================
     Buyer requests and seller offers
     ============================================================ */

  var buyerRequestsTab = 'buyer';
  var buyerRequestFilters = { category: '', size: '' };
  var BUYER_REQUEST_DAYS = 7;
  var BUYER_REQUEST_STATUS_META = {
    moderation: { label: 'На проверке', tone: 'moderation', icon: 'clock' },
    published: { label: 'Опубликован', tone: 'published', icon: 'checkCircle' },
    offers: { label: 'Есть предложения', tone: 'offers', icon: 'message' },
    ordered: { label: 'Заказ оформлен', tone: 'ordered', icon: 'check' },
    closed: { label: 'Закрыт покупателем', tone: 'closed', icon: 'x' },
    expired: { label: 'Истёк', tone: 'expired', icon: 'clock' },
    rejected: { label: 'Отклонён модератором', tone: 'rejected', icon: 'alert' }
  };
  var BUYER_OFFER_STATUS_META = {
    sent: { label: 'Отправлено', tone: 'sent', icon: 'send' },
    accepted: { label: 'Принято', tone: 'accepted', icon: 'checkCircle' },
    declined: { label: 'Отклонено', tone: 'declined', icon: 'x' },
    expired: { label: 'Истекло', tone: 'expired', icon: 'clock' },
    withdrawn: { label: 'Отозвано продавцом', tone: 'closed', icon: 'arrowLeft' }
  };
  var BUYER_REQUEST_REWARD_MIN = 1000;
  var BUYER_REQUEST_REWARD_MAX = 99000;
  var BUYER_REQUEST_COMMISSION = 0.1;
  var BUYER_REQUEST_EXTRA_LABELS = SCENARIO_LABELS;
  var BUYER_REQUEST_DELIVERY_PAYERS = {
    buyer: 'Доставку оплачивает покупатель',
    seller: 'Доставку оплачивает продавец'
  };
  var BRQ_WIZARD_STEPS = [
    { tag: 'Категория', title: 'Что именно ищете?', text: 'Выберите категорию и тип товара — запрос увидят продавцы нужного раздела.', image: 'assets/products/pink1.jpg' },
    { tag: 'Размер', title: 'Подходящий размер', text: 'Укажите размер, который вам нужен, или отметьте «Не важно».', noMedia: true },
    { tag: 'Опции', title: 'Дополнительные опции', text: 'Включите то, что для вас важно. Эти пункты увидят продавцы.', noMedia: true },
    { tag: 'Носка и аромат', title: 'Срок носки и аромат', text: 'Поставьте срок носки от 1 до 7 дней и выберите аромат.', noMedia: true },
    { tag: 'Вознаграждение', title: 'Вознаграждение продавцу', text: 'Предложите вознаграждение и решите, кто оплатит доставку.', noMedia: true },
    { tag: 'Проверка', title: 'Всё верно?', text: 'Проверьте запрос перед отправкой продавцам.', noMedia: true }
  ];
  var BRQ_CATEGORY_IMAGES = {
    'panties': ['assets/panties/Слипы.png', 'assets/panties/slipy.jpg'],
    'bras': ['assets/panties/Бюстгалтер.png', 'assets/panties/Бюстгальтер.png', 'assets/panties/Бюстгальтеры и бралетты.png'],
    'sets': ['assets/panties/Комплект белья.webp', 'assets/panties/Комплект белья.png', 'assets/panties/Комплекты белья.png'],
    'tops': ['assets/panties/Топы и майки.png', 'assets/panties/Топы и майки.webp'],
    'bodysuits': ['assets/panties/Боди и корсеты.webp', 'assets/panties/Боди и корсеты.png'],
    'stockings': ['assets/panties/Чулки и колготки.png', 'assets/panties/Чулки и колготки.webp'],
    'socks': ['assets/panties/Носки и гольфы.png', 'assets/panties/Носки и гольфы.webp'],
    'swim': ['assets/panties/Купальники.png', 'assets/panties/Купальники.webp', 'assets/panties/Купальник.png'],
    'accessories': ['assets/panties/Аксессуары к белью.png', 'assets/panties/Акссесуары к белью.png', 'assets/panties/Аксессуары.png', 'assets/panties/Аксессуары к белью.webp'],
    'other': ['assets/panties/Другое.png', 'assets/panties/Другое.webp']
  };
  var PANTY_TYPE_IMAGES = {
    'Слипы': ['assets/panties/Слипы.png', 'assets/panties/slipy.jpg'],
    'Бразильяна': ['assets/panties/Бразильяна.png', 'assets/panties/brazilyana.jpg'],
    'Стринги': ['assets/panties/Стринги.png', 'assets/panties/stringi.jpg'],
    'Танга': ['assets/panties/Танга.png', 'assets/panties/tanga.jpg']
  };
  var BRQ_WIZARD_FALLBACK_IMAGE = 'assets/products/pink1.jpg';
  var brqPreloadedImages = [];
  var brqImagesPreloaded = false;

  function preloadBrqCategoryImages() {
    if (brqImagesPreloaded) return;
    brqImagesPreloaded = true;
    var sources = [BRQ_WIZARD_FALLBACK_IMAGE];
    Object.keys(BRQ_CATEGORY_IMAGES).forEach(function (key) {
      sources = sources.concat(BRQ_CATEGORY_IMAGES[key] || []);
    });
    Object.keys(PANTY_TYPE_IMAGES).forEach(function (key) {
      sources = sources.concat(PANTY_TYPE_IMAGES[key] || []);
    });
    var seen = {};
    sources.forEach(function (src) {
      if (!src || seen[src]) return;
      seen[src] = true;
      var image = new Image();
      image.decoding = 'async';
      image.src = src;
      brqPreloadedImages.push(image);
    });
  }

  function buyerRequestById(id) {
    return (state.buyerRequests || []).filter(function (r) { return r && String(r.id) === String(id); })[0] || null;
  }

  function buyerOfferById(id) {
    return (state.buyerOffers || []).filter(function (o) { return o && String(o.id) === String(id); })[0] || null;
  }

  function offersForRequest(requestId) {
    return (state.buyerOffers || []).filter(function (o) { return o && String(o.requestId) === String(requestId); })
      .sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
  }

  function removeOffersForDeletedLot(lotId) {
    var removed = {};
    var affected = {};
    var changed = false;
    state.buyerOffers = (state.buyerOffers || []).filter(function (offer) {
      if (!offer || String(offer.lotId) !== String(lotId)) return true;
      removed[offer.id] = true;
      affected[offer.requestId] = true;
      changed = true;
      return false;
    });
    Object.keys(affected).forEach(function (requestId) {
      var req = buyerRequestById(requestId);
      if (!req || req.status !== 'offers') return;
      var hasSent = offersForRequest(req.id).some(function (offer) { return offer.status === 'sent'; });
      if (!hasSent) req.status = 'published';
    });
    if (Object.keys(removed).length) {
      (state.chats || []).forEach(function (chat) {
        if (!chat || !Array.isArray(chat.messages)) return;
        var before = chat.messages.length;
        chat.messages = chat.messages.filter(function (message) {
          return !(message && message.offerId && removed[message.offerId]);
        });
        if (!chat.messages.some(function (message) { return message && message.type === 'buyer_request_offer'; })) {
          chat.messages = chat.messages.filter(function (message) {
            return !(message && message.type === 'system' && /Продавец ответил на запрос покупателя/.test(String(message.text || '')));
          });
        }
        if (chat.messages.length !== before) changed = true;
      });
    }
    return changed;
  }

  function myBuyerRequests() {
    return (state.buyerRequests || []).filter(function (r) { return r && r.buyerId === 'me'; })
      .sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
  }

  function activeBuyerRequestCount() {
    return myBuyerRequests().filter(function (r) {
      return ['moderation', 'published', 'offers'].indexOf(r.status) !== -1;
    }).length;
  }

  function buyerRequestCategory(id) {
    return CATEGORIES.filter(function (c) { return c.id === id; })[0] || CATEGORIES[CATEGORIES.length - 1];
  }

  function buyerRequestCategoryLabel(req) {
    if (!req) return 'Запрос';
    var cat = buyerRequestCategory(req.category);
    return cat.label + (req.subcategory && req.subcategory !== cat.label ? ' · ' + req.subcategory : '');
  }

  function buyerRequestSizeLabel(req) {
    if (!req) return '';
    if (req.footSize) return 'Размер ноги ' + req.footSize;
    if (req.size) return 'Размер ' + req.size;
    return '';
  }

  function buyerRequestRewardRub(req) {
    if (!req) return 0;
    var value = req.rewardRub != null ? req.rewardRub : req.budgetRub;
    return Math.max(0, Math.round(Number(value) || 0));
  }

  function buyerRequestWearDays(req) {
    if (!req) return 0;
    var value = Math.round(Number(req.wearDays));
    if (value >= 1 && value <= 7) return value;
    var legacy = { '24h': 1, '1-2': 2, '3-4': 4, '5+': 6 }[canonicalWear(req.wear)];
    return legacy || 0;
  }

  function buyerRequestWearText(req) {
    var days = buyerRequestWearDays(req);
    if (days) return days + ' ' + plural(days, ['день', 'дня', 'дней']);
    return wearLabel(req && req.wear);
  }

  function buyerRequestExtras(req) {
    if (!req) return [];
    var source = Array.isArray(req.extras) ? req.extras.slice() : [];
    if (!source.length && req.options && typeof req.options === 'object') {
      Object.keys(req.options).forEach(function (key) { if (req.options[key]) source.push(key); });
    }
    return source.filter(function (key, index) {
      return !!BUYER_REQUEST_EXTRA_LABELS[key] && source.indexOf(key) === index;
    });
  }

  function buyerRequestExtrasLabel(req) {
    return buyerRequestExtras(req).map(function (key) { return BUYER_REQUEST_EXTRA_LABELS[key]; }).join(' · ');
  }

  function buyerRequestScentText(req) {
    if (!req) return '';
    var label = scentLabel(req.scent);
    var note = String(req.scentNote || '').trim();
    return note ? label + ' · ' + note : label;
  }

  function buyerRequestCommissionRub(req) {
    if (!req) return 0;
    var stored = Number(req.commissionRub);
    if (isFinite(stored) && stored >= 0) return Math.round(stored);
    return Math.round(buyerRequestRewardRub(req) * BUYER_REQUEST_COMMISSION);
  }

  function buyerRequestSellerPayoutRub(req) {
    if (!req) return 0;
    var stored = Number(req.sellerPayoutRub);
    if (isFinite(stored) && stored >= 0) return Math.round(stored);
    return Math.max(0, buyerRequestRewardRub(req) - buyerRequestCommissionRub(req));
  }

  function buyerRequestDeliveryPayer(req) {
    return req && req.deliveryPayer === 'seller' ? 'seller' : 'buyer';
  }

  function buyerRequestDeliveryPayerLabel(req) {
    return BUYER_REQUEST_DELIVERY_PAYERS[buyerRequestDeliveryPayer(req)];
  }

  function buyerRequestStatusInfo(req) {
    var meta = BUYER_REQUEST_STATUS_META[(req && req.status) || 'published'] || BUYER_REQUEST_STATUS_META.published;
    return meta;
  }

  function buyerOfferStatusInfo(offer) {
    var key = (offer && offer.status) || 'sent';
    if (key === 'sent' && offer && offer.expiresAt && Number(offer.expiresAt) < Date.now()) key = 'expired';
    return BUYER_OFFER_STATUS_META[key] || BUYER_OFFER_STATUS_META.sent;
  }

  function buyerRequestStatusBadge(req) {
    var meta = buyerRequestStatusInfo(req);
    return '<span class="brq-status brq-status--' + meta.tone + '">' + icon(meta.icon, 11) + esc(meta.label) + '</span>';
  }

  function buyerOfferStatusBadge(offer) {
    var meta = buyerOfferStatusInfo(offer);
    return '<span class="brq-status brq-status--' + meta.tone + '">' + icon(meta.icon, 11) + esc(meta.label) + '</span>';
  }

  function buyerRequestIsOpen(req) {
    return !!req && ['published', 'offers'].indexOf(req.status) !== -1;
  }

  function buyerRequestLog(req, text) {
    if (!req) return;
    if (!Array.isArray(req.log)) req.log = [];
    req.log.push({ ts: Date.now(), text: String(text || '').slice(0, 180) });
    req.log = req.log.slice(-20);
  }

  function hasStreetLikeAddress(value) {
    var re = /([А-ЯЁ][а-яё-]{2,})\s+\d{1,3}(?=$|[\s,.;])/g;
    var allowed = /^(?:Размер|Комплект|Пара|Штук|Срок|Цена|Бюджет|Доставка|Сумма|Рост|Вес|Носка|Фото|Видео)$/i;
    var match;
    while ((match = re.exec(value))) {
      if (!allowed.test(match[1])) return true;
    }
    return false;
  }

  function requestContactProblem(text) {
    var value = String(text || '');
    if (!value) return '';
    var email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    var address = /(?:^|[\s,.])(?:ул\.?|улица|проспект|пр-т|переулок|пер\.?|бульвар|б-р|набережная|наб\.?|шоссе|ш\.?|площадь|пл\.?|дом|д\.|квартира|кв\.?|корпус|строение|стр\.?)\s*[А-ЯЁA-Z0-9]/i;
    var postal = /\b\d{6}\b/;
    if (DLP_REGEX.test(value) || email.test(value) || address.test(value) || postal.test(value) || hasStreetLikeAddress(value)) {
      return 'Уберите телефон, почту, ссылки и точный адрес. Покупатель показывает продавцам только город.';
    }
    return '';
  }

  function buyerOfferExpiryLabel(offer) {
    if (!offer || !offer.expiresAt) return '24 часа';
    return formatDate(offer.expiresAt);
  }

  function buyerRequestParamChips(req, withExtras) {
    if (!req) return '';
    var chips = [buyerRequestSizeLabel(req), buyerRequestWearText(req), scentLabel(req.scent)].filter(Boolean);
    if (withExtras) buyerRequestExtras(req).forEach(function (key) { chips.push(BUYER_REQUEST_EXTRA_LABELS[key]); });
    return chips.map(function (t) { return '<span class="brq-chip">' + esc(t) + '</span>'; }).join('');
  }

  function buyerRequestHistoryHtml(req) {
    var log = (req && req.log) || [];
    if (!log.length) return '';
    return '<details class="brq-history"><summary>История запроса <span>' + log.length + '</span></summary><div class="brq-history-list">' +
      log.slice().reverse().map(function (item) {
        return '<div class="brq-history-row"><time>' + esc(formatDate(item.ts)) + '</time><span>' + esc(item.text) + '</span></div>';
      }).join('') +
    '</div></details>';
  }

  function processBuyerRequestTimers() {
    var changed = false;
    var now = Date.now();
    (state.buyerRequests || []).forEach(function (req) {
      if (!req || typeof req !== 'object') return;
      if (!Array.isArray(req.log)) req.log = [];
      if (req.status === 'moderation' && now - Number(req.createdAt || now) >= 4500) {
        req.status = 'published';
        req.publishedAt = now;
        req.expiresAt = req.expiresAt || now + BUYER_REQUEST_DAYS * 24 * 3600 * 1000;
        buyerRequestLog(req, 'Запрос прошёл проверку и опубликован для продавцов');
        changed = true;
        if (req.buyerId !== 'me' && currentUserIsSeller()) {
          var matchingLot = state.lots.some(function (lot) { return lot && (lot.status || 'active') === 'active' && lot.category === req.category; });
          if (matchingLot) {
            pushNotification({
              type: 'buyer-request',
              title: 'Новый запрос в вашей категории',
              text: buyerRequestCategoryLabel(req) + ' · вознаграждение ' + rubles(buyerRequestRewardRub(req)) + (req.city ? ' · ' + req.city : '') + '. Можно предложить свой лот.',
              link: '#/requests'
            });
          }
        }
        if (req.buyerId === 'me' && !req.approvedNotified) {
          req.approvedNotified = true;
          pushNotification({
            type: 'buyer-request',
            title: 'Запрос одобрен',
            text: 'Продавцы видят запрос «' + buyerRequestCategoryLabel(req) + '» и могут прислать предложение.',
            link: '#/requests/' + req.id
          });
          req.demoOfferScheduled = true;
          setTimeout(function () { simulateSellerOfferForRequest(req.id); }, 5200);
        }
      }
      if (req.status === 'published' && req.buyerId === 'me' && !req.demoOfferScheduled && now - Number(req.publishedAt || req.createdAt || now) > 15000 && !offersForRequest(req.id).length) {
        req.demoOfferScheduled = true;
        setTimeout(function () { simulateSellerOfferForRequest(req.id); }, 1200);
      }
      if (['published', 'offers'].indexOf(req.status) !== -1 && req.expiresAt && now > Number(req.expiresAt)) {
        req.status = 'expired';
        req.expiredAt = now;
        buyerRequestLog(req, 'Срок запроса истёк');
        changed = true;
        if (req.buyerId === 'me' && !req.expiredNotified) {
          req.expiredNotified = true;
          pushNotification({
            type: 'buyer-request',
            title: 'Запрос истёк',
            text: 'Можно создать новый запрос — продавцы снова увидят его после проверки.',
            link: '#/requests'
          });
        }
      }
    });
    (state.buyerOffers || []).forEach(function (offer) {
      if (!offer || typeof offer !== 'object') return;
      if (offer.status === 'sent' && offer.expiresAt && now < Number(offer.expiresAt) && Number(offer.expiresAt) - now < 6 * 3600 * 1000 && !offer.expiringNotified) {
        offer.expiringNotified = true;
        var expReq = buyerRequestById(offer.requestId);
        if (expReq && expReq.buyerId === 'me') {
          pushNotification({
            type: 'buyer-request',
            title: 'Предложение скоро истечёт',
            text: 'По запросу «' + buyerRequestCategoryLabel(expReq) + '» осталось меньше 6 часов, чтобы принять предложение.',
            link: '#/requests/' + expReq.id
          });
          changed = true;
        }
      }
      if (offer.status === 'sent' && offer.expiresAt && now > Number(offer.expiresAt)) {
        offer.status = 'expired';
        offer.expiredAt = now;
        changed = true;
        var req = buyerRequestById(offer.requestId);
        if (req) {
          buyerRequestLog(req, 'Предложение по лоту «' + offer.lotTitle + '» истекло');
          var hasSent = offersForRequest(req.id).some(function (o) { return o.status === 'sent'; });
          if (req.status === 'offers' && !hasSent) req.status = 'published';
          if (req.buyerId === 'me') {
            pushNotification({
              type: 'buyer-request',
              title: 'Предложение истекло',
              text: 'Срок предложения по запросу «' + buyerRequestCategoryLabel(req) + '» закончился.',
              link: '#/requests/' + req.id
            });
          } else if (offer.sellerId === 'me') {
            pushNotification({
              type: 'buyer-request',
              title: 'Ваше предложение истекло',
              text: 'Запрос «' + buyerRequestCategoryLabel(req) + '» снова открыт. Можно отправить новое предложение.',
              link: '#/requests'
            });
          }
        }
      }
    });
    if (changed) saveState();
    return changed;
  }

  function simulateSellerOfferForRequest(requestId) {
    var req = buyerRequestById(requestId);
    if (!req || !state.showDemo) return null;
    if (offersForRequest(req.id).length) return null;
    if (!buyerRequestIsOpen(req)) return null;
    var candidates = allLots().filter(function (lot) {
      return lot && lot.sellerId !== 'me' && !lotIsUnavailable(lot) && (lot.status || 'active') === 'active' && lot.category === req.category;
    });
    if (!candidates.length) return null;
    candidates.sort(function (a, b) {
      var ar = Math.abs(Math.round(a.price * RUB_RATE) - req.budgetRub);
      var br = Math.abs(Math.round(b.price * RUB_RATE) - req.budgetRub);
      return ar - br;
    });
    var lot = candidates[0];
    var seller = sellerForLot(lot);
    if (!seller) return null;
    var itemRub = Math.round((Number(lot.price) || 0) * RUB_RATE);
    var service = req.service || 'cdek';
    var deliveryRub = service === 'cdek' ? 390 : service === 'ozon' ? 350 : service === '5post' ? 290 : service === 'russianpost' ? 320 : 330;
    var now = Date.now();
    var offer = {
      id: uid('bro'),
      requestId: req.id,
      sellerId: seller.id,
      sellerName: seller.name,
      lotId: lot.id,
      lotTitle: lot.title,
      lotImage: lotImages(lot)[0],
      itemRub: itemRub,
      deliveryRub: deliveryRub,
      totalRub: itemRub + deliveryRub,
      service: service,
      pickupPoint: req.pickupPoint || '',
      createdAt: now,
      expiresAt: now + 24 * 3600 * 1000,
      status: 'sent',
      note: 'Подобрал лот под описание запроса.'
    };
    state.buyerOffers.unshift(offer);
    req.status = 'offers';
    buyerRequestLog(req, 'Продавец ' + seller.name + ' прислал предложение');
    var chat = ensureChat(seller.id, lot.id);
    if (chat) {
      chat.requestId = req.id;
      var ts = nextChatTs(chat);
      chat.messages.push({ id: uid('msg'), type: 'buyer_request_offer', from: 'seller', offerId: offer.id, ts: ts });
      chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Продавец ответил на запрос покупателя. Проверьте цену, доставку и срок действия предложения.', ts: ts + 1000 });
      chat.updatedAt = ts + 1000;
      chat.unread = 0;
      offer.chatId = chat.id;
    }
    pushNotification({
      type: 'buyer-request',
      title: 'Продавец прислал предложение по твоему запросу',
      text: lot.title + ' · Итого ' + rubles(offer.totalRub) + '. Предложение действует 24 часа.',
      link: chat ? '#/messages/' + chat.id : '#/requests/' + req.id
    });
    saveState();
    updateHeader();
    if (['requests', 'messages'].indexOf(currentRoute.name) !== -1) render();
    return offer;
  }

  function createOrderFromBuyerOffer(offer) {
    var req = buyerRequestById(offer.requestId);
    var lot = getLotById(offer.lotId);
    if (!req || !offer) return null;
    var seller = SELLERS[offer.sellerId] || (lot ? sellerForLot(lot) : null) || { id: offer.sellerId, name: offer.sellerName || 'Продавец', avatar: null };
    var now = Date.now();
    var orderId = nextOrderId();
    var itemUsdt = round2(offer.itemRub / RUB_RATE);
    var order = {
      id: orderId,
      createdAt: now,
      status: 'escrow',
      paymentPending: true,
      requestId: req.id,
      offerId: offer.id,
      items: [{
        lotId: offer.lotId,
        title: offer.lotTitle,
        image: offer.lotImage || (lot ? lotImages(lot)[0] : placeholderImage()),
        basePrice: itemUsdt,
        price: itemUsdt,
        qty: 1,
        options: { wear: canonicalWear(lot && lot.wear) },
        wear: lot ? lot.wear : '',
        seller: { id: seller.id, name: seller.name, avatar: seller.avatar },
        sellerGrossRub: offer.itemRub,
        sellerCommissionRub: round2(offer.itemRub * PLATFORM_FEE),
        sellerNetRub: round2(offer.itemRub * (1 - PLATFORM_FEE))
      }],
      total: round2(offer.totalRub / RUB_RATE),
      itemTotalRub: offer.itemRub,
      deliveryCostRub: offer.deliveryPayer === 'seller' ? 0 : offer.deliveryRub,
      totalRub: offer.totalRub,
      paymentStatus: 'pending',
      commissionRate: PLATFORM_FEE,
      sellerExpensesRub: offer.deliveryPayer === 'seller' ? Number(offer.deliveryRub) || 0 : 0,
      delivery: {
        provider: deliveryServiceLabel(offer.service),
        tracking: '',
        point: offer.pickupPoint || 'Пункт выдачи уточняется',
        address: req.city,
        hours: '',
        payer: offer.deliveryPayer === 'seller' ? 'seller' : 'buyer',
        costRub: offer.deliveryPayer === 'seller' ? 0 : offer.deliveryRub
      },
      deadline: now + 48 * 3600 * 1000,
      timeline: { frozenAt: now, shippedAt: null, pickupAt: null },
      buyerConfirmed: false
    };
    state.orders.unshift(order);
    offer.status = 'accepted';
    offer.acceptedAt = now;
    offer.orderId = order.id;
    req.status = 'ordered';
    req.orderedAt = now;
    req.orderId = order.id;
    offersForRequest(req.id).forEach(function (other) {
      if (other.id !== offer.id && other.status === 'sent') {
        other.status = 'declined';
        other.declinedAt = now;
        other.declineReason = 'request_closed';
      }
    });
    buyerRequestLog(req, 'Покупатель принял предложение ' + rubles(offer.totalRub) + '. Заказ №' + order.id);
    if (lot) {
      lot.reserved = true;
      lot.reservedFor = order.id;
      lot.reservedAt = now;
      var ownLot = state.lots.filter(function (l) { return l.id === lot.id; })[0];
      if (ownLot) { ownLot.reserved = true; ownLot.reservedFor = order.id; ownLot.reservedAt = now; }
    }
    var chat = offer.chatId ? chatById(offer.chatId) : ensureChat(seller.id, offer.lotId);
    if (chat) {
      chat.orderId = order.id;
      chat.lotId = offer.lotId;
      var ts = nextChatTs(chat);
      chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Покупатель принял предложение. Заказ №' + order.id + ' создан: товар ' + rubles(offer.itemRub) + (offer.deliveryPayer === 'seller' ? ', доставка за счёт продавца' : ', доставка ' + rubles(offer.deliveryRub)) + ', итого ' + rubles(offer.totalRub) + '.', ts: ts });
      chat.updatedAt = ts;
      chat.unread = 0;
    }
    pushNotification({
      type: 'order',
      ownerId: String(seller.id),
      title: 'Покупатель принял предложение',
      text: 'Заказ №' + order.id + ' · ' + rubles(offer.totalRub) + '. Цена товара и доставки зафиксирована.',
      link: '#/order/' + order.id
    });
    pushNotification({
      type: 'buyer-request',
      title: 'Предложение принято',
      text: 'Заказ №' + order.id + ' создан. Цена товара и доставки зафиксирована.',
      link: '#/order/' + order.id
    });
    saveState();
    return order;
  }

  function buyerRequestEntryHtml() {
    if (!isAuthenticated() || currentUserIsSeller()) return '';
    return '<section class="request-entry" aria-labelledby="requestEntryTitle">' +
      '<div class="request-entry-orbit" aria-hidden="true"></div>' +
      '<div class="request-entry-icon">' + icon('search', 22) + '</div>' +
      '<div class="request-entry-copy">' +
        '<span class="request-entry-kicker">Запрос покупателя</span>' +
        '<h2 id="requestEntryTitle">Не нашли подходящий лот?</h2>' +
        '<p>Создайте запрос — продавцы смогут предложить подходящий вариант.</p>' +
      '</div>' +
      '<div class="request-entry-actions">' +
        '<button type="button" class="btn btn-primary" data-action="open-buyer-request">' + icon('plus', 15) + 'Создать запрос</button>' +
        '<a class="request-entry-link" href="#/requests">Мои запросы ' + icon('arrowRight', 13) + '</a>' +
      '</div>' +
    '</section>';
  }

  function buyerRequestCardHtml(req, opts) {
    opts = opts || {};
    if (!req) return '';
    var own = req.buyerId === 'me';
    var offers = offersForRequest(req.id);
    var sentOffers = offers.filter(function (o) { return o.status === 'sent'; });
    var myOffer = offers.filter(function (o) { return o.sellerId === 'me'; })[0];
    var open = buyerRequestIsOpen(req);
    var meta = buyerRequestStatusInfo(req);
    var actions = '';
    if (own) {
      actions = '<a class="btn btn-secondary" href="#/requests/' + encodeURIComponent(req.id) + '">Открыть запрос ' + icon('arrowRight', 13) + '</a>' +
        (open ? '<button type="button" class="btn btn-ghost" data-action="open-close-buyer-request" data-request="' + esc(req.id) + '">Закрыть</button>' : '');
    } else if (open) {
      if (myOffer) {
        actions = '<span class="brq-my-offer">' + buyerOfferStatusBadge(myOffer) + '<strong>' + rubles(myOffer.totalRub) + '</strong></span>' +
          (myOffer.status === 'sent' ? '<button type="button" class="btn btn-ghost" data-action="withdraw-buyer-offer" data-offer="' + esc(myOffer.id) + '">Отозвать</button>' : '');
      } else {
        actions = '<button type="button" class="btn btn-primary" data-action="open-buyer-offer" data-request="' + esc(req.id) + '">' + icon('plus', 14) + 'Предложить лот</button>';
      }
    }
    var statusNote = '';
    if (req.status === 'moderation') statusNote = 'Проверяем запрос перед публикацией. Продавцы пока его не видят.';
    if (req.status === 'ordered') statusNote = 'Покупатель выбрал предложение и оформил заказ. Запрос закрыт.';
    if (req.status === 'closed') statusNote = 'Покупатель закрыл запрос. Новые предложения не принимаются.';
    if (req.status === 'expired') statusNote = 'Срок запроса истёк. Покупатель может создать новый.';
    if (req.status === 'rejected') statusNote = 'Запрос отклонён модератором. Причина будет видна покупателю в карточке.';
    var locationHtml = '';
    if (req.city) locationHtml += icon('mapPin', 12) + '<span>' + esc(req.city) + '</span>';
    if (!own && req.buyerName) locationHtml += (req.city ? '<span class="brq-dot">·</span>' : '') + '<span>Покупатель ' + esc(req.buyerName) + '</span>';
    if (locationHtml) locationHtml = '<div class="brq-buyer-line">' + locationHtml + '</div>';
    var serviceMeta = req.service ? '<span>' + icon('truck', 13) + esc(deliveryServiceLabel(req.service)) + '</span>' : '';
    return '<article class="brq-card is-' + meta.tone + '" data-request-card="' + esc(req.id) + '">' +
      '<div class="brq-card-head">' +
        '<div class="brq-kicker">' + icon('user', 14) + '<span>' + (own ? 'Мой запрос' : 'Запрос покупателя') + '</span></div>' +
        buyerRequestStatusBadge(req) +
      '</div>' +
      '<div class="brq-title-row"><h2>' + esc(buyerRequestCategoryLabel(req)) + '</h2><strong class="brq-budget"><span>вознаграждение</span>' + rubles(buyerRequestRewardRub(req)) + '</strong></div>' +
      locationHtml +
      (buyerRequestParamChips(req, true) ? '<div class="brq-chips">' + buyerRequestParamChips(req, true) + '</div>' : '') +
      ((req.comment || req.scentNote) ? '<p class="brq-comment">«' + esc(req.comment || req.scentNote) + '»</p>' : '') +
      '<div class="brq-meta">' +
        serviceMeta +
        '<span>' + icon('creditCard', 13) + esc(buyerRequestDeliveryPayerLabel(req)) + '</span>' +
        (req.pickupPoint ? '<span>' + icon('mapPin', 13) + esc(req.pickupPoint) + '</span>' : '') +
        '<span>' + icon('clock', 13) + 'до ' + esc(formatDateShort(req.expiresAt)) + '</span>' +
      '</div>' +
      (own && offers.length ? '<div class="brq-offers-note">' + icon('message', 14) + '<strong>' + offers.length + '</strong> ' + plural(offers.length, ['предложение', 'предложения', 'предложений']) + (sentOffers.length ? ' · активных: ' + sentOffers.length : '') + '</div>' : '') +
      (statusNote ? '<div class="brq-note">' + icon(meta.icon, 13) + '<span>' + esc(statusNote) + '</span></div>' : '') +
      (actions ? '<div class="brq-actions">' + actions + '</div>' : '') +
    '</article>';
  }

  function buyerOfferCardHtml(offer, opts) {
    opts = opts || {};
    if (!offer) return '';
    var req = buyerRequestById(offer.requestId);
    var meta = buyerOfferStatusInfo(offer);
    var canBuyer = req && req.buyerId === 'me' && !opts.sellerView;
    var isSeller = offer.sellerId === 'me';
    var requestClosed = req && ['ordered', 'closed', 'expired', 'rejected'].indexOf(req.status) !== -1;
    var canAct = meta.tone === 'sent' && !requestClosed;
    var actions = '';
    if (canBuyer && canAct) {
      actions = '<button type="button" class="btn btn-primary" data-action="accept-buyer-offer" data-offer="' + esc(offer.id) + '">' + icon('check', 14) + 'Принять предложение</button>' +
        '<button type="button" class="btn btn-secondary" data-action="decline-buyer-offer" data-offer="' + esc(offer.id) + '">Отказаться</button>' +
        '<button type="button" class="btn btn-ghost" data-action="ask-buyer-offer" data-offer="' + esc(offer.id) + '">' + icon('message', 14) + 'Задать вопрос</button>';
    } else if (isSeller && meta.tone === 'sent') {
      actions = '<button type="button" class="btn btn-ghost" data-action="withdraw-buyer-offer" data-offer="' + esc(offer.id) + '">Отозвать предложение</button>';
    }
    if (offer.status === 'accepted' && offer.orderId) {
      actions = '<a class="btn btn-primary" href="#/order/' + encodeURIComponent(offer.orderId) + '">Открыть заказ №' + esc(offer.orderId) + ' ' + icon('arrowRight', 13) + '</a>' + actions;
    }
    if (offer.chatId) actions += '<a class="btn btn-ghost" href="#/messages/' + encodeURIComponent(offer.chatId) + '">' + icon('message', 13) + 'Чат с продавцом</a>';
    var method = deliveryServiceLabel(offer.service) + (offer.pickupPoint ? ' · ' + offer.pickupPoint : ' · пункт уточняется');
    var lineCopy = offer.status === 'declined'
      ? (offer.declineReason === 'request_closed' ? 'Запрос закрыт: покупатель выбрал другое предложение.' : 'Покупатель отказался от этого предложения.')
      : offer.status === 'expired' ? 'Срок действия предложения истёк.'
      : offer.status === 'withdrawn' ? 'Продавец отозвал предложение.'
      : '';
    return '<article class="brq-offer' + (opts.chat ? ' is-chat' : '') + '" data-offer-card="' + esc(offer.id) + '">' +
      '<div class="brq-offer-head">' +
        '<div class="brq-kicker">' + icon('tag', 14) + '<span>Предложение продавца</span></div>' +
        buyerOfferStatusBadge(offer) +
      '</div>' +
      '<a class="brq-offer-lot" href="#/product/' + encodeURIComponent(offer.lotId) + '">' + esc(offer.lotTitle) + '</a>' +
      '<div class="brq-offer-seller">' + icon('hanger', 12) + esc(offer.sellerName || 'Продавец') + (offer.note ? '<span>· ' + esc(offer.note) + '</span>' : '') + '</div>' +
      '<div class="brq-offer-lines">' +
        '<div class="brq-line"><span>Товар</span><strong>' + rubles(offer.itemRub) + '</strong></div>' +
        '<div class="brq-line"><span>Доставка' + (offer.deliveryPayer === 'seller' ? ' · оплачивает продавец' : '') + '</span><strong>' + rubles(offer.deliveryRub) + '</strong></div>' +
        '<div class="brq-line is-total"><span>Итого для покупателя</span><strong>' + rubles(offer.totalRub) + '</strong></div>' +
      '</div>' +
      '<div class="brq-offer-method"><span>Служба и пункт выдачи</span><strong>' + esc(method) + '</strong></div>' +
      (meta.tone === 'sent' ? '<div class="brq-offer-expiry">' + icon('clock', 12) + 'Действительно до ' + esc(buyerOfferExpiryLabel(offer)) + '</div>' : '') +
      (lineCopy ? '<div class="brq-offer-state">' + esc(lineCopy) + '</div>' : '') +
      (actions ? '<div class="brq-offer-actions">' + actions + '</div>' : '') +
      (opts.chat ? '<div class="brq-offer-time">' + esc(formatTimeHM(offer.createdAt)) + '</div>' : '') +
    '</article>';
  }

  function buyerOfferMessageHtml(msg) {
    var offer = buyerOfferById(msg.offerId);
    if (!offer) {
      return '<div class="system-row"><div class="system-card"><span class="system-icon">' + icon('alert', 12) + '</span><div>Предложение по запросу больше недоступно.<span class="system-time">' + formatTimeHM(msg.ts) + '</span></div></div></div>';
    }
    return '<div class="brq-message-row">' + buyerOfferCardHtml(offer, { chat: true }) + '</div>';
  }

  function buyerRequestsTabsHtml() {
    var seller = currentUserIsSeller();
    if (buyerRequestsTab === 'seller' && !seller) buyerRequestsTab = 'buyer';
    var mine = myBuyerRequests();
    var published = (state.buyerRequests || []).filter(function (r) { return r && r.buyerId !== 'me' && ['published', 'offers'].indexOf(r.status) !== -1; });
    return '<div class="brq-tabs" role="tablist" aria-label="Запросы">' +
      '<button type="button" class="brq-tab' + (buyerRequestsTab === 'buyer' ? ' is-active' : '') + '" data-action="request-tab" data-tab="buyer" role="tab" aria-selected="' + (buyerRequestsTab === 'buyer') + '">Мои запросы<span>' + mine.length + '</span></button>' +
      (seller ? '<button type="button" class="brq-tab' + (buyerRequestsTab === 'seller' ? ' is-active' : '') + '" data-action="request-tab" data-tab="seller" role="tab" aria-selected="' + (buyerRequestsTab === 'seller') + '">Запросы покупателей<span>' + published.length + '</span></button>' : '') +
    '</div>';
  }

  function buyerRequestDetailHtml(req) {
    var offers = offersForRequest(req.id);
    var sent = offers.filter(function (o) { return o.status === 'sent'; });
    var open = buyerRequestIsOpen(req);
    var status = buyerRequestStatusInfo(req);
    var orders = req.orderId ? state.orders.filter(function (o) { return String(o.id) === String(req.orderId); })[0] : null;
    var offersHtml = offers.length
      ? offers.map(function (offer) { return buyerOfferCardHtml(offer, { sellerView: false }); }).join('')
      : '<div class="brq-empty-offers">' + icon('message', 24) + '<strong>Пока нет предложений</strong><p>Как только продавец ответит, предложение появится здесь и в чате. Мы пришлём уведомление.</p></div>';
    var modNote = req.status === 'moderation' ? '<div class="brq-review-note">' + icon('clock', 16) + '<div><strong>Запрос на проверке</strong><span>Проверяем текст и параметры. Пока запрос не видят продавцы. Это демо-проверка, она занимает несколько секунд.</span><button type="button" class="brq-demo-action" data-action="demo-reject-buyer-request" data-request="' + esc(req.id) + '">Демо-модерация: отклонить</button></div></div>' : '';
    var orderNote = orders ? '<a class="brq-order-link" href="#/order/' + encodeURIComponent(orders.id) + '">' + icon('package', 16) + '<div><strong>Заказ №' + esc(orders.id) + ' оформлен</strong><span>Цена товара и доставки зафиксирована. Открыть заказ ' + icon('arrowRight', 12) + '</span></div></a>' : '';
    return '<div class="brq-detail">' +
      '<a class="brq-back" href="#/requests">' + icon('arrowLeft', 14) + 'Все запросы</a>' +
      '<div class="brq-detail-head">' +
        '<div><span class="brq-kicker">' + icon('user', 14) + '<span>Мой запрос</span></span><h1>' + esc(buyerRequestCategoryLabel(req)) + '</h1><p class="page-subtitle">Создан ' + esc(formatDate(req.createdAt)) + ' · действует до ' + esc(formatDate(req.expiresAt)) + '</p></div>' +
        buyerRequestStatusBadge(req) +
      '</div>' +
      modNote + orderNote +
      '<div class="brq-detail-grid">' +
        '<div class="brq-detail-card"><span>Вознаграждение продавцу</span><strong>' + rubles(buyerRequestRewardRub(req)) + '</strong><small>10% комиссии — ' + rubles(buyerRequestCommissionRub(req)) + ' · продавцу ' + rubles(buyerRequestSellerPayoutRub(req)) + '</small></div>' +
        (req.city ? '<div class="brq-detail-card"><span>Город получения</span><strong>' + esc(req.city) + '</strong><small>точный адрес не публикуется</small></div>' : '') +
        '<div class="brq-detail-card"><span>Предложений</span><strong>' + offers.length + '</strong><small>активных: ' + sent.length + '</small></div>' +
      '</div>' +
      '<div class="brq-detail-panel">' +
        '<div class="brq-detail-row"><span>Параметры</span><div>' + (buyerRequestParamChips(req) || '<em>Не указаны</em>') + '</div></div>' +
        '<div class="brq-detail-row"><span>Опции</span><div>' + (buyerRequestExtrasLabel(req) || '<em>Не выбраны</em>') + '</div></div>' +
        (req.scentNote ? '<div class="brq-detail-row"><span>Аромат вручную</span><div>' + esc(req.scentNote) + '</div></div>' : '') +
        '<div class="brq-detail-row"><span>Доставка</span><div>' + (req.service ? '<span>' + esc(deliveryServiceLabel(req.service)) + (req.pickupPoint ? ' · ' + esc(req.pickupPoint) : '') + '</span>' : '') + '<span>' + esc(buyerRequestDeliveryPayerLabel(req)) + '</span></div></div>' +
        (req.comment ? '<div class="brq-detail-row is-comment"><span>Комментарий</span><p>' + esc(req.comment) + '</p></div>' : '') +
      '</div>' +
      '<div class="brq-section-head"><h2>Предложения продавцов</h2><span>' + offers.length + '</span></div>' +
      '<div class="brq-offer-list">' + offersHtml + '</div>' +
      buyerRequestHistoryHtml(req) +
      (open ? '<div class="brq-detail-actions"><button type="button" class="btn btn-ghost" data-action="open-close-buyer-request" data-request="' + esc(req.id) + '">Закрыть запрос</button></div>' : '') +
      (req.status === 'closed' ? '<div class="brq-note is-closed">' + icon('x', 14) + '<span>Запрос закрыт покупателем. Предложения больше не принимаются.</span></div>' : '') +
      (req.status === 'expired' ? '<div class="brq-note is-expired">' + icon('clock', 14) + '<span>Срок запроса истёк. Создайте новый запрос, чтобы продавцы снова увидели его.</span><button type="button" class="btn btn-secondary" data-action="open-buyer-request">Создать запрос</button></div>' : '') +
      (req.status === 'rejected' ? '<div class="brq-note is-rejected">' + icon('alert', 14) + '<span>Запрос отклонён модератором: контакты, ссылки и точный адрес указывать нельзя. Проверьте формулировку и создайте новый запрос.</span><button type="button" class="btn btn-secondary" data-action="open-buyer-request">Создать новый запрос</button></div>' : '') +
    '</div>';
  }

  function buyerRequestsBuyerTabHtml() {
    var list = myBuyerRequests();
    var allOffers = 0;
    list.forEach(function (r) { allOffers += offersForRequest(r.id).length; });
    var ordered = list.filter(function (r) { return r.status === 'ordered'; }).length;
    var listHtml = list.length
      ? '<div class="brq-list">' + list.map(function (req) { return buyerRequestCardHtml(req, { own: true }); }).join('') + '</div>'
      : '<div class="empty-state compact brq-empty"><div class="empty-orbit">' + icon('search', 26) + '</div><h2 class="empty-title">Запросов пока нет</h2><p class="empty-text">Создайте запрос, если не нашли подходящий лот. Продавцы увидят его после проверки и смогут прислать предложение.</p><div class="empty-actions"><button type="button" class="btn btn-primary" data-action="open-buyer-request">' + icon('plus', 15) + 'Создать запрос</button><a class="btn btn-secondary" href="#/catalog">В каталог</a></div></div>';
    return '<div class="brq-overview">' +
      '<div class="brq-head"><div><span class="brq-eyebrow">Личный выбор</span><h1>Мои запросы</h1><p class="page-subtitle">Скажите, что ищете — продавцы предложат подходящий лот.</p></div><button type="button" class="btn btn-primary" data-action="open-buyer-request">' + icon('plus', 15) + 'Создать запрос</button></div>' +
      '<div class="brq-stats">' +
        '<div class="brq-stat"><span>Активных</span><strong>' + activeBuyerRequestCount() + '</strong></div>' +
        '<div class="brq-stat"><span>Предложений</span><strong>' + allOffers + '</strong></div>' +
        '<div class="brq-stat"><span>Оформлено</span><strong>' + ordered + '</strong></div>' +
      '</div>' +
      listHtml +
    '</div>';
  }

  function brqFilterSelectHtml(key, value, options) {
    var current = options.filter(function (option) { return String(option.value) === String(value || ''); })[0] || options[0];
    return '<div class="brq-filter-field"><span>' + (key === 'category' ? 'Категория' : 'Размер') + '</span>' +
      '<div class="brq-select brq-filter-select" data-request-filter="' + esc(key) + '" data-value="' + esc(current.value) + '">' +
        '<button type="button" class="brq-select-btn" data-request-filter-trigger aria-haspopup="listbox" aria-expanded="false">' +
          '<span class="brq-select-value">' + esc(current.label) + '</span>' + icon('chevronDown', 15) +
        '</button>' +
        '<div class="brq-select-menu" role="listbox">' +
          options.map(function (option) {
            var selected = String(option.value) === String(current.value);
            return '<button type="button" role="option" class="brq-select-option' + (selected ? ' is-selected' : '') + '" data-request-filter-value="' + esc(option.value) + '" aria-selected="' + selected + '">' + esc(option.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div></div>';
  }

  function buyerRequestsSellerTabHtml() {
    if (!currentUserIsSeller()) {
      return '<div class="empty-state compact"><div class="empty-orbit">' + icon('store', 26) + '</div><h2 class="empty-title">Раздел для продавцов</h2><p class="empty-text">Запросы покупателей доступны продавцам с опубликованными лотами.</p><div class="empty-actions"><button type="button" class="btn btn-primary" data-action="open-publish">Стать продавцом</button></div></div>';
    }
    var published = (state.buyerRequests || []).filter(function (r) {
      return r && r.buyerId !== 'me' && ['published', 'offers'].indexOf(r.status) !== -1;
    });
    var f = buyerRequestFilters;
    var filtered = published.filter(function (r) {
      if (f.category && r.category !== f.category) return false;
      if (f.size && r.size !== f.size && r.footSize !== f.size) return false;
      return true;
    });
    var hasFilters = !!(f.category || f.size);
    var categoryOptions = [{ value: '', label: 'Все категории' }].concat(CATEGORIES.map(function (c) {
      return { value: c.id, label: c.label };
    }));
    var sizeOptions = [{ value: '', label: 'Любой размер' }].concat(PUBLISH_SIZES.map(function (sz) {
      return { value: sz, label: sz };
    }));
    var cards = filtered.length
      ? '<div class="brq-list">' + filtered.map(function (req) { return buyerRequestCardHtml(req, { seller: true }); }).join('') + '</div>'
      : '<div class="empty-state compact brq-empty"><div class="empty-orbit">' + icon('search', 26) + '</div><h2 class="empty-title">Подходящих запросов нет</h2><p class="empty-text">Попробуйте изменить фильтры. Новые запросы появляются после проверки.</p>' + (hasFilters ? '<div class="empty-actions"><button type="button" class="btn btn-secondary" data-action="request-filter-reset">Сбросить фильтры</button></div>' : '') + '</div>';
    return '<div class="brq-overview brq-seller-board">' +
      '<div class="brq-head"><div><span class="brq-eyebrow">Для продавцов</span><h1>Запросы покупателей</h1><p class="page-subtitle">Только опубликованные запросы. Покупатель показывает параметры и вознаграждение — без адреса и контактов.</p></div></div>' +
      '<div class="brq-privacy"><span class="brq-privacy-icon">' + icon('lock', 16) + '</span><div><strong>Приватность покупателя</strong><span>Точный адрес, телефон и почта не публикуются. Общение и уточнения — внутри платформы.</span></div></div>' +
      '<div class="brq-filters">' +
        brqFilterSelectHtml('category', f.category, categoryOptions) +
        brqFilterSelectHtml('size', f.size, sizeOptions) +
        '<button type="button" class="brq-filter-reset' + (hasFilters ? ' is-visible' : '') + '" data-action="request-filter-reset">Сбросить</button>' +
      '</div>' +
      '<div class="brq-found">' + (filtered.length ? 'Найдено: ' + filtered.length + ' ' + plural(filtered.length, ['запрос', 'запроса', 'запросов']) : 'Ничего не найдено') + '</div>' +
      cards +
    '</div>';
  }

  function renderBuyerRequestsPage(id) {
    processBuyerRequestTimers();
    if (id) {
      var req = buyerRequestById(id);
      if (!req || req.buyerId !== 'me') {
        return '<div class="requests-page"><div class="brq-main"><div class="empty-state compact"><div class="empty-orbit">' + icon('search', 26) + '</div><h2 class="empty-title">Запрос не найден</h2><p class="empty-text">Возможно, запрос закрыт или создан в другом аккаунте.</p><div class="empty-actions"><a class="btn btn-primary" href="#/requests">К моим запросам</a></div></div></div></div>';
      }
      return '<div class="requests-page"><div class="brq-main">' + buyerRequestDetailHtml(req) + '</div></div>';
    }
    return '<div class="requests-page"><div class="brq-main">' + buyerRequestsTabsHtml() + (buyerRequestsTab === 'seller' ? buyerRequestsSellerTabHtml() : buyerRequestsBuyerTabHtml()) + '</div></div>';
  }

  function brqWizardSelectHtml(name, value, options) {
    var selected = options.filter(function (option) { return String(option.value) === String(value); })[0] || options[0] || { value: '', label: '—' };
    return '<div class="brq-select" data-brq-select="' + name + '" data-value="' + esc(selected.value) + '">' +
      '<button type="button" class="brq-select-btn" aria-haspopup="listbox" aria-expanded="false">' +
        '<span class="brq-select-value">' + esc(selected.label) + '</span>' + icon('chevronDown', 15) +
      '</button>' +
      '<div class="brq-select-menu" role="listbox">' +
        options.map(function (option) {
          return '<button type="button" role="option" class="brq-select-option' + (String(option.value) === String(selected.value) ? ' is-selected' : '') + '" data-brq-value="' + esc(option.value) + '" aria-selected="' + (String(option.value) === String(selected.value)) + '">' + esc(option.label) + '</button>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function brqWearIdFromDays(days) {
    var value = Math.max(1, Math.min(7, Math.round(Number(days) || 1)));
    if (value <= 1) return '24h';
    if (value <= 2) return '1-2';
    if (value <= 4) return '3-4';
    return '5+';
  }

  function brqDraftValidationIssue(draft, step) {
    if (!draft) return 'Заполните запрос';
    var foot = draft.category === 'stockings' || draft.category === 'socks';
    if (step === 1) {
      var size = foot ? draft.footSize : draft.size;
      if (!size && !draft.sizeChosen) return foot ? 'Выберите размер ноги или «Не важно»' : 'Выберите размер или «Не важно»';
    }
    if (step === 3) {
      var note = String(draft.scentNote || '').trim();
      if (note.length > 250) return 'Описание аромата: не больше 250 символов';
      var noteProblem = requestContactProblem(note);
      if (noteProblem) return noteProblem;
    }
    if (step === 4) {
      var reward = Math.round(Number(draft.rewardRub));
      if (!reward || reward < BUYER_REQUEST_REWARD_MIN || reward > BUYER_REQUEST_REWARD_MAX) {
        return 'Вознаграждение: от 1 000 до 99 000 ₽';
      }
    }
    return '';
  }

  function openBuyerRequestModal() {
    if (guardAuth({ type: 'buyer-request', href: location.hash || '#/catalog' }, 'Войдите, чтобы создать запрос покупателя.')) return;
    /* Warm every category image before the first switch so the media panel
       never flashes a dark rectangle while a new photo is downloaded. */
    preloadBrqCategoryImages();
    var draft = {
      category: 'panties',
      subcategory: buyerRequestCategory('panties').subs[0],
      size: '',
      footSize: '',
      sizeChosen: false,
      extras: [],
      wearDays: 3,
      scent: 'natural',
      scentNote: '',
      rewardRub: 5000,
      deliveryPayer: 'buyer'
    };
    var currentStep = 0;
    var stepError = '';
    var wizardTimer = 0;
    var categoryOptions = CATEGORIES.map(function (c) { return { value: c.id, label: c.label }; });

    function isFootCategory() {
      return draft.category === 'stockings' || draft.category === 'socks';
    }

    function sizeValue() {
      return isFootCategory() ? draft.footSize : draft.size;
    }

    function stepMediaCandidates(step) {
      var sources = [];
      if (currentStep === 0) {
        if (draft.category === 'panties') sources = (PANTY_TYPE_IMAGES[draft.subcategory] || []).slice();
        if (!sources.length) sources = (BRQ_CATEGORY_IMAGES[draft.category] || []).slice();
      }
      if (!sources.length) sources = [(step && step.image) || BRQ_WIZARD_FALLBACK_IMAGE];
      if (sources.indexOf(BRQ_WIZARD_FALLBACK_IMAGE) === -1) sources.push(BRQ_WIZARD_FALLBACK_IMAGE);
      return sources;
    }

    function stepMediaSrc(step) {
      return stepMediaCandidates(step)[0];
    }

    function bindStepMediaFallback() {
      var img = document.querySelector('#brqWizard .brq-step-media img');
      if (!img) return;
      img.onerror = function () {
        var sources = stepMediaCandidates(BRQ_WIZARD_STEPS[currentStep]);
        var index = sources.indexOf(this.getAttribute('src'));
        var next = index === -1 ? sources[1] : sources[index + 1];
        if (next) {
          this.src = next;
        } else {
          this.onerror = null;
          this.src = BRQ_WIZARD_FALLBACK_IMAGE;
        }
      };
    }

    function refreshStepMedia() {
      var img = document.querySelector('#brqWizard .brq-step-media img');
      if (!img) return;
      bindStepMediaFallback();
      var next = stepMediaSrc(BRQ_WIZARD_STEPS[currentStep]);
      if (img.getAttribute('src') === next) return;
      img.src = next;
      /* Repainting the step replays the CSS fade, but picking another product
         type only swaps src. Fade that swap too so the photo never pops in. */
      if (!img.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      if (img.__brqFade) {
        try { img.__brqFade.cancel(); } catch (e) {}
      }
      img.__brqFade = img.animate([
        { opacity: .35, transform: 'scale(1.018)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 340, easing: 'cubic-bezier(.22,.61,.36,1)' });
    }

    function stepShell(body) {
      var step = BRQ_WIZARD_STEPS[currentStep];
      var mediaSrc = stepMediaSrc(step);
      var hasMedia = !step.noMedia && mediaSrc;
      return '<div class="brq-step' + (hasMedia ? '' : ' brq-step--no-media') + '">' +
        (hasMedia ? '<aside class="brq-step-media">' +
          '<img src="' + esc(mediaSrc) + '" alt="" loading="eager" decoding="async">' +
          '<div class="brq-step-media-shade"></div>' +
          '<div class="brq-step-media-copy"><span>Шаг ' + (currentStep + 1) + ' из ' + BRQ_WIZARD_STEPS.length + '</span><strong>' + esc(step.tag) + '</strong></div>' +
        '</aside>' : '') +
        '<div class="brq-step-content">' +
          '<div class="brq-step-copy"><span class="brq-step-kicker">Шаг ' + (currentStep + 1) + '</span><h3>' + esc(step.title) + '</h3><p>' + esc(step.text) + '</p></div>' +
          body +
          '<div class="brq-step-error' + (stepError ? ' is-visible' : '') + '" id="brqStepError" role="alert">' + esc(stepError) + '</div>' +
        '</div>' +
      '</div>';
    }

    function renderStep() {
      var body = '';
      if (currentStep === 0) {
        var subs = [{ value: '', label: 'Не указывать' }].concat(buyerRequestCategory(draft.category).subs.map(function (sub) { return { value: sub, label: sub }; }));
        body = '<div class="brq-step-fields">' +
          '<div class="brq-field"><span>Категория</span>' + brqWizardSelectHtml('category', draft.category, categoryOptions) + '</div>' +
          '<div class="brq-field"><span>Тип товара</span>' + brqWizardSelectHtml('subcategory', draft.subcategory, subs) + '</div>' +
        '</div>';
      } else if (currentStep === 1) {
        var sizes = isFootCategory() ? PUBLISH_FOOT_SIZES : PUBLISH_SIZES;
        var current = sizeValue();
        var anyActive = draft.sizeChosen && !current;
        body = '<div class="brq-size-grid">' +
          sizes.map(function (size) {
            return '<button type="button" class="brq-size-chip' + (current === size ? ' is-active' : '') + '" data-brq-size="' + esc(size) + '" aria-pressed="' + (current === size) + '">' + esc(size) + '</button>';
          }).join('') +
          '<button type="button" class="brq-size-chip brq-size-chip--any' + (anyActive ? ' is-active' : '') + '" data-brq-size="__any" aria-pressed="' + anyActive + '">Не важно</button>' +
        '</div>' +
        '<div class="brq-form-note is-soft">' + icon('info', 15) + '<span>' + (isFootCategory() ? 'Для чулок и носков укажите размер ноги.' : 'Если размер не принципиален, выберите «Не важно».') + '</span></div>';
      } else if (currentStep === 2) {
        var options = [
          { key: 'masturbation', title: SCENARIO_LABELS.masturbation, text: 'Отметить, если этот сценарий допустим для заказа.', icon: 'heart' },
          { key: 'urinate', title: SCENARIO_LABELS.urinate, text: 'Отметить, если этот сценарий допустим для заказа.', icon: 'sparkles' }
        ];
        body = '<div class="brq-option-list">' +
          options.map(function (option) {
            var on = draft.extras.indexOf(option.key) !== -1;
            return '<button type="button" class="brq-option-card' + (on ? ' is-on' : '') + '" data-brq-extra="' + option.key + '" aria-pressed="' + on + '">' +
              '<span class="brq-option-icon">' + icon(option.icon, 19) + '</span>' +
              '<span class="brq-option-copy"><strong>' + esc(option.title) + '</strong><small>' + esc(option.text) + '</small></span>' +
              '<span class="brq-switch" aria-hidden="true"><span></span></span>' +
            '</button>';
          }).join('') +
        '</div>';
      } else if (currentStep === 3) {
        var wearDays = Math.max(1, Math.min(7, Math.round(Number(draft.wearDays) || 3)));
        body = '<div class="brq-wear-block">' +
          '<div class="brq-range-top"><span>Срок носки</span><output id="brqWearOut">' + wearDays + ' ' + plural(wearDays, ['день', 'дня', 'дней']) + '</output></div>' +
          '<input type="range" class="brq-range" id="brqWearDays" min="1" max="7" step="1" value="' + wearDays + '" aria-label="Срок носки от 1 до 7 дней">' +
          '<div class="brq-range-scale"><span>1 день</span><span>7 дней</span></div>' +
        '</div>' +
        '<div class="brq-scent-block"><span class="brq-step-label">Аромат</span><div class="brq-scent-chips">' +
          SCENTS.map(function (scent) {
            return '<button type="button" class="brq-scent-chip' + (draft.scent === scent.id ? ' is-active' : '') + '" data-brq-scent="' + scent.id + '" aria-pressed="' + (draft.scent === scent.id) + '">' + esc(scent.label) + '</button>';
          }).join('') +
        '</div></div>' +
        '<label class="brq-field brq-scent-note-field"><span>Описать аромат вручную <em>(необязательно)</em></span><span class="brq-textarea-wrap"><textarea class="input brq-textarea" id="brqScentNote" maxlength="250" rows="3" placeholder="Легкий, ванильный без резких нот">' + esc(draft.scentNote) + '</textarea><span class="brq-scent-placeholder" aria-hidden="true">Легкий, ванильный без резких нот</span></span><small class="brq-counter" id="brqScentCount">' + String(draft.scentNote || '').length + ' / 250</small></label>';
      } else if (currentStep === 4) {
        var reward = Math.max(0, Math.round(Number(draft.rewardRub) || 0));
        var commission = Math.round(reward * BUYER_REQUEST_COMMISSION);
        var payout = Math.max(0, reward - commission);
        var payerBuyer = draft.deliveryPayer !== 'seller';
        body = '<div class="brq-reward-card">' +
          '<span class="brq-step-label">Предложенное вознаграждение</span>' +
          '<div class="brq-reward-input"><input type="text" id="brqReward" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" value="' + reward + '" aria-label="Предложенное вознаграждение"><span>₽</span></div>' +
          '<small>От 1 000 до 99 000 ₽. Сумма до вычета комиссии сервиса.</small>' +
        '</div>' +
        '<div class="brq-commission" aria-live="polite">' +
          '<div class="brq-commission-line"><span>Комиссия сервису 10%</span><strong id="brqCommission">' + rubles(commission) + '</strong></div>' +
          '<div class="brq-commission-line is-payout"><span>Продавец получит</span><strong id="brqPayout">' + rubles(payout) + '</strong></div>' +
        '</div>' +
        '<div class="brq-payer-block"><span class="brq-step-label">Оплата доставки</span><div class="brq-payer-toggle">' +
          '<button type="button" class="brq-payer-btn' + (payerBuyer ? ' is-active' : '') + '" data-brq-payer="buyer" aria-pressed="' + payerBuyer + '"><strong>Покупатель</strong><small>добавится к сумме заказа</small></button>' +
          '<button type="button" class="brq-payer-btn' + (!payerBuyer ? ' is-active' : '') + '" data-brq-payer="seller" aria-pressed="' + (!payerBuyer) + '"><strong>Продавец</strong><small>оплатит доставку сам</small></button>' +
        '</div></div>';
      } else {
        var rewardR = Math.max(0, Math.round(Number(draft.rewardRub) || 0));
        var commissionR = Math.round(rewardR * BUYER_REQUEST_COMMISSION);
        var payoutR = Math.max(0, rewardR - commissionR);
        var sizeText = sizeValue() || 'Не важно';
        var extrasText = draft.extras.map(function (key) { return BUYER_REQUEST_EXTRA_LABELS[key]; }).filter(Boolean).join(' · ') || 'Не выбраны';
        var scentText = scentLabel(draft.scent);
        var rows = [
          ['Категория', buyerRequestCategoryLabel({ category: draft.category, subcategory: draft.subcategory })],
          ['Размер', sizeText],
          ['Опции', extrasText],
          ['Срок носки', draft.wearDays + ' ' + plural(draft.wearDays, ['день', 'дня', 'дней'])],
          ['Аромат', scentText],
          ['Свой аромат', String(draft.scentNote || '').trim() || '—'],
          ['Вознаграждение', rubles(rewardR)],
          ['Комиссия сервису 10%', rubles(commissionR)],
          ['Продавец получит', rubles(payoutR)],
          ['Оплата доставки', buyerRequestDeliveryPayerLabel(draft)]
        ];
        body = '<div class="brq-review">' +
          rows.map(function (row) {
            return '<div class="brq-review-row"><span>' + esc(row[0]) + '</span><strong>' + esc(row[1]) + '</strong></div>';
          }).join('') +
        '</div>';
      }
      return stepShell(body);
    }

    function renderProgress() {
      var host = $('#brqProgress');
      if (!host) return;
      host.innerHTML = '<div class="brq-progress-head"><span>Индивидуальный запрос</span><strong>' + (currentStep + 1) + ' / ' + BRQ_WIZARD_STEPS.length + '</strong></div>' +
        '<div class="brq-progress-bars">' +
          BRQ_WIZARD_STEPS.map(function (_, index) {
            return '<span class="' + (index < currentStep ? 'is-done' : '') + (index === currentStep ? ' is-current' : '') + '"></span>';
          }).join('') +
        '</div>';
      var back = $('#brqBack');
      if (back) {
        back.classList.toggle('is-off', currentStep === 0);
        back.disabled = currentStep === 0;
      }
    }

    function renderFoot() {
      var host = $('#brqFoot');
      if (!host) return;
      host.innerHTML = currentStep < BRQ_WIZARD_STEPS.length - 1
        ? '<button type="button" class="btn btn-primary" data-brq-next>Далее' + icon('arrowRight', 14) + '</button>'
        : '<button type="submit" class="btn btn-primary">' + icon('send', 14) + 'Отправить запрос</button>';
    }

    function paintStep(direction, animate) {
      var host = $('#brqWizard');
      if (!host) return;
      function apply() {
        host.innerHTML = renderStep();
        host.classList.remove('is-leaving');
        bindStepMediaFallback();
        renderProgress();
        renderFoot();
        if (animate) {
          host.classList.add('is-entering');
          host.style.setProperty('--brq-shift', direction === 'back' ? '-26px' : '26px');
          void host.offsetWidth;
          requestAnimationFrame(function () { host.classList.remove('is-entering'); });
        }
        var modal = host.closest('.brq-modal');
        if (modal) modal.scrollTop = 0;
        resizeRewardInput($('#brqReward'));
        var focusTarget = host.querySelector('.brq-size-chip.is-active, .brq-select-btn, input, textarea');
        if (focusTarget) setTimeout(function () { try { focusTarget.focus({ preventScroll: true }); } catch (e) {} }, 80);
      }
      if (!animate) { apply(); return; }
      host.classList.add('is-leaving');
      host.style.setProperty('--brq-shift', direction === 'back' ? '26px' : '-26px');
      clearTimeout(wizardTimer);
      wizardTimer = setTimeout(apply, 170);
    }

    function showStepError(message) {
      stepError = message || '';
      var box = $('#brqStepError');
      if (box) { box.textContent = stepError; box.classList.toggle('is-visible', !!stepError); }
      if (stepError) toast(stepError, 'error');
    }

    function goToStep(next) {
      if (next < 0 || next >= BRQ_WIZARD_STEPS.length) return;
      if (next > currentStep) {
        var issue = brqDraftValidationIssue(draft, currentStep);
        if (issue) { showStepError(issue); return; }
      }
      var direction = next < currentStep ? 'back' : 'next';
      currentStep = next;
      stepError = '';
      paintStep(direction, true);
    }

    function resizeRewardInput(input) {
      if (!input) return;
      var digits = String(input.value || '').replace(/\D/g, '');
      input.style.width = Math.max(1, digits.length) + 'ch';
    }

    function closeOtherSelects(except) {
      $$('.brq-select.is-open', form).forEach(function (select) {
        if (select !== except) {
          select.classList.remove('is-open');
          var btn = select.querySelector('.brq-select-btn');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    function updateRewardPreview() {
      var reward = Math.max(0, Math.round(Number(draft.rewardRub) || 0));
      var commission = Math.round(reward * BUYER_REQUEST_COMMISSION);
      var payout = Math.max(0, reward - commission);
      var commissionEl = $('#brqCommission');
      var payoutEl = $('#brqPayout');
      if (commissionEl) commissionEl.textContent = rubles(commission);
      if (payoutEl) payoutEl.textContent = rubles(payout);
    }

    var html = '<div class="modal-head brq-modal-head"><button type="button" class="brq-back-btn is-off" id="brqBack" aria-label="Назад">' + icon('arrowLeft', 18) + '</button><div class="modal-head-text"><div class="modal-kicker">Запрос покупателя</div><div class="modal-title">Индивидуальный запрос</div><div class="modal-sub">Шесть коротких шагов: что ищете, размер, опции, носка и аромат, вознаграждение.</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<form data-form="buyer-request" novalidate>' +
        '<div class="brq-wizard-progress" id="brqProgress"></div>' +
        '<div class="brq-wizard" id="brqWizard"></div>' +
        '<div class="modal-foot brq-wizard-foot" id="brqFoot"></div>' +
      '</form>';
    openModal(html, { className: 'brq-modal brq-wizard-modal', wide: true });
    var form = document.querySelector('form[data-form="buyer-request"]');
    if (!form) return;
    form.__brqDraft = draft;
    var backButton = $('#brqBack');
    if (backButton) backButton.addEventListener('click', function () { goToStep(currentStep - 1); });

    form.addEventListener('click', function (e) {
      var select = e.target.closest('.brq-select');
      if (!select) closeOtherSelects(null);
      var trigger = e.target.closest('.brq-select-btn');
      if (trigger && select) {
        var open = !select.classList.contains('is-open');
        closeOtherSelects(select);
        select.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      var option = e.target.closest('.brq-select-option');
      if (option && select) {
        var key = select.getAttribute('data-brq-select');
        var value = option.getAttribute('data-brq-value');
        option.parentNode.querySelectorAll('.brq-select-option').forEach(function (item) {
          var active = item === option;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        select.setAttribute('data-value', value);
        select.querySelector('.brq-select-value').textContent = option.textContent;
        select.classList.remove('is-open');
        select.querySelector('.brq-select-btn').setAttribute('aria-expanded', 'false');
        if (key === 'category') {
          draft.category = value;
          draft.subcategory = buyerRequestCategory(value).subs[0];
          draft.size = '';
          draft.footSize = '';
          draft.sizeChosen = false;
          stepError = '';
          paintStep('none', false);
        } else if (key === 'subcategory') {
          draft.subcategory = value;
          refreshStepMedia();
        }
        return;
      }
      var sizeChip = e.target.closest('[data-brq-size]');
      if (sizeChip) {
        var size = sizeChip.getAttribute('data-brq-size');
        draft.sizeChosen = true;
        if (size === '__any') { draft.size = ''; draft.footSize = ''; }
        else if (isFootCategory()) { draft.footSize = size; draft.size = ''; }
        else { draft.size = size; draft.footSize = ''; }
        $$('.brq-size-chip', form).forEach(function (chip) {
          var active = chip === sizeChip;
          chip.classList.toggle('is-active', active);
          chip.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        return;
      }
      var extra = e.target.closest('[data-brq-extra]');
      if (extra) {
        var extraKey = extra.getAttribute('data-brq-extra');
        var index = draft.extras.indexOf(extraKey);
        if (index === -1) draft.extras.push(extraKey); else draft.extras.splice(index, 1);
        var on = index === -1;
        extra.classList.toggle('is-on', on);
        extra.setAttribute('aria-pressed', on ? 'true' : 'false');
        return;
      }
      var scentChip = e.target.closest('[data-brq-scent]');
      if (scentChip) {
        draft.scent = scentChip.getAttribute('data-brq-scent');
        $$('.brq-scent-chip', form).forEach(function (chip) {
          var active = chip === scentChip;
          chip.classList.toggle('is-active', active);
          chip.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        return;
      }
      var payer = e.target.closest('[data-brq-payer]');
      if (payer) {
        draft.deliveryPayer = payer.getAttribute('data-brq-payer') === 'seller' ? 'seller' : 'buyer';
        $$('.brq-payer-btn', form).forEach(function (btn) {
          var active = btn === payer;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        return;
      }
      if (e.target.closest('[data-brq-next]')) { goToStep(currentStep + 1); return; }
    });

    form.addEventListener('input', function (e) {
      if (e.target.id === 'brqWearDays') {
        draft.wearDays = Math.max(1, Math.min(7, Math.round(Number(e.target.value) || 1)));
        var out = $('#brqWearOut');
        if (out) out.textContent = draft.wearDays + ' ' + plural(draft.wearDays, ['день', 'дня', 'дней']);
      } else if (e.target.id === 'brqScentNote') {
        draft.scentNote = String(e.target.value || '');
        var counter = $('#brqScentCount');
        if (counter) counter.textContent = draft.scentNote.length + ' / 250';
      } else if (e.target.id === 'brqReward') {
        var rewardDigits = String(e.target.value || '').replace(/\D/g, '').slice(0, 5).replace(/^0+(?=\d)/, '');
        if (rewardDigits && Number(rewardDigits) > BUYER_REQUEST_REWARD_MAX) rewardDigits = String(BUYER_REQUEST_REWARD_MAX);
        if (rewardDigits !== e.target.value) e.target.value = rewardDigits;
        draft.rewardRub = rewardDigits ? Number(rewardDigits) : 0;
        resizeRewardInput(e.target);
        updateRewardPreview();
      }
    });

    form.addEventListener('change', function (e) {
      if (e.target.id === 'brqReward') {
        var rewardDigits = String(e.target.value || '').replace(/\D/g, '');
        var value = Math.max(BUYER_REQUEST_REWARD_MIN, Math.min(BUYER_REQUEST_REWARD_MAX, Math.round(Number(rewardDigits) || BUYER_REQUEST_REWARD_MIN)));
        draft.rewardRub = value;
        e.target.value = value;
        resizeRewardInput(e.target);
        updateRewardPreview();
      }
    });

    form.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeOtherSelects(null);
    });

    paintStep('next', false);
  }

  function submitBuyerRequest(form) {
    var draft = form && form.__brqDraft;
    if (!draft) { toast('Форма устарела — откройте запрос заново', 'error'); return; }
    var issue = brqDraftValidationIssue(draft, 1) || brqDraftValidationIssue(draft, 3) || brqDraftValidationIssue(draft, 4);
    if (issue) { toast(issue, 'error'); return; }
    var category = canonicalCategoryId(draft.category, draft.subcategory);
    if (!category || !CATEGORY_IDS[category]) { toast('Выберите категорию', 'error'); return; }
    var subcategory = String(draft.subcategory || '') ? canonicalSubcategory(category, draft.subcategory) : '';
    var footCategory = category === 'stockings' || category === 'socks';
    var footSize = footCategory ? String(draft.footSize || '') : '';
    var size = footCategory ? '' : String(draft.size || '');
    var rewardRub = Math.max(BUYER_REQUEST_REWARD_MIN, Math.min(BUYER_REQUEST_REWARD_MAX, Math.round(Number(draft.rewardRub) || BUYER_REQUEST_REWARD_MIN)));
    var commissionRub = Math.round(rewardRub * BUYER_REQUEST_COMMISSION);
    var sellerPayoutRub = Math.max(0, rewardRub - commissionRub);
    var scentNote = String(draft.scentNote || '').trim().slice(0, 250);
    var contactProblem = requestContactProblem(scentNote);
    if (contactProblem) { toast(contactProblem, 'error'); return; }
    var wearDays = Math.max(1, Math.min(7, Math.round(Number(draft.wearDays) || 3)));
    var extras = (draft.extras || []).filter(function (key) { return !!BUYER_REQUEST_EXTRA_LABELS[key]; });
    var now = Date.now();
    var req = {
      id: uid('brq'),
      buyerId: 'me',
      buyerName: state.user.nickname,
      category: category,
      subcategory: subcategory,
      size: size,
      footSize: footSize,
      wear: brqWearIdFromDays(wearDays),
      wearDays: wearDays,
      scent: canonicalScent(draft.scent),
      scentNote: scentNote,
      extras: extras,
      rewardRub: rewardRub,
      budgetRub: rewardRub,
      commissionRub: commissionRub,
      sellerPayoutRub: sellerPayoutRub,
      deliveryPayer: draft.deliveryPayer === 'seller' ? 'seller' : 'buyer',
      city: '',
      service: '',
      pickupPoint: '',
      comment: '',
      status: 'moderation',
      createdAt: now,
      publishedAt: null,
      expiresAt: now + BUYER_REQUEST_DAYS * 24 * 3600 * 1000,
      log: []
    };
    buyerRequestLog(req, 'Запрос создан и отправлен на проверку');
    state.buyerRequests.unshift(req);
    saveState();
    updateHeader();
    openBuyerRequestSuccess(req);
    toast('Заявка отправлена на проверку', 'success');
    setTimeout(function () {
      processBuyerRequestTimers();
      if (currentRoute.name === 'requests') render();
      updateHeader();
    }, 4900);
    setTimeout(function () {
      simulateSellerOfferForRequest(req.id);
    }, 10200);
  }

  function openBuyerRequestSuccess(req) {
    if (!req) return;
    openModal('<div class="brq-success">' +
      '<div class="brq-success-icon">' + icon('checkCircle', 30) + '</div>' +
      '<span class="brq-success-kicker">Заявка отправлена</span>' +
      '<h2>Запрос отправлен на проверку</h2>' +
      '<p>Мы проверим текст и параметры. Обычно это занимает несколько секунд. После публикации продавцы смогут прислать предложения.</p>' +
      '</div>' +
      '<div class="modal-foot"><a class="btn btn-primary" href="#/requests/' + encodeURIComponent(req.id) + '" data-action="close-modal">Открыть запрос</a><a class="btn btn-secondary" href="#/requests" data-action="close-modal">Мои запросы</a></div>', { className: 'brq-modal brq-success-modal', narrow: true });
  }

  function openBuyerOfferModal(requestId) {
    if (guardAuth({ type: 'buyer-request', href: location.hash || '#/requests' }, 'Войдите, чтобы предложить лот.')) return;
    if (!currentUserIsSeller()) {
      toast('Сначала разместите объявление — после проверки сможете отвечать на запросы', 'info');
      return;
    }
    var req = buyerRequestById(requestId);
    if (!req) { toast('Запрос не найден', 'error'); return; }
    if (!buyerRequestIsOpen(req)) { toast('Запрос уже закрыт или истёк', 'info'); return; }
    var existing = offersForRequest(req.id).filter(function (o) { return o.sellerId === 'me'; })[0];
    if (existing) { toast('Вы уже отправили предложение по этому запросу', 'info'); return; }
    var lots = (state.lots || []).filter(function (lot) {
      return lot && isOwnLot(lot) && !lotIsUnavailable(lot) && !lot.reserved;
    }).sort(function (a, b) {
      var am = a.category === req.category ? 0 : 1;
      var bm = b.category === req.category ? 0 : 1;
      if (am !== bm) return am - bm;
      return Number(b.createdAt || 0) - Number(a.createdAt || 0);
    });
    if (!lots.length) {
      openModal('<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Запрос покупателя</div><div class="modal-title">Нужен опубликованный лот</div><div class="modal-sub">Ответить на запрос можно только своим опубликованным и доступным объявлением.</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
        '<div class="modal-body"><div class="brq-no-lot">' + icon('package', 24) + '<div><strong>Пока нет объявлений для предложения</strong><p>Создайте объявление — после публикации его можно будет прикрепить к запросу покупателя.</p></div></div></div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><button type="button" class="btn btn-primary" data-action="open-publish">' + icon('plus', 14) + 'Создать объявление</button></div>', { className: 'brq-modal', narrow: true });
      return;
    }
    function offerLotPrice(lot) {
      return rubles(Math.round((Number(lot.price) || 0) * RUB_RATE));
    }
    function offerLotMeta(lot) {
      var bits = [offerLotPrice(lot)];
      if (lot.size) bits.push('размер ' + String(lot.size));
      if (lot.footSize) bits.push('размер ноги ' + String(lot.footSize));
      return bits.join(' · ');
    }
    function offerLotPickedHtml(lot) {
      return '<div class="brq-lot-picked" id="brqOfferLotPicked">' +
        '<img src="' + esc(lotThumbImages(lot)[0]) + '" alt="">' +
        '<div class="brq-lot-picked-copy"><span>Выбранный лот</span><strong>' + esc(lot.title) + '</strong><small>' + esc(offerLotMeta(lot)) + '</small></div>' +
        '<button type="button" class="brq-lot-change" data-brq-lot-change aria-label="Заменить выбранное объявление">Заменить</button>' +
      '</div>';
    }
    function offerLotOptionHtml(lot, index) {
      var selected = index === 0;
      return '<button type="button" class="brq-lot-option' + (selected ? ' is-selected' : '') + '" data-brq-offer-lot="' + esc(lot.id) + '" aria-pressed="' + selected + '">' +
        '<img src="' + esc(lotThumbImages(lot)[0]) + '" alt="">' +
        '<span class="brq-lot-option-copy"><strong>' + esc(lot.title) + '</strong><small>' + esc(offerLotMeta(lot)) + '</small></span>' +
        '<span class="brq-lot-option-check">' + icon('check', 11) + '</span>' +
      '</button>';
    }
    var firstLot = lots[0];
    var serviceOptions = ['cdek', 'ozon', '5post', 'yandex', 'russianpost'].map(function (key) {
      return '<option value="' + key + '"' + ((req.service || 'cdek') === key ? ' selected' : '') + '>' + esc(deliveryServiceLabel(key)) + '</option>';
    }).join('');
    var requestPayer = buyerRequestDeliveryPayer(req);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Запрос покупателя</div><div class="modal-title">Предложить лот</div><div class="modal-sub">' + esc(buyerRequestCategoryLabel(req)) + ' · вознаграждение ' + rubles(buyerRequestRewardRub(req)) + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<form data-form="buyer-offer" data-id="' + esc(req.id) + '" novalidate>' +
        '<div class="modal-body brq-form">' +
          '<div class="brq-offer-request-strip"><span>Запрос покупателя</span><strong>' + esc(buyerRequestCategoryLabel(req)) + '</strong><small>' + (req.city ? esc(req.city) : '') + (req.size ? (req.city ? ' · ' : '') + 'размер ' + esc(req.size) : '') + (req.footSize ? (req.city || req.size ? ' · ' : '') + 'размер ноги ' + esc(req.footSize) : '') + (buyerRequestExtrasLabel(req) ? ' · ' + esc(buyerRequestExtrasLabel(req)) : '') + '</small><small>' + esc(buyerRequestDeliveryPayerLabel(req)) + '</small></div>' +
          '<div class="brq-field brq-lot-field"><span>Ваш опубликованный лот</span>' +
            '<div class="brq-lot-picker" id="brqOfferLotPicker">' +
              '<input type="hidden" name="lotId" id="brqOfferLot" value="' + esc(firstLot.id) + '">' +
              offerLotPickedHtml(firstLot) +
              '<div class="brq-lot-list" id="brqOfferLotList" hidden>' +
                '<div class="brq-lot-list-head">Выберите одно объявление</div>' +
                lots.map(offerLotOptionHtml).join('') +
              '</div>' +
            '</div>' +
            '<small>Можно прикрепить только своё опубликованное и доступное объявление.</small>' +
          '</div>' +
          '<div class="brq-form-grid">' +
            '<label class="brq-field"><span>Цена товара</span><div class="brq-fixed-price" id="brqOfferItem">—</div><small>Берётся из объявления и не редактируется.</small></label>' +
            '<label class="brq-field"><span>Стоимость доставки, ₽</span><input class="input" type="number" name="delivery" id="brqOfferDelivery" min="0" max="10000" step="10" value="350" inputmode="numeric" required><small>Введите расчёт по выбранной службе.</small></label>' +
          '</div>' +
          '<div class="brq-form-grid">' +
            '<label class="brq-field"><span>Служба доставки</span><select class="input" name="service" id="brqOfferService">' + serviceOptions + '</select></label>' +
            '<label class="brq-field"><span>Пункт выдачи</span><input class="input" type="text" name="pickup" maxlength="120" value="' + esc(req.pickupPoint || '') + '" placeholder="Адрес или название пункта"></label>' +
          '</div>' +
          '<div class="brq-calc" aria-live="polite">' +
            '<div class="brq-calc-line"><span>Товар</span><strong id="brqCalcItem">—</strong></div>' +
            '<div class="brq-calc-line"><span>Доставка</span><strong id="brqCalcDelivery">—</strong></div>' +
            '<div class="brq-calc-line is-total"><span>Итого для покупателя</span><strong id="brqCalcTotal">—</strong></div>' +
            (requestPayer === 'seller' ? '<div class="brq-calc-note">Доставку оплачивает продавец — в итог для покупателя она не входит.</div>' : '') +
            '<div class="brq-calc-expiry">' + icon('clock', 12) + 'Действительно до ' + esc(formatDate(Date.now() + 24 * 3600 * 1000)) + '</div>' +
          '</div>' +
          '<div class="brq-form-note is-soft">' + icon('lock', 15) + '<span>Лот резервируется только после того, как покупатель примет предложение. Остальные предложения станут недоступны.</span></div>' +
          '<div class="brq-form-error" id="brqOfferError" role="alert"></div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('send', 14) + 'Отправить предложение</button></div>' +
      '</form>';
    openModal(html, { className: 'brq-modal', wide: true });
    var lotSelect = $('#brqOfferLot');
    var lotPicker = $('#brqOfferLotPicker');
    var deliveryInput = $('#brqOfferDelivery');
    function lotById(id) { return lots.filter(function (l) { return String(l.id) === String(id); })[0] || lots[0]; }
    function chooseOfferLot(id) {
      var lot = lotById(id);
      if (!lot || !lotSelect) return;
      lotSelect.value = lot.id;
      var picked = $('#brqOfferLotPicked');
      if (picked) picked.outerHTML = offerLotPickedHtml(lot);
      var list = $('#brqOfferLotList');
      if (list) list.hidden = true;
      if (lotPicker) {
        $$('.brq-lot-option', lotPicker).forEach(function (item) {
          var active = String(item.getAttribute('data-brq-offer-lot')) === String(lot.id);
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }
      refreshCalc();
    }
    if (lotPicker) {
      lotPicker.addEventListener('click', function (e) {
        if (e.target.closest('[data-brq-lot-change]')) {
          var list = $('#brqOfferLotList');
          if (list) {
            list.hidden = false;
            list.classList.remove('is-entering');
            void list.offsetWidth;
            list.classList.add('is-entering');
          }
          return;
        }
        var option = e.target.closest('[data-brq-offer-lot]');
        if (option) chooseOfferLot(option.getAttribute('data-brq-offer-lot'));
      });
    }
    function refreshCalc() {
      var lot = lotById(lotSelect ? lotSelect.value : '');
      var itemRub = lot ? Math.round((Number(lot.price) || 0) * RUB_RATE) : 0;
      var deliveryRub = Math.max(0, Math.round(Number(deliveryInput && deliveryInput.value) || 0));
      var itemEl = $('#brqOfferItem');
      var calcItem = $('#brqCalcItem');
      var calcDelivery = $('#brqCalcDelivery');
      var calcTotal = $('#brqCalcTotal');
      if (itemEl) itemEl.textContent = rubles(itemRub);
      if (calcItem) calcItem.textContent = rubles(itemRub);
      if (calcDelivery) calcDelivery.textContent = rubles(deliveryRub) + (requestPayer === 'seller' ? ' · платит продавец' : '');
      if (calcTotal) calcTotal.textContent = rubles(itemRub + (requestPayer === 'seller' ? 0 : deliveryRub));
    }
    if (lotSelect) lotSelect.addEventListener('change', refreshCalc);
    if (deliveryInput) deliveryInput.addEventListener('input', refreshCalc);
    refreshCalc();
  }

  function submitBuyerOffer(form) {
    var req = buyerRequestById(form.getAttribute('data-id'));
    if (!req || !buyerRequestIsOpen(req)) { toast('Запрос уже закрыт', 'info'); closeModal(); return; }
    var existing = offersForRequest(req.id).filter(function (o) { return o.sellerId === 'me'; })[0];
    if (existing) { toast('Предложение уже отправлено', 'info'); closeModal(); return; }
    var lot = getLotById(form.elements.lotId.value);
    if (!lot || lot.sellerId !== 'me' || (lot.status || 'active') !== 'active' || lotIsUnavailable(lot) || lot.reserved) {
      var err = $('#brqOfferError');
      if (err) { err.textContent = 'Этот лот больше нельзя предложить. Выберите другой.'; err.classList.add('show'); }
      return;
    }
    var deliveryRub = Math.round(Number(form.elements.delivery.value));
    if (!isFinite(deliveryRub) || deliveryRub < 0 || deliveryRub > 10000) {
      var errD = $('#brqOfferError');
      if (errD) { errD.textContent = 'Укажите стоимость доставки от 0 до 10 000 ₽'; errD.classList.add('show'); }
      return;
    }
    var itemRub = Math.round((Number(lot.price) || 0) * RUB_RATE);
    var now = Date.now();
    var offer = {
      id: uid('bro'),
      requestId: req.id,
      sellerId: 'me',
      sellerName: state.user.nickname,
      lotId: lot.id,
      lotTitle: lot.title,
      lotImage: lotImages(lot)[0],
      itemRub: itemRub,
      deliveryRub: deliveryRub,
      deliveryPayer: buyerRequestDeliveryPayer(req),
      totalRub: itemRub + (buyerRequestDeliveryPayer(req) === 'seller' ? 0 : deliveryRub),
      service: String(form.elements.service.value || 'cdek'),
      pickupPoint: String(form.elements.pickup.value || '').trim().slice(0, 120),
      createdAt: now,
      expiresAt: now + 24 * 3600 * 1000,
      status: 'sent'
    };
    state.buyerOffers.unshift(offer);
    req.status = 'offers';
    buyerRequestLog(req, 'Вы отправили предложение по лоту «' + lot.title + '»');
    saveState();
    closeModal();
    render();
    updateHeader();
    toast('Предложение отправлено покупателю', 'success');
  }

  function demoRejectBuyerRequest(requestId) {
    var req = buyerRequestById(requestId);
    if (!req || req.buyerId !== 'me' || req.status !== 'moderation') return;
    req.status = 'rejected';
    req.rejectedAt = Date.now();
    req.rejectionReason = 'Демо-проверка: текст запроса не прошёл модерацию.';
    buyerRequestLog(req, 'Модератор отклонил запрос');
    pushNotification({
      type: 'buyer-request',
      title: 'Запрос отклонён',
      text: 'Проверьте формулировку и создайте новый запрос. Контакты, ссылки и точный адрес указывать нельзя.',
      link: '#/requests/' + req.id
    });
    saveState();
    render();
    toast('Запрос отклонён модератором (демо)', 'info');
  }

  function openCloseBuyerRequestModal(requestId) {
    var req = buyerRequestById(requestId);
    if (!req || req.buyerId !== 'me') return;
    if (!buyerRequestIsOpen(req)) { toast('Запрос уже закрыт', 'info'); return; }
    openModal('<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Закрыть запрос?</div><div class="modal-sub">Он останется в истории, но продавцы больше не смогут присылать предложения.</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="brq-form-note is-soft">' + icon('info', 16) + '<span>Активные предложения будут отменены. Оформить заказ по ним станет нельзя.</span></div></div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Оставить запрос</button><button type="button" class="btn btn-danger-outline" data-action="confirm-close-buyer-request" data-request="' + esc(req.id) + '">Закрыть запрос</button></div>', { narrow: true, className: 'brq-modal' });
  }

  function confirmCloseBuyerRequest(requestId) {
    var req = buyerRequestById(requestId);
    if (!req || req.buyerId !== 'me') return;
    if (!buyerRequestIsOpen(req)) { closeModal(); return; }
    req.status = 'closed';
    req.closedAt = Date.now();
    var declined = 0;
    offersForRequest(req.id).forEach(function (offer) {
      if (offer.status === 'sent') {
        offer.status = 'declined';
        offer.declinedAt = Date.now();
        offer.declineReason = 'request_closed';
        declined++;
        var chat = offer.chatId ? chatById(offer.chatId) : null;
        if (chat) {
          var ts = nextChatTs(chat);
          chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Покупатель закрыл запрос. Предложение больше неактуально.', ts: ts });
          chat.updatedAt = ts;
        }
      }
    });
    buyerRequestLog(req, 'Покупатель закрыл запрос' + (declined ? '. Отменено предложений: ' + declined : ''));
    pushNotification({
      type: 'buyer-request',
      title: 'Запрос закрыт',
      text: 'Продавцы больше не смогут присылать предложения по запросу «' + buyerRequestCategoryLabel(req) + '».',
      link: '#/requests'
    });
    saveState();
    closeModal();
    updateHeader();
    navigateTo('#/requests');
    toast('Запрос закрыт', 'info');
  }

  function acceptBuyerOfferAction(offerId) {
    var offer = buyerOfferById(offerId);
    var req = offer ? buyerRequestById(offer.requestId) : null;
    if (!offer || !req) { toast('Предложение не найдено', 'error'); return; }
    if (req.buyerId !== 'me') { toast('Это предложение для другого покупателя', 'error'); return; }
    if (offer.status !== 'sent' || buyerOfferStatusInfo(offer).tone !== 'sent') {
      toast('Предложение уже неактуально', 'info');
      return;
    }
    var lot = getLotById(offer.lotId);
    if (!lot || lotIsUnavailable(lot) || lot.reserved) {
      toast('Лот больше недоступен. Предложение не может быть принято', 'error');
      return;
    }
    var order = createOrderFromBuyerOffer(offer);
    if (!order) { toast('Не удалось создать заказ', 'error'); return; }
    closeModal();
    updateHeader();
    toast('Предложение принято. Заказ №' + order.id + ' создан', 'success');
    navigateTo('#/order/' + order.id);
  }

  function declineBuyerOfferAction(offerId) {
    var offer = buyerOfferById(offerId);
    var req = offer ? buyerRequestById(offer.requestId) : null;
    if (!offer || !req || req.buyerId !== 'me') return;
    if (offer.status !== 'sent') { toast('Предложение уже неактуально', 'info'); return; }
    offer.status = 'declined';
    offer.declinedAt = Date.now();
    buyerRequestLog(req, 'Покупатель отказался от предложения по лоту «' + offer.lotTitle + '»');
    var hasSent = offersForRequest(req.id).some(function (o) { return o.status === 'sent'; });
    if (req.status === 'offers' && !hasSent) req.status = 'published';
    var chat = offer.chatId ? chatById(offer.chatId) : null;
    if (chat) {
      var ts = nextChatTs(chat);
      chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Покупатель отказался от предложения. Запрос остаётся открытым.', ts: ts });
      chat.updatedAt = ts;
    }
    pushNotification({
      type: 'buyer-request',
      ownerId: String(offer.sellerId),
      title: 'Покупатель отказался от предложения',
      text: 'Запрос «' + buyerRequestCategoryLabel(req) + '» снова открыт для предложений.',
      link: '#/requests'
    });
    saveState();
    render();
    toast('От предложения отказались', 'info');
  }

  function askBuyerOfferAction(offerId) {
    var offer = buyerOfferById(offerId);
    if (!offer) return;
    var chat = offer.chatId ? chatById(offer.chatId) : ensureChat(offer.sellerId, offer.lotId);
    if (!chat) { toast('Чат недоступен', 'error'); return; }
    offer.chatId = chat.id;
    saveState();
    navigateTo('#/messages/' + chat.id);
    toast('Напишите продавцу вопрос в чате', 'info');
  }

  function withdrawBuyerOfferAction(offerId) {
    var offer = buyerOfferById(offerId);
    var req = offer ? buyerRequestById(offer.requestId) : null;
    if (!offer || !req || offer.sellerId !== 'me') return;
    if (offer.status !== 'sent') { toast('Предложение уже неактуально', 'info'); return; }
    offer.status = 'withdrawn';
    offer.withdrawnAt = Date.now();
    buyerRequestLog(req, 'Вы отозвали предложение по лоту «' + offer.lotTitle + '»');
    var hasSent = offersForRequest(req.id).some(function (o) { return o.status === 'sent'; });
    if (req.status === 'offers' && !hasSent) req.status = 'published';
    saveState();
    render();
    toast('Предложение отозвано', 'info');
  }

  /* ============================================================
     Orders
     ============================================================ */

  function orderStatusInfo(status) {
    switch (status) {
      case 'escrow': return { label: 'Заказ создан', cls: 'badge-violet' };
      case 'shipped': return { label: 'В пути', cls: 'badge-pink' };
      case 'pickup': return { label: 'Можно забирать', cls: 'badge-green' };
      case 'completed': return { label: 'Получен', cls: 'badge-green' };
      case 'dispute': return { label: 'Обращение', cls: 'badge-gold' };
      default: return { label: 'В обработке', cls: 'badge-muted' };
    }
  }

  function orderSupportRequest(order) {
    if (!order) return null;
    var list = (state.disputes || []).filter(function (d) { return String(d.orderId) === String(order.id); });
    list.sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
    return list[0] || null;
  }

  function supportRequestNumber(d) {
    if (!d) return '';
    return d.number || ('NSH-' + String(d.id || '').slice(-6).toUpperCase());
  }

  function orderTitle(order) {
    if (!order.items || !order.items.length) return 'Заказ';
    return order.items[0].title + (order.items.length > 1 ? ' + ещё ' + (order.items.length - 1) : '');
  }

  /* ============================================================
     Delivery requests: buyer asks, seller quotes, then payment
     ============================================================ */

  var DELIVERY_SERVICES = ['cdek', 'ozon', 'russianpost', '5post', 'yandex', 'unknown'];
  var DELIVERY_REQUEST_STATUS = {
    awaiting_seller: { label: 'Нужно рассчитать доставку', cls: 'badge-gold' },
    offer_sent: { label: 'Предложение продавца', cls: 'badge-violet' },
    declined: { label: 'Отказ от предложения', cls: 'badge-muted' },
    seller_declined: { label: 'Продавец отклонил запрос', cls: 'badge-muted' },
    cancelled: { label: 'Запрос отменён', cls: 'badge-muted' },
    expired: { label: 'Срок предложения истёк', cls: 'badge-gold' },
    paid: { label: 'Оплачен', cls: 'badge-green' }
  };

  function deliveryRequestById(id) {
    if (!id) return null;
    return (state.deliveryRequests || []).filter(function (r) { return String(r.id) === String(id); })[0] || null;
  }

  function deliveryRequestDisplayStatus(req) {
    if (!req) return 'cancelled';
    if (req.status === 'offer_sent' && req.offer && Number(req.offer.expiresAt) && Date.now() > Number(req.offer.expiresAt)) return 'expired';
    return req.status || 'awaiting_seller';
  }

  function deliveryRequestStatusInfo(reqOrStatus) {
    var key = typeof reqOrStatus === 'string' ? reqOrStatus : deliveryRequestDisplayStatus(reqOrStatus);
    return DELIVERY_REQUEST_STATUS[key] || DELIVERY_REQUEST_STATUS.awaiting_seller;
  }

  function deliveryRequestRemaining(req) {
    if (!req || !req.offer || !req.offer.expiresAt) return '';
    var ms = Number(req.offer.expiresAt) - Date.now();
    if (ms <= 0) return '';
    var hours = Math.floor(ms / 3600000);
    var minutes = Math.floor((ms % 3600000) / 60000);
    if (hours > 0) return 'Осталось ' + hours + ' ч ' + minutes + ' мин';
    return 'Осталось ' + Math.max(1, minutes) + ' мин';
  }

  function deliveryRequestAmounts(req) {
    var itemRub = req && req.priceRub != null ? Math.round(Number(req.priceRub) || 0) : Math.round((Number(req && req.price) || 0) * RUB_RATE);
    var deliveryRub = 0;
    if (req && req.offer) {
      deliveryRub = req.offer.deliveryCostRub != null ? Math.round(Number(req.offer.deliveryCostRub) || 0) : Math.round((Number(req.offer.deliveryPrice) || 0) * RUB_RATE);
    }
    return { itemRub: itemRub, deliveryRub: deliveryRub, totalRub: itemRub + deliveryRub };
  }

  function deliveryRequestChat(req) {
    if (!req) return null;
    return chatById(req.chatId) || null;
  }

  function deliveryRequestCardHtml(req, opts) {
    if (!req) return '';
    opts = opts || {};
    var st = deliveryRequestStatusInfo(req);
    var statusKey = deliveryRequestDisplayStatus(req);
    var chat = deliveryRequestChat(req);
    var title = req.lotTitle || 'Товар';
    var itemRub = deliveryRequestAmounts(req).itemRub;
    var itemHref = '#/product/' + encodeURIComponent(req.lotId);
    var point = String(req.pickupPoint || '').trim();
    var comment = String(req.comment || '').trim();
    var copyTitle = '';
    var copyText = '';
    if (statusKey === 'awaiting_seller') {
      copyTitle = 'Запрос отправлен продавцу';
      copyText = 'Оплата ещё не произведена. Продавец проверит варианты доставки и пришлёт итоговую стоимость.';
    } else if (statusKey === 'offer_sent') {
      copyTitle = 'Продавец рассчитал доставку';
      copyText = 'Проверь итоговую стоимость и выбери, продолжить или отказаться.';
    } else if (statusKey === 'expired') {
      copyTitle = 'Срок действия предложения истёк';
      copyText = 'Отправь продавцу новый запрос, чтобы пересчитать доставку.';
    } else if (statusKey === 'cancelled') {
      copyTitle = 'Запрос отменён';
      copyText = 'Заказ не оформлен, оплата не произведена.';
    } else if (statusKey === 'declined') {
      copyTitle = 'Вы отказались от предложения';
      copyText = 'Заказ не оформлен.';
    } else if (statusKey === 'seller_declined') {
      copyTitle = 'Продавец отклонил запрос';
      copyText = 'Заказ не оформлен, оплата не произведена. Можно отправить новый запрос — цена будет актуальной на момент отправки.';
    } else if (statusKey === 'paid') {
      copyTitle = 'Оплата подтверждена';
      copyText = 'Статус заказа обновится после подтверждения оплаты.';
    }

    var rows = '' +
      '<div class="dr-detail-row"><span class="dr-detail-label">Город получения</span><span class="dr-detail-value">' + esc(req.city || '—') + '</span></div>' +
      '<div class="dr-detail-row"><span class="dr-detail-label">Служба</span><span class="dr-detail-value">' + esc(deliveryServiceLabel(req.service)) + '</span></div>' +
      (point ? '<div class="dr-detail-row"><span class="dr-detail-label">Пункт выдачи</span><span class="dr-detail-value">' + esc(point) + '</span></div>' : '') +
      (comment ? '<div class="dr-detail-row is-comment"><span class="dr-detail-label">Комментарий</span><span class="dr-detail-value">' + esc(comment) + '</span></div>' : '');

    var offerSummary = '';
    if (opts.context === 'orders' && req.offer) {
      var amounts = deliveryRequestAmounts(req);
      var summaryLabel = req.offer.payer === 'separate' ? 'Общие расходы' : 'Итого';
      offerSummary = '<div class="dr-request-offer-summary">' +
        '<div><span>' + summaryLabel + '</span><strong>' + rubles(amounts.totalRub) + '</strong></div>' +
        '<small>' + esc(deliveryServiceLabel(req.offer.service) + (req.offer.pickupPoint ? ' · ' + req.offer.pickupPoint : '')) + '</small>' +
      '</div>';
    }

    var actions = '';
    if (opts.context === 'orders' && chat) {
      actions += '<a class="btn btn-secondary btn-sm" href="#/messages/' + encodeURIComponent(chat.id) + '">Открыть чат ' + icon('arrowRight', 12) + '</a>';
    }
    if (statusKey === 'awaiting_seller') {
      actions += '<button type="button" class="btn btn-secondary btn-sm dr-cancel-btn" data-action="cancel-delivery-request" data-request="' + esc(req.id) + '">Отменить запрос</button>';
    } else if (statusKey === 'seller_declined' || (opts.context === 'orders' && (statusKey === 'expired' || statusKey === 'declined'))) {
      actions += '<button type="button" class="btn btn-primary btn-sm" data-action="reopen-delivery-request" data-request="' + esc(req.id) + '">Отправить новый запрос</button>';
    }

    var sellerTools = '';
    if (opts.context === 'chat' && statusKey === 'awaiting_seller') {
      sellerTools = '<details class="dr-seller-tools">' +
        '<summary><span class="dr-seller-dot"></span><span>Инструменты продавца</span>' + icon('chevronDown', 14, 'dr-seller-chevron') + '</summary>' +
        '<div class="dr-seller-body">' +
          '<p>Проверьте город, службу и пункт. Стоимость доставки продавец вводит вручную.</p>' +
          '<div class="dr-seller-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="delivery-offer" data-request="' + esc(req.id) + '">Рассчитать доставку</button>' +
            '<button type="button" class="dr-seller-decline" data-action="decline-delivery-request" data-request="' + esc(req.id) + '">Отклонить запрос</button>' +
          '</div>' +
        '</div>' +
      '</details>';
    }

    return '<article class="dr-card" data-request-card="' + esc(req.id) + '">' +
      '<div class="dr-card-head">' +
        '<span class="dr-card-kicker">' + icon('truck', 15) + '<span>Запрос доставки</span></span>' +
        '<span class="badge ' + st.cls + '">' + esc(st.label) + '</span>' +
      '</div>' +
      '<div class="dr-lot-row">' +
        '<img class="dr-lot-thumb" src="' + esc(safeImage(req.lotImage)) + '" alt="">' +
        '<div class="dr-lot-copy">' +
          '<a class="dr-lot-title" href="' + itemHref + '">' + esc(title) + '</a>' +
          '<span class="dr-lot-price">' + rubles(itemRub) + '<small>' + icon('lock', 10) + 'цена зафиксирована</small></span>' +
        '</div>' +
      '</div>' +
      '<div class="dr-details">' + rows + '</div>' +
      offerSummary +
      '<div class="dr-state-copy"><strong>' + esc(copyTitle) + '</strong><p>' + esc(copyText) + '</p></div>' +
      ((actions || sellerTools) ? '<div class="dr-card-foot"><div class="dr-card-actions">' + actions + '</div>' + sellerTools + '</div>' : '') +
      '<div class="dr-card-time">' + formatTimeHM(req.createdAt) + '</div>' +
    '</article>';
  }

  function deliveryOfferCardHtml(req) {
    if (!req || !req.offer) return '';
    var offer = req.offer;
    var statusKey = deliveryRequestDisplayStatus(req);
    var st = deliveryRequestStatusInfo(req);
    var amounts = deliveryRequestAmounts(req);
    var separate = offer.payer === 'separate';
    var method = deliveryServiceLabel(offer.service) + (offer.pickupPoint ? ' · ' + offer.pickupPoint : ' · пункт уточняется');
    var remaining = deliveryRequestRemaining(req);
    var statusBadge = statusKey === 'offer_sent' ? '<span class="dr-offer-timer">' + icon('clock', 12) + esc(remaining || '24 часа') + '</span>' : '<span class="badge ' + st.cls + '">' + esc(st.label) + '</span>';

    var lines = '' +
      '<div class="dr-offer-line"><span>Товар</span><strong>' + rubles(amounts.itemRub) + '</strong></div>' +
      (separate
        ? '<div class="dr-offer-line"><span>Оплата продавцу</span><strong>' + rubles(amounts.itemRub) + '</strong></div>' +
          '<div class="dr-offer-line"><span>Доставка перевозчику при получении</span><strong>' + rubles(amounts.deliveryRub) + '</strong></div>' +
          '<div class="dr-offer-line is-total"><span>Общие расходы</span><strong>' + rubles(amounts.totalRub) + '</strong></div>'
        : '<div class="dr-offer-line"><span>Доставка</span><strong>' + rubles(amounts.deliveryRub) + '</strong></div>' +
          '<div class="dr-offer-line is-total"><span>Итого</span><strong>' + rubles(amounts.totalRub) + '</strong></div>');

    var footer = '';
    if (statusKey === 'offer_sent') {
      /* No payment partner or server callback is connected in this mock:
         the CTA stays disabled and the request can never be marked paid here. */
      footer = '<div class="dr-payment-lock">' + icon('lock', 14) + '<span>Оплата через сайт пока не подключена.</span></div>' +
        '<button type="button" class="btn btn-primary dr-pay-btn" disabled aria-disabled="true">Перейти к оплате</button>' +
        '<button type="button" class="btn btn-secondary" data-action="decline-delivery-offer" data-request="' + esc(req.id) + '">Отказаться от предложения</button>';
    } else if (statusKey === 'expired') {
      footer = '<div class="dr-offer-closed is-expired">' + icon('clock', 15) + '<p><strong>Срок действия предложения истёк.</strong> Отправь продавцу новый запрос, чтобы пересчитать доставку.</p></div>' +
        '<button type="button" class="btn btn-primary" data-action="reopen-delivery-request" data-request="' + esc(req.id) + '">Отправить новый запрос</button>';
    } else if (statusKey === 'declined') {
      footer = '<div class="dr-offer-closed">' + icon('x', 15) + '<p>Вы отказались от предложения. Заказ не оформлен.</p></div>' +
        '<button type="button" class="btn btn-primary" data-action="reopen-delivery-request" data-request="' + esc(req.id) + '">Отправить новый запрос</button>';
    } else if (statusKey === 'cancelled') {
      footer = '<div class="dr-offer-closed">' + icon('x', 15) + '<p>Запрос отменён. Заказ не оформлен.</p></div>';
    }

    return '<article class="dr-card dr-offer-card" data-request-card="' + esc(req.id) + '">' +
      '<div class="dr-card-head">' +
        '<span class="dr-card-kicker">' + icon('package', 15) + '<span>Предложение продавца</span></span>' +
        statusBadge +
      '</div>' +
      '<div class="dr-offer-lot">' + esc(req.lotTitle || 'Товар') + '</div>' +
      '<div class="dr-offer-lines">' + lines +
        '<div class="dr-offer-method"><span>Способ доставки</span><strong>' + esc(method) + '</strong></div>' +
        (offer.eta ? '<div class="dr-offer-method"><span>Срок</span><strong>' + esc(offer.eta) + '</strong></div>' : '') +
        '<div class="dr-offer-method"><span>Оплата доставки</span><strong>' + (separate ? 'перевозчику отдельно' : 'включена в оплату заказа') + '</strong></div>' +
      '</div>' +
      '<div class="dr-offer-foot">' + footer + '</div>' +
      '<div class="dr-card-time">' + formatTimeHM(offer.createdAt) + '</div>' +
    '</article>';
  }

  function activeDeliveryRequests() {
    return (state.deliveryRequests || []).filter(function (req) {
      if (!req || req.buyerId !== 'me') return false;
      var status = deliveryRequestDisplayStatus(req);
      return status === 'awaiting_seller' || status === 'offer_sent' || status === 'expired';
    }).sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
  }

  function deliveryRequestsSectionHtml(filter) {
    if (filter !== 'all' && filter !== 'active') return '';
    var list = activeDeliveryRequests();
    if (!list.length) return '';
    return '<section class="delivery-requests-section">' +
      '<div class="delivery-requests-head"><div><span class="delivery-requests-kicker">' + icon('truck', 13) + 'До оплаты</span><h2>Запросы доставки</h2></div><span class="delivery-requests-count">' + list.length + '</span></div>' +
      '<div class="delivery-requests-list">' + list.map(function (req) { return deliveryRequestCardHtml(req, { context: 'orders' }); }).join('') + '</div>' +
    '</section>';
  }

  function openDeliveryRequestModal(lotId, prefill) {
    var lot = getLotById(lotId);
    if (!lot) { toast('Объявление недоступно', 'info'); return; }
    if (isOwnLot(lot)) { toast('Это ваше объявление', 'info'); return; }
    var seller = sellerForLot(lot);
    if (!seller) { toast('Продавец не найден', 'error'); return; }
    prefill = prefill || {};
    var service = DELIVERY_SERVICES.indexOf(prefill.service) !== -1 ? prefill.service : 'unknown';
    var serviceOptions = DELIVERY_SERVICES.map(function (key) {
      return '<option value="' + key + '"' + (service === key ? ' selected' : '') + '>' + esc(deliveryServiceLabel(key)) + '</option>';
    }).join('');
    var html = '' +
      '<div class="modal-head dr-modal-head">' +
        '<div class="modal-head-text">' +
          '<div class="modal-kicker">Запрос продавцу</div>' +
          '<div class="modal-title">Параметры доставки</div>' +
          '<div class="modal-sub">Продавец проверит варианты и пришлёт точную стоимость. Оплата на этом шаге не нужна.</div>' +
        '</div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="delivery-request" data-id="' + esc(lot.id) + '" novalidate>' +
        '<div class="modal-body dr-modal-body">' +
          '<div class="dr-modal-lot">' +
            '<img src="' + esc(safeImage(lotImages(lot)[0])) + '" alt="">' +
            '<div><strong>' + esc(lot.title) + '</strong><span>' + rub(lot.price) + ' · цена товара без доставки</span></div>' +
          '</div>' +
          '<div class="dr-form-grid">' +
            '<label class="dr-field is-full"><span>Город получения <b>*</b></span><input type="text" name="city" required maxlength="80" autocomplete="address-level2" placeholder="Например, Пенза" value="' + esc(prefill.city || '') + '"></label>' +
            '<label class="dr-field is-full"><span>Предпочтительная служба доставки</span><select name="service">' + serviceOptions + '</select></label>' +
            '<label class="dr-field is-full"><span>Пункт выдачи или постамат</span><input type="text" name="pickupPoint" maxlength="120" placeholder="Необязательно — можно согласовать в чате" value="' + esc(prefill.pickupPoint || '') + '"></label>' +
            '<label class="dr-field is-full"><span>Комментарий продавцу</span><textarea name="comment" rows="3" maxlength="500" placeholder="Необязательно">' + esc(prefill.comment || '') + '</textarea></label>' +
          '</div>' +
          '<div class="dr-form-note">' + icon('info', 13) + '<span>Полный домашний адрес на этом шаге не нужен — его можно согласовать с продавцом в чате после расчёта. Служба доставки — ваше пожелание, продавец подтвердит вариант.</span></div>' +
          '<div class="dr-form-error" id="deliveryRequestError" role="alert"></div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button>' +
          '<button type="submit" class="btn btn-primary">' + icon('send', 14) + 'Отправить запрос продавцу</button>' +
        '</div>' +
      '</form>';
    openModal(html, { className: 'delivery-request-modal' });
  }

  function submitDeliveryRequest(form) {
    var lot = getLotById(form.getAttribute('data-id'));
    if (!lot) { toast('Объявление недоступно', 'info'); closeModal(); return; }
    if (isOwnLot(lot)) { toast('Это ваше объявление', 'info'); closeModal(); return; }
    var city = String((form.querySelector('[name="city"]') || {}).value || '').trim();
    var service = String((form.querySelector('[name="service"]') || {}).value || 'unknown');
    var pickupPoint = String((form.querySelector('[name="pickupPoint"]') || {}).value || '').trim();
    var comment = String((form.querySelector('[name="comment"]') || {}).value || '').trim();
    var error = $('#deliveryRequestError');
    if (city.length < 2) {
      if (error) { error.textContent = 'Укажите город получения.'; error.classList.add('is-show'); }
      var cityInput = form.querySelector('[name="city"]');
      if (cityInput) { cityInput.classList.add('is-error'); try { cityInput.focus(); } catch (e) {} }
      return;
    }
    if (DELIVERY_SERVICES.indexOf(service) === -1) service = 'unknown';
    var seller = sellerForLot(lot);
    if (!seller) { if (error) { error.textContent = 'Не удалось определить продавца.'; error.classList.add('is-show'); } return; }
    var chat = ensureChat(seller.id, lot.id);
    if (!chat) { if (error) { error.textContent = 'Чат с продавцом недоступен.'; error.classList.add('is-show'); } return; }

    var now = Date.now();
    var req = {
      id: 'DR-' + now.toString(36).slice(-6).toUpperCase(),
      chatId: chat.id,
      lotId: lot.id,
      lotTitle: lot.title,
      lotImage: lotImages(lot)[0] || placeholderImage(),
      sellerId: seller.id,
      buyerId: 'me',
      price: Number(lot.price) || 0,
      priceRub: Math.round((Number(lot.price) || 0) * RUB_RATE),
      city: city.slice(0, 80),
      service: service,
      pickupPoint: pickupPoint.slice(0, 120),
      comment: comment.slice(0, 500),
      status: 'awaiting_seller',
      createdAt: now,
      offer: null
    };
    if (!Array.isArray(state.deliveryRequests)) state.deliveryRequests = [];
    state.deliveryRequests.unshift(req);

    var ts = nextChatTs(chat);
    chat.messages.push({ id: uid('msg'), type: 'delivery_request', from: 'me', requestId: req.id, ts: ts });
    chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Запрос отправлен продавцу. Оплата ещё не произведена.', ts: ts + 1000 });
    chat.lotId = lot.id;
    chat.orderId = null;
    chat.updatedAt = ts + 1000;
    chat.unread = 0;
    saveState();
    closeModal();
    updateHeader();
    navigateTo('#/messages/' + chat.id);
    toast('Запрос отправлен продавцу', 'success');
  }

  function openDeliveryOfferModal(requestId) {
    var req = deliveryRequestById(requestId);
    if (!req) { toast('Запрос не найден', 'error'); return; }
    if (deliveryRequestDisplayStatus(req) !== 'awaiting_seller') { toast('По этому запросу уже есть ответ', 'info'); return; }
    var defaultService = ['cdek', 'ozon', 'russianpost', '5post', 'yandex'].indexOf(req.service) !== -1 ? req.service : 'cdek';
    var serviceOptions = ['cdek', 'ozon', 'russianpost', '5post', 'yandex'].map(function (key) {
      return '<option value="' + key + '"' + (defaultService === key ? ' selected' : '') + '>' + esc(deliveryServiceLabel(key)) + '</option>';
    }).join('');
    var point = String(req.pickupPoint || '').trim();
    var itemRub = deliveryRequestAmounts(req).itemRub;
    var html = '' +
      '<div class="modal-head dr-modal-head">' +
        '<div class="modal-head-text">' +
          '<div class="modal-kicker">Продавец · запрос №' + esc(req.id) + '</div>' +
          '<div class="modal-title">Рассчитать доставку</div>' +
          '<div class="modal-sub">Покупатель ещё не оплатил товар. Сначала предложите доставку и итоговую стоимость.</div>' +
        '</div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="delivery-offer" data-id="' + esc(req.id) + '" novalidate>' +
        '<div class="modal-body dr-modal-body">' +
          '<div class="dr-seller-request">' +
            '<a class="dr-seller-request-title" href="#/product/' + encodeURIComponent(req.lotId) + '">' + esc(req.lotTitle || 'Товар') + '</a>' +
            '<div class="dr-seller-request-price">' + rubles(itemRub) + ' <small>цена зафиксирована</small></div>' +
            '<div class="dr-seller-request-grid">' +
              '<span>Город</span><strong>' + esc(req.city || '—') + '</strong>' +
              '<span>Служба</span><strong>' + esc(deliveryServiceLabel(req.service)) + '</strong>' +
              '<span>Пункт</span><strong>' + esc(point || 'не указан') + '</strong>' +
              (req.comment ? '<span>Комментарий</span><strong>' + esc(req.comment) + '</strong>' : '') +
            '</div>' +
          '</div>' +
          (point ? '' : '<div class="dr-form-warning">' + icon('alert', 14) + '<span>Покупатель не указал пункт выдачи. Если без него нельзя точно рассчитать доставку, сначала уточните пункт в чате.</span><button type="button" class="dr-ask-point-btn" data-action="delivery-ask-point" data-request="' + esc(req.id) + '">Спросить пункт в чате</button></div>') +
          '<div class="dr-form-grid">' +
            '<label class="dr-field"><span>Служба доставки <b>*</b></span><select name="service">' + serviceOptions + '</select></label>' +
            '<label class="dr-field"><span>Пункт выдачи или постамат</span><input type="text" name="pickupPoint" maxlength="120" placeholder="Если известен" value="' + esc(point) + '"></label>' +
            '<label class="dr-field"><span>Стоимость доставки, ₽ <b>*</b></span><input type="number" name="cost" min="0" max="999999" step="10" inputmode="numeric" placeholder="350" required></label>' +
            '<label class="dr-field"><span>Срок доставки</span><input type="text" name="eta" maxlength="60" placeholder="Например, 2–4 дня"></label>' +
          '</div>' +
          '<fieldset class="dr-payer-field"><legend>Кто и когда оплачивает доставку</legend>' +
            '<label class="dr-radio"><input type="radio" name="payer" value="included" checked><span><strong>Включена в оплату заказа</strong><small>Покупатель оплачивает товар и доставку одной суммой.</small></span></label>' +
            '<label class="dr-radio"><input type="radio" name="payer" value="separate"><span><strong>Оплачивается перевозчику отдельно</strong><small>Покупатель платит за товар на сайте, а доставку — при получении.</small></span></label>' +
          '</fieldset>' +
          '<div class="dr-offer-preview">' +
            '<div><span>Товар</span><strong>' + rubles(itemRub) + '</strong></div>' +
            '<div><span>Доставка</span><strong data-offer-delivery>0 ₽</strong></div>' +
            '<div class="is-total"><span data-offer-total-label>Итого</span><strong data-offer-total>' + rubles(itemRub) + '</strong></div>' +
          '</div>' +
          '<div class="dr-form-note">' + icon('lock', 13) + '<span>Цена товара зафиксирована в момент запроса и не редактируется. Итоговая сумма рассчитывается автоматически.</span></div>' +
          '<div class="dr-form-error" id="deliveryOfferError" role="alert"></div>' +
        '</div>' +
        '<div class="modal-foot">' +
          '<button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button>' +
          '<button type="submit" class="btn btn-primary">' + icon('send', 14) + 'Отправить предложение покупателю</button>' +
        '</div>' +
      '</form>';
    openModal(html, { className: 'delivery-offer-modal' });
    var offerForm = document.querySelector('form[data-form="delivery-offer"]');
    if (offerForm) {
      var syncTotal = function () { updateDeliveryOfferTotal(offerForm); };
      offerForm.addEventListener('input', syncTotal);
      offerForm.addEventListener('change', syncTotal);
      syncTotal();
    }
  }

  function updateDeliveryOfferTotal(form) {
    if (!form) return;
    var req = deliveryRequestById(form.getAttribute('data-id'));
    if (!req) return;
    var itemRub = deliveryRequestAmounts(req).itemRub;
    var costField = form.querySelector('[name="cost"]');
    var cost = Number(String(costField ? costField.value : '').replace(/[^0-9]/g, ''));
    if (!isFinite(cost) || cost < 0) cost = 0;
    var total = itemRub + Math.round(cost);
    var payer = (form.querySelector('[name="payer"]:checked') || {}).value || 'included';
    var deliveryEl = form.querySelector('[data-offer-delivery]');
    var totalEl = form.querySelector('[data-offer-total]');
    var labelEl = form.querySelector('[data-offer-total-label]');
    if (deliveryEl) deliveryEl.textContent = rubles(cost);
    if (totalEl) totalEl.textContent = rubles(total);
    if (labelEl) labelEl.textContent = payer === 'separate' ? 'Общие расходы' : 'Итого';
  }

  function submitDeliveryOffer(form) {
    var req = deliveryRequestById(form.getAttribute('data-id'));
    if (!req) { toast('Запрос не найден', 'error'); closeModal(); return; }
    if (deliveryRequestDisplayStatus(req) !== 'awaiting_seller') { toast('По этому запросу уже есть ответ', 'info'); closeModal(); return; }
    var service = String((form.querySelector('[name="service"]') || {}).value || '');
    var pickupPoint = String((form.querySelector('[name="pickupPoint"]') || {}).value || '').trim();
    var costRaw = String((form.querySelector('[name="cost"]') || {}).value || '').replace(/[^0-9]/g, '');
    var cost = Number(costRaw);
    var payer = ((form.querySelector('[name="payer"]:checked') || {}).value === 'separate') ? 'separate' : 'included';
    var eta = String((form.querySelector('[name="eta"]') || {}).value || '').trim();
    var error = $('#deliveryOfferError');
    if (['cdek', 'ozon', 'russianpost', '5post', 'yandex'].indexOf(service) === -1) {
      if (error) { error.textContent = 'Выберите службу доставки.'; error.classList.add('is-show'); }
      return;
    }
    if (!costRaw || !isFinite(cost) || cost < 0) {
      if (error) { error.textContent = 'Укажите стоимость доставки в рублях.'; error.classList.add('is-show'); }
      var costField = form.querySelector('[name="cost"]');
      if (costField) { costField.classList.add('is-error'); try { costField.focus(); } catch (e) {} }
      return;
    }
    if (!pickupPoint && !String(req.pickupPoint || '').trim()) {
      if (error) { error.textContent = 'Укажите пункт выдачи или сначала уточните его у покупателя в чате.'; error.classList.add('is-show'); }
      var pointField = form.querySelector('[name="pickupPoint"]');
      if (pointField) { pointField.classList.add('is-error'); try { pointField.focus(); } catch (e) {} }
      return;
    }
    var now = Date.now();
    req.offer = {
      service: service,
      pickupPoint: pickupPoint.slice(0, 120) || String(req.pickupPoint || '').slice(0, 120),
      deliveryPrice: round2(cost / RUB_RATE),
      deliveryCostRub: Math.round(cost),
      payer: payer,
      eta: eta.slice(0, 60),
      createdAt: now,
      expiresAt: now + 24 * 3600 * 1000
    };
    req.status = 'offer_sent';
    var chat = deliveryRequestChat(req);
    if (chat) {
      var ts = nextChatTs(chat);
      chat.messages.push({ id: uid('msg'), type: 'delivery_offer', from: 'seller', requestId: req.id, ts: ts });
      chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Продавец рассчитал доставку. Проверь итоговую стоимость и выбери, продолжить или отказаться.', ts: ts + 1000 });
      chat.updatedAt = ts + 1000;
      chat.unread = 0;
    }
    saveState();
    closeModal();
    updateHeader();
    if (chat) navigateTo('#/messages/' + chat.id);
    toast('Предложение отправлено покупателю', 'success');
  }

  function cancelDeliveryRequest(requestId) {
    var req = deliveryRequestById(requestId);
    if (!req) return;
    if (deliveryRequestDisplayStatus(req) !== 'awaiting_seller') {
      toast('Запрос уже нельзя отменить на этом шаге', 'info');
      return;
    }
    req.status = 'cancelled';
    req.cancelledAt = Date.now();
    var chat = deliveryRequestChat(req);
    if (chat) {
      var ts = nextChatTs(chat);
      chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Покупатель отменил запрос. Заказ не оформлен, оплата не произведена.', ts: ts });
      chat.updatedAt = ts;
    }
    saveState();
    render();
    toast('Запрос отменён', 'info');
  }

  function declineDeliveryOffer(requestId) {
    var req = deliveryRequestById(requestId);
    if (!req) return;
    if (deliveryRequestDisplayStatus(req) !== 'offer_sent') {
      toast('Предложение уже неактуально', 'info');
      return;
    }
    req.status = 'declined';
    req.declinedAt = Date.now();
    var chat = deliveryRequestChat(req);
    if (chat) {
      var ts = nextChatTs(chat);
      chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Покупатель отказался от предложения. Заказ не оформлен.', ts: ts });
      chat.updatedAt = ts;
    }
    saveState();
    render();
    toast('Вы отказались от предложения', 'info');
  }

  function declineDeliveryRequestBySeller(requestId) {
    var req = deliveryRequestById(requestId);
    if (!req) return;
    if (deliveryRequestDisplayStatus(req) !== 'awaiting_seller') {
      toast('Запрос уже обработан', 'info');
      return;
    }
    req.status = 'seller_declined';
    req.sellerDeclinedAt = Date.now();
    var chat = deliveryRequestChat(req);
    if (chat) {
      var ts = nextChatTs(chat);
      chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Продавец отклонил запрос. Заказ не оформлен, оплата не произведена.', ts: ts });
      chat.updatedAt = ts;
    }
    saveState();
    render();
    toast('Запрос отклонён', 'info');
  }

  function askDeliveryPoint(requestId) {
    var req = deliveryRequestById(requestId);
    if (!req) return;
    var chat = deliveryRequestChat(req);
    if (!chat) { toast('Чат не найден', 'error'); return; }
    var ts = nextChatTs(chat);
    chat.messages.push({
      id: uid('msg'),
      type: 'text',
      from: 'seller',
      text: 'Уточните, пожалуйста, удобный пункт выдачи или постамат — без него не смогу точно рассчитать доставку.',
      ts: ts
    });
    chat.updatedAt = ts;
    saveState();
    closeModal();
    navigateTo('#/messages/' + chat.id);
    toast('Сообщение отправлено покупателю', 'success');
  }

  function reopenDeliveryRequest(requestId) {
    var req = deliveryRequestById(requestId);
    if (!req) return;
    openDeliveryRequestModal(req.lotId, req);
  }

  function deliveryRequestMessageHtml(msg, chat) {
    var req = deliveryRequestById(msg.requestId);
    if (!req) {
      return '<div class="system-row"><div class="system-card"><span class="system-icon">' + icon('alert', 12) + '</span><div>Запрос доставки больше недоступен.<span class="system-time">' + formatTimeHM(msg.ts) + '</span></div></div></div>';
    }
    if (msg.type === 'delivery_offer') {
      return '<div class="dr-message-row is-offer">' + deliveryOfferCardHtml(req) + '</div>';
    }
    return '<div class="dr-message-row">' + deliveryRequestCardHtml(req, { context: 'chat' }) + '</div>';
  }

  function renderOrdersPage() {
    var filter = state.ui.orderFilter || 'all';
    if (filter === 'dispute') { filter = 'all'; state.ui.orderFilter = 'all'; }
    var counts = {
      all: state.orders.length,
      active: state.orders.filter(function (o) { return o.status === 'escrow' || o.status === 'shipped' || o.status === 'pickup'; }).length,
      completed: state.orders.filter(function (o) { return o.status === 'completed'; }).length
    };
    var list = state.orders.filter(function (o) {
      if (filter === 'all') return true;
      if (filter === 'active') return o.status === 'escrow' || o.status === 'shipped' || o.status === 'pickup';
      return o.status === filter;
    });

    var tabs = [
      { id: 'all', label: 'Все заказы', count: counts.all },
      { id: 'active', label: 'Активные', count: counts.active },
      { id: 'completed', label: 'Завершённые', count: counts.completed }
    ].map(function (t) {
      return '<button type="button" class="filter-tab ' + (filter === t.id ? 'active' : '') + '" data-action="order-filter" data-filter="' + t.id + '">' + t.label + '<span class="count">' + t.count + '</span></button>';
    }).join('');

    var listHtml = list.map(function (o) {
      var st = orderStatusInfo(o.status);
      var support = orderSupportRequest(o);
      var supportAction = support && support.status !== 'closed'
        ? '<a class="btn btn-outline-pink" href="#/disputes/' + encodeURIComponent(support.id) + '">Обращение №' + esc(supportRequestNumber(support)) + '</a>'
        : '<button type="button" class="btn btn-secondary" data-action="report-order-problem" data-id="' + esc(o.id) + '">' + icon('alert', 13) + 'Сообщить о проблеме</button>';
      return '<div class="order-list-card">' +
        '<img class="order-list-thumb" src="' + esc(safeImage(o.items[0] && o.items[0].image)) + '" alt="">' +
        '<div class="order-list-body">' +
          '<div class="order-list-top">' +
            '<span class="order-list-num">Заказ #' + esc(o.id) + '</span>' +
            '<span class="badge ' + st.cls + '">' + st.label + '</span>' +
            (support && o.status !== 'dispute' ? disputeStatusBadge(support.status) : '') +
            '<span class="order-list-date">' + formatDate(o.createdAt) + '</span>' +
          '</div>' +
          '<div class="order-list-title">' + esc(orderTitle(o)) + '</div>' +
          '<div class="order-list-bottom"><span class="order-list-price">' + rub(o.total) + '<small>≈ ' + usd(o.total) + '</small></span>' +
            '<span class="muted" style="font-size:11px">' + esc(o.delivery ? o.delivery.provider : 'СДЭК') + ' · ' + esc(o.delivery ? o.delivery.point : '') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="order-list-actions"><a class="btn btn-secondary" href="#/order/' + encodeURIComponent(o.id) + '">Открыть заказ ' + icon('arrowRight', 13) + '</a>' + supportAction + '</div>' +
      '</div>';
    }).join('');

    var empty = '<div class="empty-state compact">' +
      '<div class="empty-orbit">' + icon('package', 26) + '</div>' +
      '<h2 class="empty-title">' + (filter === 'all' ? 'Заказов пока нет' : 'В этой категории пусто') + '</h2>' +
      '<p class="empty-text">' + (filter === 'all' ? 'Оформите первый заказ — он появится здесь с трекингом и подтверждением получения.' : 'Попробуйте выбрать другой фильтр.') + '</p>' +
      (filter === 'all' ? '<div class="empty-actions"><a class="btn btn-primary" href="#/catalog">Перейти в каталог</a></div>' : '') +
    '</div>';

    var requestsHtml = deliveryRequestsSectionHtml(filter);
    var ordersEmpty = requestsHtml && (filter === 'all' || filter === 'active')
      ? '<div class="empty-state compact"><div class="empty-orbit">' + icon('package', 26) + '</div><h2 class="empty-title">Оформленных заказов пока нет</h2><p class="empty-text">Когда вы согласуете доставку и оплатите заказ, он появится здесь.</p><div class="empty-actions"><a class="btn btn-primary" href="#/catalog">Перейти в каталог</a></div></div>'
      : empty;
    return '<div class="account-layout">' +
      accountSidebar('orders') +
      '<div class="account-main">' +
        '<div class="account-head">' +
          '<div><h1>Мои заказы</h1><p class="page-subtitle">Заказы и доставка.</p></div>' +
        '</div>' +
        '<div class="stats-row">' +
          '<div class="stat-card"><div class="stat-label">' + icon('truck', 13) + 'Активных заказов</div><div class="stat-value">' + counts.active + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">' + icon('package', 13) + 'Сумма активных заказов</div><div class="stat-value pink">' + rub(escrowTotal()) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">' + icon('checkCircle', 13) + 'Завершено заказов</div><div class="stat-value">' + counts.completed + '</div></div>' +
        '</div>' +
        '<div class="filter-tabs">' + tabs + '</div>' +
        requestsHtml +
        (list.length ? listHtml : ordersEmpty) +
      '</div>' +
    '</div>';
  }

  function mapSvg() {
    return '<svg viewBox="0 0 560 162" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="560" height="162" fill="#171219"/>' +
      '<g stroke="#2b2231" stroke-width="11" stroke-linecap="round" opacity=".85">' +
        '<path d="M-20 34 590 8"/><path d="M-10 128 580 150"/><path d="M92 -20 58 190"/><path d="M350 -14 388 184"/><path d="M486 -20 452 190"/>' +
      '</g>' +
      '<g stroke="#241d2b" stroke-width="4" stroke-linecap="round">' +
        '<path d="M-20 73 590 54"/><path d="M-10 101 580 112"/><path d="M150 -20 136 190"/><path d="M270 -20 282 190"/><path d="M410 -20 430 190"/>' +
      '</g>' +
      '<g fill="#1c1620" stroke="#281f2e" stroke-width="1">' +
        '<rect x="15" y="44" width="58" height="18" rx="2" transform="rotate(-2 44 53)"/>' +
        '<rect x="104" y="82" width="34" height="24" rx="2"/>' +
        '<rect x="166" y="14" width="52" height="24" rx="2" transform="rotate(2 192 26)"/>' +
        '<rect x="182" y="62" width="62" height="30" rx="2"/>' +
        '<rect x="298" y="22" width="38" height="20" rx="2"/>' +
        '<rect x="306" y="76" width="68" height="26" rx="2"/>' +
        '<rect x="398" y="118" width="46" height="26" rx="2"/>' +
        '<rect x="500" y="40" width="44" height="30" rx="2"/>' +
        '<rect x="34" y="124" width="42" height="20" rx="2"/>' +
        '<rect x="226" y="120" width="40" height="22" rx="2"/>' +
      '</g>' +
      '<g fill="#241a28" opacity=".8">' +
        '<circle cx="268" cy="76" r="3"/><circle cx="456" cy="58" r="2.5"/><circle cx="126" cy="100" r="2.5"/>' +
      '</g>' +
      '<circle cx="280" cy="78" r="26" fill="rgba(255,47,120,.13)"/>' +
      '<path d="M280 59c-7 0-12.5 5.4-12.5 12.2 0 8.8 12.5 22.8 12.5 22.8s12.5-14 12.5-22.8C292.5 64.4 287 59 280 59Z" fill="#ff2f78"/>' +
      '<circle cx="280" cy="71.5" r="4.8" fill="#fff"/>' +
      '<rect x="295" y="84" width="58" height="18" rx="4" fill="#130f17" stroke="#3a2c45"/>' +
      '<text x="324" y="96.5" text-anchor="middle" fill="#d9ccdf" font-family="Inter, sans-serif" font-size="8">Постамат</text>' +
      '<text x="34" y="142" fill="#6f6379" font-family="Inter, sans-serif" font-size="9">ул. Московская</text>' +
      '<text x="400" y="33" fill="#6f6379" font-family="Inter, sans-serif" font-size="8" transform="rotate(5 400 33)">ул. Кирова</text>' +
    '</svg>';
  }

  function renderOrderPage(orderId) {
    var order = orderById(orderId);
    if (!order) {
      return '<div class="account-layout">' + accountSidebar('orders') +
        '<div class="account-main"><div class="empty-state compact">' +
          '<div class="empty-orbit">' + icon('package', 26) + '</div>' +
          '<h2 class="empty-title">Заказ не найден</h2>' +
          '<p class="empty-text">Возможно, ссылка устарела.</p>' +
          '<div class="empty-actions"><a class="btn btn-primary" href="#/orders">К моим заказам</a></div>' +
        '</div></div></div>';
    }

    var status = order.status;
    var isCompleted = status === 'completed';
    var isDispute = status === 'dispute';
    var isPickup = status === 'pickup';
    var isShipped = status === 'shipped';
    var isEscrow = status === 'escrow';
    var step2Done = !isEscrow;
    var step3Done = isPickup || isCompleted;
    var step3Current = isShipped || isDispute;
    var step4Done = isPickup || isCompleted;
    var fillPercent = isEscrow ? 0 : (isPickup || isCompleted ? 100 : 33);
    var st = orderStatusInfo(status);
    var dispute = orderSupportRequest(order);
    var paymentPending = !!order.paymentPending;
    var frozenPriceNote = order.totalRub
      ? 'Товар ' + rubles(order.itemTotalRub || 0) + ' · Доставка ' + rubles(order.deliveryCostRub || 0) + ' · Итого ' + rubles(order.totalRub) + '.'
      : '';

    var timeline = '' +
      '<div class="stepper">' +
        '<div class="stepper-line"><div class="stepper-line-fill" style="width:' + fillPercent + '%"></div></div>' +
        '<div class="stepper-grid">' +
          '<div class="step done"><div class="step-node">' + icon('checkCircle', 20) + '</div><div class="step-label">Заказ оформлен<br>на НОШЕНО</div></div>' +
          '<div class="step ' + (step2Done ? 'done' : 'current') + '"><div class="step-node">' + icon('package', 20) + '</div><div class="step-label">Товар отправлен<br>продавцом</div></div>' +
          '<div class="step ' + (step3Done ? 'done' : (step3Current ? 'current' : '')) + '"><div class="step-node">' + icon('truck', 21) + '</div><div class="step-label">В пути<br>к постамату</div></div>' +
          '<div class="step ' + (step4Done ? 'done' : '') + '"><div class="step-node">' + icon('mapPin', 20) + '</div><div class="step-label">Товар в постамате</div></div>' +
        '</div>' +
      '</div>';

    var provider = order.delivery ? order.delivery.provider : 'СДЭК';
    var providerLogo = provider === 'Ozon' ? 'OZON' : 'CDEK';
    var providerClass = provider === 'Ozon' ? 'cdek-logo' : 'cdek-logo';
    var mapBlock = isEscrow
      ? '<div class="map-box is-placeholder" style="display:flex;align-items:center;justify-content:center;color:#7f7289;font-size:11px;gap:7px">' + icon('clock', 15) + 'Ожидаем отправку продавцом</div>'
      : '<div class="map-box">' + mapSvg() +
          '<div class="map-pin-label">' + esc(order.delivery.point) + '</div>' +
          '<span class="map-badge">' + icon('mapPin', 10) + 'Яндекс Карты</span>' +
          '<span class="map-expand">' + icon('expand', 12) + '</span>' +
        '</div>';

    var rightCard = '';
    var completedSupportAction = dispute && dispute.status !== 'closed'
      ? '<a class="btn btn-outline-pink" href="#/disputes/' + encodeURIComponent(dispute.id) + '">Обращение №' + esc(supportRequestNumber(dispute)) + '</a>'
      : '<button type="button" class="btn btn-secondary" data-action="report-order-problem" data-id="' + esc(order.id) + '">' + icon('alert', 15) + 'Сообщить о проблеме</button>';
    if (isCompleted) {
      rightCard = '<div class="await-card panel">' +
        '<div class="await-head">' + icon('checkCircle', 18) + 'Заказ получен</div>' +
        '<div class="countdown" style="margin:10px 0 16px"><div class="countdown-part" style="min-width:0"><div class="countdown-value" style="font-size:30px">✓</div><div class="countdown-cap">получение подтверждено</div></div></div>' +
        '<div class="warning-box" style="border-color:rgba(47,214,123,.3);background:rgba(47,214,123,.07);color:#8fe6b8">' + icon('checkCircle', 15) + 'Спасибо, что подтвердили получение. Теперь можно оставить отзыв по сделке.</div>' +
        '<div class="await-actions">' + completedSupportAction + '<a class="btn btn-secondary" href="#/support">Поддержка</a></div>' +
      '</div>';
    } else if (isDispute) {
      rightCard = '<div class="await-card panel">' +
        '<div class="await-head" style="color:#ffcf91">' + icon('alert', 18) + 'Обращение в поддержку</div>' +
        '<div class="warning-box" style="margin-top:10px">' + icon('info', 15) + 'Поддержка проверит, были ли нарушены правила НОШЕНО. Пока идёт разбор, деньги остаются на площадке; возврат рассматривается по правилам сервиса.</div>' +
        (dispute ? '<div class="delivery-provider" style="padding:4px 0 14px"><div class="verify-icon">' + icon('headset', 18) + '</div><div class="pickup-info"><div class="pickup-name">Обращение №' + esc(supportRequestNumber(dispute)) + '</div><div class="pickup-hours">' + esc(dispute.reason) + '</div></div></div>' : '') +
        '<div class="await-actions">' + (dispute ? '<a class="btn btn-outline-pink" href="#/disputes/' + encodeURIComponent(dispute.id) + '">Открыть обращение ' + icon('arrowRight', 13) + '</a>' : '<button type="button" class="btn btn-secondary" data-action="report-order-problem" data-id="' + esc(order.id) + '">' + icon('alert', 15) + 'Сообщить о проблеме</button>') + '</div>' +
      '</div>';
    } else {
      var countdownPart = '<div class="countdown" data-countdown="' + order.deadline + '">' +
        '<div class="countdown-part"><div class="countdown-value" data-cd="h">48</div><div class="countdown-cap">часов</div></div>' +
        '<div class="countdown-part"><div class="countdown-value" data-cd="m">00</div><div class="countdown-cap">минут</div></div>' +
        '<div class="countdown-part"><div class="countdown-value" data-cd="s">00</div><div class="countdown-cap">секунд</div></div>' +
      '</div>';
      var awaitTitle = isPickup ? 'Ожидайте получения' : (isShipped ? 'Товар в пути' : 'Ожидайте отправки');
      var warning = isPickup
        ? 'Подтвердите получение в течение 48 часов после прибытия товара в постамат'
        : (isShipped ? 'Товар едет в постамат. Подтверждение станет доступно после прибытия.' : (paymentPending ? 'Заказ создан из принятого предложения. Оплата через сайт пока не подключена; цена товара и доставки уже зафиксирована.' : 'Продавец готовит и упаковывает заказ. Обычно отправка занимает до 24 часов.'));
      var primary = isPickup
        ? '<button type="button" class="btn btn-green" data-action="open-confirm-receipt" data-id="' + esc(order.id) + '">' + icon('checkCircle', 17) + 'Подтвердить получение</button>'
        : '<button type="button" class="btn btn-secondary" disabled>' + icon('clock', 15) + (isShipped ? 'Ожидается прибытие в постамат' : 'Ожидается отправка') + '</button>';
      var problemAction = dispute && dispute.status !== 'closed'
        ? '<a class="btn btn-outline-pink" href="#/disputes/' + encodeURIComponent(dispute.id) + '">Обращение №' + esc(supportRequestNumber(dispute)) + '</a>'
        : '<button type="button" class="btn btn-danger-outline" data-action="report-order-problem" data-id="' + esc(order.id) + '">' + icon('alert', 15) + 'Сообщить о проблеме</button>';

      rightCard = '<div class="await-card panel">' +
        '<div class="await-head">' + icon('clock', 18) + awaitTitle + '</div>' +
        (isPickup || isShipped ? countdownPart : '<div class="countdown" style="margin:8px 0 16px"><div class="countdown-part" style="min-width:0"><div class="countdown-value" style="font-size:30px">—</div><div class="countdown-cap">таймер начнётся после прибытия</div></div></div>') +
        '<div class="warning-box">' + icon('alert', 15) + warning + '</div>' +
        '<div class="await-actions">' + primary + problemAction + '</div>' +
        (!isPickup ? '<button type="button" class="btn btn-ghost" style="margin-top:8px;width:100%;font-size:11px" data-action="advance-order" data-id="' + esc(order.id) + '">Демо: продвинуть доставку ' + icon('refresh', 12) + '</button>' : '') +
      '</div>';
    }

    var trackingPill = order.delivery.tracking
      ? '<span class="tracking-pill">Отслеживание: <strong>#' + esc(order.delivery.tracking) + '</strong></span>'
      : '<span class="tracking-pill is-muted">Отслеживание появится после отправки</span>';
    var deliveryHead = '<div class="delivery-head">' + icon('truck', 18) + 'Доставка через ' + esc(provider) + trackingPill + '</div>';
    var pickupHours = order.delivery.hours ? '<div class="pickup-hours">Режим работы: ' + esc(order.delivery.hours) + '</div>' : '';
    var deliveryBody = '<div class="delivery-provider"><div class="' + providerClass + '">' + providerLogo + '</div><div class="pickup-info"><div class="pickup-name">' + esc(order.delivery.point) + '</div><div>' + icon('mapPin', 11) + ' ' + esc(order.delivery.address) + '</div>' + pickupHours + '</div></div>';

    var itemsHtml = '<div class="order-items-panel panel">' +
      '<div class="panel-head" style="margin-bottom:4px"><div class="panel-title">' + icon('package', 16) + 'Состав заказа</div><span class="panel-sub">' + order.items.length + ' ' + plural(order.items.length, ['товар', 'товара', 'товаров']) + '</span></div>' +
      order.items.map(function (it) {
        var optText = optionsText(it.options);
        return '<div class="order-item-row">' +
          '<img class="order-item-thumb" src="' + esc(safeImage(it.image)) + '" alt="">' +
          '<div><div class="order-item-title">' + esc(it.title) + '</div><div class="order-item-sub">' + (it.seller && it.seller.id ? '<a href="#/seller/' + encodeURIComponent(it.seller.id) + '" data-action="seller-profile" data-seller="' + esc(it.seller.id) + '" class="order-seller-link">' + esc(it.seller.name) + '</a>' : esc(it.seller ? it.seller.name : 'Продавец')) + (optText ? ' · ' + esc(optText) : '') + ' · ' + it.qty + ' шт.</div></div>' +
          '<div class="order-item-price">' + rub(it.price * it.qty) + '<small>≈ ' + usd(it.price * it.qty) + '</small></div>' +
        '</div>';
      }).join('') +
    '</div>';

    return '<div class="account-layout">' +
      accountSidebar('orders') +
      '<div class="account-main">' +
        '<a class="order-back" href="#/orders">' + icon('arrowLeft', 14) + 'Назад к заказам</a>' +
        '<div class="order-hero">' +
          '<div>' +
            '<div class="order-number-row">' +
              '<h1 class="order-number">Заказ №' + esc(order.id) + '</h1>' +
              '<button type="button" class="order-copy" data-action="copy-order" data-id="' + esc(order.id) + '" aria-label="Скопировать номер">' + icon('copy', 16) + '</button>' +
              '<span class="badge ' + st.cls + '">' + st.label + '</span>' +
            '</div>' +
            '<div class="order-meta">' +
              '<span>Реализация: ' + formatDate(order.createdAt) + '</span>' +
              '<span class="sep">|</span>' +
              '<span class="order-price">' + icon('box', 14) + rub(order.total) + '<small>≈ ' + usd(order.total) + '</small></span>' +
            '</div>' +
          '</div>' +
          '<div class="escrow-pill' + (isCompleted ? ' is-complete' : '') + (!isCompleted && paymentPending ? ' is-pending' : '') + '">' + icon(isCompleted ? 'checkCircle' : 'package', 14) + (isCompleted ? 'Заказ получен' : (isDispute ? 'Обращение в поддержке' : (paymentPending ? 'Ожидает оплаты' : 'Заказ на НОШЕНО'))) + '</div>' +
        '</div>' +

        '<div class="order-direct-warning' + (paymentPending ? ' is-pending' : '') + '">' + icon('alert', 16) + '<span><b>' + (paymentPending ? 'Цена зафиксирована.' : 'Важно:') + '</b> ' + (paymentPending ? (frozenPriceNote + ' Оплата через сайт пока не подключена — заказ сохранён, но средства не списаны.') : 'оплата проходит через НОШЕНО: площадка принимает и хранит средства до завершения сделки и рассматривает возврат по правилам сервиса.') + '</span></div>' +

        timeline +

        '<div class="order-grid">' +
          '<div class="delivery-card panel">' +
            deliveryHead +
            deliveryBody +
            mapBlock +
          '</div>' +
          rightCard +
        '</div>' +

        itemsHtml +
      '</div>' +
    '</div>';
  }

  function confirmReceiptModal(orderId) {
    var order = orderById(orderId);
    if (!order) return;
    if (order.status !== 'pickup') {
      toast('Подтверждение станет доступно после прибытия товара в постамат', 'info');
      return;
    }
    var html = '' +
      '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Подтвердить получение?</div><div class="modal-sub">Заказ будет отмечен как полученный — после этого можно оставить отзыв.</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="confirm-receipt" data-id="' + esc(order.id) + '">' +
        '<div class="modal-body">' +
          '<div class="receipt-row"><span class="receipt-icon">' + icon('package', 17) + '</span><div class="receipt-text">Заказ<span>#' + esc(order.id) + ' · ' + esc(order.delivery.point) + '</span></div></div>' +
          '<div class="receipt-row"><span class="receipt-icon">' + icon('creditCard', 17) + '</span><div class="receipt-text">Сумма заказа<span>' + (order.paymentPending ? 'Ожидает оплаты — платёж пока не подключён' : 'Оплата прошла через НОШЕНО') + '</span></div><span class="receipt-value">' + rub(order.total) + '</span></div>' +
          '<div class="warning-box" style="margin-top:14px">' + icon('alert', 15) + 'Подтверждайте только после того, как получили товар и проверили его содержимое.</div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-green">' + icon('checkCircle', 15) + 'Да, всё получил</button></div>' +
      '</form>';
    openModal(html);
  }

  function completeOrder(orderId) {
    var order = orderById(orderId);
    if (!order) return;
    if (order.status !== 'pickup') {
      toast('Заказ ещё не готов к подтверждению', 'error');
      return;
    }
    order.status = 'completed';
    order.buyerConfirmed = true;
    order.completedAt = Date.now();
    order.reviewPromptReady = true;
    pushNotification({
      type: 'order',
      title: 'Заказ завершён',
      text: 'Заказ #' + order.id + ' закрыт. Спасибо, что подтвердили получение.',
      link: '#/order/' + order.id
    });
    saveState();
    closeModal();
    render();
    toast('Получение подтверждено. Заказ завершён', 'success');
  }

  function advanceOrderDemo(orderId) {
    var order = orderById(orderId);
    if (!order) return;
    if (order.status === 'escrow') {
      order.status = 'shipped';
      order.timeline.shippedAt = Date.now();
      order.delivery.tracking = order.delivery.tracking || String(Math.floor(100000000 + Math.random() * 899999999));
      pushNotification({
        type: 'order',
        title: 'Продавец отправил заказ',
        text: 'Заказ #' + order.id + ' в пути · ' + (order.delivery.provider || 'постамат') + '.',
        link: '#/order/' + order.id
      });
      var shippedSeller = order.items[0] && order.items[0].seller ? order.items[0].seller.id : null;
      var shippedChat = shippedSeller ? state.chats.filter(function (c) { return c.sellerId === shippedSeller; })[0] : null;
      if (shippedChat) {
        var shippedTs = nextChatTs(shippedChat);
        shippedChat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Продавец отметил заказ как отправленный. Перевозчик ещё не подтвердил приём — следите за статусом.', ts: shippedTs });
        shippedChat.updatedAt = shippedTs;
      }
      toast('Демо: продавец отметил заказ как отправленный', 'info');
    } else if (order.status === 'shipped') {
      order.status = 'pickup';
      order.timeline.pickupAt = Date.now();
      order.deadline = Date.now() + 48 * 3600 * 1000;
      pushNotification({
        type: 'order',
        title: 'Подтверди получение',
        text: 'Заказ #' + order.id + ' прибыл в постамат. Проверьте товар и нажмите «Всё получил».',
        link: '#/order/' + order.id
      });
      toast('Демо: заказ можно забирать. Таймер подтверждения запущен', 'info');
    } else if (order.status === 'pickup') {
      toast('Заказ уже можно забирать — подтвердите получение', 'info');
      return;
    } else {
      return;
    }
    saveState();
    render();
  }

  var orderProblemPhotos = [];
  var orderProblemOrderId = null;

  var ORDER_PROBLEM_REASONS = [
    'Продавец не отправил заказ',
    'Заказ не получен',
    'Получен другой товар или он существенно отличается от описания',
    'Подозреваю мошенничество',
    'Нарушение правил или нежелательные сообщения',
    'Другое'
  ];

  function renderOrderProblemPhotos() {
    var grid = $('#orderProblemPhotoGrid');
    var count = $('#orderProblemPhotoCount');
    var addBtn = $('[data-action="order-problem-add-photo"]');
    if (count) count.textContent = orderProblemPhotos.length + ' / 5';
    if (addBtn) {
      addBtn.disabled = orderProblemPhotos.length >= 5;
      addBtn.classList.toggle('is-full', orderProblemPhotos.length >= 5);
    }
    if (!grid) return;
    grid.innerHTML = orderProblemPhotos.map(function (src, index) {
      return '<div class="complaint-photo"><img src="' + esc(src) + '" alt="Скриншот ' + (index + 1) + '"><button type="button" data-action="order-problem-remove-photo" data-index="' + index + '" aria-label="Удалить скриншот">' + icon('x', 12) + '</button></div>';
    }).join('');
  }

  function addOrderProblemPhotos(files) {
    var list = Array.prototype.slice.call(files || []).slice(0, Math.max(0, 5 - orderProblemPhotos.length));
    if (!list.length) return;
    list.forEach(function (file) {
      compressImage(file, 1200, 1200, .72, function (data) {
        if (data) orderProblemPhotos.push(data);
        renderOrderProblemPhotos();
      });
    });
  }

  function problemSubmittedModal(id) {
    var d = disputeById(id);
    if (!d) return;
    var order = orderById(d.orderId);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Поддержка НОШЕНО</div><div class="modal-title">Обращение отправлено</div><div class="modal-sub">Номер обращения: №' + esc(supportRequestNumber(d)) + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body problem-submitted-body">' +
        '<div class="problem-submitted-number"><span>№' + esc(supportRequestNumber(d)) + '</span><small>Заказ #' + esc(order ? order.id : d.orderId) + ' · ' + esc(d.reason) + '</small></div>' +
        '<div class="problem-submitted-copy"><p>Поддержка проверит, были ли нарушены правила НОШЕНО. Средства хранятся на платформе, поэтому поддержка проверит обстоятельства и статус оплаты. Ответ появится здесь и в уведомлениях.</p></div>' +
        (d.screenshots && d.screenshots.length ? '<div class="problem-submitted-files">' + icon('image', 13) + 'Скриншотов приложено: ' + d.screenshots.length + '</div>' : '') +
        '<div class="problem-status-note">' + icon('clock', 14) + 'Статус: на рассмотрении поддержки</div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Понятно</button><a class="btn btn-primary" href="#/disputes/' + encodeURIComponent(d.id) + '" data-action="close-modal">Открыть обращение ' + icon('arrowRight', 13) + '</a></div>';
    openModal(html, { className: 'problem-submitted-modal' });
  }

  function problemScreenshotModal(src) {
    if (!src) return;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Обращение в поддержку</div><div class="modal-title">Скриншот</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body problem-shot-body"><img src="' + esc(src) + '" alt="Скриншот из обращения"></div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button></div>';
    openModal(html, { className: 'problem-shot-modal' });
  }

  function openOrderProblemModal(orderId) {
    var order = orderById(orderId);
    if (!order) return;
    var existing = orderSupportRequest(order);
    if (existing && existing.status !== 'closed') {
      var htmlExisting = '<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Поддержка НОШЕНО</div><div class="modal-title">Обращение уже отправлено</div><div class="modal-sub">Заказ №' + esc(order.id) + ' · №' + esc(supportRequestNumber(existing)) + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
        '<div class="modal-body"><div class="info-callout">' + icon('headset', 16) + '<span>Поддержка уже рассматривает обращение по этому заказу. Новые сообщения и ответ можно посмотреть в переписке обращения.</span></div></div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><a class="btn btn-primary" href="#/disputes/' + encodeURIComponent(existing.id) + '" data-action="close-modal">Открыть обращение</a></div>';
      openModal(htmlExisting);
      return;
    }
    orderProblemPhotos = [];
    orderProblemOrderId = order.id;
    var reasonsHtml = ORDER_PROBLEM_REASONS.map(function (reason, index) {
      return '<label class="problem-reason"><input type="radio" name="reason" value="' + esc(reason) + '"' + (index === 0 ? ' checked' : '') + '><span class="problem-reason-dot"></span><span>' + esc(reason) + '</span></label>';
    }).join('');
    var html = '<div class="modal-head problem-modal-head">' +
        '<div class="modal-head-text"><div class="modal-kicker">Поддержка НОШЕНО</div><div class="modal-title">Сообщить о проблеме с заказом</div><div class="modal-sub">Заказ №' + esc(order.id) + ' · Поддержка проверит соблюдение правил площадки</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="order-problem" data-id="' + esc(order.id) + '" novalidate>' +
        '<div class="modal-body problem-modal-body">' +
          '<div class="problem-order-chip">' +
            '<img src="' + esc(safeImage(order.items[0] && order.items[0].image)) + '" alt="">' +
            '<div><b>' + esc(orderTitle(order)) + '</b><span>' + rub(order.total) + ' · ' + formatDate(order.createdAt) + '</span></div>' +
          '</div>' +
          '<div class="problem-privacy-warning">' + icon('alert', 15) + '<span>Не прикладывай данные банковской карты, пароли, документы и интимные материалы. Личные данные на скриншотах лучше скрыть.</span></div>' +
          '<div class="direct-pay-warning problem-payment-warning">' + icon('info', 15) + '<span>Оплата уже на НОШЕНО. Пока идёт разбор, средства остаются на площадке; возврат рассматривается по правилам сервиса.</span></div>' +
          '<fieldset class="problem-reasons"><legend>Что случилось?</legend>' + reasonsHtml + '</fieldset>' +
          '<label class="problem-field" for="orderProblemDescription"><span>Опиши, что произошло</span><textarea id="orderProblemDescription" name="description" rows="4" maxlength="2000" placeholder="Детали помогут поддержке быстрее разобраться" required minlength="15"></textarea></label>' +
          '<div class="complaint-drop-head"><span>Скриншоты <em>до 5</em></span><span id="orderProblemPhotoCount">0 / 5</span></div>' +
          '<div class="complaint-photo-grid" id="orderProblemPhotoGrid"></div>' +
          '<button type="button" class="complaint-add-photo" data-action="order-problem-add-photo">' + icon('plus', 14) + 'Прикрепить скриншот</button>' +
          '<input type="file" id="orderProblemInput" accept="image/*" multiple class="complaint-file-input">' +
          '<div class="modal-error" id="orderProblemError"></div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('send', 14) + 'Отправить обращение</button></div>' +
      '</form>';
    openModal(html, { className: 'order-problem-modal' });
    renderOrderProblemPhotos();
    var input = $('#orderProblemInput');
    if (input) input.value = '';
    setTimeout(function () { var ta = $('#orderProblemDescription'); if (ta) ta.focus(); }, 80);
  }

  /* ============================================================
     Messages
     ============================================================ */

  function chatPreview(chat) {
    if (chat.blockedByMe || chat.blockedBySeller) return { icon: 'lock', text: 'Отправка сообщений ограничена' };
    var last = chat.messages[chat.messages.length - 1];
    if (!last) return { icon: 'message', text: 'Начните диалог' };
    if (last.deleted) return { icon: 'trash', text: 'Сообщение удалено' };
    if (last.type === 'blocked') return { icon: 'lock', text: 'Попытка отправить контакт заблокирована' };
    if (last.type === 'delivery_request') return { icon: 'truck', text: 'Запрос доставки · нужно рассчитать доставку' };
    if (last.type === 'delivery_offer') return { icon: 'package', text: 'Предложение продавца по доставке' };
    if (last.type === 'buyer_request_offer') return { icon: 'tag', text: 'Предложение по запросу покупателя' };
    if (last.type === 'ppv') return { icon: 'lock', text: last.unlocked ? 'Платный пруф · доступ открыт' : 'Платный пруф · ' + rub(last.price) };
    if (last.type === 'image') return { icon: 'image', text: last.from === 'me' ? 'Вы отправили фото' : 'Фото' };
    if (last.type === 'system') return { icon: 'checkCircle', text: last.text || '' };
    return { icon: last.from === 'me' ? 'check' : 'message', text: last.text || '' };
  }

  function supportPreviewText() {
    var msgs = state.supportChat.messages || [];
    var last = msgs[msgs.length - 1];
    if (!last) return 'Поддержка NOSHENO · ответим в порядке очереди';
    return String(last.text || '').replace(/\s+/g, ' ').slice(0, 90);
  }

  function supportChatListItem(active) {
    var msgs = state.supportChat.messages || [];
    var last = msgs[msgs.length - 1];
    return '<a class="chat-item support-chat-item ' + (active ? 'active' : '') + '" href="#/messages/support">' +
      '<span class="chat-avatar-wrap"><img class="chat-avatar" src="assets/support-avatar.jpg" alt="Ассистент Аня"><span class="online-dot"></span></span>' +
      '<div class="chat-item-main">' +
        '<div class="chat-item-top">' +
          '<span class="chat-item-name">Ассистент Аня<span class="support-pin" title="Закреплённый чат" aria-label="Закреплённый чат">' + icon('pin', 9, 'support-pin-svg', 1.6) + 'закреплён</span></span>' +
          '<span class="chat-item-time">' + (last ? formatChatTime(last.ts) : 'сейчас') + '</span>' +
        '</div>' +
        '<div class="chat-item-preview">' + icon('headset', 12) + '<span class="txt">' + esc(supportPreviewText()) + '</span></div>' +
      '</div>' +
    '</a>';
  }

  function chatContextLotCard(lot, order) {
    var img = lot ? lotThumbImages(lot)[0] : placeholderImage();
    var title = lot ? lot.title : (order ? orderTitle(order) : 'Товар из каталога');
    var price = lot ? lot.price : (order ? order.total : 0);
    var metaBits = [];
    if (lot) {
      metaBits.push(wearLabel(lot.wear));
      if (lot.size) metaBits.push('размер ' + lot.size);
      metaBits.push(rub(price));
    } else if (order) {
      metaBits.push(rub(price));
    }
    var statusHtml = '';
    if (order) {
      var status = orderStatusInfo(order.status);
      statusHtml = '<div class="chat-product-deal">' +
        '<span class="chat-product-deal-label">Заказ #' + esc(order.id) + '</span>' +
        '<span class="status-badge status-' + esc(status.tone || 'gold') + '">' + esc(status.label) + '</span>' +
      '</div>';
    }
    var hrefLot = lot ? '#/product/' + encodeURIComponent(lot.id) : '';
    var hrefOrder = order ? '#/order/' + encodeURIComponent(order.id) : '';
    return '<div class="chat-product' + (order ? ' has-order' : '') + '">' +
      '<a class="chat-product-media"' + (hrefLot ? ' href="' + hrefLot + '"' : '') + ' aria-hidden="true" tabindex="-1">' +
        '<img src="' + esc(safeImage(img)) + '" alt="">' +
      '</a>' +
      '<div class="chat-product-body">' +
        '<span class="chat-product-kicker">' + icon(order ? 'package' : 'hanger', 11) + (order ? 'Товар из заказа' : 'Товар в переписке') + '</span>' +
        (hrefLot
          ? '<a class="chat-product-title" href="' + hrefLot + '">' + esc(title) + '</a>'
          : '<span class="chat-product-title">' + esc(title) + '</span>') +
        '<div class="chat-product-meta">' + metaBits.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('<span class="chat-product-sep">·</span>') + '</div>' +
        statusHtml +
      '</div>' +
      '<div class="chat-product-actions">' +
        (hrefLot ? '<a class="chat-product-open" href="' + hrefLot + '">Лот ' + icon('arrowRight', 11) + '</a>' : '') +
        (hrefOrder ? '<a class="chat-product-open is-order" href="' + hrefOrder + '">Заказ ' + icon('arrowRight', 11) + '</a>' : '') +
      '</div>' +
    '</div>';
  }

  function chatContextHtml(chat) {
    var order = chat.orderId ? orderById(chat.orderId) : null;
    var lot = chat.lotId ? getLotById(chat.lotId) : null;
    if (order) {
      var firstItem = (order.items || [])[0] || {};
      if (!lot && firstItem.lotId) lot = getLotById(firstItem.lotId);
      if (!lot && firstItem.image) {
        return chatContextLotCard({ id: firstItem.lotId || '', title: firstItem.title || orderTitle(order), price: firstItem.price || order.total, images: [firstItem.image], wear: firstItem.wear || '' }, order);
      }
      return chatContextLotCard(lot, order);
    }
    if (lot) return chatContextLotCard(lot, null);
    return '<div class="chat-general-card">' +
      '<span class="chat-general-icon">' + icon('message', 17) + '</span>' +
      '<div class="chat-general-copy">' +
        '<strong>Общий чат с продавцом</strong>' +
        '<span>Без привязки к заказу. Откройте лот в профиле продавца, чтобы обсуждать конкретную вещь — карточка товара появится здесь.</span>' +
      '</div>' +
      '<a class="chat-product-open" href="#/seller/' + encodeURIComponent(chat.sellerId) + '">К лотам ' + icon('arrowRight', 11) + '</a>' +
    '</div>';
  }

  function chatMessageById(chatId, msgId) {
    var chat = chatById(chatId);
    if (!chat) return { chat: null, msg: null };
    var msg = (chat.messages || []).filter(function (m) { return m.id === msgId; })[0] || null;
    return { chat: chat, msg: msg };
  }

  function editChatMessageModal(chatId, msgId) {
    var found = chatMessageById(chatId, msgId);
    if (!found.msg || found.msg.from !== 'me' || found.msg.type !== 'text') return;
    var html = '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Изменить сообщение</div><div class="modal-sub">Получатель увидит отметку «изм.» рядом со временем</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<label class="chat-edit-field">' +
          '<span class="chat-edit-label">Текст сообщения</span>' +
          '<textarea class="chat-edit-input" id="chatEditInput" maxlength="800" rows="4">' + esc(found.msg.text || '') + '</textarea>' +
          '<span class="chat-edit-counter" id="chatEditCounter">' + String(found.msg.text || '').length + ' / 800</span>' +
        '</label>' +
        '<div class="info-callout">' + icon('info', 14) + '<span>Отредактировать можно только своё текстовое сообщение. Контакты и ссылки по-прежнему запрещены.</span></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button>' +
        '<button type="button" class="btn btn-primary" data-action="confirm-chat-edit" data-chat="' + esc(chatId) + '" data-msg="' + esc(msgId) + '">Сохранить</button></div>';
    openModal(html, { className: 'chat-edit-modal' });
    setTimeout(function () {
      var input = $('#chatEditInput');
      if (!input) return;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }, 80);
  }

  function saveChatMessageEdit(chatId, msgId) {
    var found = chatMessageById(chatId, msgId);
    var input = $('#chatEditInput');
    if (!found.msg || !input) return;
    var next = String(input.value || '').replace(/\s+/g, ' ').trim();
    if (!next) { toast('Сообщение не может быть пустым', 'error'); return; }
    if (next === found.msg.text) { closeModal(); return; }
    if (DLP_REGEX.test(next)) { toast('Нельзя отправлять контакты и ссылки', 'error'); return; }
    found.msg.text = next;
    found.msg.edited = true;
    found.msg.editedAt = Date.now();
    saveState();
    closeModal();
    render();
    toast('Сообщение изменено', 'success');
  }

  function deleteChatMessageModal(chatId, msgId) {
    var found = chatMessageById(chatId, msgId);
    if (!found.msg || found.msg.from !== 'me') return;
    var html = '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Удалить сообщение?</div><div class="modal-sub">В чате останется отметка «Сообщение удалено»</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="chat-delete-preview">' + esc(String(found.msg.text || 'Вложение').slice(0, 160)) + '</div>' +
        '<div class="info-callout">' + icon('info', 14) + '<span>Удаление не отменяет сделку и не влияет на оплату. История заказа остаётся в разделе «Мои заказы».</span></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button>' +
        '<button type="button" class="btn btn-danger" data-action="confirm-chat-delete" data-chat="' + esc(chatId) + '" data-msg="' + esc(msgId) + '">Удалить</button></div>';
    openModal(html, { className: 'chat-delete-modal' });
  }

  function deleteChatMessage(chatId, msgId) {
    var found = chatMessageById(chatId, msgId);
    if (!found.msg) return;
    found.msg.deleted = true;
    found.msg.text = '';
    found.msg.image = null;
    found.msg.video = null;
    found.msg.reactions = {};
    saveState();
    closeModal();
    render();
    toast('Сообщение удалено', 'info');
  }

  function restorePpvAccess(chatId, msgId) {
    var found = chatMessageById(chatId, msgId);
    if (!found.msg) return;
    if (!found.msg.unlocked) {
      buyPpvModal(chatId, msgId);
      return;
    }
    toast('Доступ восстановлен · материал остался в этом чате', 'success');
    openPpvFull(chatId, msgId);
  }

  function chatGalleryModal(chatId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var items = (chat.messages || []).filter(function (m) {
      return m && !m.deleted && (m.type === 'image' || m.type === 'ppv') && (m.image || m.video);
    });
    var photos = items.filter(function (m) { return !m.video && m.type === 'image'; }).length;
    var ppvItems = items.filter(function (m) { return m.type === 'ppv'; });
    var paidOpened = ppvItems.filter(function (m) { return m.unlocked; }).length;
    var tabs = '<div class="chat-gallery-tabs">' +
      '<button type="button" class="chat-gallery-tab is-active" data-action="chat-gallery-tab" data-kind="all">Все <b>' + items.length + '</b></button>' +
      '<button type="button" class="chat-gallery-tab" data-action="chat-gallery-tab" data-kind="photo">Фото <b>' + photos + '</b></button>' +
      '<button type="button" class="chat-gallery-tab" data-action="chat-gallery-tab" data-kind="paid">Платные <b>' + ppvItems.length + '</b></button>' +
    '</div>';
    var grid = items.length
      ? '<div class="chat-gallery-grid">' + items.map(function (m) {
          var isPpv = m.type === 'ppv';
          var locked = isPpv && !m.unlocked;
          var thumb = m.image ? safeImage(m.image) : '';
          var action = isPpv ? 'buy-ppv' : (m.video ? 'ppv-full' : 'chat-gallery-view');
          var attrs = 'data-action="' + action + '" data-chat="' + esc(chatId) + '" data-msg="' + esc(m.id) + '"';
          if (action === 'buy-ppv' && !locked) attrs = 'data-action="ppv-full" data-chat="' + esc(chatId) + '" data-msg="' + esc(m.id) + '"';
          return '<button type="button" class="chat-gallery-item' + (locked ? ' is-locked' : '') + '" data-kind="' + (isPpv ? 'paid' : 'photo') + '" ' + attrs + '>' +
            (thumb ? '<img src="' + esc(thumb) + '" alt="">' : '<span class="chat-gallery-empty">' + icon('video', 18) + '</span>') +
            (isPpv ? '<span class="chat-gallery-tag">' + (locked ? icon('lock', 10) + rub(m.price) : icon('unlock', 10) + 'открыто') + '</span>' : '') +
            (m.video ? '<span class="chat-gallery-play">' + icon('play', 13) + '</span>' : '') +
          '</button>';
        }).join('') + '</div>'
      : '<div class="chat-gallery-empty-state">' + icon('image', 24) + '<strong>Пока нет вложений</strong><span>Фото и платные материалы из этого диалога появятся здесь.</span></div>';
    var restoreNote = ppvItems.length
      ? '<div class="chat-gallery-restore">' + icon('refreshCw', 13) +
          '<span>Купленные материалы (' + paidOpened + ' из ' + ppvItems.length + ') доступны всегда — откройте их здесь или в чате.</span>' +
        '</div>'
      : '';
    var html = '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Вложения диалога</div><div class="modal-sub">' + esc((sellerById(chat.sellerId) || {}).name || 'Продавец') + ' · фото, видео и платные пруфы</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<div class="modal-body chat-gallery-body">' + tabs + restoreNote + grid + '</div>';
    openModal(html, { className: 'chat-gallery-modal', wide: true });
  }

  function filterChatGallery(kind) {
    $$('.chat-gallery-tab').forEach(function (tab) {
      tab.classList.toggle('is-active', tab.getAttribute('data-kind') === kind);
    });
    $$('.chat-gallery-item').forEach(function (item) {
      var match = kind === 'all' || item.getAttribute('data-kind') === kind;
      item.classList.toggle('hidden', !match);
    });
  }

  function chatNotifySettings() {
    var s = state.settings || {};
    var prefs = s.chatNotify || {};
    function on(key, fallback) { return prefs[key] === undefined ? fallback : !!prefs[key]; }
    var rows = [
      { key: 'sound', icon: 'bell', title: 'Звук новых сообщений', text: 'Короткий сигнал при ответе продавца', on: on('sound', true) },
      { key: 'visual', icon: 'message', title: 'Всплывающие уведомления', text: 'Показывать тост, когда вы не в чате', on: on('visual', true) },
      { key: 'preview', icon: 'eye', title: 'Текст в уведомлениях', text: 'Показывать первые слова сообщения', on: on('preview', false) },
      { key: 'push', icon: 'telegram', title: 'Уведомления вне сайта', text: 'Дублировать в Telegram или на почту', on: on('push', false) }
    ];
    var html = '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Уведомления о сообщениях</div><div class="modal-sub">Настройте, как узнавать о новых сообщениях и ответах продавцов</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="chat-notify-list">' + rows.map(function (r) {
          return '<div class="chat-notify-row">' +
            '<span class="chat-notify-icon">' + icon(r.icon, 16) + '</span>' +
            '<span class="chat-notify-copy"><strong>' + r.title + '</strong><span>' + r.text + '</span></span>' +
            '<button type="button" class="switch' + (r.on ? ' is-on' : '') + '" data-action="chat-notify-toggle" data-key="' + r.key + '" role="switch" aria-checked="' + (r.on ? 'true' : 'false') + '" aria-label="' + r.title + '"><span class="switch-knob"></span></button>' +
          '</div>';
        }).join('') + '</div>' +
        '<div class="info-callout">' + icon('shield', 14) + '<span>Даже при выключенных уведомлениях сообщения сохраняются в чате. Настройки действуют для этого устройства.</span></div>' +
      '</div>';
    openModal(html, { className: 'chat-notify-modal' });
  }

  function toggleChatNotifyPref(key) {
    if (!state.settings) state.settings = {};
    if (!state.settings.chatNotify) state.settings.chatNotify = {};
    var prefs = state.settings.chatNotify;
    prefs[key] = !prefs[key];
    saveState();
    var btn = document.querySelector('[data-action="chat-notify-toggle"][data-key="' + key + '"]');
    if (btn) {
      btn.classList.toggle('is-on', !!prefs[key]);
      btn.setAttribute('aria-checked', prefs[key] ? 'true' : 'false');
    }
    toast(prefs[key] ? 'Уведомление включено' : 'Уведомление выключено', 'info');
  }

  function chatNotifyPref(key, fallback) {
    var prefs = (state.settings && state.settings.chatNotify) || {};
    return prefs[key] === undefined ? fallback : !!prefs[key];
  }

  var chatPingCtx = null;
  function playChatPing() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!chatPingCtx) chatPingCtx = new Ctx();
      if (chatPingCtx.state === 'suspended') chatPingCtx.resume();
      var now = chatPingCtx.currentTime;
      var osc = chatPingCtx.createOscillator();
      var gain = chatPingCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain).connect(chatPingCtx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch (e) { /* sound is a bonus, never an error */ }
  }

  function openChatImage(chatId, msgId) {
    var found = chatMessageById(chatId, msgId);
    if (!found.msg) return;
    if (found.msg.type === 'ppv') { restorePpvAccess(chatId, msgId); return; }
    var html = '<div class="ppv-full-head"><div class="modal-head-text"><div class="modal-title">Фото из диалога</div><div class="modal-sub">' +
        esc((sellerById(found.chat.sellerId) || {}).name || 'Продавец') + ' · ' + esc(formatChatDay(found.msg.ts) + ', ' + formatTimeHM(found.msg.ts)) +
      '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="ppv-full-body"><img class="ppv-full-media" src="' + esc(safeImage(found.msg.image)) + '" alt="Фото"></div>';
    openModal(html, { className: 'ppv-full-modal', wide: true });
  }

  function renderChatAttachments() {
    var box = $('#chatAttachments');
    if (!box) return;
    box.innerHTML = chatAttachmentsHtml();
    box.classList.toggle('hidden', !chatAttachments.length);
    syncChatSendState();
  }

  function syncChatSendState() {
    var input = $('#chatInput');
    var btn = $('#chatSendBtn');
    if (!input || !btn) return;
    var hasText = !!String(input.value || '').trim();
    var uploading = chatAttachments.some(function (a) { return a.status === 'uploading'; });
    var ready = chatAttachments.some(function (a) { return a.status === 'ready'; });
    btn.disabled = uploading || (!hasText && !ready);
  }

  function autosizeChatInput(input) {
    if (!input) return;
    input.style.height = 'auto';
    var max = 148;
    var next = Math.min(max, Math.max(24, input.scrollHeight));
    input.style.height = next + 'px';
    input.style.overflowY = input.scrollHeight > max ? 'auto' : 'hidden';
  }

  function removeChatAttachment(index) {
    if (index < 0 || index >= chatAttachments.length) return;
    chatAttachments.splice(index, 1);
    renderChatAttachments();
  }

  function clearChatAttachments() {
    chatAttachments = [];
    renderChatAttachments();
  }

  var chatTypingIds = {};
  var chatAttachments = [];

  function chatSortComparator(a, b) {
    var pa = a && a.pinned ? 1 : 0;
    var pb = b && b.pinned ? 1 : 0;
    if (pa !== pb) return pb - pa;
    return (Number(b && b.updatedAt) || 0) - (Number(a && a.updatedAt) || 0);
  }

  function chatUnreadTotal() {
    return (state.chats || []).reduce(function (sum, c) { return sum + (Number(c && c.unread) || 0); }, 0);
  }

  function chatLastSender(chat) {
    var messages = (chat && chat.messages) || [];
    for (var i = messages.length - 1; i >= 0; i--) {
      var m = messages[i];
      if (!m || m.type === 'system' || m.type === 'blocked') continue;
      if (m.from === 'me') return 'me';
      if (m.from === 'seller') return 'seller';
    }
    return '';
  }

  function chatDayKey(ts) {
    var d = new Date(Number(ts) || Date.now());
    return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  }

  function chatDayDividerHtml(ts) {
    return '<div class="chat-day"><span>' + formatChatDay(ts) + '</span></div>';
  }

  function chatIsSystemMessage(msg) {
    if (!msg) return true;
    return ['system', 'blocked', 'ppv', 'buyer_request_offer', 'delivery_request', 'delivery_offer'].indexOf(msg.type) !== -1;
  }

  function setChatTypingUi(chatId, on) {
    if (on) chatTypingIds[chatId] = true; else delete chatTypingIds[chatId];
    var sub = $('#chatHeadSub');
    if (!sub) return;
    var status = sub.querySelector('.chat-head-status');
    if (!status) return;
    if (on) {
      sub.classList.add('is-typing');
      status.textContent = 'печатает…';
    } else {
      sub.classList.remove('is-typing');
      status.textContent = status.getAttribute('data-default') || status.textContent;
    }
  }

  function markChatMessagesRead(chat) {
    if (!chat) return false;
    var changed = false;
    (chat.messages || []).forEach(function (m) {
      if (m && m.from === 'me' && !m.deleted && !m.read) { m.read = true; changed = true; }
    });
    return changed;
  }

  function chatPinToggle(chatId) {
    var chat = chatById(chatId);
    if (!chat) return;
    chat.pinned = !chat.pinned;
    chat.pinnedAt = chat.pinned ? Date.now() : null;
    saveState();
    render();
    toast(chat.pinned ? 'Диалог закреплён' : 'Диалог откреплён', chat.pinned ? 'success' : 'info');
  }

  function chatPreviewText(chat) {
    var preview = chatPreview(chat);
    var text = String(preview.text || '').replace(/\s+/g, ' ').trim();
    if (!text) text = 'Начните диалог';
    return { icon: preview.icon, text: text };
  }

  function chatPinButtonHtml(chat) {
    var label = chat.pinned ? 'Открепить диалог' : 'Закрепить диалог';
    return '<button type="button" class="chat-pin-toggle' + (chat.pinned ? ' is-pinned' : '') + '" data-action="chat-pin" data-id="' + esc(chat.id) + '" aria-label="' + label + '" title="' + label + '">' + icon('pin', 13) + '</button>';
  }

  function chatListItemHtml(chat, active) {
    var seller = sellerById(chat.sellerId);
    if (!seller) return '';
    var preview = chatPreviewText(chat);
    var unread = Number(chat.unread) || 0;
    var classes = ['chat-item'];
    if (active) classes.push('active');
    if (unread) classes.push('is-unread');
    var typing = !!chatTypingIds[chat.id];
    var fromMe = chatLastSender(chat) === 'me';
    var previewHtml = typing
      ? '<span class="chat-item-typing"><span class="typing-dots"><span></span><span></span><span></span></span>печатает…</span>'
      : '<span class="chat-item-preview-line">' +
          '<span class="chat-item-icon">' + icon(preview.icon, 12) + '</span>' +
          (fromMe ? '<span class="chat-item-mine">Вы:</span> ' : '') +
          '<span class="txt">' + esc(preview.text) + '</span>' +
        '</span>';
    return '<div class="chat-item-wrap' + (chat.pinned ? ' is-pinned' : '') + '">' +
      '<a class="' + classes.join(' ') + '" draggable="false" href="#/messages/' + encodeURIComponent(chat.id) + '">' +
        '<span class="chat-avatar-wrap">' +
          '<img class="chat-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' +
          (seller.online ? '<span class="chat-avatar-online" aria-hidden="true"></span>' : '') +
        '</span>' +
        '<span class="chat-item-main">' +
          '<span class="chat-item-top">' +
            '<span class="chat-item-name">' + esc(seller.name) +
              (seller.verified ? '<span class="verified-mark" title="Проверены личность, возраст и адрес доставки" style="width:13px;height:13px;margin-left:4px">' + icon('check', 8, '', 3) + '</span>' : '') +
              (chat.pinned ? '<span class="chat-item-pin" title="Закреплённый диалог">' + icon('pin', 9, '', 2) + '</span>' : '') +
            '</span>' +
            '<span class="chat-item-time">' + formatChatTime(chat.updatedAt) + '</span>' +
          '</span>' +
          '<span class="chat-item-preview">' + previewHtml +
            (unread ? '<span class="unread-badge" aria-label="' + unread + ' непрочитанных">' + (unread > 99 ? '99+' : unread) + '</span>' : '') +
          '</span>' +
        '</span>' +
      '</a>' +
      chatPinButtonHtml(chat) +
    '</div>';
  }

  function chatAttachmentsHtml() {
    if (!chatAttachments.length) return '';
    return chatAttachments.map(function (item, index) {
      if (item.status === 'uploading') {
        return '<div class="composer-attach-tile is-uploading" data-index="' + index + '">' +
          '<span class="composer-attach-progress"><span style="width:' + Math.max(8, Math.min(100, Number(item.progress) || 12)) + '%"></span></span>' +
          '<span class="composer-attach-label">Загрузка…</span>' +
        '</div>';
      }
      return '<div class="composer-attach-tile" data-index="' + index + '">' +
        '<img src="' + esc(item.data) + '" alt="Вложение ' + (index + 1) + '">' +
        '<button type="button" class="composer-attach-remove" data-action="chat-attach-remove" data-index="' + index + '" aria-label="Удалить вложение">' + icon('x', 11) + '</button>' +
      '</div>';
    }).join('');
  }

  function chatStreamHtml(chat, seller) {
    var html = '';
    var lastDay = '';
    var prev = null;
    var messages = (chat && chat.messages) || [];
    messages.forEach(function (msg) {
      if (!msg) return;
      var day = chatDayKey(msg.ts);
      if (day !== lastDay) {
        html += chatDayDividerHtml(msg.ts);
        lastDay = day;
        prev = null;
      }
      var system = chatIsSystemMessage(msg);
      var grouped = !!(prev && !system && msg.from === prev.from && (Number(msg.ts) - Number(prev.ts) < 5 * 60000));
      html += messageHtml(msg, seller, chat, { grouped: grouped });
      prev = system ? null : msg;
    });
    return html;
  }

  function scrollChatToBottom() {
    var sc = $('#chatScroll');
    if (!sc) return;
    sc.scrollTop = sc.scrollHeight;
    requestAnimationFrame(function () {
      var again = $('#chatScroll');
      if (again) again.scrollTop = again.scrollHeight;
    });
  }

  function bindChatStreamAutoScroll() {
    var sc = $('#chatScroll');
    if (!sc) return;
    var stick = function () { sc.scrollTop = sc.scrollHeight; };
    stick();
    Array.prototype.forEach.call(sc.querySelectorAll('img, video'), function (media) {
      if (media.tagName === 'IMG' && media.complete) return;
      media.addEventListener('load', stick, { once: true });
      media.addEventListener('loadedmetadata', stick, { once: true });
    });
    setTimeout(stick, 60);
    setTimeout(stick, 220);
  }

  function chatDealStatusLine(chat) {
    var order = chat && chat.orderId ? orderById(chat.orderId) : null;
    if (!order) return '';
    var status = orderStatusInfo(order.status);
    return '<span class="chat-head-deal" title="Сделка по заказу">' + icon('package', 10) + esc(status.label) + '</span>';
  }

  function chatEmptyStateHtml() {
    return '<div class="chat-panel empty">' +
      '<div class="chat-empty-art">' + icon('message', 30) + '</div>' +
      '<div class="chat-empty-title">Выберите диалог</div>' +
      '<div class="chat-empty-text">Переписка всегда связана с товаром и сделкой. Оплата проходит через НОШЕНО: площадка принимает и хранит средства до завершения заказа.</div>' +
      '<div class="chat-empty-points">' +
        '<span>' + icon('shieldCheck', 13) + 'Защита сделки</span>' +
        '<span>' + icon('image', 13) + 'Платные пруфы</span>' +
        '<span>' + icon('truck', 13) + 'Доставка в чате</span>' +
      '</div>' +
    '</div>';
  }

  function renderMessagesPage(chatId) {
    if (chatId === 'support') return renderSupportPage();
    var chats = state.chats.slice().sort(chatSortComparator);
    var activeChat = chatId ? chatById(chatId) : null;
    if (activeChat && activeChat.unread) { activeChat.unread = 0; saveState(); }
    if (activeChat && ensureChatWelcome(activeChat, activeChat.sellerId)) { saveState(); updateHeader(); }
    state.ui.chatQuery = '';
    if (activeChat) {
      var lastMineTs = 0;
      var lastSellerTs = 0;
      (activeChat.messages || []).forEach(function (m) {
        if (!m || m.type === 'system') return;
        if (m.from === 'me' && Number(m.ts) > lastMineTs) lastMineTs = Number(m.ts);
        if (m.from === 'seller' && Number(m.ts) > lastSellerTs) lastSellerTs = Number(m.ts);
      });
      if (lastSellerTs > lastMineTs && markChatMessagesRead(activeChat)) saveState();
    }

    var unreadTotal = chatUnreadTotal();
    var chatListHtml = chats.map(function (chat) { return chatListItemHtml(chat, !!(activeChat && activeChat.id === chat.id)); }).join('');
    if (!chatListHtml) {
      chatListHtml = '<div class="chat-list-empty"><span>' + icon('message', 22) + '</span>Пока нет диалогов. Напишите продавцу со страницы товара.</div>';
    }
    var listPanel = '<div class="chat-list-panel ' + (activeChat ? 'hide-mobile' : '') + '">' +
      '<div class="chat-list-head">' +
        '<div class="chat-list-title"><h1>Сообщения</h1>' + (unreadTotal ? '<span class="chat-list-unread">' + (unreadTotal > 99 ? '99+' : unreadTotal) + '</span>' : '') + '</div>' +
        '<div class="chat-list-actions">' +
          '<button type="button" class="chat-list-icon" data-action="chat-notify-settings" aria-label="Настройки уведомлений" title="Настройки уведомлений">' + icon('bell', 17) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="chat-list" id="chatList">' + chatListHtml + '</div>' +
    '</div>';

    var chatPanel = '';
    if (!activeChat) {
      chatPanel = chatEmptyStateHtml();
    } else {
      var seller = sellerById(activeChat.sellerId);
      var sellerReviewsCount = sellerReviewTotal(seller, sellerReviewsFor(seller));
      var chatBlocked = !!(activeChat.blockedByMe || activeChat.blockedBySeller);
      var chatBlockNote = activeChat.blockedByMe
        ? 'Вы заблокировали этот чат. Разблокировать можно в меню «Ещё».'
        : 'Продавец ограничил переписку с вами.';
      var reviewOrder = null;
      state.orders.forEach(function (o) {
        if (o.status !== 'completed') return;
        if (!(o.items || []).some(function (it) { return it.seller && String(it.seller.id) === String(activeChat.sellerId); })) return;
        var reviewed = (state.reviews || []).some(function (r) { return r.orderId === o.id; });
        if (!reviewed && !reviewOrder) reviewOrder = o;
      });
      var reviewCta = reviewOrder ? '<div class="chat-review-cta">' +
          '<span class="chat-review-cta-icon">' + icon('star', 15) + '</span>' +
          '<span class="chat-review-cta-text"><strong>Заказ получен</strong><span>Расскажите, как прошла покупка</span></span>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="open-review" data-from="chat" data-order="' + esc(reviewOrder.id) + '" data-seller="' + esc(activeChat.sellerId) + '">Оставить отзыв</button>' +
        '</div>' : '';
      var typing = !!chatTypingIds[activeChat.id];
      var statusText = typing ? 'печатает…' : (seller.online ? 'Онлайн' : 'Был(а) недавно');
      var banner = '';
      var composerHtml = chatBlocked
        ? '<div class="composer composer-restricted">' +
            '<span class="composer-restricted-icon">' + icon('lock', 15) + '</span>' +
            '<span class="composer-restricted-text">Отправка сообщений ограничена.</span>' +
            '<span class="composer-restricted-note">' + esc(chatBlockNote) + '</span>' +
          '</div>'
        : '<form class="composer" data-form="chat" data-id="' + esc(activeChat.id) + '">' +
            '<div class="chat-reply-strip hidden" id="chatReplyStrip"><span class="chat-reply-icon">' + icon('reply', 12) + '</span><span class="chat-reply-text"></span><button type="button" data-action="chat-cancel-reply" aria-label="Отменить ответ">' + icon('x', 13) + '</button></div>' +
            '<div class="composer-attachments' + (chatAttachments.length ? '' : ' hidden') + '" id="chatAttachments">' + chatAttachmentsHtml() + '</div>' +
            '<div class="composer-inner">' +
              '<button type="button" class="composer-attach" data-action="attach-chat" aria-label="Прикрепить фото">' + icon('paperclip', 18) + '</button>' +
              '<textarea id="chatInput" name="message" rows="1" maxlength="800" placeholder="Написать сообщение…" autocomplete="off"></textarea>' +
              '<span class="composer-emoji"><button type="button" data-action="toggle-emoji" aria-label="Эмодзи">' + icon('smile', 18) + '</button></span>' +
              '<button type="submit" class="send-btn" id="chatSendBtn" aria-label="Отправить" disabled>' + icon('send', 17) + '</button>' +
            '</div>' +
            '<div class="composer-foot">' +
              '<span class="composer-hint">' + icon('shieldCheck', 11) + 'Оплата только через НОШЕНО · контакты и ссылки запрещены</span>' +
              '<span class="composer-keys">Enter — отправить · Shift + Enter — новая строка</span>' +
            '</div>' +
            '<input type="file" id="chatFile" accept="image/*" multiple class="hidden">' +
          '</form>';

      chatPanel = '<div class="chat-panel active">' +
        '<div class="chat-head" id="chatHead">' +
          '<a class="chat-back icon-btn" href="#/messages" aria-label="К списку чатов">' + icon('chevronLeft', 17) + '</a>' +
          '<button type="button" class="chat-head-person" data-action="seller-profile" data-seller="' + esc(activeChat.sellerId) + '" title="Открыть профиль продавца">' +
            '<img class="chat-head-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' +
            '<span class="chat-head-text">' +
              '<span class="chat-head-name">' + esc(seller.name) + (seller.verified ? '<span class="verified-mark" title="Проверены личность, возраст и адрес доставки">' + icon('check', 9, '', 3) + '</span>' : '') + '</span>' +
              '<span class="chat-head-sub" id="chatHeadSub">' +
                '<span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' +
                '<span class="chat-head-status" data-default="' + esc(statusText) + '">' + esc(statusText) + '</span>' +
                '<span class="chat-head-dot">·</span>' +
                '<span>' + sellerReviewsCount + ' ' + plural(sellerReviewsCount, ['отзыв', 'отзыва', 'отзывов']) + '</span>' +
                chatDealStatusLine(activeChat) +
              '</span>' +
            '</span>' +
          '</button>' +
          '<div class="chat-head-actions">' +
            '<button type="button" data-action="chat-gallery" data-id="' + esc(activeChat.id) + '" aria-label="Вложения диалога" title="Вложения диалога">' + icon('image', 18) + '</button>' +
            '<button type="button" data-action="chat-notify-settings" aria-label="Уведомления" title="Уведомления">' + icon('bell', 18) + '</button>' +
            '<button type="button" data-action="chat-info" data-id="' + esc(activeChat.id) + '" aria-label="Информация о продавце" title="О продавце">' + icon('info', 18) + '</button>' +
            '<button type="button" data-action="chat-menu" data-id="' + esc(activeChat.id) + '" aria-label="Ещё" title="Ещё">' + icon('more', 18) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="chat-context-slot">' + chatContextHtml(activeChat) + '</div>' +
        banner +
        reviewCta +
        '<div class="chat-scroll" id="chatScroll">' + chatStreamHtml(activeChat, seller) + '</div>' +
        composerHtml +
      '</div>';
    }

    return '<div class="messages-layout' + (activeChat ? ' has-chat' : '') + '">' + listPanel + chatPanel + '</div>';
  }

  function chatReplyPreview(msg) {
    if (!msg) return '';
    if (msg.type === 'ppv') return 'Пруф'; if (msg.type === 'image') return 'Фото';
    if (msg.type === 'buyer_request_offer') return 'Предложение по запросу';
    return String(msg.text || '').slice(0, 90);
  }

  function chatMsgStatusHtml(msg) {
    if (msg.from !== 'me' || msg.deleted) return '';
    var read = !!msg.read;
    return '<span class="bubble-status' + (read ? ' is-read' : '') + '" title="' + (read ? 'Прочитано' : 'Доставлено, ожидает прочтения') + '">' +
      icon('check', 9, 'tick tick-1', 2.2) + icon('check', 9, 'tick tick-2', 2.2) +
    '</span>';
  }

  function chatPpvTitle(msg) { return msg.title || 'Платный пруф продавца'; }

  function chatPpvKindLabel(msg) { return msg.video ? 'Видео' : 'Фото'; }

  function ppvMessageHtml(msg, chat) {
    var unlocked = !!msg.unlocked;
    var isVideo = !!msg.video;
    var seller = sellerById(chat.sellerId) || {};
    var mediaTag = isVideo
      ? '<video class="ppv-media" src="' + esc(msg.video) + '"' + (msg.image ? ' poster="' + esc(safeImage(msg.image)) + '"' : '') + ' muted playsinline preload="metadata"></video>'
      : '<img class="ppv-media" src="' + esc(safeImage(msg.image)) + '" alt="Пруф" draggable="false">';
    var mediaHtml = unlocked
      ? '<button type="button" class="ppv-media-btn" data-action="ppv-full" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '" aria-label="Открыть пруф во весь экран">' + mediaTag +
          '<span class="ppv-expand">' + icon('expand', 15) + '</span>' +
          (isVideo ? '<span class="ppv-play-badge">' + icon('play', 14) + '</span>' : '') +
        '</button>'
      : mediaTag;
    var badges = '<span class="ppv-kind">' + (isVideo ? icon('video', 11) : icon('image', 11)) + chatPpvKindLabel(msg) + '</span>' +
      (unlocked ? '<span class="ppv-state is-open">' + icon('unlock', 11) + 'Доступ открыт</span>' : '<span class="ppv-state">' + icon('lock', 11) + 'Закрыто</span>');
    var body = unlocked
      ? '<div class="ppv-body">' +
          '<div class="ppv-kicker">Платный контент · доступ открыт</div>' +
          '<strong class="ppv-title">' + esc(chatPpvTitle(msg)) + '</strong>' +
          '<p class="ppv-desc">Вы получили доступ к ' + (isVideo ? 'видео' : 'фотографии') + ' в этом чате. Материал остаётся доступным навсегда — открыть можно в любой момент.</p>' +
          '<div class="ppv-actions">' +
            '<button type="button" class="ppv-open" data-action="ppv-full" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '">' + icon('expand', 13) + 'Открыть ' + (isVideo ? 'видео' : 'фото') + '</button>' +
            '<button type="button" class="ppv-restore" data-action="ppv-restore" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '" title="Восстановить доступ к купленному материалу">' + icon('refreshCw', 12) + 'Восстановить доступ</button>' +
          '</div>' +
          '<span class="ppv-note">' + icon('checkCircle', 11) + 'Оплачено ' + rub(msg.price) + ' · доступ закреплён за этим аккаунтом</span>' +
        '</div>'
      : '<div class="ppv-body">' +
          '<div class="ppv-kicker">Платный контент · доступ к вложению</div>' +
          '<strong class="ppv-title">' + esc(chatPpvTitle(msg)) + '</strong>' +
          '<p class="ppv-desc">Это не товар из каталога. Вы оплачиваете доступ к ' + (isVideo ? 'видео' : 'фото') + ', которое продавец отправил в чат: ' + esc(seller.name || 'продавец') + ' откроет материал сразу после оплаты, и он останется у вас навсегда.</p>' +
          '<ul class="ppv-points">' +
            '<li>' + icon('check', 10) + 'Доступ к ' + (isVideo ? 'видео' : 'фото') + ' в этом чате</li>' +
            '<li>' + icon('check', 10) + 'Без повторной оплаты и без ограничения по времени</li>' +
            '<li>' + icon('check', 10) + 'Оплата через НОШЕНО, с защитой сделки</li>' +
          '</ul>' +
          '<div class="ppv-buy-row">' +
            '<div class="ppv-price"><span>Стоимость доступа</span><strong>' + rub(msg.price) + '</strong></div>' +
            '<button type="button" class="ppv-buy" data-action="buy-ppv" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '">' + icon('unlock', 13) + 'Открыть за ' + rub(msg.price) + '</button>' +
          '</div>' +
        '</div>';
    return '<div class="ppv-wrap"><div class="ppv-card ppv2 ' + (unlocked ? 'unlocked' : 'is-locked') + '" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '">' +
      '<div class="ppv-media-wrap">' + mediaHtml + '<div class="ppv-badges">' + badges + '</div></div>' +
      body +
      '<span class="ppv-time">' + formatTimeHM(msg.ts) + '</span>' +
    '</div></div>';
  }

  function messageHtml(msg, seller, chat, opts) {
    opts = opts || {};
    if (msg.type === 'buyer_request_offer') {
      return buyerOfferMessageHtml(msg);
    }
    if (msg.type === 'delivery_request' || msg.type === 'delivery_offer') {
      return deliveryRequestMessageHtml(msg, chat);
    }
    if (msg.type === 'blocked') {
      return '<div class="system-row"><div class="system-card is-warning">' +
        '<span class="system-icon">' + icon('shield', 13) + '</span>' +
        '<div class="system-copy">' +
          '<strong>' + esc(msg.text) + '</strong>' +
          '<span class="system-text">' + esc(msg.sub || 'Обмен контактами и ссылками запрещён правилами площадки — это защита сделки.') + '</span>' +
          '<span class="system-meta">' + formatTimeHM(msg.ts) + '</span>' +
        '</div>' +
      '</div></div>';
    }
    if (msg.type === 'system') {
      return '<div class="system-row"><div class="system-card is-notice">' +
        '<span class="system-icon">' + icon('check', 12) + '</span>' +
        '<div class="system-copy"><span class="system-text">' + esc(msg.text) + '</span><span class="system-meta">' + formatTimeHM(msg.ts) + '</span></div>' +
      '</div></div>';
    }
    if (msg.type === 'ppv') {
      return ppvMessageHtml(msg, chat);
    }

    var mine = msg.from === 'me';
    var reply = msg.replyTo ? chat.messages.filter(function (m) { return m.id === msg.replyTo; })[0] : null;
    var reactions = msg.reactions || {};
    var reactionKeys = Object.keys(reactions).filter(function (k) { return reactions[k]; });
    var canEdit = mine && !msg.deleted && msg.type === 'text' && !msg.autoWelcome;
    var actions = '<div class="msg-actions">' +
      '<div class="msg-emojis">' + CHAT_REACTIONS.map(function (em) {
        return '<button type="button" class="reaction-btn" data-action="chat-react" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '" data-emoji="' + em + '" aria-label="Реакция ' + em + '">' + em + '</button>';
      }).join('') + '</div>' +
      '<button type="button" class="msg-action" data-action="chat-reply" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '" aria-label="Ответить" title="Ответить">' + icon('reply', 12) + '</button>' +
      '<button type="button" class="msg-action" data-action="chat-copy" data-id="' + esc(msg.id) + '" aria-label="Скопировать" title="Скопировать">' + icon('copy', 12) + '</button>' +
      (canEdit ? '<button type="button" class="msg-action" data-action="chat-edit" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '" aria-label="Изменить" title="Изменить">' + icon('edit', 12) + '</button>' : '') +
      (mine && !msg.deleted ? '<button type="button" class="msg-action is-danger" data-action="chat-delete" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '" aria-label="Удалить" title="Удалить">' + icon('trash', 12) + '</button>' : '') +
    '</div>';
    var reactionsHtml = reactionKeys.length ? '<div class="bubble-reactions">' + reactionKeys.map(function (em) {
      return '<span class="chat-reaction-pill">' + em + '</span>';
    }).join('') + '</div>' : '';
    var quote = reply ? '<div class="bubble-quote"><span>' + (reply.from === 'me' ? 'Вы' : esc(seller.name)) + '</span><p>' + esc(chatReplyPreview(reply)) + '</p></div>' : '';
    var edited = msg.edited ? '<span class="bubble-edited" title="Сообщение изменено">изм.</span>' : '';
    var timeLabel = '<span class="bubble-time" title="' + esc(formatChatDay(msg.ts) + ', ' + formatTimeHM(msg.ts)) + '">' + formatTimeHM(msg.ts) + '</span>';

    var bubble;
    if (msg.deleted) {
      bubble = '<div class="bubble ' + (mine ? 'out' : 'in') + ' is-deleted">' + icon('trash', 11) + '<span class="bubble-deleted-text">Сообщение удалено</span>' + timeLabel + '</div>';
    } else if (msg.type === 'image') {
      bubble = '<div class="bubble bubble-image ' + (mine ? 'out' : 'in') + '">' +
        '<img src="' + esc(safeImage(msg.image)) + '" alt="Фото">' +
        '<span class="bubble-meta">' + edited + timeLabel + chatMsgStatusHtml(msg) + '</span>' +
      '</div>';
    } else {
      bubble = '<div class="bubble ' + (mine ? 'out' : 'in') + '">' +
        '<span class="bubble-text">' + esc(msg.text || '') + '</span>' +
        '<span class="bubble-meta">' + edited + timeLabel + chatMsgStatusHtml(msg) + '</span>' +
      '</div>';
    }

    var showAvatar = !mine && !opts.grouped;
    return '<div class="message-row ' + (mine ? 'out' : 'in') + (opts.grouped ? ' grouped' : '') + (msg.deleted ? ' is-deleted' : '') + '" data-msg-id="' + esc(msg.id) + '">' +
      (!mine ? (showAvatar ? '<img class="msg-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' : '<span class="msg-avatar-spacer"></span>') : '') +
      '<div class="message-stack">' + quote + bubble + reactionsHtml + actions + '</div>' +
    '</div>';
  }

  function toggleChatReaction(chatId, msgId, emoji) {
    var chat = chatById(chatId);
    if (!chat || !emoji) return;
    var msg = chat.messages.filter(function (m) { return m.id === msgId; })[0];
    if (!msg) return;
    if (!msg.reactions) msg.reactions = {};
    var active = !!msg.reactions[emoji];
    msg.reactions = {};
    if (!active) msg.reactions[emoji] = 1;
    saveState();
    var seller = sellerById(chat.sellerId);
    var row = document.querySelector('.message-row[data-msg-id="' + msgId + '"]');
    if (row && seller) {
      var wrap = document.createElement('div');
      wrap.innerHTML = messageHtml(msg, seller, chat);
      var fresh = wrap.firstChild;
      row.parentNode.replaceChild(fresh, row);
      if (!active) {
        var burst = document.createElement('span');
        burst.className = 'reaction-burst';
        burst.textContent = emoji;
        fresh.querySelector('.message-stack').appendChild(burst);
        setTimeout(function () { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 900);
      }
    }
  }

  function setChatReply(chatId, msgId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var msg = chat.messages.filter(function (m) { return m.id === msgId; })[0];
    if (!msg) return;
    chatReplyTo = { chatId: chatId, msgId: msgId };
    var strip = $('#chatReplyStrip');
    if (strip) {
      strip.classList.remove('hidden');
      var txt = strip.querySelector('.chat-reply-text');
      if (txt) txt.textContent = 'Ответ на: ' + chatReplyPreview(msg);
    }
    var input = $('#chatInput');
    if (input && window.innerWidth > 820) input.focus();
  }

  function clearChatReply() {
    chatReplyTo = null;
    var strip = $('#chatReplyStrip');
    if (strip) strip.classList.add('hidden');
  }

  function sellerWelcomeText(sellerId) {
    if (sellerId === 'me') return String(state.user.welcomeMessage || '').trim();
    var seller = SELLERS[sellerId];
    return String(seller && seller.welcome || '').trim();
  }

  function sellerWelcomePhoto(sellerId) {
    var photo = sellerId === 'me' ? String(state.user.welcomePhoto || '') : String(SELLERS[sellerId] && SELLERS[sellerId].welcomePhoto || '');
    return /^data:image\/(png|jpe?g|webp);base64,/i.test(photo) ? photo : '';
  }

  /* One automatic greeting per saved text/photo. It is sent when a buyer opens
     a new chat or when an order creates their thread, and is not repeated on rerender. */
  function ensureChatWelcome(chat, sellerId) {
    if (!chat) return false;
    var welcome = sellerWelcomeText(sellerId);
    var welcomePhoto = sellerWelcomePhoto(sellerId);
    if (!welcome && !welcomePhoto) return false;
    if (chat.welcomeText === welcome && String(chat.welcomePhoto || '') === welcomePhoto) return false;
    var alreadyText = !!welcome && chat.messages.some(function (m) {
      return m && m.type === 'text' && m.from === 'seller' && String(m.text || '').trim() === welcome;
    });
    var alreadyPhoto = !!welcomePhoto && chat.messages.some(function (m) {
      return m && m.type === 'image' && m.from === 'seller' && m.image === welcomePhoto;
    });
    chat.welcomeText = welcome;
    chat.welcomePhoto = welcomePhoto;
    var textNeeded = !!welcome && !alreadyText;
    var photoNeeded = !!welcomePhoto && !alreadyPhoto;
    if (!textNeeded && !photoNeeded) return false;
    var ts = nextChatTs(chat);
    if (textNeeded) {
      chat.messages.push({
        id: uid('msg'),
        type: 'text',
        from: 'seller',
        text: welcome,
        ts: ts,
        autoWelcome: true
      });
    }
    if (photoNeeded) {
      chat.messages.push({
        id: uid('msg'),
        type: 'image',
        from: 'seller',
        image: welcomePhoto,
        ts: ts + 1,
        autoWelcome: true
      });
    }
    chat.updatedAt = ts + (photoNeeded ? 1 : 0);
    return true;
  }

  /* Round 54: a buyer can open a seller chat only after a purchase request,
     an order or a seller offer already exists for that seller. */
  function canMessageSeller(sellerId) {
    if (!sellerId || sellerId === 'me') return false;
    var id = String(sellerId);
    if ((state.deliveryRequests || []).some(function (r) { return String(r.sellerId) === id; })) return true;
    if ((state.orders || []).some(function (o) { return o && o.seller && String(o.seller.id) === id; })) return true;
    if ((state.buyerOffers || []).some(function (o) { return o && String(o.sellerId) === id; })) return true;
    return (state.chats || []).some(function (c) {
      if (String(c.sellerId) !== id) return false;
      return (c.messages || []).some(function (m) {
        return m && (m.type === 'delivery_request' || m.type === 'order' || m.type === 'buyer_request_offer');
      });
    });
  }

  function ensureChat(sellerId, lotId) {
    var seller = SELLERS[sellerId];
    if (!seller) return null;
    var chat = state.chats.filter(function (c) { return c.sellerId === sellerId; })[0];
    if (!chat) {
      chat = {
        id: sellerId,
        sellerId: sellerId,
        lotId: lotId || null,
        unread: 0,
        updatedAt: Date.now(),
        bannerDismissed: false,
        messages: []
      };
      state.chats.unshift(chat);
      var welcomed = ensureChatWelcome(chat, sellerId);
      if (!welcomed) {
        chat.messages.push({ id: uid('msg'), type: 'text', from: 'seller', text: 'Привет! Спасибо, что написали ♡ Чем могу помочь?', ts: Date.now() });
      }
      saveState();
      updateHeader();
    } else {
      if (lotId && chat.lotId !== lotId) {
        /* An explicit entry from a product page always carries that lot,
           even if the thread was previously linked to an older order. */
        chat.lotId = lotId;
        chat.orderId = null;
        saveState();
      }
      if (ensureChatWelcome(chat, sellerId)) {
        saveState();
        updateHeader();
      }
    }
    return chat;
  }

  function openChatWithSeller(sellerId, lotId) {
    if (sellerId === 'me') { toast('Это ваше объявление', 'info'); return; }
    if (!canMessageSeller(sellerId)) {
      toast('Чат с продавцом откроется после отправки запроса на покупку', 'info');
      return;
    }
    var chat = ensureChat(sellerId, lotId);
    if (!chat) return;
    closeModal();
    navigateTo('#/messages/' + chat.id);
  }

  function dismissAntiLeak(chatId) {
    var chat = chatById(chatId);
    if (!chat) return;
    chat.bannerDismissed = true;
    saveState();
    render();
  }

  function sendChatMessage(chatId, text, replyTo, attachments) {
    var chat = chatById(chatId);
    if (!chat) return { ok: false };
    if (chat.blockedByMe || chat.blockedBySeller) return { ok: false, blocked: true };
    var messagesRestriction = moderationRestriction('messages');
    if (messagesRestriction) {
      toast(restrictionToastText(messagesRestriction), 'error');
      return { ok: false, restricted: true };
    }
    text = String(text || '').trim();
    var files = (attachments || []).filter(function (src) { return !!src; }).slice(0, 4);
    if (!text && !files.length) return { ok: false };
    if (text.indexOf('@') !== -1) {
      toast('Символ @ запрещён в чатах', 'error');
      var atInput = $('#chatInput');
      if (atInput) atInput.focus();
      return { ok: false, blocked: true };
    }

    if (text && DLP_REGEX.test(text)) {
      var blockedTs = nextChatTs(chat);
      chat.messages.push({
        id: uid('msg'),
        type: 'blocked',
        from: 'system',
        text: 'Попытка отправить контакт заблокирована',
        sub: 'Обмен контактами запрещён на платформе NOSHENO',
        ts: blockedTs
      });
      chat.bannerDismissed = false;
      chat.updatedAt = blockedTs;
      saveState();
      render();
      toast('Сообщение заблокировано: контакты и ссылки запрещены', 'error');
      var input = $('#chatInput');
      if (input) input.focus();
      return { ok: false, blocked: true };
    }

    var msgTs = nextChatTs(chat);
    if (text) {
      chat.messages.push({ id: uid('msg'), type: 'text', from: 'me', text: text, ts: msgTs, read: false, replyTo: replyTo || null });
    }
    files.forEach(function (src, index) {
      chat.messages.push({
        id: uid('msg'),
        type: 'image',
        from: 'me',
        image: src,
        ts: msgTs + index + 1,
        read: false,
        replyTo: (index === 0 && !text) ? (replyTo || null) : null
      });
    });
    chat.updatedAt = msgTs + files.length;
    saveState();
    clearChatReply();
    clearChatAttachments();
    render();
    scheduleSellerReply(chatId, text || 'фото');
    return { ok: true };
  }

  function scheduleSellerReply(chatId, lastText) {
    var chat = chatById(chatId);
    if (!chat) return;
    if (chat.blockedByMe || chat.blockedBySeller) return;
    if (replyTimers[chatId]) clearTimeout(replyTimers[chatId]);

    var typing = document.createElement('div');
    typing.className = 'chat-typing';
    typing.id = 'chatTypingIndicator';
    var sellerForTyping = sellerById(chat.sellerId) || { name: 'Продавец' };
    typing.innerHTML = '<img class="chat-typing-avatar" src="' + esc(avatarUrl(sellerForTyping.name, sellerForTyping.avatar)) + '" alt="">' +
      '<span class="chat-typing-bubble"><span class="typing-dots"><span></span><span></span><span></span></span></span>' +
      '<span class="chat-typing-text">печатает…</span>';
    var scroll = $('#chatScroll');
    if (scroll) {
      var oldTyping = $('#chatTypingIndicator');
      if (oldTyping) oldTyping.parentNode.removeChild(oldTyping);
      scroll.appendChild(typing);
      scroll.scrollTop = scroll.scrollHeight;
    }
    setChatTypingUi(chatId, true);

    replyTimers[chatId] = setTimeout(function () {
      var c = chatById(chatId);
      if (!c) return;
      if (c.blockedByMe || c.blockedBySeller) { replyTimers[chatId] = null; return; }
      var text = 'Хорошо ♡';
      var lower = String(lastText || '').toLowerCase();
      if (lower.indexOf('фото') !== -1 || lower.indexOf('пруф') !== -1) {
        text = 'Могу сделать пару кадров вечером. Если нужно без лица — тоже можно ♡';
      } else if (lower.indexOf('отправ') !== -1 || lower.indexOf('достав') !== -1) {
        text = 'Отправлю в день оплаты, трек-код сразу пришлю сюда ♡';
      } else if (lower.indexOf('цен') !== -1 || lower.indexOf('скид') !== -1) {
        text = 'Цена окончательная, но могу добавить видео распаковки бесплатно ♡';
      } else if (lower.indexOf('привет') !== -1) {
        text = 'Привет! Да, всё в наличии ♡';
      } else {
        var variants = ['Хорошо, всё поняла ♡', 'Спасибо за заказ! ♡', 'Отправлю сегодня вечером ♡', 'Да, конечно ♡'];
        text = variants[Math.floor(Math.random() * variants.length)];
      }
      var replyTs = nextChatTs(c);
      markChatMessagesRead(c);
      c.messages.push({ id: uid('msg'), type: 'text', from: 'seller', text: text, ts: replyTs });
      c.updatedAt = replyTs;
      replyTimers[chatId] = null;
      setChatTypingUi(chatId, false);
      var typingEl = $('#chatTypingIndicator');
      if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
      if (c.requestId) {
        pushNotification({
          type: 'buyer-request',
          title: 'Продавец ответил на вопрос',
          text: 'Ответ по запросу «' + buyerRequestCategoryLabel(buyerRequestById(c.requestId)) + '» — в чате.',
          link: '#/messages/' + chatId
        });
      }
      var isOpen = currentRoute.name === 'messages' && currentRoute.id === chatId;
      if (!isOpen) c.unread = (c.unread || 0) + 1;
      saveState();
      if (isOpen) { render(); } else { updateHeader(); }
      if (!isOpen && chatNotifyPref('visual', true)) {
        toast(chatNotifyPref('preview', false)
          ? (sellerForTyping.name + ': ' + String(text).slice(0, 60))
          : (sellerForTyping.name + ' ответил(а) в чате'), 'info');
      }
      if (chatNotifyPref('sound', true)) playChatPing();
    }, 1500);
  }

  function buyPpvModal(chatId, msgId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var msg = chat.messages.filter(function (m) { return m.id === msgId; })[0];
    if (!msg) return;
    if (msg.unlocked) { toast('Пруф уже разблокирован', 'info'); return; }
    var materialIcon = msg.video ? icon('play', 11) : icon('image', 12);
    var html = '' +
      '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Купить пруф</div><div class="modal-sub">Эксклюзивное фото или видео от продавца. Доступ откроется сразу после оплаты.</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="ppv-card">' +
          (msg.video
            ? '<video class="ppv-media" src="' + esc(msg.video) + '"' + (msg.image ? ' poster="' + esc(safeImage(msg.image)) + '"' : '') + ' muted playsinline preload="metadata"></video>'
            : '<img src="' + esc(safeImage(msg.image)) + '" alt="Пруф" draggable="false">') +
          '<div class="ppv-overlay"><span class="ppv-lock">' + icon('lock', 34) + '</span><span class="ppv-modal-lock-note">Откроется после оплаты</span></div><span class="ppv-time">' + formatTimeHM(msg.ts) + '</span></div>' +
        '<div class="ppv-meta-row"><span class="ppv-meta-label">Материал</span><span class="ppv-material-pill"><span>' + esc(msg.title || 'Платный пруф продавца') + '</span>' + materialIcon + '</span></div>' +
        '<div class="ppv-price-row"><span>Стоимость доступа</span><strong>' + rub(msg.price) + '</strong></div>' +
        '<div class="info-callout">' + icon('info', 15) + '<span>Оплата через НОШЕНО. Пруф останется в чате навсегда.</span></div>' +
      '</div>' +
      '<div class="modal-foot ppv-foot"><button type="button" class="btn btn-primary ppv-open-btn" data-action="confirm-ppv" data-chat="' + esc(chatId) + '" data-msg="' + esc(msgId) + '">' + icon('unlock', 16) + 'Открыть доступ</button></div>';
    openModal(html, { className: 'ppv-modal' });
  }

  function unlockPpv(chatId, msgId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var msg = chat.messages.filter(function (m) { return m.id === msgId; })[0];
    if (!msg || msg.unlocked) return;
    msg.unlocked = true;
    var unlockTs = nextChatTs(chat);
    chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Пруф разблокирован · доступ навсегда', ts: unlockTs });
    chat.updatedAt = unlockTs;
    addTransaction({ type: 'ppv', title: 'Покупка пруфа', amount: -msg.price, status: 'success', ref: 'Чат · ' + (sellerById(chat.sellerId) || {}).name });
    saveState();
    closeModal();
    updateHeader();
    render();
    var unlockedCard = document.querySelector('.ppv-card[data-chat="' + chatId + '"][data-msg="' + msgId + '"]');
    if (unlockedCard) {
      unlockedCard.classList.add('is-revealed');
      if (unlockedCard.scrollIntoView) {
        try { unlockedCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      }
      setTimeout(function () { unlockedCard.classList.remove('is-revealed'); }, 1500);
    }
    toast('Пруф разблокирован', 'success');
  }

  function openPpvFull(chatId, msgId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var msg = chat.messages.filter(function (m) { return m.id === msgId; })[0];
    if (!msg || !msg.unlocked) return;
    var media = msg.video
      ? '<video class="ppv-full-media" src="' + esc(msg.video) + '"' + (msg.image ? ' poster="' + esc(safeImage(msg.image)) + '"' : '') + ' controls autoplay playsinline preload="metadata"></video>'
      : '<img class="ppv-full-media" src="' + esc(safeImage(msg.image)) + '" alt="Пруф">';
    var html = '<div class="ppv-full-head"><div class="modal-head-text"><div class="modal-title">Пруф</div><div class="modal-sub">' + esc((sellerById(chat.sellerId) || {}).name || 'Продавец') + ' · только для вас</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="ppv-full-body">' + media + '</div>';
    openModal(html, { className: 'ppv-full-modal', wide: true });
  }

  function sellerInfoModal(chatId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var seller = sellerById(chat.sellerId);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">' + esc(seller.name) + '</div><div class="modal-sub">Продавец NOSHENO</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' +
        '<div class="seller-card" style="margin-bottom:14px"><img class="seller-card-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt=""><div><div class="seller-card-name">' + esc(seller.name) + (seller.verified ? '<span class="verified-mark" title="Проверены личность, возраст и адрес доставки">' + icon('check', 9, '', 3) + '</span>' : '') + '</div><div class="seller-card-sub"><span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' + (seller.online ? 'Онлайн' : 'Не в сети') + ' · ' + seller.reviews + ' отзывов</div></div><div class="seller-card-rating"><div class="seller-rating-line rating-tone' + ratingToneClass(seller.rating) + '">' + icon('star', 14) + money(seller.rating) + '</div><div class="seller-rating-count">рейтинг</div></div></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('package', 16) + '</span><div class="receipt-text">Сделок на НОШЕНО<span>Успешно завершено</span></div><span class="receipt-value">' + (seller.reviews + 14) + '</span></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('checkCircle', 16) + '</span><div class="receipt-text">Верификация<span>Фото вещи с меткой</span></div><span class="receipt-value" style="color:#59dc98">Пройдена</span></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><a class="btn btn-primary" href="#/catalog" data-action="close-modal">Смотреть товары</a></div>';
    openModal(html);
  }

  function chatMenuModal(chatId) {
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Действия с чатом</div><div class="modal-sub">Управление диалогом и безопасностью</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="settings-group" style="margin:0">' +
        '<button type="button" class="account-link" style="width:100%" data-action="chat-pin" data-id="' + esc(chatId) + '">' + icon('pin', 17) + '<span>' + (chatById(chatId) && chatById(chatId).pinned ? 'Открепить диалог' : 'Закрепить диалог') + '</span></button>' +
        '<button type="button" class="account-link" style="width:100%" data-action="chat-gallery" data-id="' + esc(chatId) + '">' + icon('image', 17) + '<span>Вложения диалога</span></button>' +
        '<button type="button" class="account-link" style="width:100%" data-action="chat-notify-settings">' + icon('bell', 17) + '<span>Уведомления о сообщениях</span></button>' +
        '<button type="button" class="account-link" style="width:100%" data-action="clear-chat" data-id="' + esc(chatId) + '">' + icon('trash', 17) + '<span>Очистить переписку</span></button>' +
        '<button type="button" class="account-link' + (chatById(chatId) && chatById(chatId).blockedByMe ? ' is-danger' : '') + '" style="width:100%" data-action="toggle-chat-block" data-id="' + esc(chatId) + '">' + icon(chatById(chatId) && chatById(chatId).blockedByMe ? 'unlock' : 'lock', 17) + '<span>' + (chatById(chatId) && chatById(chatId).blockedByMe ? 'Разблокировать чат' : 'Заблокировать чат') + '</span></button>' +
        '<button type="button" class="account-link" style="width:100%" data-action="report-user" data-id="' + esc(chatId) + '">' + icon('alert', 17) + '<span>Пожаловаться на продавца</span></button>' +
      '</div></div>';
    openModal(html);
  }

  var complaintPhotos = [];
  var complaintSellerId = null;
  var complaintCategory = 'Жалоба на продавца';

  function complaintSellerInfo(sellerId) {
    var seller = SELLERS[sellerId] || sellerById(sellerId);
    if (seller) return seller;
    return { id: sellerId || 'seller', name: 'Продавец', avatar: null, rating: 0, reviews: 0, verified: false, online: false };
  }

  function renderComplaintPhotoGrid() {
    var grid = $('#complaintPhotoGrid');
    var count = $('#complaintPhotoCount');
    var addBtn = $('[data-action="complaint-add-photo"]');
    if (count) count.textContent = complaintPhotos.length + ' / 10';
    if (addBtn) {
      addBtn.disabled = complaintPhotos.length >= 10;
      addBtn.classList.toggle('is-full', complaintPhotos.length >= 10);
    }
    if (!grid) return;
    grid.innerHTML = complaintPhotos.map(function (src, index) {
      return '<div class="complaint-photo"><img src="' + src + '" alt="Фото ' + (index + 1) + '"><button type="button" data-action="complaint-remove-photo" data-index="' + index + '" aria-label="Удалить фото">' + icon('x', 12) + '</button></div>';
    }).join('');
  }

  function readComplaintPhotos(files) {
    var list = Array.prototype.slice.call(files || []).filter(function (f) {
      return f && /^image\//.test(f.type || '');
    }).slice(0, Math.max(0, 10 - complaintPhotos.length));
    if (!list.length) return;
    list.forEach(function (file) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          try {
            var max = 1000;
            var scale = Math.min(1, max / Math.max(img.width, img.height));
            var canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            complaintPhotos.push(canvas.toDataURL('image/jpeg', .72));
          } catch (err) {
            complaintPhotos.push(String(reader.result));
          }
          renderComplaintPhotoGrid();
        };
        img.onerror = function () {
          complaintPhotos.push(String(reader.result));
          renderComplaintPhotoGrid();
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
    setTimeout(renderComplaintPhotoGrid, 80);
  }

  function openComplaintModal(sellerId, chatId, opts) {
    opts = opts || {};
    var seller = complaintSellerInfo(sellerId);
    complaintPhotos = [];
    complaintSellerId = sellerId || null;
    complaintCategory = opts.category || 'Жалоба на продавца';
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Безопасность площадки</div><div class="modal-title">' + esc(opts.title || 'Жалоба на продавца') + '</div><div class="modal-sub">' + esc(opts.lead || 'Опишите ситуацию — модератор проверит в течение 24 часов') + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body complaint-body">' +
        '<div class="complaint-target">' +
          '<span class="complaint-target-avatar">' + (seller.avatar ? '<img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' : esc(String(seller.name).charAt(0).toUpperCase())) + '</span>' +
          '<span class="complaint-target-copy"><b>' + esc(seller.name) + '</b><small>Продавец · ' + money(seller.rating) + ' ' + icon('star', 11) + ' · ' + seller.reviews + ' ' + plural(seller.reviews, ['отзыв', 'отзыва', 'отзывов']) + '</small></span>' +
          (seller.verified ? '<span class="complaint-target-verified" title="Проверены личность, возраст и адрес доставки">' + icon('checkCircle', 12) + 'Продавец</span>' : '') +
        '</div>' +
        '<label class="complaint-label" for="complaintReason">Причина жалобы</label>' +
        '<textarea class="complaint-textarea" id="complaintReason" name="reason" maxlength="2000" rows="5" placeholder="Что случилось? Опишите нарушение, приложите детали заказа или переписки."></textarea>' +
        '<div class="complaint-hint">Минимум 10 символов. Не указывайте настоящие имена, адреса и контакты.</div>' +
        '<div class="complaint-drop-head"><span>Фото или скриншоты <em>до 10</em></span><span id="complaintPhotoCount">0 / 10</span></div>' +
        '<div class="complaint-photo-grid" id="complaintPhotoGrid"></div>' +
        '<button type="button" class="complaint-add-photo" data-action="complaint-add-photo">' + icon('plus', 14) + 'Добавить фото</button>' +
        '<input type="file" id="complaintPhotoInput" accept="image/*" multiple class="complaint-file-input">' +
        '<div class="complaint-warning">' + icon('alert', 14) + '<span>Ложная жалоба может ограничить доступ к площадке. Все материалы проверяются вручную.</span></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-primary" data-action="complaint-submit">Отправить жалобу</button></div>';
    openModal(html, { className: 'complaint-modal' });
    renderComplaintPhotoGrid();
    var input = $('#complaintPhotoInput');
    if (input) input.value = '';
    setTimeout(function () { var ta = $('#complaintReason'); if (ta) ta.focus(); }, 80);
  }

  function submitComplaint() {
    var ta = $('#complaintReason');
    var reason = ta ? String(ta.value || '').trim() : '';
    if (reason.length < 10) {
      if (ta) {
        ta.classList.add('is-error');
        try { ta.focus(); } catch (e) {}
      }
      var hint = $('.complaint-hint');
      if (hint) { hint.classList.add('is-error'); hint.textContent = 'Опишите причину подробнее — минимум 10 символов.'; }
      return;
    }
    var seller = complaintSellerInfo(complaintSellerId);
    var ticket = {
      id: uid('ticket'),
      subject: complaintCategory + ' · ' + seller.name,
      message: reason,
      photos: complaintPhotos.length,
      sellerId: complaintSellerId,
      createdAt: Date.now(),
      status: 'open'
    };
    state.tickets.unshift(ticket);
    saveState();
    appendModerationReport({
      applicant: state.user.userId,
      targetType: 'profile',
      targetId: complaintSellerId || '',
      targetTitle: 'Профиль ' + seller.name,
      seller: complaintSellerId || '',
      category: complaintCategory,
      text: reason,
      attachments: complaintPhotos.length
    });
    complaintPhotos = [];
    complaintSellerId = null;
    closeModal();
    render();
    toast('Жалоба №' + ticket.id.slice(-5).toUpperCase() + ' отправлена. Модератор ответит в течение 24 часов', 'success');
  }

  function sellerMenuModal(sellerId) {
    var seller = complaintSellerInfo(sellerId);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">' + esc(seller.name) + '</div><div class="modal-sub">Действия с профилем</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="settings-group" style="margin:0">' +
        '<button type="button" class="account-link" style="width:100%" data-action="seller-complaint" data-seller="' + esc(sellerId) + '">' + icon('alert', 17) + '<span>Пожаловаться на продавца</span></button>' +
      '</div></div>';
    openModal(html);
  }

  /* ============================================================
     Disputes
     ============================================================ */

  function disputeStatusBadge(status) {
    if (status === 'closed') return '<span class="badge badge-muted">Обращение закрыто</span>';
    if (status === 'resolved' || status === 'checked') return '<span class="badge badge-green">Проверка завершена</span>';
    if (status === 'need_info') return '<span class="badge badge-pink">Нужна информация</span>';
    return '<span class="badge badge-gold">На рассмотрении поддержки</span>';
  }

  function supportRequestOpen(d) {
    return !!d && ['open', 'review', 'need_info'].indexOf(d.status) !== -1;
  }

  function renderDisputesPage() {
    var list = state.disputes.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var body = list.length ? list.map(function (d) {
      var order = orderById(d.orderId);
      return '<a class="dispute-card" href="#/disputes/' + encodeURIComponent(d.id) + '" style="display:block">' +
        '<div class="dispute-top">' +
          '<span class="dispute-title">Обращение №' + esc(supportRequestNumber(d)) + '</span>' +
          disputeStatusBadge(d.status) +
          (order ? '<span class="dispute-amount">' + rub(order.total) + '</span>' : '') +
          '<span class="dispute-date">' + formatDate(d.createdAt) + '</span>' +
        '</div>' +
        '<div class="dispute-meta">Заказ #' + esc(d.orderId) + ' · ' + esc(d.reason) + '</div>' +
        '<div class="dispute-body">' + esc(d.description) + '</div>' +
      '</a>';
    }).join('') : '<div class="empty-state compact">' +
      '<div class="empty-orbit">' + icon('headset', 26) + '</div>' +
      '<h2 class="empty-title">Обращений нет</h2>' +
      '<p class="empty-text">Если продавец нарушил правила, заказ не пришёл или товар сильно отличается от описания — сообщите о проблеме на странице заказа.</p>' +
      '<div class="empty-actions"><a class="btn btn-secondary" href="#/orders">К моим заказам</a></div>' +
    '</div>';

    return '<div class="account-layout">' +
      accountSidebar('disputes') +
      '<div class="account-main">' +
        '<div class="account-head"><div><h1>Обращения по заказам</h1><p class="page-subtitle">Поддержка проверяет соблюдение правил НОШЕНО и может принять меры к аккаунту.</p></div></div>' +
        '<div class="info-callout" style="margin-bottom:16px">' + icon('info', 16) + '<span>Обращение зафиксирует проблему: средства хранятся на НОШЕНО, поддержка проверит обстоятельства и статус оплаты.</span></div>' +
        body +
      '</div>' +
    '</div>';
  }

  function renderDisputeDetailPage(id) {
    var d = disputeById(id);
    if (!d) {
      return '<div class="account-layout">' + accountSidebar('disputes') +
        '<div class="account-main"><div class="empty-state compact"><div class="empty-orbit">' + icon('headset', 26) + '</div><h2 class="empty-title">Обращение не найдено</h2><div class="empty-actions"><a class="btn btn-primary" href="#/disputes">К обращениям</a></div></div></div></div>';
    }
    var order = orderById(d.orderId);
    var isOpen = supportRequestOpen(d);
    var messages = (d.messages || []).map(function (m) {
      var support = m.from === 'arbiter' || m.from === 'support';
      return '<div class="arbitration-msg"><span class="arbitration-avatar">' + (support ? icon('headset', 14) : icon('user', 14)) + '</span><div class="arbitration-bubble"><strong>' + (support ? 'Поддержка НОШЕНО' : (m.from === 'me' ? 'Вы' : 'Система')) + ' · ' + formatTimeHM(m.ts) + '</strong>' + esc(m.text) + '</div></div>';
    }).join('');

    return '<div class="account-layout">' +
      accountSidebar('disputes') +
      '<div class="account-main">' +
        '<a class="order-back" href="#/disputes">' + icon('arrowLeft', 14) + 'Назад к обращениям</a>' +
        '<div class="dispute-detail-hero panel">' +
          '<div class="dispute-top"><span class="dispute-title" style="font-size:19px">Обращение №' + esc(supportRequestNumber(d)) + '</span>' + disputeStatusBadge(d.status) + '<span class="dispute-date">' + formatDate(d.createdAt) + '</span></div>' +
          '<div class="meta">Заказ #' + esc(d.orderId) + (order ? ' · ' + rub(order.total) : '') + ' · ' + esc(d.reason) + '</div>' +
          '<div class="reason">' + esc(d.description) + '</div>' +
          (d.screenshots && d.screenshots.length ? '<div class="dispute-screenshots">' + d.screenshots.map(function (src, i) { return '<button type="button" data-action="problem-photo-open" data-src="' + esc(src) + '" aria-label="Скриншот ' + (i + 1) + '"><img src="' + esc(src) + '" alt="Скриншот ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '') +
        '</div>' +
        '<div class="stepper" style="margin-bottom:18px"><div class="stepper-line"><div class="stepper-line-fill" style="width:' + (isOpen ? '50%' : '100%') + '%"></div></div><div class="stepper-grid" style="grid-template-columns:repeat(3,1fr)">' +
          '<div class="step done"><div class="step-node">' + icon('send', 19) + '</div><div class="step-label">Обращение отправлено</div></div>' +
          '<div class="step ' + (isOpen ? 'current' : 'done') + '"><div class="step-node">' + icon('headset', 19) + '</div><div class="step-label">' + (isOpen ? 'На рассмотрении' : 'Проверка завершена') + '</div></div>' +
          '<div class="step ' + (isOpen ? '' : 'done') + '"><div class="step-node">' + icon('checkCircle', 19) + '</div><div class="step-label">Статус обращения</div></div>' +
        '</div></div>' +
        '<div class="arbitration-thread panel">' +
          '<div class="panel-head"><div class="panel-title">' + icon('message', 16) + 'Переписка с поддержкой</div><span class="panel-sub">' + (isOpen ? 'Обычно отвечаем в течение 24 часов' : 'Обращение закрыто') + '</span></div>' +
          messages +
          (isOpen ? '<form class="arbitration-form" data-form="arbitration" data-id="' + esc(d.id) + '"><input type="text" name="message" placeholder="Сообщение поддержке..." required maxlength="600"><button type="submit" class="send-btn">' + icon('send', 16) + '</button></form>' : '') +
        '</div>' +
        (isOpen ? '<div style="display:flex;gap:9px;margin-top:14px"><a class="btn btn-secondary" href="#/order/' + esc(d.orderId) + '">' + icon('package', 14) + 'Открыть заказ</a><button type="button" class="btn btn-danger-outline" data-action="cancel-dispute" data-id="' + esc(d.id) + '">Закрыть обращение</button></div>' : '') +
      '</div>' +
    '</div>';
  }

  function cancelDisputeModal(id) {
    var d = disputeById(id);
    if (!d) return;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Закрыть обращение?</div><div class="modal-sub">Поддержка больше не сможет отвечать в этом обращении. Заказ останется в текущем статусе.</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-foot" style="padding-top:18px"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-danger-outline" data-action="confirm-cancel-dispute" data-id="' + esc(id) + '">Закрыть обращение</button></div>';
    openModal(html);
  }

  /* ============================================================
     Profile
     ============================================================ */

  var profileTab = 'listings';
  var profileLotFilter = 'active';
  var profileReviewFilter = 'all';
  var profileReviewSort = 'new';
  var profileReviewsLimit = 4;

  function defaultDeliveryMap() {
    return { '5post': true, yandex: true, cdek: true, ozon: true, russianpost: false };
  }

  function sellerDeliveryMap(user) {
    var source = (user && user.delivery) || {};
    var result = {};
    ['5post', 'yandex', 'cdek', 'ozon'].forEach(function (key) {
      result[key] = source[key] !== false;
    });
    /* Russian Post is opt-in: legacy sellers never ticked it. */
    result.russianpost = source.russianpost === true;
    return result;
  }

  var DELIVERY_SERVICE_LABELS = {
    'cdek': 'СДЭК',
    'ozon': 'Ozon Доставка',
    'russianpost': 'Почта России',
    '5post': '5Post',
    'yandex': 'Яндекс Доставка',
    'unknown': 'Не знаю, предложите вариант'
  };

  function deliveryServiceLabel(key) {
    return DELIVERY_SERVICE_LABELS[key] || 'Служба доставки';
  }

  function sellerDeliveryLabels(seller) {
    var map = sellerDeliveryMap(seller);
    return ['5post', 'yandex', 'cdek', 'ozon', 'russianpost'].filter(function (key) { return map[key] !== false; }).map(deliveryServiceLabel);
  }

  function currentUserIsSeller() {
    var seller = profileSellerFromUser();
    var hasLots = Array.isArray(state.lots) && state.lots.length > 0;
    return !!(seller.verified || hasLots || Number(seller.deals) > 0);
  }

  function profileSellerFromUser() {
    return {
      id: 'me',
      userId: state.user.userId || '',
      name: state.user.nickname,
      avatar: state.user.avatar,
      banner: state.user.banner || '',
      bannerPosition: Number(state.user.bannerPosition) || 50,
      bannerAspect: Number(state.user.bannerAspect) || 0,
      bio: state.user.bio || '',
      verified: !!state.user.verified || verificationStatus() === 'approved',
      rating: Number(state.user.rating) || 5,
      reviews: Number(state.user.reviews) || 0,
      deals: Number(state.user.deals) || 0,
      followers: Math.max(0, Number(state.user.followers) || 0),
      online: !state.settings.hideOnline,
      joinedAt: state.user.joinedAt,
      delivery: sellerDeliveryMap(state.user),
      online: true
    };
  }

  function sellerPageProfile(seller) {
    return Object.assign({}, seller, {
      banner: seller.banner || '',
      bio: seller.bio || 'Красивое бельё, быстрая доставка',
      deals: Number(seller.deals) || Number(seller.reviews || 0) + 14,
      followers: Math.max(0, Number(seller.followers) || 0),
      joinedAt: seller.joinedAt || new Date(2024, 5, 1).getTime(),
      delivery: Object.assign(defaultDeliveryMap(), seller.delivery || {})
    });
  }

  var LOT_STATUS_META = {
    moderation: { label: 'На проверке', tone: 'pending', icon: 'clock' },
    changes: { label: 'Нужны исправления', tone: 'rejected', icon: 'alert' },
    active: { label: 'Опубликовано', tone: 'published', icon: 'checkCircle' },
    rejected: { label: 'Отклонено', tone: 'rejected', icon: 'alert' },
    hidden: { label: 'Скрыто модератором', tone: 'archived', icon: 'lock' },
    sold: { label: 'Продан', tone: 'sold', icon: 'check' },
    draft: { label: 'Черновик', tone: 'draft', icon: 'edit' },
    archived: { label: 'В архиве', tone: 'archived', icon: 'archive' }
  };

  function profileStatusLabel(lot) {
    var meta = LOT_STATUS_META[(lot && lot.status) || 'active'] || LOT_STATUS_META.active;
    return meta.label;
  }
  function lotStatusLabel(lot) { return profileStatusLabel(lot); }

  function profileStatusBadge(lot) {
    var meta = LOT_STATUS_META[(lot && lot.status) || 'active'] || LOT_STATUS_META.active;
    return '<span class="status-badge status-' + meta.tone + '">' + icon(meta.icon, 11) + meta.label + '</span>';
  }

  function lotViewCount(lot) {
    if (!lot) return 0;
    if (typeof lot.views === 'number') return lot.views;
    var hash = 0;
    var str = String(lot.id || '');
    for (var i = 0; i < str.length; i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
    return 42 + Math.abs(hash % 850);
  }

  /* ============================================================
     Round 55: seller statistics
     ============================================================ */

  var SELLER_STATS_PERIODS = [
    { id: '7', label: '7 дней', days: 7 },
    { id: '30', label: '30 дней', days: 30 },
    { id: '90', label: '90 дней', days: 90 },
    { id: 'all', label: 'За всё время', days: 0 }
  ];

  function sellerStatsAllowed() {
    if (!isAuthenticated()) return false;
    var vs = verificationStatus();
    if (vs === 'approved') return true;
    if (!currentUserIsSeller()) return false;
    return ['pending', 'clarify', 'review', 'rejected'].indexOf(vs) === -1;
  }

  function statsVisitorId() {
    if (isAuthenticated() && state.user && state.user.userId) return 'u:' + String(state.user.userId);
    var key = 'nosheno_stats_visitor_v1';
    try {
      var saved = localStorage.getItem(key);
      if (saved) return saved;
      var fresh = 'g:' + uid('visitor');
      localStorage.setItem(key, fresh);
      return fresh;
    } catch (e) {
      return 'g:guest';
    }
  }

  function recordStatsView(lot) {
    if (!lot || isOwnLot(lot)) return;
    /* Staff previews must never inflate a seller's numbers. */
    try { if (localStorage.getItem('nosheno_moderation_session_v1')) return; } catch (e) {}
    var sellerId = String(lot.sellerId || (lot.seller && lot.seller.id) || '');
    if (!sellerId || sellerId === 'me') return;
    var now = Date.now();
    var visitorId = statsVisitorId();
    var events = state.statsViews || (state.statsViews = []);
    var duplicate = events.some(function (e) {
      return e && String(e.lotId) === String(lot.id) && String(e.visitorId) === visitorId && now - Number(e.ts || 0) < 24 * 3600 * 1000;
    });
    if (duplicate) return;
    events.push({
      id: uid('view'),
      lotId: String(lot.id),
      sellerId: sellerId,
      visitorId: visitorId,
      ts: now
    });
    if (events.length > 5000) events.splice(0, events.length - 5000);
    saveState();
  }

  function recordStatsFavorite(lot) {
    if (!lot || isOwnLot(lot)) return;
    var sellerId = String(lot.sellerId || (lot.seller && lot.seller.id) || '');
    if (!sellerId || sellerId === 'me') return;
    var buyerId = statsVisitorId();
    var events = state.statsFavorites || (state.statsFavorites = []);
    var duplicate = events.some(function (e) {
      return e && String(e.lotId) === String(lot.id) && String(e.buyerId) === buyerId;
    });
    if (duplicate) return;
    events.push({
      id: uid('fav'),
      lotId: String(lot.id),
      sellerId: sellerId,
      buyerId: buyerId,
      ts: Date.now()
    });
    if (events.length > 5000) events.splice(0, events.length - 5000);
  }

  function statsPeriodId() {
    var id = String((state.ui && state.ui.statsPeriod) || '30');
    return SELLER_STATS_PERIODS.some(function (p) { return p.id === id; }) ? id : '30';
  }

  function statsPeriodStart(id) {
    var period = SELLER_STATS_PERIODS.filter(function (p) { return p.id === id; })[0] || SELLER_STATS_PERIODS[1];
    return period.days ? Date.now() - period.days * 24 * 3600 * 1000 : 0;
  }

  function statsPeriodLabel(id) {
    var period = SELLER_STATS_PERIODS.filter(function (p) { return p.id === id; })[0] || SELLER_STATS_PERIODS[1];
    return period.id === 'all' ? 'За всё время' : 'За ' + period.label;
  }

  function statsOrderIsExternal(order) {
    return !!(order && (order.paymentOutside === true || order.paymentChannel === 'external' || order.paymentMethod === 'external' || order.paidOutside === true || (order.payment && (order.payment.method === 'external' || order.payment.outside === true))));
  }

  function statsOrderPaymentConfirmed(order) {
    if (!order || statsOrderIsExternal(order)) return false;
    if (order.paymentStatus === 'paid' || order.paymentStatus === 'confirmed' || order.paymentConfirmed === true) return true;
    if (order.paymentStatus === 'pending' || order.paymentStatus === 'failed' || order.paymentPending === true) return false;
    return true;
  }

  function statsOrderCompletedAt(order) {
    if (!order) return 0;
    return Number(order.completedAt) || Number(order.timeline && order.timeline.completedAt) || Number(order.createdAt) || 0;
  }

  function statsSellerItems(order, sellerId) {
    if (!order || !Array.isArray(order.items)) return [];
    return order.items.filter(function (item) {
      return item && item.seller && String(item.seller.id) === String(sellerId);
    });
  }

  function statsItemGrossRub(item) {
    if (!item) return 0;
    if (item.sellerGrossRub !== undefined && item.sellerGrossRub !== null && item.sellerGrossRub !== '') {
      return Math.max(0, Number(item.sellerGrossRub) || 0);
    }
    var qty = Math.max(1, Number(item.qty) || 1);
    return round2((Number(item.price) || 0) * qty * RUB_RATE);
  }

  function statsItemCommissionRub(item, grossRub) {
    if (!item) return 0;
    if (item.sellerCommissionRub !== undefined && item.sellerCommissionRub !== null && item.sellerCommissionRub !== '') {
      return Math.max(0, Number(item.sellerCommissionRub) || 0);
    }
    var rate = item.commissionRate !== undefined && item.commissionRate !== null ? Number(item.commissionRate) : PLATFORM_FEE;
    if (!isFinite(rate)) rate = PLATFORM_FEE;
    return round2(Math.max(0, grossRub) * rate);
  }

  function statsOrderNetRub(order, sellerId) {
    if (!order || !statsOrderPaymentConfirmed(order)) return 0;
    var items = statsSellerItems(order, sellerId);
    var gross = 0;
    var commission = 0;
    var refunds = Number(order.refundsRub) || 0;
    var expenses = Number(order.sellerExpensesRub) || 0;
    items.forEach(function (item) {
      var itemGross = statsItemGrossRub(item);
      gross += itemGross;
      commission += statsItemCommissionRub(item, itemGross);
      refunds += Number(item.refundRub) || 0;
      expenses += Number(item.sellerExpensesRub) || 0;
    });
    return Math.max(0, round2(gross - commission - expenses - refunds));
  }

  function statsUniqueBuyers(events) {
    var seen = {};
    (events || []).forEach(function (e) {
      var id = e && (e.buyerId || e.visitorId);
      if (id) seen[String(id)] = true;
    });
    return Object.keys(seen).length;
  }

  function buildSellerStats(sellerId, periodId) {
    sellerId = String(sellerId || 'me');
    periodId = periodId || statsPeriodId();
    var since = statsPeriodStart(periodId);
    var lots = (state.lots || []).filter(function (lot) { return lot && isOwnLot(lot); });

    var allViews = (state.statsViews || []).filter(function (e) {
      return e && String(e.sellerId) === sellerId && Number(e.ts || 0) >= since;
    });
    var allFavorites = (state.statsFavorites || []).filter(function (e) {
      return e && String(e.sellerId) === sellerId && Number(e.ts || 0) >= since;
    });
    var requests = (state.deliveryRequests || []).filter(function (r) {
      return r && String(r.sellerId) === sellerId && Number(r.createdAt || 0) >= since;
    });

    var viewByLot = {};
    allViews.forEach(function (e) {
      var id = String(e.lotId);
      viewByLot[id] = (viewByLot[id] || 0) + 1;
    });

    var favoriteByLot = {};
    allFavorites.forEach(function (e) {
      var id = String(e.lotId);
      if (!favoriteByLot[id]) favoriteByLot[id] = {};
      if (e.buyerId) favoriteByLot[id][String(e.buyerId)] = true;
    });
    var favoriteCountByLot = {};
    Object.keys(favoriteByLot).forEach(function (id) { favoriteCountByLot[id] = Object.keys(favoriteByLot[id]).length; });

    var requestByLot = {};
    requests.forEach(function (r) {
      var id = String(r.lotId || '');
      if (id) requestByLot[id] = (requestByLot[id] || 0) + 1;
    });

    var completedByLot = {};
    var earnedByLot = {};
    var completedOrders = [];
    var externalOrders = [];
    var totalEarned = 0;
    var allTimeEarned = 0;
    var deliveryIncome = 0;
    var hasConfirmedEarnings = false;

    (state.orders || []).forEach(function (order) {
      var items = statsSellerItems(order, sellerId);
      if (!items.length) return;
      var completedAt = statsOrderCompletedAt(order);
      var isCompleted = order.status === 'completed';
      var isConfirmed = isCompleted && statsOrderPaymentConfirmed(order);
      if (isConfirmed) hasConfirmedEarnings = true;
      if (isCompleted) allTimeEarned += statsOrderNetRub(order, sellerId);
      if (!isCompleted) return;
      if (completedAt < since) return;
      if (isConfirmed) {
        deliveryIncome += Number(order.sellerDeliveryIncomeRub) || 0;
        items.forEach(function (item) { deliveryIncome += Number(item.sellerDeliveryIncomeRub) || 0; });
      }
      if (statsOrderIsExternal(order)) externalOrders.push(order);
      completedOrders.push(order);
      var orderLots = {};
      items.forEach(function (item) {
        var lotId = String(item.lotId || '');
        if (!lotId) return;
        if (!orderLots[lotId]) {
          completedByLot[lotId] = (completedByLot[lotId] || 0) + 1;
          orderLots[lotId] = true;
        }
      });
      var net = statsOrderNetRub(order, sellerId);
      totalEarned += net;
      var splitLots = {};
      items.forEach(function (item) {
        var lotId = String(item.lotId || '');
        if (!lotId || splitLots[lotId]) return;
        var sameLotItems = items.filter(function (it) { return String(it.lotId || '') === lotId; });
        var lotNet = sameLotItems.reduce(function (sum, it) { return sum + statsItemNetRub(order, it); }, 0);
        earnedByLot[lotId] = (earnedByLot[lotId] || 0) + lotNet;
        splitLots[lotId] = true;
      });
    });

    var requestsCancelled = requests.filter(function (r) { return r.status === 'cancelled'; }).length;
    var requestsAccepted = requests.filter(function (r) { return r.orderId || r.status === 'accepted' || r.status === 'ordered'; }).length;

    var lotRows = lots.map(function (lot) {
      var id = String(lot.id);
      return {
        id: id,
        title: lot.title || 'Объявление',
        image: lotImages(lot)[0],
        status: lot.status || 'active',
        views: viewByLot[id] || 0,
        favorites: favoriteCountByLot[id] || 0,
        requests: requestByLot[id] || 0,
        completed: completedByLot[id] || 0,
        earned: round2(earnedByLot[id] || 0)
      };
    });

    return {
      period: periodId,
      lots: lotRows,
      totals: {
        views: allViews.length,
        favorites: statsUniqueBuyers(allFavorites),
        requests: requests.length,
        requestsCancelled: requestsCancelled,
        requestsAccepted: requestsAccepted,
        completedOrders: completedOrders.length,
        earned: round2(totalEarned),
        allTimeEarned: round2(allTimeEarned),
        externalOrders: externalOrders.length,
        deliveryIncome: round2(deliveryIncome),
        hasConfirmedEarnings: hasConfirmedEarnings
      },
      hasAnyData: !!(lots.length || allViews.length || allFavorites.length || requests.length || completedOrders.length)
    };
  }

  function statsItemNetRub(order, item) {
    if (!order || !statsOrderPaymentConfirmed(order)) return 0;
    var gross = statsItemGrossRub(item);
    var commission = statsItemCommissionRub(item, gross);
    return Math.max(0, round2(gross - commission - (Number(item.refundRub) || 0) - (Number(item.sellerExpensesRub) || 0)));
  }

  function recordLotView(lot) {
    if (!lot || isOwnLot(lot)) return;
    recordStatsView(lot);
    var key = 'nosheno_lot_views_v1';
    var seen = {};
    try { seen = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { seen = {}; }
    var id = String(lot.id || '');
    if (seen[id] && Date.now() - Number(seen[id]) < 24 * 3600 * 1000) return;
    seen[id] = Date.now();
    try { localStorage.setItem(key, JSON.stringify(seen)); } catch (e) {}
    lot.views = lotViewCount(lot) + 1;
    var own = state.lots.filter(function (l) { return l.id === lot.id; })[0];
    if (own) { own.views = lot.views; saveState(); }
  }

  function ownProfileReviews() {
    return sellerReviewsFor(profileSellerFromUser()).filter(function (review) { return !!review.dynamic; });
  }

  function sellerDynamicReviewCount(seller) {
    if (!seller) return 0;
    return (state.reviews || []).filter(function (review) {
      return String(review.sellerId) === String(seller.id);
    }).length;
  }

  function sellerVisibleReviewCount(seller) {
    if (!seller) return 0;
    if (String(seller.id) === 'me') return sellerDynamicReviewCount(seller);
    return (Number(seller.reviews) || 0) + sellerDynamicReviewCount(seller);
  }

  function profileReviewStats(reviews) {
    var list = reviews || [];
    var dist = [0, 0, 0, 0, 0];
    var sum = 0;
    list.forEach(function (r) {
      var v = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
      dist[v - 1] += 1;
      sum += v;
    });
    return {
      count: list.length,
      dist: dist,
      avg: list.length ? round2(sum / list.length) : 0,
      positive: list.length ? Math.round(((dist[3] + dist[4]) / list.length) * 100) : 0
    };
  }

  function profileStarsInline(rating, size) {
    var filled = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    var html = '<span class="pf-stars" aria-hidden="true">';
    for (var i = 1; i <= 5; i += 1) {
      html += '<span class="pf-star' + (i <= filled ? ' is-on' : '') + '">' + icon('star', size || 12) + '</span>';
    }
    return html + '</span>';
  }

  function profileReviewCardHtml(review, opts) {
    opts = opts || {};
    var rating = Math.max(1, Math.min(5, Math.round(Number(review.rating) || 5)));
    var text = String(review.text || '').trim();
    var isLong = text.length > 420;
    var hasReply = !!(review.reply && review.reply.text);
    var reply = hasReply ? '<div class="pf-review-reply"><b>' + icon('reply', 11) + 'Ответ продавца' + (review.reply.edited ? ' · изменён' : '') + '</b><p>' + esc(review.reply.text) + '</p></div>' : '';
    var actions = '';
    if (opts.canReply && review.dynamic && review.id) {
      actions += '<button type="button" class="pf-review-action" data-action="review-reply" data-id="' + esc(review.id) + '">' + icon('message', 12) + (hasReply ? 'Изменить ответ' : 'Ответить') + '</button>';
    }
    if (opts.canReport && review.id) {
      actions += '<button type="button" class="pf-review-action is-alert" data-action="report-review" data-id="' + esc(review.id) + '">' + icon('alert', 12) + 'Пожаловаться</button>';
    }
    var body = text
      ? '<p class="pf-review-text' + (isLong ? ' is-clamped' : '') + '">' + esc(text) + '</p>' +
        (isLong ? '<button type="button" class="pf-review-more" data-action="profile-review-expand" aria-expanded="false">Читать полностью</button>' : '')
      : '<p class="pf-review-text is-empty">Покупатель не оставил комментарий к оценке</p>';
    return '<article class="pf-review">' +
      '<span class="pf-review-avatar" aria-hidden="true">' + esc(String(review.author || 'N').charAt(0).toUpperCase()) + '</span>' +
      '<div class="pf-review-main">' +
        '<div class="pf-review-top"><strong>' + esc(review.author || 'Покупатель') + '</strong>' + profileStarsInline(rating) +
          '<span class="pf-review-deal">' + icon('package', 11) + 'Сделка завершена</span>' +
          '<time class="pf-review-date">' + formatDateShort(review.ts) + '</time></div>' +
        body + reply +
        (actions ? '<div class="pf-review-actions">' + actions + '</div>' : '') +
      '</div>' +
    '</article>';
  }

  function profileReviewsSummaryHtml(seller, reviews, total) {
    var stats = profileReviewStats(reviews);
    var ratingValue = sellerRatingValue(seller);
    var count = Math.max(stats.count, Number(total) || 0);
    if (!stats.count) {
      return '<div class="pf-reviews-summary is-empty">' +
        '<div class="pf-review-score"><strong>—</strong><span class="pf-review-score-label">Пока нет оценок</span></div>' +
        '<div class="pf-review-dist-empty">' + icon('star', 18) + '<p>Рейтинг появится после первой завершённой сделки. Оценки нельзя удалить или изменить.</p></div>' +
      '</div>';
    }
    var bars = [5, 4, 3, 2, 1].map(function (star) {
      var n = stats.dist[star - 1];
      var pct = Math.round((n / stats.count) * 100);
      return '<div class="pf-dist-row">' +
        '<span class="pf-dist-label">' + star + ' ' + icon('star', 10) + '</span>' +
        '<span class="pf-dist-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="pf-dist-count">' + n + '</span>' +
      '</div>';
    }).join('');
    var note = stats.count < count
      ? 'Распределение по последним ' + stats.count + ' ' + plural(stats.count, ['отзыву', 'отзывам', 'отзывам'])
      : 'Распределение по всем отзывам';
    return '<div class="pf-reviews-summary">' +
      '<div class="pf-review-score">' +
        '<strong class="rating-tone' + ratingToneClass(ratingValue) + '">' + money(ratingValue) + '</strong>' +
        profileStarsInline(ratingValue, 14) +
        '<span class="pf-review-score-label">' + count + ' ' + plural(count, ['отзыв', 'отзыва', 'отзывов']) + '</span>' +
      '</div>' +
      '<div class="pf-review-dist">' + bars + '<span class="pf-dist-note">' + note + '</span></div>' +
      '<div class="pf-review-trust">' +
        '<span class="pf-review-trust-value">' + stats.positive + '%</span>' +
        '<span class="pf-review-trust-label">' + (stats.count < count ? 'положительных из ' + stats.count + ' ' + plural(stats.count, ['отзыва', 'отзывов', 'отзывов']) : 'положительных оценок') + '</span>' +
      '</div>' +
    '</div>';
  }

  function profileReviewsBodyHtml(seller, reviews, opts) {
    opts = opts || {};
    var list = (reviews || []).slice();
    var total = Math.max(list.length, Number(opts.total) || 0);
    var summary = profileReviewsSummaryHtml(seller, list, total);
    if (!list.length) {
      return '<div class="pf-reviews-shell">' + summary +
        '<div class="pf-empty pf-empty-card"><div class="pf-empty-icon">' + icon('star', 24) + '</div><h3>Пока нет отзывов</h3><p>Отзывы появятся после завершения первых сделок.</p></div>' +
      '</div>';
    }
    if (profileReviewFilter !== 'all' && ['1', '2', '3', '4', '5'].indexOf(profileReviewFilter) === -1) profileReviewFilter = 'all';
    if (['new', 'high', 'low'].indexOf(profileReviewSort) === -1) profileReviewSort = 'new';
    var stats = profileReviewStats(list);
    var filtered = profileReviewFilter === 'all' ? list : list.filter(function (r) {
      return String(Math.round(Number(r.rating) || 5)) === profileReviewFilter;
    });
    filtered.sort(function (a, b) {
      if (profileReviewSort === 'high' || profileReviewSort === 'low') {
        var diff = (Number(a.rating) || 0) - (Number(b.rating) || 0);
        if (profileReviewSort === 'high') diff = -diff;
        if (diff) return diff;
      }
      return (Number(b.ts) || 0) - (Number(a.ts) || 0);
    });
    var starFilters = [{ id: 'all', label: 'Все', count: list.length }].concat([5, 4, 3, 2, 1].map(function (star) {
      return { id: String(star), label: star + ' ' + icon('star', 10), count: stats.dist[star - 1], star: true };
    }));
    var filters = '<div class="pf-review-filters" role="group" aria-label="Фильтр отзывов по оценке">' + starFilters.map(function (f) {
      var disabled = !f.count && f.id !== 'all';
      return '<button type="button" class="pf-review-filter' + (profileReviewFilter === f.id ? ' active' : '') + (disabled ? ' is-empty' : '') + '" data-action="profile-review-filter" data-filter="' + f.id + '" aria-pressed="' + (profileReviewFilter === f.id ? 'true' : 'false') + '"' + (disabled ? ' disabled' : '') + '>' + f.label + (f.id === 'all' ? '<span>' + f.count + '</span>' : '') + '</button>';
    }).join('') + '</div>';
    var sorts = '<div class="pf-review-sorts" role="group" aria-label="Сортировка отзывов">' +
      [['new', 'Сначала новые'], ['high', 'Сначала высокие'], ['low', 'Сначала низкие']].map(function (s) {
        return '<button type="button" class="pf-review-sort' + (profileReviewSort === s[0] ? ' active' : '') + '" data-action="profile-review-sort" data-sort="' + s[0] + '" aria-pressed="' + (profileReviewSort === s[0] ? 'true' : 'false') + '">' + s[1] + '</button>';
      }).join('') + '</div>';
    var limit = Math.max(4, Number(profileReviewsLimit) || 4);
    var visible = filtered.slice(0, limit);
    var cards = visible.length
      ? '<div class="pf-reviews-list">' + visible.map(function (r) {
          return profileReviewCardHtml(r, { canReply: !!opts.canReply, canReport: !!opts.canReport });
        }).join('') + '</div>'
      : '<div class="pf-empty pf-empty-card pf-empty-compact"><div class="pf-empty-icon">' + icon('filter', 20) + '</div><h3>Отзывов с такой оценкой нет</h3><p>Выберите другую оценку или сбросьте фильтр.</p><button type="button" class="btn btn-secondary pf-empty-btn" data-action="profile-review-filter" data-filter="all">Показать все отзывы</button></div>';
    var more = filtered.length > visible.length
      ? '<button type="button" class="pf-reviews-more" data-action="profile-reviews-more">Показать ещё ' + Math.min(4, filtered.length - visible.length) + ' ' + icon('arrowDown', 13) + '</button>'
      : '';
    return '<div class="pf-reviews-shell">' + summary +
      '<div class="pf-review-controls">' + filters + sorts + '</div>' +
      cards + more +
    '</div>';
  }

  function lotInModerationQueue(lot) {
    return ['moderation', 'changes', 'rejected'].indexOf((lot && lot.status) || 'active') !== -1;
  }

  function profileModerationNoticesHtml(lots) {
    var notices = (lots || []).filter(function (lot) {
      return lot && (lot.status === 'changes' || lot.status === 'rejected' || lot.status === 'hidden') && (lot.moderationNote || lot.status !== 'changes');
    });
    if (!notices.length) return '';
    return '<div class="pf-moderation-notes">' + notices.map(function (lot) {
      var st = lot.status;
      var label = st === 'rejected' ? 'Объявление отклонено' : st === 'hidden' ? 'Объявление скрыто модератором' : 'Нужны исправления';
      return '<div class="pf-moderation-note is-' + esc(st) + '">' +
        '<span class="pf-moderation-note-icon">' + icon(st === 'hidden' ? 'lock' : 'alert', 16) + '</span>' +
        '<div><strong>' + label + ' · ' + esc(lot.title) + '</strong><span>' + esc(lot.moderationNote || 'Откройте объявление и отправьте его на повторную проверку.') + '</span></div>' +
        '<button type="button" class="pf-moderation-note-action" data-action="profile-edit-lot" data-id="' + esc(lot.id) + '">Исправить</button>' +
      '</div>';
    }).join('') + '</div>';
  }

  function profileFiltersHtml(lots, isOwner) {
    var counts = { active: 0, moderation: 0, sold: 0, rejected: 0 };
    (lots || []).forEach(function (l) {
      var st = (l && l.status) || 'active';
      if (st === 'moderation' || st === 'changes') counts.moderation += 1;
      else if (counts[st] != null) counts[st] += 1;
    });
    var items = isOwner
      ? [
          { id: 'active', label: 'Активные', count: counts.active },
          { id: 'moderation', label: 'На модерации', count: counts.moderation },
          { id: 'sold', label: 'Проданные', count: counts.sold },
          { id: 'rejected', label: 'Отклонённые', count: counts.rejected }
        ]
      : [{ id: 'active', label: 'Активные', count: counts.active }];
    if (!isOwner) return '';
    return '<div class="pf-filter-pills" role="group" aria-label="Статус объявлений">' + items.map(function (it) {
      return '<button type="button" class="pf-filter-pill' + (profileLotFilter === it.id ? ' active' : '') + '" data-action="profile-lot-filter" data-filter="' + it.id + '" aria-pressed="' + (profileLotFilter === it.id ? 'true' : 'false') + '">' +
        (it.id === 'active' ? '<span class="pf-filter-dot"></span>' : '') + it.label + '<span class="pf-filter-count">' + it.count + '</span></button>';
    }).join('') + '</div>';
  }

  function profileTabsHtml(reviewsCount, isOwner, listingsCount) {
    var tools = '';
    if (isOwner) {
      tools = '<div class="pf-tabs-tools">' +
        '<button type="button" class="pf-tool-btn" data-action="open-publish">' + icon('plus', 13) + '<span>Разместить</span></button>' +
        (sellerStatsAllowed() ? '<a class="pf-tool-btn" href="#/stats">' + icon('chart', 13) + '<span>Статистика</span></a>' : '') +
      '</div>';
    }
    return '<div class="pf-tabs-row">' +
      '<div class="pf-tabs" role="tablist" aria-label="Разделы профиля">' +
        '<button type="button" class="pf-tab' + (profileTab === 'listings' ? ' active' : '') + '" role="tab" id="pfTabListings" aria-selected="' + (profileTab === 'listings' ? 'true' : 'false') + '" aria-controls="pfTabPanel" data-action="profile-tab" data-tab="listings">Объявления' + (listingsCount ? '<span class="pf-tab-count">' + listingsCount + '</span>' : '') + '</button>' +
        '<button type="button" class="pf-tab' + (profileTab === 'reviews' ? ' active' : '') + '" role="tab" id="pfTabReviews" aria-selected="' + (profileTab === 'reviews' ? 'true' : 'false') + '" aria-controls="pfTabPanel" data-action="profile-tab" data-tab="reviews">Отзывы' + (reviewsCount ? '<span class="pf-tab-count">' + reviewsCount + '</span>' : '') + '</button>' +
      '</div>' + tools +
    '</div>';
  }

  function profileTrustChipsHtml(seller, opts) {
    opts = opts || {};
    var chips = [];
    var deals = Number(seller.deals) || 0;
    if (deals > 0) chips.push('<span class="pf-chip">' + icon('package', 13) + deals + ' ' + plural(deals, ['завершённая сделка', 'завершённые сделки', 'завершённых сделок']) + '</span>');
    if (opts.reviewStats && opts.reviewStats.count >= 3) chips.push('<span class="pf-chip">' + icon('star', 13) + opts.reviewStats.positive + '% положительных</span>');
    if (!chips.length) return '';
    return '<div class="pf-trust-chips">' + chips.join('') + '</div>';
  }

  function profileStatsHtml(seller, opts) {
    opts = opts || {};
    var activeLots = Number(opts.activeLots) || 0;
    var deals = Number(seller.deals) || 0;
    var followers = Math.max(0, Number(seller.followers) || 0);
    var followed = !!opts.followed;
    var total = Number(opts.reviewTotal) || 0;
    var ratingValue = sellerRatingValue(seller);
    var ratingValueHtml = total
      ? '<span class="pf-stat-value rating-tone' + ratingToneClass(ratingValue) + '">' + money(ratingValue) + '</span>'
      : '<span class="pf-stat-value is-muted">—</span>';
    var ratingMeta = total
      ? profileStarsInline(ratingValue, 11) + '<span class="pf-stat-meta">' + total + ' ' + plural(total, ['отзыв', 'отзыва', 'отзывов']) + '</span>'
      : '<span class="pf-stat-meta">Пока нет оценок</span>';
    var tiles = [
      '<button type="button" class="pf-stat" data-action="profile-tab" data-tab="listings" data-filter="active">' +
        '<span class="pf-stat-icon">' + icon('hanger', 17) + '</span>' +
        '<span class="pf-stat-copy"><span class="pf-stat-value">' + activeLots + '</span><span class="pf-stat-label">Активных объявлений</span></span>' +
        '<span class="pf-stat-go">' + icon('arrowRight', 13) + '</span>' +
      '</button>',
      '<div class="pf-stat">' +
        '<span class="pf-stat-icon">' + icon('gavel', 17) + '</span>' +
        '<span class="pf-stat-copy"><span class="pf-stat-value">' + deals + '</span><span class="pf-stat-label">Завершённых сделок</span></span>' +
      '</div>',
      '<button type="button" class="pf-stat pf-stat-rating" data-action="profile-tab" data-tab="reviews">' +
        '<span class="pf-stat-icon">' + icon('star', 17) + '</span>' +
        '<span class="pf-stat-copy">' + ratingValueHtml + '<span class="pf-stat-label">Рейтинг</span>' + ratingMeta + '</span>' +
        '<span class="pf-stat-go">' + icon('arrowRight', 13) + '</span>' +
      '</button>',
      '<div class="pf-stat pf-stat-followers">' +
        '<span class="pf-stat-icon">' + icon('users', 17) + '</span>' +
        '<span class="pf-stat-copy"><span class="pf-stat-value" data-follow-count data-seller="' + esc(seller.id) + '" data-follow-base="' + followers + '">' + formatFollowerCount(sellerFollowersValue(seller, followed)) + '</span><span class="pf-stat-label">Подписчиков</span></span>' +
      '</div>'
    ];
    return '<section class="pf-stats" aria-label="Показатели профиля">' + tiles.join('') + '</section>';
  }

  function profileHeroHtml(seller, isOwner, lots, reviewsCount, isSeller) {
    var activeLots = (lots || []).filter(function (l) { return (l.status || 'active') === 'active'; }).length;
    var bannerPos = Number(seller.bannerPosition) || 50;
    var banner = seller.banner
      ? ' style="background-image:url(' + "'" + esc(safeImage(seller.banner, PROFILE_BANNER_FALLBACK)) + "'" + ');background-position:center ' + bannerPos + '%"'
      : '';
    var role = isSeller ? '<span class="pf-role seller">Продавец</span>' : '<span class="pf-role">Покупатель</span>';
    var followed = !isOwner && (state.follows || []).indexOf(seller.id) !== -1;
    var onlineVisible = isOwner ? !state.settings.hideOnline : true;
    var actions = '';
    if (isOwner) {
      actions = '<button type="button" class="btn btn-primary pf-main-action" data-action="open-publish">' + icon('plus', 15) + (isSeller ? 'Создать объявление' : 'Стать продавцом') + '</button>' +
        '<button type="button" class="btn btn-secondary pf-edit-action" data-action="open-profile-settings">' + icon('edit', 14) + 'Редактировать профиль</button>' +
        '<div class="pf-action-icons"><button type="button" class="btn btn-ghost pf-icon-action" data-action="open-profile-settings" aria-label="Настройки профиля" title="Настройки профиля">' + icon('settings', 15) + '</button></div>';
    } else {
      actions = '<button type="button" class="btn btn-primary pf-main-action" data-action="start-chat" data-seller="' + esc(seller.id) + '" data-lot="' + esc((lots || [])[0] && (lots || [])[0].id || '') + '">' + icon('message', 15) + 'Написать сообщение</button>' +
        '<button type="button" class="btn btn-secondary pf-follow-btn' + (followed ? ' is-active' : '') + '" data-action="toggle-follow" data-seller="' + esc(seller.id) + '" aria-pressed="' + (followed ? 'true' : 'false') + '">' + icon('heart', 15) + '<span class="ref-follow-label">' + (followed ? 'Вы подписаны' : 'Подписаться') + '</span></button>' +
        '<div class="pf-action-icons">' +
          '<button type="button" class="btn btn-ghost pf-icon-action" data-action="share-profile" data-seller="' + esc(seller.id) + '" aria-label="Поделиться профилем" title="Поделиться профилем">' + icon('share', 15) + '</button>' +
          '<button type="button" class="btn btn-ghost pf-icon-action" data-action="report-profile" data-id="' + esc(seller.id) + '" aria-label="Пожаловаться на профиль" title="Пожаловаться на профиль">' + icon('alert', 15) + '</button>' +
        '</div>';
    }
    var avatar = seller.avatar
      ? '<img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="Аватар ' + esc(seller.name) + '">'
      : '<span>' + esc(String(seller.name || 'N').charAt(0).toUpperCase()) + '</span>';
    var avatarEdit = isOwner ? '<button type="button" class="pf-avatar-edit" data-action="open-profile-settings" aria-label="Изменить аватар" title="Изменить аватар">' + icon('camera', 14) + '</button>' : '';
    var deliveryMap = seller.delivery || defaultDeliveryMap();
    var deliveryLabels = [['5post', '5Post'], ['yandex', 'Яндекс'], ['cdek', 'CDEK'], ['ozon', 'Ozon'], ['russianpost', 'Почта России']].filter(function (pair) { return deliveryMap[pair[0]] !== false; });
    var deliveryHtml = '<div class="pf-delivery"><span class="pf-delivery-label">' + icon('truck', 12) + 'Доставка</span><div class="pf-delivery-chips">' +
      (deliveryLabels.length ? deliveryLabels.map(function (pair) { return '<span class="pf-delivery-chip">' + pair[1] + '</span>'; }).join('') : '<span class="pf-delivery-empty">Не указаны</span>') +
      '</div></div>';
    var reviewStats = profileReviewStats((isOwner ? ownProfileReviews() : sellerReviewsFor(seller)));
    var trustChips = profileTrustChipsHtml(seller, { reviewStats: reviewStats, isSeller: !!isSeller });
    return '<section class="pf-hero">' +
      '<div class="pf-cover' + (seller.banner ? ' has-image' : ' no-image') + '"' + banner + '>' +
        '<div class="pf-cover-fallback"></div>' +
        '<div class="pf-cover-top">' +
          (isOwner
            ? '<button type="button" class="pf-cover-edit" data-action="open-profile-settings">' + icon('camera', 14) + '<span>' + (seller.banner ? 'Заменить обложку' : 'Добавить обложку') + '</span></button>'
            : '') +
        '</div>' +
      '</div>' +
      '<div class="pf-head">' +
        '<div class="pf-avatar' + (isOwner ? ' is-owner' : '') + '">' + avatar +
          ((!isOwner || onlineVisible) ? '<span class="pf-online-dot ' + (seller.online ? 'is-online' : 'is-offline') + '" title="' + (seller.online ? 'Онлайн' : 'Не в сети') + '" aria-label="' + (seller.online ? 'Онлайн' : 'Не в сети') + '"></span>' : '') +
          avatarEdit +
        '</div>' +
        '<div class="pf-identity">' +
          '<div class="pf-name-row"><h1>' + esc(seller.name) + '</h1>' + role + (seller.verified ? '<span class="pf-verified-chip">' + icon('checkCircle', 13) + 'Проверен</span>' : '') + '</div>' +
          '<div class="pf-meta-row">' +
            '<button type="button" class="pf-id-copy" data-action="copy-user-id" data-user-id="' + esc(seller.userId || '') + '" title="Скопировать ID пользователя" aria-label="Скопировать ID пользователя ' + esc(seller.userId || '') + '"><span>ID</span> ' + esc(seller.userId || '—') + icon('copy', 11) + '</button>' +
            '<span class="pf-meta-sep" aria-hidden="true"></span>' +
            '<span>На НОШЕНО с ' + formatDateShort(seller.joinedAt) + '</span>' +
          '</div>' +
          '<p class="pf-bio' + (seller.bio ? '' : ' is-empty') + '">' + esc(seller.bio || (isOwner ? 'Расскажите о себе — это повышает доверие покупателей и продавцов.' : 'Пользователь пока не рассказал о себе.')) + '</p>' +
          trustChips +
          (isSeller ? deliveryHtml : '') +
        '</div>' +
        '<div class="pf-actions">' + actions + '</div>' +
      '</div>' +
    '</section>';
  }

  function profileLiveAuctionsHtml(sellerId) {
    var live = state.auctions.filter(function (a) { return String(a.sellerId) === String(sellerId) && auctionStatus(a) === 'live'; });
    if (!live.length) return '';
    return '<div class="pf-live-auctions"><div class="pf-section-label">' + icon('gavel', 14) + 'Живые аукционы</div><div class="product-grid">' + live.map(auctionCardHtml).join('') + '</div></div>';
  }

  function profileListingsEmptyHtml(opts) {
    opts = opts || {};
    var isOwner = !!opts.isOwner;
    var filter = opts.filter || 'active';
    var hasLots = !!opts.hasLots;
    var copy;
    if (filter === 'sold') {
      copy = { h: 'Проданных товаров пока нет', p: 'Здесь появятся товары, по которым завершилась сделка.' };
    } else if (filter === 'moderation') {
      copy = { h: 'Объявлений на модерации нет', p: 'Новые и изменённые объявления появятся здесь, пока модератор не закончит проверку.' };
    } else if (filter === 'rejected') {
      copy = { h: 'Отклонённых объявлений нет', p: 'Если объявление нарушит правила площадки, вы увидите его здесь с причиной.' };
    } else if (!isOwner) {
      copy = { h: 'Объявлений пока нет', p: 'У этого пользователя пока нет активных объявлений.' };
    } else {
      copy = { h: 'Объявлений пока нет', p: 'Опубликуйте первое объявление, чтобы покупатели могли найти ваши товары.' };
    }
    var cta = '';
    if (isOwner) {
      if (hasLots && filter !== 'active') cta = '<button type="button" class="btn btn-secondary pf-empty-btn" data-action="profile-lot-filter" data-filter="active">Показать активные</button>';
      else if (!hasLots) cta = '<button type="button" class="btn btn-primary pf-empty-btn" data-action="open-publish">' + icon('plus', 14) + (filter === 'active' ? 'Разместить объявление' : 'Создать объявление') + '</button>';
    }
    var compact = ['sold', 'moderation', 'rejected'].indexOf(filter) !== -1;
    return '<div class="pf-empty' + (compact ? ' pf-empty-compact' : '') + '">' +
      '<div class="pf-empty-icon">' + icon(filter === 'moderation' ? 'clock' : filter === 'sold' ? 'checkCircle' : filter === 'rejected' ? 'alert' : 'hanger', compact ? 20 : 24) + '</div>' +
      '<h3>' + copy.h + '</h3><p>' + copy.p + '</p>' + cta +
    '</div>';
  }

  function profilePageHtml(seller, opts) {
    opts = opts || {};
    var isOwner = !!opts.isOwner;
    var isSeller = !!opts.isSeller;
    var lots = opts.lots || [];
    var reviews = opts.reviews || [];
    var permittedFilters = ['active', 'moderation', 'sold', 'rejected'];
    if (permittedFilters.indexOf(profileLotFilter) === -1) profileLotFilter = 'active';
    var reviewTotal = isSeller ? sellerReviewTotal(seller, reviews) : 0;
    var filterLots = lots.filter(function (l) {
      if (profileLotFilter === 'moderation') return lotInModerationQueue(l);
      return (l.status || 'active') === profileLotFilter;
    });
    var content = '';
    if (!isSeller) {
      if (isOwner) {
        content = '<div class="pf-invite">' +
          '<span class="pf-invite-icon">' + icon('sparkles', 28) + '</span>' +
          '<div><h2>Начните продавать на НОШЕНО</h2><p>Выставляйте лоты и авторский контент, проводите аукционы и получайте оплату в USDT через НОШЕНО после завершения сделки.</p></div>' +
          '<button type="button" class="btn btn-primary" data-action="open-publish">' + icon('plus', 15) + 'Стать продавцом</button>' +
        '</div>';
      } else {
        content = '<div class="pf-empty"><div class="pf-empty-icon">' + icon('user', 24) + '</div><h3>Пользователь не размещает объявления</h3><p>Пока здесь нет витрины — загляните позже.</p></div>';
      }
    } else {
      var stats = profileReviewStats(reviews);
      var listingsBody = (isOwner ? profileFiltersHtml(lots, isOwner) + (profileLotFilter === 'sold' ? '' : profileModerationNoticesHtml(lots)) : profileLiveAuctionsHtml(seller.id)) +
        (filterLots.length
          ? '<div class="product-grid pf-product-grid">' + filterLots.map(function (lot) {
              var cardHtml = productCardHtml(lot, { owner: isOwner });
              if (isOwner && (lot.status || '') === 'sold') {
                cardHtml = cardHtml.replace(/<(div|a) class="product-media([^>]*)>/, '<$1 class="product-media$2><span class="pf-sold-mark">Продано</span>');
              }
              return cardHtml;
            }).join('') + '</div>'
          : profileListingsEmptyHtml({ isOwner: isOwner, filter: profileLotFilter, hasLots: lots.length > 0 }));
      var reviewsBody = profileReviewsBodyHtml(seller, reviews, { total: reviewTotal, canReply: isOwner || String(seller.id) === 'me', canReport: !isOwner });
      var tabBody = profileTab === 'reviews' ? reviewsBody : listingsBody;
      content = profileTabsHtml(reviewTotal, isOwner, lots.filter(function (l) { return (l.status || 'active') === 'active'; }).length) +
        '<div class="pf-content" data-profile-content role="tabpanel" id="pfTabPanel" aria-labelledby="' + (profileTab === 'reviews' ? 'pfTabReviews' : 'pfTabListings') + '">' + tabBody + '</div>';
    }
    var statsHtml = isSeller
      ? profileStatsHtml(seller, {
          activeLots: lots.filter(function (l) { return (l.status || 'active') === 'active'; }).length,
          reviewTotal: reviewTotal,
          followed: !isOwner && (state.follows || []).indexOf(seller.id) !== -1
        })
      : '';
    return '<div class="' + (isOwner ? 'account-layout profile-account-layout' : 'profile-public-layout') + '">' +
      (isOwner ? accountSidebar('profile') : '') +
      '<div class="account-main pf-page">' + profileHeroHtml(seller, isOwner, lots, reviewTotal, isSeller) + statsHtml + (isOwner ? profileVerificationBlock() + profileRestrictionNoticeHtml() : '') + content + '</div>' +
    '</div>';
  }

  function renderProfileWithFade() {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var content = $('[data-profile-content]');
    if (reduced || !content) { render(); return; }
    content.classList.add('is-leaving');
    setTimeout(function () {
      render();
      var next = $('[data-profile-content]');
      if (next) {
        next.classList.add('is-entering');
        setTimeout(function () { next.classList.remove('is-entering'); }, 280);
      }
    }, 130);
  }

  function renderProfilePage() {
    var seller = profileSellerFromUser();
    var lots = state.lots.map(function (l) { l.status = l.status || 'active'; return l; });
    var isSeller = !!(seller.verified || lots.length || state.user.deals);
    return profilePageHtml(seller, { isOwner: true, isSeller: isSeller, lots: lots, reviews: ownProfileReviews() });
  }

  function renderSellerPage(sellerId) {
    if (!sellerId || sellerId === 'me') return renderProfilePage();
    var seller = SELLERS[sellerId] || null;
    if (!seller) {
      return '<div class="full-layout" style="padding-top:28px"><div class="empty-state"><div class="empty-orbit">' + icon('user', 26) + '</div><h2 class="empty-title">Профиль не найден</h2><p class="empty-text">Возможно, пользователь сменил никнейм или удалил аккаунт.</p><div class="empty-actions"><a class="btn btn-primary" href="#/catalog">В каталог</a></div></div></div>';
    }
    seller = sellerPageProfile(seller);
    var lots = allLots().filter(function (l) { return String(l.sellerId) === String(sellerId) && (l.status || 'active') === 'active'; });
    var reviews = sellerReviewsFor(seller);
    return profilePageHtml(seller, { isOwner: false, isSeller: !!seller.verified || lots.length > 0, lots: lots, reviews: reviews });
  }

  /* ============================================================
     Settings
     ============================================================ */

  function renderSettingsPage() {
    var s = state.settings;
    var isLight = (s.theme || 'dark') === 'light';
    var isSeller = currentUserIsSeller();
    return '<div class="settings-page">' +
      '<div class="settings-page-head"><h1>Настройки</h1><p class="page-subtitle">Профиль, приватность и уведомления</p></div>' +
      '<div class="account-layout settings-account-layout">' +
      accountSidebar('settings') +
      '<div class="account-main">' +
        '<form data-form="settings" class="settings-panel panel">' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('user', 16) + 'Профиль</div>' +
            '<div class="settings-avatar-row">' +
              '<div class="settings-avatar" id="settingsAvatar">' + (state.user.avatar ? '<img src="' + esc(safeImage(state.user.avatar, initialAvatar(state.user.nickname))) + '" alt="">' : esc(String(state.user.nickname).charAt(0).toUpperCase())) + '</div>' +
              '<div class="settings-avatar-actions">' +
                '<button type="button" class="btn btn-secondary" data-action="choose-avatar">' + icon('camera', 13) + 'Загрузить фото</button>' +
                '<button type="button" class="btn btn-secondary" data-action="remove-avatar">Удалить</button>' +
                '<input type="file" id="settingsAvatarFile" accept="image/*" class="hidden">' +
              '</div>' +
            '</div>' +
            '<div class="form-grid">' +
              '<div class="field full"><label>Никнейм</label><input class="input" name="nickname" maxlength="24" value="' + esc(state.user.nickname) + '" placeholder="Ваш никнейм"><div class="hint">Отображается в каталоге и чатах. Не используйте настоящие имя и фамилию.</div></div>' +
              '<div class="field full"><label>ID пользователя</label><input class="input" id="settingsUserId" name="userId" maxlength="20" value="' + esc(state.user.userId || '') + '" placeholder="nsh-000000" autocomplete="off" spellcheck="false"><div class="hint">4–20 символов: латиница, цифры, дефис или подчёркивание.</div><div class="hint user-id-status" id="settingsUserIdStatus"></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="settings-group theme-settings-group">' +
            '<div class="theme-setting-row">' +
              '<div class="theme-setting-text"><div class="settings-group-title">' + icon('sun', 16) + 'Тема интерфейса</div><div class="setting-row-sub">Светлая тема для дневного времени. Переключение без перезагрузки.</div></div>' +
              '<button type="button" class="theme-toggle ' + (isLight ? 'is-light' : '') + '" data-action="theme-toggle" role="switch" aria-checked="' + (isLight ? 'true' : 'false') + '" aria-label="Переключить тему">' +
                '<span class="theme-toggle-track"><span class="theme-toggle-thumb"><span class="theme-icon-sun" id="themeIconSun">' + icon('sun', 13) + '</span><span class="theme-icon-moon" id="themeIconMoon">' + icon('moon', 13) + '</span></span></span>' +
                '<span class="theme-toggle-label">' + (isLight ? 'Светлая' : 'Тёмная') + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('bell', 16) + 'Уведомления</div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Сообщения в чатах</div><div class="setting-row-sub">Push-уведомления о новых сообщениях продавцов</div></div><label class="switch"><input type="checkbox" name="notifyMessages" ' + (s.notifyMessages ? 'checked' : '') + '><span class="switch-track"></span></label></div>' +
            (isSeller ? '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Статусы заказов</div><div class="setting-row-sub">Отправка, прибытие в постамат, таймер подтверждения</div></div><label class="switch"><input type="checkbox" name="notifyOrders" ' + (s.notifyOrders ? 'checked' : '') + '><span class="switch-track"></span></label></div>' : '') +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('lock', 16) + 'Приватность и безопасность</div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Скрывать онлайн-статус</div><div class="setting-row-sub">Продавцы и покупатели не увидят, когда вы в сети</div></div><label class="switch"><input type="checkbox" name="hideOnline" ' + (s.hideOnline ? 'checked' : '') + '><span class="switch-track"></span></label></div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('user', 16) + 'Аккаунт и сессия</div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Вы вошли как <b>' + esc(state.user.nickname) + '</b></div><div class="setting-row-sub">' + (state.auth.method === 'ton' ? 'Вход через TON-кошелёк' : state.auth.method === 'telegram' ? 'Вход через Telegram' : state.auth.method === 'demo' ? 'Демо-сессия без пароля' : 'Вход по никнейму и паролю') + ' · сессия на этом устройстве</div></div><button type="button" class="btn btn-secondary" data-action="logout">' + icon('logout', 14) + 'Выйти</button></div>' +
            '<div class="settings-danger-block">' +
              '<div class="settings-danger-head">' + icon('alert', 16) + '<div><b>Удаление аккаунта</b><small>Профиль, чаты, корзина и платёжные данные будут стёрты без возможности восстановления. Это действие нельзя отменить.</small></div></div>' +
              '<button type="button" class="btn btn-danger-outline" data-action="delete-account">' + icon('trash', 14) + 'Удалить аккаунт</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;justify-content:flex-end;margin-top:18px"><button type="submit" class="btn btn-primary">' + icon('check', 15) + 'Сохранить изменения</button></div>' +
        '</form>' +
      '</div>' +
      '</div>' +
    '</div>';
  }

  /* ============================================================
     Support
     ============================================================ */

  function renderSupportPage() {
    var tickets = state.tickets.length ? '<div class="section-panel panel" style="margin-top:16px"><div class="section-title-row"><h2>Мои обращения</h2></div>' +
      state.tickets.map(function (t) {
        return '<div class="receipt-row"><span class="receipt-icon">' + icon('mail', 15) + '</span><div class="receipt-text">' + esc(t.subject) + '<span>' + formatDate(t.createdAt) + ' · ' + esc(t.message.slice(0, 60)) + (t.message.length > 60 ? '…' : '') + '</span></div><span class="badge badge-gold">В работе</span></div>';
      }).join('') + '</div>' : '';

    return '<div class="account-layout">' +
      accountSidebar('support') +
      '<div class="account-main support-page-main">' +
        '<div class="account-head"><div><h1>Связаться с нами</h1><p class="page-subtitle">Поддержка по заказам, доставке и официальный Telegram-канал сервиса.</p></div></div>' +
        '<section class="support-telegram-card panel">' +
          '<div class="support-telegram-icon">' + icon('telegram', 30) + '</div>' +
          '<div class="support-telegram-copy">' +
            '<span class="support-telegram-kicker">Официальная поддержка</span>' +
            '<h2>Поддержка НОШЕНО</h2>' +
            '<div class="support-telegram-lines">' +
              '<p>Есть вопрос по аккаунту, объявлению или заказу? Напиши в официальный бот: <b>@nosheno_help_bot</b>.</p>' +
              '<p>Чтобы мы быстрее помогли, укажи свой ID пользователя НОШЕНО и, если обращение по заказу, его номер.</p>' +
              '<p>Это единственный официальный канал поддержки.</p>' +
            '</div>' +
            '<a class="btn btn-primary support-telegram-btn" href="' + TELEGRAM_SUPPORT_URL + '" target="_blank" rel="noopener noreferrer">' + icon('telegram', 16) + 'Написать в поддержку</a>' +
          '</div>' +
        '</section>' +
        '<section class="support-telegram-card support-channel-card panel">' +
          '<div class="support-telegram-icon">' + icon('telegram', 30) + '</div>' +
          '<div class="support-telegram-copy">' +
            '<span class="support-telegram-kicker">Официальный Telegram-канал</span>' +
            '<h2>Обновления сервиса и статьи НОШЕНО</h2>' +
            '<p>Все обновления площадки, интересные статьи и всё, что связано с работой НОШЕНО, публикуем в канале <b>@nosheno_official</b>.</p>' +
            '<a class="btn btn-secondary support-telegram-btn support-channel-btn" href="' + TELEGRAM_CHANNEL_URL + '" target="_blank" rel="noopener noreferrer">' + icon('telegram', 16) + 'Открыть канал</a>' +
          '</div>' +
        '</section>' +
        '<div class="support-telegram-note">' + icon('checkCircle', 13) + 'Сотрудники поддержки никогда не просят пароль, резервный ключ или seed-фразу.</div>' +
        tickets +
      '</div>' +
    '</div>';
  }

  function openSupportTelegram() {
    try {
      window.open(TELEGRAM_SUPPORT_URL, '_blank', 'noopener,noreferrer');
    } catch (e) {
      location.href = TELEGRAM_SUPPORT_URL;
    }
    toast('Поддержка доступна в Telegram-боте @nosheno_help_bot', 'info');
  }

  /* ============================================================
     Sell page
     ============================================================ */

  function uploadGridHtml() {
    var tiles = sellPhotos.map(function (src, i) {
      return '<div class="upload-tile"><img src="' + esc(src) + '" alt="Фото ' + (i + 1) + '"><button type="button" class="remove-photo" data-action="remove-photo" data-index="' + i + '" aria-label="Удалить фото">' + icon('x', 11) + '</button></div>';
    }).join('');
    if (sellPhotos.length < 6) {
      tiles += '<label class="upload-tile add"><input type="file" id="lotPhotos" accept="image/*" multiple><span>' + icon('camera', 20) + '</span><span>' + (sellPhotos.length ? 'Добавить' : 'Загрузить фото') + '</span><span style="font-size:8.5px">до 6 шт.</span></label>';
    }
    return tiles;
  }

  function renderSellPage() {
    if (!sellInitialized) { sellPhotos = []; sellInitialized = true; }
    var catOptions = CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + esc(c.label) + '</option>'; }).join('');
    var scentOptions = PUBLISH_SCENTS.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('');
    var wearOptions = PUBLISH_WEAR.map(function (w) { return '<option value="' + w.id + '">' + esc(w.label) + '</option>'; }).join('');

    return '<div class="full-layout" style="padding-top:24px">' +
      '<div class="account-head"><div><h1>Разместить объявление</h1><p class="page-subtitle">Лот появится в каталоге сразу после публикации. Оплата проходит через НОШЕНО: площадка принимает и хранит средства.</p></div><a class="btn btn-secondary" href="#/catalog">' + icon('arrowLeft', 14) + 'В каталог</a></div>' +
      '<div class="sell-layout">' +
        '<form class="sell-form panel" data-form="sell">' +
          '<div class="form-section">' +
            '<div class="form-section-title"><span class="step-num">1</span>Фотографии вещи</div>' +
            '<div class="upload-grid" id="uploadGrid">' + uploadGridHtml() + '</div>' +
            '<div class="hint" style="margin-top:7px">Загрузите 1–6 фото. Первое станет обложкой. Не загружайте чужие фото и данные.</div>' +
          '</div>' +
          '<div class="form-section">' +
            '<div class="form-section-title"><span class="step-num">2</span>Описание лота</div>' +
            '<div class="field"><label>Название</label><input class="input" name="title" maxlength="80" placeholder="Например: Чёрный кружевной комплект" data-preview-title required></div>' +
            '<div class="form-grid" style="margin-top:12px">' +
              '<div class="field"><label>Категория</label><select class="select" name="category">' + catOptions + '</select></div>' +
              '<div class="field"><label>Подкатегория</label><input class="input" name="subcategory" maxlength="40" placeholder="Комплекты"><div class="hint">Для «Другого» укажите, что именно продаёте — до 40 символов.</div></div>' +
            '</div>' +
            '<div class="form-grid" style="margin-top:12px">' +
              '<div class="field"><label>Аромат</label><select class="select" name="scent">' + scentOptions + '</select></div>' +
              '<div class="field"><label>Срок носки</label><select class="select" name="wear">' + wearOptions + '</select></div>' +
            '</div>' +
            '<div class="field" style="margin-top:12px"><label>Описание</label><textarea class="textarea" name="description" maxlength="1200" placeholder="Расскажите о вещи, сроке носки, аромате и комплектации..." required minlength="20"></textarea></div>' +
            '<div class="field" style="margin-top:12px"><label>Теги (через запятую)</label><input class="input" name="tags" maxlength="120" placeholder="Кружево, Мягкий шёлк, Анонимная доставка"></div>' +
          '</div>' +
          '<div class="form-section">' +
            '<div class="form-section-title"><span class="step-num">3</span>Цена</div>' +
            '<div class="form-grid">' +
              '<div class="field"><label>Цена, USDT</label><input class="input" type="number" name="price" min="1" max="100000" step="0.01" placeholder="62.00" data-preview-price required></div>' +
              '<div class="field"><label>Комиссия платформы</label><input class="input" value="10% · оплачивает продавец" readonly></div>' +
            '</div>' +
            '<div class="modal-error" id="sellError"></div>' +
            '<div style="display:flex;gap:9px;margin-top:16px;flex-wrap:wrap"><button type="submit" class="btn btn-primary">' + icon('plus', 15) + 'Опубликовать объявление</button><a class="btn btn-secondary" href="#/catalog">Отмена</a></div>' +
          '</div>' +
        '</form>' +
        '<aside class="preview-panel panel">' +
          '<div class="preview-label">' + icon('eye', 13) + 'Предпросмотр карточки</div>' +
          '<div class="sell-preview-wrap"><div class="preview-card">' +
            '<div class="preview-media" id="previewMedia">' + (sellPhotos[0] ? '<img src="' + esc(sellPhotos[0]) + '" alt="">' : icon('image', 34)) + '</div>' +
            '<div class="preview-body"><div class="preview-title" id="previewTitle">Название товара</div><div class="preview-price" id="previewPrice">0 ₽</div><div class="preview-meta" id="previewMeta">Комплекты белья · Новый лот</div></div>' +
          '</div></div>' +
          '<div class="preview-notes">' +
            '<div class="preview-note">' + icon('info', 14) + '<span>Оплата заказов проходит через НОШЕНО. Комиссия сервиса 10% оплачивается отдельно.</span></div>' +
            '<div class="preview-note">' + icon('lock', 14) + '<span>Покупатель не увидит ваши личные данные — доставка анонимна.</span></div>' +
            '<div class="preview-note">' + icon('clock', 14) + '<span>Публикация бесплатна. Комиссия сервиса 10% оплачивается продавцом.</span></div>' +
          '</div>' +
        '</aside>' +
      '</div>' +
    '</div>';
  }

  function updateSellPreview() {
    var media = $('#previewMedia');
    if (media) {
      if (sellPhotos[0]) media.innerHTML = '<img src="' + esc(sellPhotos[0]) + '" alt="">';
      else media.innerHTML = icon('image', 34);
    }
    var titleEl = $('#previewTitle');
    var priceEl = $('#previewPrice');
    var metaEl = $('#previewMeta');
    var titleInput = document.querySelector('[data-preview-title]');
    var priceInput = document.querySelector('[data-preview-price]');
    var catSelect = document.querySelector('select[name="category"]');
    if (titleEl) titleEl.textContent = (titleInput && titleInput.value.trim()) || 'Название товара';
    if (priceEl) {
      var previewValue = priceInput && priceInput.value ? rubFieldToUsdt(priceInput.value) : 0;
      priceEl.textContent = previewValue > 0 ? rub(previewValue) + ' · ≈ ' + usd(previewValue) : '0 ₽';
    }
    if (metaEl && catSelect) {
      var cat = CATEGORY_LABELS[catSelect.value] || 'Категория';
      metaEl.textContent = cat + ' · ' + (sellPhotos.length ? 'Новый лот' : 'Добавьте фото');
    }
  }

  function updateUploadGrid() {
    var grid = $('#uploadGrid');
    if (grid) grid.innerHTML = uploadGridHtml();
    updateSellPreview();
  }

  function publishLot(form) {
    var title = String(form.title.value || '').trim();
    var price = round2(Number(form.price.value));
    var description = String(form.description.value || '').trim();
    var err = $('#sellError');
    function fail(msg) {
      if (err) { err.textContent = msg; err.classList.add('show'); }
      toast(msg, 'error');
    }
    if (!sellPhotos.length) return fail('Загрузите хотя бы одно фото товара');
    if (title.length < 3) return fail('Введите название объявления');
    if (!price || price <= 0) return fail('Укажите корректную цену');
    if (description.length < 20) return fail('Добавьте описание не короче 20 символов');

    var cat = form.category.value;
    var sub = String(form.subcategory.value || '').trim();
    if (cat === 'other' && !sub) return fail('Укажите, что именно продаёте (до 40 символов)');
    var tags = String(form.tags.value || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 5);
    var lot = {
      id: uid('lot'),
      title: title,
      category: cat,
      subcategory: sub || ((CATEGORIES.filter(function (c) { return c.id === cat; })[0] || {}).subs || ['Другое'])[0],
      customCategory: cat === 'other' ? sub : '',
      scent: form.scent.value,
      wear: form.wear.value,
      price: price,
      sellerId: 'me',
      rating: 5,
      reviews: 0,
      images: sellPhotos.slice(0, 6),
      tags: tags,
      description: description,
      options: { perfume: true, video: true },
      createdAt: Date.now()
    };
    state.lots.unshift(lot);
    saveState();
    sellPhotos = [];
    sellInitialized = false;
    updateHeader();
    toast('Объявление опубликовано', 'success');
    navigateTo('#/product/' + lot.id);
  }

  function deleteLot(id) {
    var lot = state.lots.filter(function (l) { return l.id === id; })[0];
    if (!lot) return;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Удалить объявление?</div><div class="modal-sub">' + esc(lot.title) + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="warning-box" style="margin:0">' + icon('alert', 15) + 'Объявление исчезнет из каталога. Восстановить его не получится.</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-danger-outline" data-action="confirm-delete-lot" data-id="' + esc(id) + '">Удалить</button></div>';
    openModal(html);
  }

  /* ============================================================
     Order-safety and platform-hold explainer
     ============================================================ */

  function renderEscrowPage() {
    var steps = [
      { n: '01', icon: 'wallet', title: 'Оплата через НОШЕНО', text: 'Покупатель оплачивает заказ на платформе. НОШЕНО хранит средства до завершения сделки.' },
      { n: '02', icon: 'package', title: 'Заказ на НОШЕНО', text: 'Заказ и переписка остаются на площадке: удобно следить за статусом и сохранять договорённости.' },
      { n: '03', icon: 'truck', title: 'Доставка по договорённости', text: 'Покупатель и продавец выбирают доступный способ доставки: в постамат, пункт выдачи или курьером по адресу. Стоимость и необходимые данные для отправки согласуются до оплаты.' },
      { n: '04', icon: 'checkCircle', title: 'Подтверждение', text: 'Вы проверяете товар и отмечаете получение. После этого средства передаются продавцу, а вы можете оставить отзыв.' }
    ].map(function (s) {
      return '<div class="escrow-step panel"><div class="escrow-step-top"><span class="step-num">' + s.n + '</span>' + icon(s.icon, 20) + '</div><h3>' + s.title + '</h3><p>' + s.text + '</p></div>';
    }).join('');

    var benefits = [
      { icon: 'info', title: 'Честные условия', text: 'НОШЕНО принимает и хранит средства: статус оплаты и возврат рассматриваются по правилам сервиса.' },
      { icon: 'user', title: 'Никнейм вместо имени', text: 'Публично видны только никнейм и статистика. Данные для отправки обсуждаются в чате и не публикуются в профиле.' },
      { icon: 'lock', title: 'Anti-Leak фильтр', text: 'Контакты и внешние ссылки блокируются в чате, чтобы сделка оставалась внутри платформы.' },
      { icon: 'headset', title: 'Поддержка по проблемам', text: 'Если нарушены правила, поддержка проверит ситуацию, статус средств и рассмотрит возврат по правилам сервиса.' }
    ].map(function (b) {
      return '<div class="escrow-benefit panel"><span class="escrow-benefit-icon">' + icon(b.icon, 19) + '</span><div><h3>' + b.title + '</h3><p>' + b.text + '</p></div></div>';
    }).join('');

    return '<div class="full-layout" style="padding-top:28px">' +
      '<div class="escrow-hero panel">' +
        '<div class="escrow-hero-glow"></div>' +
        '<span class="badge badge-pink">' + icon('alert', 12) + 'Оплата через НОШЕНО · поддержка по правилам</span>' +
        '<h1>Заказы через НОШЕНО</h1>' +
        '<p>Оплата проходит через НОШЕНО: площадка принимает и хранит средства до завершения сделки.</p>' +
        '<div class="escrow-hero-actions"><a class="btn btn-primary" href="#/catalog">Перейти в каталог ' + icon('arrowRight', 14) + '</a><a class="btn btn-secondary" href="#/support">Задать вопрос</a></div>' +
        '<div class="escrow-hero-stats">' +
          '<div><strong>0 ₽</strong><span>комиссия покупателя</span></div>' +
          '<div><strong>24 ч</strong><span>срок ответа поддержки</span></div>' +
          '<div><strong>18+</strong><span>только для взрослых</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="escrow-steps">' + steps + '</div>' +
      '<div class="support-grid" style="margin-top:18px">' +
        '<div class="escrow-benefits">' + benefits + '</div>' +
        '<div class="section-panel panel">' +
          '<div class="section-title-row"><h2>Как проходит заказ</h2></div>' +
          '<div class="info-callout" style="margin-bottom:12px">' + icon('alert', 16) + '<span>Оплата хранится на НОШЕНО до завершения сделки. Поддержка проверит обстоятельства и статус средств.</span></div>' +
          '<div class="info-callout" style="margin-bottom:12px">' + icon('clock', 16) + '<span>После прибытия в постамат у вас есть 48 часов на подтверждение. Не подтверждайте получение, пока не проверите товар.</span></div>' +
          '<div class="info-callout">' + icon('headset', 16) + '<span>При проблеме сообщите о ней на странице заказа. Средства остаются на НОШЕНО до завершения сделки; возврат рассматривается по правилам сервиса.</span></div>' +
          '<a class="btn btn-secondary btn-block" href="#/orders" style="margin-top:14px">Мои заказы</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ============================================================
     Modals: verification, share, video
     ============================================================ */

  var verifyFileSelected = false;

  function verificationModal() {
    verifyFileSelected = false;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Верификация продавца</div><div class="modal-sub">Получите бейдж Verified в каталоге</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<form data-form="verification">' +
        '<div class="modal-body">' +
          '<div class="info-callout" style="margin-bottom:14px">' + icon('info', 16) + '<span>Сфотографируйте вещь рядом с листком бумаги, на котором от руки написаны ваш ник и сегодняшняя дата. Лицо и документы не нужны.</span></div>' +
          '<label class="upload-tile" style="aspect-ratio:2.4;width:100%;height:110px">' +
            '<input type="file" id="verifyFile" accept="image/*">' +
            '<span>' + icon('camera', 22) + '</span>' +
            '<span id="verifyFileName">Загрузить проверочное фото</span>' +
          '</label>' +
          '<div class="modal-error" id="verifyError"></div>' +
          '<div class="deposit-note">' + icon('lock', 12) + 'Фото проверяется модератором и не публикуется в профиле.</div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('checkCircle', 15) + 'Отправить на проверку</button></div>' +
      '</form>';
    openModal(html);
  }

  function submitVerification(form) {
    var err = $('#verifyError');
    if (!verifyFileSelected) {
      if (err) { err.textContent = 'Загрузите проверочное фото'; err.classList.add('show'); }
      return;
    }
    state.user.verified = true;
    saveState();
    closeModal();
    updateHeader();
    render();
    toast('Верификация пройдена. Бейдж Verified активирован', 'success');
  }

  function shareProductModal(lotId) {
    var lot = getLotById(lotId);
    if (!lot) return;
    var url = 'https://nosheno.market/#/product/' + encodeURIComponent(lot.id);
    var html = '<div class="share-modal-body">' +
      '<button type="button" class="share-modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 19) + '</button>' +
      '<div class="share-modal-head">' +
        '<span class="share-modal-icon">' + icon('link', 28) + '</span>' +
        '<div class="share-modal-heading"><h2>Поделиться товаром</h2><p>' + esc(lot.title) + '</p></div>' +
      '</div>' +
      '<div class="share-modal-link"><code title="' + esc(url) + '">' + esc(url) + '</code><button type="button" class="share-modal-copy" data-action="copy-link" data-link="' + esc(url) + '">' + icon('copy', 16) + '<span>Копировать</span></button></div>' +
      '<div class="share-modal-note">' + icon('shieldCheck', 16) + '<span>Ссылка ведёт на защищённую страницу товара NOSHENO · 18 лет</span></div>' +
      '<div class="share-modal-foot"><button type="button" class="share-modal-close-btn" data-action="close-modal">Закрыть</button><a class="share-modal-telegram" href="https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(lot.title) + '" target="_blank" rel="noopener noreferrer">' + icon('telegram', 17) + '<span>В Telegram</span></a></div>' +
    '</div>';
    openModal(html, { className: 'share-modal', noFocus: true });
  }

  function productMenuModal(lotId) {
    var lot = getLotById(lotId);
    var ownLot = isOwnLot(lot);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Ещё</div><div class="modal-sub">' + esc(lot ? lot.title : '') + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="settings-group" style="margin:0">' +
        '<button type="button" class="account-link" style="width:100%" data-action="share-product" data-id="' + esc(lotId) + '">' + icon('share', 17) + '<span>Поделиться товаром</span></button>' +
        (ownLot
          ? '<button type="button" class="account-link danger" style="width:100%" data-action="delete-lot" data-id="' + esc(lotId) + '">' + icon('trash', 17) + '<span>Удалить объявление</span></button>'
          : '<button type="button" class="account-link" style="width:100%" data-action="report-product" data-id="' + esc(lotId) + '">' + icon('alert', 17) + '<span>Пожаловаться на объявление</span></button>') +
      '</div></div>';
    openModal(html);
  }

  function videoModal(lotId) {
    var lot = getLotById(lotId);
    if (!lot) return;
    var video = lot.video || lot.videoCover || '';
    var media = video
      ? '<div class="video-modal-player-wrap"><video class="video-modal-player" src="' + esc(video) + '" poster="' + esc(lotImages(lot)[0]) + '" controls autoplay playsinline preload="metadata"></video></div>'
      : '<div class="video-modal-empty">' + icon('video', 34) + '<span>Видео пока нет</span><small>Продавец может прислать его в чат.</small></div>';
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Видео объявления</div><div class="modal-sub">' + esc(lot.title) + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body video-modal-body">' + media +
        (video ? '<div class="info-callout" style="margin-top:12px">' + icon('play', 16) + '<span>Видео загружено продавцом и доступно в медиа объявления.</span></div>' : '') +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button></div>';
    openModal(html, { wide: true, className: 'video-modal' });
  }

  function resetDataModal() {
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Сбросить данные?</div><div class="modal-sub">Это удалит заказы, чаты и объявления.</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="warning-box" style="margin:0">' + icon('alert', 15) + 'Действие необратимо. Витрина снова станет пустой.</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-danger-outline" data-action="confirm-reset">Сбросить всё</button></div>';
    openModal(html);
  }

  function doReset() {
    clearAccountStore();
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = defaultState();
    saveState();
    sellPhotos = [];
    verificationPhoto = null;
    supportReplyTo = null;
    if (supportReplyTimer) { clearTimeout(supportReplyTimer); supportReplyTimer = null; }
    galleryState = { lotId: null, index: 0 };
    closeAllModals();
    location.hash = '#/catalog';
    render();
    updateHeader();
    toast('Демо-данные сброшены. Витрина снова пуста', 'success');
  }

  function clearChatModal(chatId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Очистить переписку?</div><div class="modal-sub">Сообщения будут удалены только у вас.</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="warning-box" style="margin:0">' + icon('alert', 15) + 'История диалога и PPV-пруфы будут удалены только у вас. У собеседника переписка останется. Восстановить удалённое нельзя.</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-danger-outline" data-action="confirm-clear-chat" data-id="' + esc(chatId) + '">Очистить</button></div>';
    openModal(html);
  }

  /* ============================================================
     Auctions
     ============================================================ */

  function seedAuctions() {
    var now = Date.now();
    return [
      {
        id: 'auc-1',
        title: 'Кружевной комплект «Midnight»',
        category: 'sets',
        subcategory: 'Комплекты',
        sellerId: 'dark',
        images: ['assets/products/black2.jpg', 'assets/products/black2-zoom.jpg', 'assets/products/black1.jpg'],
        description: 'Чёрный комплект из плотного кружева, носился до 24 часов. Ванильный аромат, идеальное состояние. В комплекте бюстгальтер и трусики, размер M. Отправка в анонимной непрозрачной упаковке.',
        startPrice: 30,
        currentBid: 38,
        minStep: 2,
        buyout: 86,
        endsAt: now + 1000 * 60 * 60 * 2 + 1000 * 60 * 40,
        status: 'live',
        bids: [
          { bidder: 'n***7', amount: 38, ts: now - 1000 * 60 * 12 },
          { bidder: 'k***2', amount: 36, ts: now - 1000 * 60 * 48 },
          { bidder: 'a***9', amount: 32, ts: now - 1000 * 60 * 61 }
        ]
      },
      {
        id: 'auc-2',
        title: 'Лавандовый комплект Limited',
        category: 'sets',
        subcategory: 'Комплекты',
        sellerId: 'sweet',
        images: ['assets/products/lilac1.jpg', 'assets/products/lilac1-zoom.jpg', 'assets/products/pink1.jpg'],
        description: 'Лимитированная лавандовая модель из цветочного кружева. Носилась 3–6 часов, нежный цветочный аромат. Размер M. Все бирки сохранены, отправка СДЭК или Ozon.',
        startPrice: 24,
        currentBid: 31,
        minStep: 1,
        buyout: 79,
        endsAt: now + 1000 * 60 * 60 * 26 + 1000 * 60 * 15,
        status: 'live',
        bids: [
          { bidder: 'm***4', amount: 31, ts: now - 1000 * 60 * 7 },
          { bidder: 's***8', amount: 28, ts: now - 1000 * 60 * 95 }
        ]
      },
      {
        id: 'auc-3',
        title: 'Красный комплект «Heart»',
        category: 'sets',
        subcategory: 'Комплекты',
        sellerId: 'roses',
        images: ['assets/products/red1.jpg', 'assets/products/red1-zoom.jpg', 'assets/products/black1.jpg'],
        description: 'Эксклюзивный красный комплект «Heart» с акцентными вырезами. Носился до 24 часов, без парфюма. Для коллекционеров и ценителей деталей. Двойная непрозрачная упаковка.',
        startPrice: 35,
        currentBid: 42,
        minStep: 3,
        buyout: 110,
        endsAt: now + 1000 * 60 * 60 * 6 + 1000 * 60 * 5,
        status: 'live',
        bids: [
          { bidder: 'v***1', amount: 42, ts: now - 1000 * 60 * 22 },
          { bidder: 'n***7', amount: 39, ts: now - 1000 * 60 * 130 },
          { bidder: 'd***3', amount: 36, ts: now - 1000 * 60 * 190 }
        ]
      }
    ];
  }

  function auctionById(id) {
    return state.auctions.filter(function (a) { return String(a.id) === String(id); })[0] || null;
  }

  function auctionStatus(a) {
    if (!a) return 'ended';
    if (a.status === 'paid') return 'paid';
    if (a.status === 'moderation' || a.status === 'changes' || a.status === 'rejected') return a.status;
    if (a.status === 'ended' || Date.now() >= Number(a.endsAt || 0)) return 'ended';
    return 'live';
  }

  function auctionTopBid(a) {
    if (!a || !a.bids || !a.bids.length) return null;
    return a.bids.slice().sort(function (x, y) { return Number(y.amount) - Number(x.amount); })[0];
  }

  function auctionNextBid(a) {
    var top = auctionTopBid(a);
    return round2((top ? Number(top.amount) : Number(a.startPrice)) + Number(a.minStep || 1));
  }

  function auctionIsWinner(a) {
    var top = auctionTopBid(a);
    return !!(top && top.me && auctionStatus(a) === 'ended');
  }

  function auctionStatusPill(a) {
    var st = auctionStatus(a);
    if (st === 'live') return '<span class="auction-pill live"><span class="live-dot"></span>LIVE</span>';
    if (st === 'paid') return '<span class="auction-pill paid">' + icon('checkCircle', 11) + 'Оплачен</span>';
    if (st === 'moderation') return '<span class="auction-pill pending">' + icon('clock', 11) + 'На проверке</span>';
    if (st === 'changes') return '<span class="auction-pill pending">' + icon('alert', 11) + 'Нужны исправления</span>';
    if (st === 'rejected') return '<span class="auction-pill ended">Отклонён</span>';
    if (auctionIsWinner(a)) return '<span class="auction-pill won">' + icon('crown', 11) + 'Ваша победа</span>';
    return '<span class="auction-pill ended">Завершён</span>';
  }

  function countdownHtml(deadline, withLabel) {
    return '<div class="auction-timer" data-countdown="' + Number(deadline) + '" data-auction-timer="">' +
      (withLabel === false ? '' : '<span class="timer-label">До конца</span>') +
      '<div class="timer-digits"><span data-cd="h">00</span><i>:</i><span data-cd="m">00</span><i>:</i><span data-cd="s">00</span></div>' +
    '</div>';
  }

  function marketSwitchHtml(active) {
    return '<div class="market-switch" role="tablist" aria-label="Разделы маркетплейса">' +
      '<a class="market-tab ' + (active === 'catalog' ? 'active' : '') + '" href="#/catalog">' + icon('grid', 14) + 'Витрина</a>' +
      '<a class="market-tab ' + (active === 'auctions' ? 'active' : '') + '" href="#/auctions">' + icon('gavel', 14) + 'Аукционы' + (state.auctions.some(function (a) { return auctionStatus(a) === 'live'; }) ? '<span class="live-dot"></span>' : '') + '</a>' +
    '</div>';
  }

  function auctionCardHtml(a) {
    var st = auctionStatus(a);
    var top = auctionTopBid(a);
    var seller = sellerById(a.sellerId) || { name: 'NOSHENO' };
    var price = round2(a.currentBid || (top ? top.amount : a.startPrice));
    var isMine = !!(top && top.me);
    var openable = st === 'live';
    var mediaOpen = openable ? '<a class="auction-media" href="#/auction/' + encodeURIComponent(a.id) + '">' : '<div class="auction-media is-archived">';
    var mediaClose = openable ? '</a>' : '</div>';
    var titleHtml = openable
      ? '<a class="auction-title" href="#/auction/' + encodeURIComponent(a.id) + '">' + esc(a.title) + '</a>'
      : '<span class="auction-title">' + esc(a.title) + '</span>';
    return '<article class="auction-card ' + (st === 'ended' ? 'is-ended' : '') + '">' +
      mediaOpen +
        '<img src="' + esc(safeImage((a.images || [])[0])) + '" alt="' + esc(a.title) + '" loading="lazy" decoding="async">' +
        '<span class="auction-media-top">' + auctionStatusPill(a) + '<span class="auction-bids-badge">' + icon('users', 11) + a.bids.length + '</span></span>' +
        '<span class="auction-media-gradient"></span>' +
        '<span class="auction-media-timer">' + (st === 'live' ? countdownHtml(a.endsAt, false) : '<span class="auction-ended-lbl">Торги завершены</span>') + '</span>' +
      mediaClose +
      '<div class="auction-body">' +
        '<div class="auction-seller"><img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt=""><span>' + esc(seller.name) + '</span>' + (seller.verified ? '<span class="verified-mark" title="Проверены личность, возраст и адрес доставки">' + icon('check', 8, '', 3) + '</span>' : '') + '</div>' +
        titleHtml +
        '<div class="auction-price-row"><div><span class="auction-price-label">' + (isMine ? 'Ваша ставка' : 'Текущая ставка') + '</span><strong>' + rub(price) + ' <small>≈ ' + usd(price) + '</small></strong></div><div class="auction-step">шаг ' + rub(a.minStep) + '</div></div>' +
        '<div class="auction-card-foot">' +
          '<span class="auction-buyout">Выкуп ' + rub(a.buyout) + '</span>' +
          (st === 'live'
            ? '<button type="button" class="btn btn-primary auction-bid-btn" data-action="auction-bid" data-id="' + esc(a.id) + '">' + icon('gavel', 13) + 'Ставка</button>'
            : (st === 'paid' && a.orderId
              ? '<a class="btn btn-secondary auction-bid-btn" href="#/order/' + esc(a.orderId) + '">Заказ</a>'
              : (auctionIsWinner(a) ? '<button type="button" class="btn btn-primary auction-bid-btn" data-action="auction-checkout" data-id="' + esc(a.id) + '" data-mode="win">Оплатить</button>' : '<span class="btn btn-secondary auction-bid-btn is-disabled" aria-disabled="true">Завершён</span>'))) +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderAuctionsPage() {
    var live = state.auctions.filter(function (a) { return auctionStatus(a) === 'live'; });
    var ended = state.auctions.filter(function (a) { var st = auctionStatus(a); return st === 'ended' || st === 'paid'; });
    var totalBids = state.auctions.reduce(function (sum, a) { return sum + (a.bids || []).length; }, 0);
    var cardsLive = live.map(auctionCardHtml).join('');
    var cardsEnded = ended.map(auctionCardHtml).join('');
    var body = '<div class="auctions-hero">' +
      '<div class="auctions-hero-glow"></div>' +
      '<div class="auctions-hero-main">' +
        '<span class="badge badge-pink">' + icon('gavel', 12) + 'Живые торги</span>' +
        '<h1>Аукционы NOSHENO</h1>' +
        '<p>Редкие лоты, прозрачные ставки и доставка по договорённости. Побеждает лучшая ставка — оплата проходит через НОШЕНО.</p>' +
      '</div>' +
      '<div class="auctions-stats">' +
        '<div><strong>' + live.length + '</strong><span>активных лотов</span></div>' +
        '<div><strong>' + totalBids + '</strong><span>ставок сделано</span></div>' +
        '<div><strong>0 ₽</strong><span>комиссия покупателя</span></div>' +
      '</div>' +
    '</div>' +
    (live.length ? '<div class="auctions-section-head"><h2>Сейчас на торгах</h2><span class="live-caption"><span class="live-dot"></span>Ставки обновляются в реальном времени</span></div><div class="auction-grid">' + cardsLive + '</div>' : '<div class="empty-state compact"><div class="empty-orbit">' + icon('gavel', 26) + '</div><h2 class="empty-title">Активных аукционов пока нет</h2><p class="empty-text">Продавцы регулярно выставляют новые лоты.</p><a class="btn btn-secondary" href="#/catalog">Перейти в каталог</a></div>') +
    (ended.length ? '<div class="auctions-section-head ended"><h2>Завершённые торги</h2></div><div class="auction-grid">' + cardsEnded + '</div>' : '') +
    '<div class="auction-rules">' +
      '<div class="auction-rule">' + icon('alert', 17) + '<div><strong>Оплата через НОШЕНО</strong><span>Победитель оплачивает лот на платформе. НОШЕНО хранит средства до завершения сделки.</span></div></div>' +
      '<div class="auction-rule">' + icon('clock', 17) + '<div><strong>Ставка — обязательство</strong><span>Победитель оплачивает лот в течение 24 часов после окончания торгов.</span></div></div>' +
      '<div class="auction-rule">' + icon('truck', 17) + '<div><strong>Доставка по договорённости</strong><span>Покупатель и продавец выбирают доступный способ доставки: в постамат, пункт выдачи или курьером по адресу. Стоимость и необходимые данные для отправки согласуются до оплаты.</span></div></div>' +
    '</div>';
    return '<div class="full-layout auctions-page">' + body + '</div>';
  }

  function renderAuctionPage(id) {
    var a = auctionById(id);
    if (!a) {
      return '<div class="full-layout"><div class="empty-state compact"><div class="empty-orbit">' + icon('gavel', 26) + '</div><h2 class="empty-title">Аукцион не найден</h2><div class="empty-actions"><a class="btn btn-primary" href="#/auctions">К аукционам</a></div></div></div>';
    }
    var st = auctionStatus(a);
    if (st !== 'live') {
      return '<div class="full-layout"><div class="empty-state compact"><div class="empty-orbit">' + icon('gavel', 26) + '</div><h2 class="empty-title">Торги завершены</h2><p class="empty-text">Завершённые лоты закрыты для просмотра. Итоги и оплата доступны в разделе аукционов.</p><div class="empty-actions"><a class="btn btn-primary" href="#/auctions">К аукционам</a></div></div></div>';
    }
    var top = auctionTopBid(a);
    var seller = sellerById(a.sellerId) || { name: 'NOSHENO' };
    var price = round2(a.currentBid || (top ? top.amount : a.startPrice));
    var isWinner = auctionIsWinner(a);
    var bidsHtml = (a.bids || []).slice().sort(function (x, y) { return Number(y.amount) - Number(x.amount); }).map(function (b, i) {
      return '<div class="bid-row ' + (b.me ? 'mine' : '') + '">' +
        '<span class="bid-place">' + (i === 0 ? icon('crown', 13) : '#' + (i + 1)) + '</span>' +
        '<span class="bid-person"><span class="bid-avatar">' + esc(String(b.bidder || '?').charAt(0).toUpperCase()) + '</span>' + (b.me ? 'Вы' : esc(b.bidder)) + '</span>' +
        '<span class="bid-time">' + formatTimeHM(b.ts) + '</span>' +
        '<strong>' + rub(b.amount) + '</strong>' +
      '</div>';
    }).join('') || '<div class="empty-state compact" style="min-height:120px;padding:18px"><div class="empty-text" style="margin:0">Ставок пока нет — станьте первым.</div></div>';

    var actionHtml = '';
    if (st === 'live') {
      actionHtml = '<div class="auction-actions"><button type="button" class="btn btn-primary btn-lg" data-action="auction-bid" data-id="' + esc(a.id) + '">' + icon('gavel', 16) + 'Сделать ставку</button>' +
        '<button type="button" class="btn btn-secondary btn-lg" data-action="auction-checkout" data-id="' + esc(a.id) + '" data-mode="buyout">Выкупить за ' + rub(a.buyout) + '</button></div>';
    } else if (isWinner) {
      actionHtml = '<div class="auction-winner-note">' + icon('crown', 18) + '<div><strong>Вы победили!</strong><span>Оплатите лот в течение 24 часов и согласуйте доставку с продавцом.</span></div></div>' +
        '<div class="auction-actions"><button type="button" class="btn btn-primary btn-lg" data-action="auction-checkout" data-id="' + esc(a.id) + '" data-mode="win">' + icon('creditCard', 16) + 'Оплатить ' + rub(price) + '</button></div>';
    } else if (st === 'paid') {
      actionHtml = '<div class="auction-winner-note paid">' + icon('checkCircle', 18) + '<div><strong>Лот оплачен</strong><span>Заказ создан. Следите за статусом в разделе «Мои заказы».</span></div></div>' + (a.orderId ? '<a class="btn btn-secondary btn-block" href="#/order/' + esc(a.orderId) + '">Открыть заказ #' + esc(a.orderId) + '</a>' : '');
    } else {
      actionHtml = '<div class="auction-winner-note">' + icon('clock', 18) + '<div><strong>Торги завершены</strong><span>Победитель определён. Если лот не будет оплачен, он вернётся на торги.</span></div></div>';
    }

    return '<div class="full-layout auction-page">' +
      '<a class="back-link" href="#/auctions">' + icon('arrowLeft', 14) + 'Все аукционы</a>' +
      '<div class="auction-detail">' +
        '<div class="auction-gallery panel">' +
          '<div class="auction-gallery-main"><img src="' + esc(safeImage((a.images || [])[0])) + '" alt="' + esc(a.title) + '"><span class="auction-gallery-pill">' + auctionStatusPill(a) + '</span></div>' +
          '<div class="auction-gallery-thumbs">' + (a.images || []).map(function (img, i) { return '<div class="auction-thumb ' + (i === 0 ? 'active' : '') + '"><img src="' + esc(safeImage(img)) + '" alt=""></div>'; }).join('') + '</div>' +
        '</div>' +
        '<div class="auction-side">' +
          '<div class="auction-side-panel panel">' +
            '<div class="auction-meta-row">' + auctionStatusPill(a) + '<span class="auction-cat">' + esc(CATEGORY_LABELS[a.category] || 'Аукцион') + '</span></div>' +
            '<h1>' + esc(a.title) + '</h1>' +
            '<button type="button" class="auction-seller-card" data-action="seller-profile" data-seller="' + esc(a.sellerId) + '"><img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt=""><div><strong>' + esc(seller.name) + '</strong><span>' + money(seller.rating) + ' ' + icon('star', 10) + ' · ' + seller.reviews + ' ' + plural(seller.reviews, ['отзыв', 'отзыва', 'отзывов']) + '</span></div>' + icon('chevronRight', 15) + '</button>' +
            (st === 'live' ? countdownHtml(a.endsAt) : '<div class="auction-ended-timer">' + icon('clock', 14) + 'Торги завершены ' + formatDate(a.endsAt) + '</div>') +
            '<div class="auction-bid-box">' +
              '<div class="auction-bid-main"><span>' + (top && top.me ? 'Ваша лучшая ставка' : 'Текущая ставка') + '</span><strong>' + rub(price) + '</strong><em>≈ ' + usd(price) + '</em></div>' +
              '<div class="auction-bid-sub"><span>' + (a.bids || []).length + ' ' + plural((a.bids || []).length, ['ставка', 'ставки', 'ставок']) + '</span><span>мин. шаг ' + rub(a.minStep) + '</span></div>' +
            '</div>' +
            '<div class="direct-pay-warning auction-direct-warning">' + icon('alert', 15) + '<span><b>Важно:</b> оплата проходит через НОШЕНО: площадка принимает и хранит средства до завершения сделки и рассматривает возврат по правилам сервиса.</span></div>' +
            actionHtml +
            '<div class="auction-trust">' + icon('package', 14) + 'Заказ на НОШЕНО · доставка по договорённости</div>' +
          '</div>' +
          '<div class="auction-side-panel panel">' +
            '<div class="section-title-row"><h2>История ставок</h2><span class="badge badge-muted">' + (a.bids || []).length + '</span></div>' +
            '<div class="bid-list">' + bidsHtml + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="auction-info-grid">' +
        '<div class="panel auction-desc"><div class="section-title-row"><h2>Описание лота</h2></div><p>' + esc(a.description) + '</p><div class="auction-tags"><span>18+</span><span>Доставка по договорённости</span><span>Оплата через НОШЕНО</span></div></div>' +
        '<div class="panel auction-rules-panel"><div class="section-title-row"><h2>Правила аукциона</h2></div>' +
          '<div class="auction-rule">' + icon('gavel', 16) + '<div><strong>Минимальный шаг</strong><span>' + rub(a.minStep) + '. Ставка ниже шага не принимается.</span></div></div>' +
          '<div class="auction-rule">' + icon('clock', 16) + '<div><strong>Время торгов</strong><span>Ставки принимаются до 00:00:00 на таймере. В последнюю минуту таймер не продлевается.</span></div></div>' +
          '<div class="auction-rule">' + icon('alert', 16) + '<div><strong>Оплата</strong><span>Победитель оплачивает лот через НОШЕНО в течение 24 часов.</span></div></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function openAuctionBidModal(id) {
    var a = auctionById(id);
    if (!a) return;
    if (auctionStatus(a) !== 'live') { toast('Аукцион уже завершён', 'info'); render(); return; }
    var top = auctionTopBid(a);
    var next = auctionNextBid(a);
    var canPay = state.balance >= next;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Сделать ставку</div><div class="modal-sub">' + esc(a.title) + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<form data-form="auction-bid" data-id="' + esc(a.id) + '">' +
        '<div class="modal-body">' +
          '<div class="auction-bid-summary"><div><span>Текущая ставка</span><strong>' + rub(a.currentBid || (top ? top.amount : a.startPrice)) + '</strong></div><div><span>Минимальная ставка</span><strong class="pink">' + rub(next) + '</strong></div></div>' +
          '<div class="field"><label>Ваша ставка, USDT</label><input class="input" type="number" name="amount" min="' + next + '" step="0.01" value="' + next + '" required><div class="hint">Шаг аукциона — ' + rub(a.minStep) + '. Ставка фиксируется в истории.</div></div>' +
          '<div class="auction-quick-bids">' +
            [next, round2(next + a.minStep), round2(next + a.minStep * 2)].map(function (v) { return '<button type="button" data-action="auction-quick" data-amount="' + v + '">' + money(v) + '</button>'; }).join('') +
          '</div>' +
          '<div class="balance-line" style="margin-top:12px"><span>Доступный баланс</span><strong class="' + (canPay ? '' : 'low') + '">' + money(state.balance) + ' USDT</strong></div>' +
          '<div class="auction-bid-note">' + icon('info', 12) + 'Оплата не списывается сейчас. Победитель оплачивает лот через НОШЕНО после окончания торгов.</div>' +
          '<div class="modal-error" id="auctionBidError"></div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('gavel', 14) + 'Подтвердить ставку</button></div>' +
      '</form>';
    openModal(html);
  }

  function placeAuctionBid(id, form) {
    var a = auctionById(id);
    if (!a) return;
    var err = $('#auctionBidError');
    function fail(msg) { if (err) { err.textContent = msg; err.classList.add('show'); } toast(msg, 'error'); }
    if (auctionStatus(a) !== 'live') return fail('Аукцион уже завершён');
    var amount = round2(Number(form.amount.value));
    var next = auctionNextBid(a);
    if (!amount || amount < next) return fail('Ставка должна быть не ниже ' + money(next) + ' USDT');
    if (amount > Number(a.buyout)) return fail('Ставка выше выкупной цены. Используйте «Выкупить сейчас»');
    if (state.balance < amount) return fail('Недостаточно средств на балансе: нужно ' + money(amount) + ' USDT');
    a.currentBid = amount;
    a.bids.unshift({ bidder: 'Вы', me: true, amount: amount, ts: Date.now() });
    saveState();
    closeModal();
    updateHeader();
    render();
    toast('Ставка ' + money(amount) + ' USDT принята', 'success');
  }

  function openAuctionCheckout(id, mode) {
    var a = auctionById(id);
    if (!a) return;
    if (!ensurePurchaseAge(function () { openAuctionCheckout(id, mode); })) return;
    var st = auctionStatus(a);
    if (mode === 'buyout' && st !== 'live') { toast('Выкуп недоступен: торги завершены', 'info'); return; }
    if (mode !== 'buyout' && !auctionIsWinner(a)) { toast('Оплата доступна только победителю аукциона', 'info'); return; }
    var price = mode === 'buyout' ? round2(a.buyout) : round2(a.currentBid);
    var seller = sellerById(a.sellerId) || { id: a.sellerId, name: 'NOSHENO', avatar: null };
    var item = {
      lotId: 'auction-' + a.id,
      title: a.title,
      image: (a.images || [])[0],
      basePrice: price,
      price: price,
      qty: 1,
      options: {},
      seller: { id: seller.id, name: seller.name, avatar: seller.avatar },
      sellerGrossRub: round2(price * RUB_RATE),
      sellerCommissionRub: round2(price * RUB_RATE * PLATFORM_FEE),
      sellerNetRub: round2(price * RUB_RATE * (1 - PLATFORM_FEE))
    };
    openCheckout({ source: 'auction', auctionId: a.id, auctionMode: mode, items: [item], total: price });
  }

  /* ============================================================
     Seller verification
     ============================================================ */

  var verificationPhoto = null;

  var MODERATION_STORE_KEY = 'nosheno_moderation_store_v1';
  var MODERATION_AREA_LABELS = {
    publications: 'Публикации',
    seller_status: 'Статус продавца',
    messages: 'Сообщения',
    account: 'Весь аккаунт'
  };

  function moderationRestrictionsForMe() {
    var list = [];
    try {
      var data = JSON.parse(localStorage.getItem(MODERATION_STORE_KEY) || 'null');
      if (data && Array.isArray(data.restrictions)) list = data.restrictions;
    } catch (e) { list = []; }
    var userId = String((state.user && state.user.userId) || '');
    var accountId = String((state.auth && state.auth.accountId) || '');
    var nickname = String((state.user && state.user.nickname) || '').toLowerCase();
    return list.filter(function (item) {
      if (!item || item.status !== 'active') return false;
      if (item.endAt && Number(item.endAt) <= Date.now()) return false;
      var itemUser = String(item.userId || '');
      var itemAccount = String(item.accountId || '');
      var itemNick = String(item.nickname || '').toLowerCase();
      return (userId && itemUser === userId) ||
        (accountId && itemAccount === accountId) ||
        (nickname && itemNick === nickname);
    });
  }

  function moderationRestriction(area) {
    return moderationRestrictionsForMe().filter(function (item) { return item.area === area; })[0] || null;
  }

  function restrictionDeadlineText(item) {
    if (!item) return '';
    return item.endAt ? 'до ' + formatDateShort(item.endAt) : 'бессрочно';
  }

  function restrictionToastText(item) {
    if (!item) return '';
    return 'Действует ограничение: ' + (MODERATION_AREA_LABELS[item.area] || item.area) + ' · ' + restrictionDeadlineText(item) +
      (item.reason ? '. Причина: ' + item.reason : '');
  }

  function profileRestrictionNoticeHtml() {
    var list = moderationRestrictionsForMe();
    if (!list.length) return '';
    return '<div class="pf-moderation-notes">' + list.map(function (item) {
      return '<div class="pf-moderation-note is-hidden">' +
        '<span class="pf-moderation-note-icon">' + icon('shield', 16) + '</span>' +
        '<div><strong>Ограничение: ' + esc(MODERATION_AREA_LABELS[item.area] || item.area) + ' · ' + esc(restrictionDeadlineText(item)) + '</strong>' +
        '<span>' + esc(item.reason || 'Причина указана в уведомлении.') + '</span></div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function appendModerationReport(payload) {
    var data = null;
    try { data = JSON.parse(localStorage.getItem(MODERATION_STORE_KEY) || 'null'); } catch (e) { data = null; }
    if (!data || data.v !== 1) {
      data = { v: 1, lots: [], reports: [], applications: [], restrictions: [], history: [] };
    }
    ['lots', 'reports', 'applications', 'restrictions', 'history'].forEach(function (key) {
      if (!Array.isArray(data[key])) data[key] = [];
    });
    var report = Object.assign({
      id: 'RPT-' + String(Date.now()).slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase(),
      createdAt: Date.now(),
      status: 'new',
      history: []
    }, payload || {});
    data.reports.unshift(report);
    try { localStorage.setItem(MODERATION_STORE_KEY, JSON.stringify(data)); } catch (e) {}
    return report;
  }

  function verificationStatus() {
    return (state.verification && state.verification.status) || 'none';
  }

  function isSellBlocked() { return false; }

  var SELLER_APP_STATUS = {
    pending: { label: 'На проверке', tone: 'gold', icon: 'clock' },
    clarify: { label: 'Нужно уточнение', tone: 'gold', icon: 'alert' },
    review: { label: 'На дополнительной проверке', tone: 'gold', icon: 'search' },
    approved: { label: 'Одобрена', tone: 'green', icon: 'checkCircle' },
    rejected: { label: 'Отклонена', tone: 'red', icon: 'alert' }
  };

  function currentSellerApplication() {
    var list = state.sellerApplications || [];
    var currentId = state.verification && state.verification.applicationId;
    var found = currentId ? list.filter(function (app) { return String(app.id) === String(currentId); })[0] : null;
    return found || list[list.length - 1] || null;
  }

  /* ============================================================
     Round 55: seller statistics page
     ============================================================ */

  var STATS_LOT_STATUS = {
    active: { label: 'Опубликовано', tone: 'published' },
    moderation: { label: 'На проверке', tone: 'pending' },
    changes: { label: 'На проверке', tone: 'pending' },
    rejected: { label: 'Снято с публикации', tone: 'archived' },
    sold: { label: 'Продан', tone: 'sold' },
    archived: { label: 'Снято с публикации', tone: 'archived' },
    hidden: { label: 'Снято с публикации', tone: 'archived' },
    draft: { label: 'Снято с публикации', tone: 'archived' }
  };

  function statsNumber(value) {
    return new Intl.NumberFormat('ru-RU').format(Math.max(0, Number(value) || 0));
  }

  function statsSortId() {
    var id = String((state.ui && state.ui.statsSort) || 'views');
    return ['views', 'favorites', 'requests', 'earned'].indexOf(id) === -1 ? 'views' : id;
  }

  function statsSortLabel(id) {
    return { views: 'По просмотрам', favorites: 'По избранному', requests: 'По запросам', earned: 'По заработку' }[id] || 'По просмотрам';
  }

  function statsSortedRows(rows, sortId) {
    var list = (rows || []).slice();
    list.sort(function (a, b) {
      var diff = (Number(b[sortId]) || 0) - (Number(a[sortId]) || 0);
      if (diff) return diff;
      return String(a.title || '').localeCompare(String(b.title || ''), 'ru');
    });
    return list;
  }

  function statsAccessDeniedHtml() {
    return '<div class="account-layout stats-account-layout">' +
      accountSidebar('stats') +
      '<div class="account-main">' +
        '<div class="account-head"><div><h1>Статистика</h1><p class="page-subtitle">Показатели твоих объявлений и заказов</p></div></div>' +
        '<div class="empty-state stats-access-empty">' +
          '<div class="empty-orbit">' + icon('chart', 27) + '</div>' +
          '<h2 class="empty-title">Статистика доступна пользователям со статусом продавца</h2>' +
          '<p class="empty-text">Раздел появится после одобрения статуса продавца. Пока можно пользоваться каталогом, заказами и чатами.</p>' +
          '<div class="empty-actions"><a class="btn btn-primary" href="#/profile">В профиль</a><a class="btn btn-secondary" href="#/catalog">В каталог</a></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function statsErrorHtml() {
    return '<div class="account-layout stats-account-layout">' +
      accountSidebar('stats') +
      '<div class="account-main">' +
        '<div class="account-head"><div><h1>Статистика</h1><p class="page-subtitle">Показатели твоих объявлений и заказов</p></div></div>' +
        '<div class="empty-state stats-access-empty">' +
          '<div class="empty-orbit">' + icon('alert', 27) + '</div>' +
          '<h2 class="empty-title">Не удалось загрузить статистику</h2>' +
          '<p class="empty-text">Попробуй обновить данные ещё раз. Если ошибка повторится, напиши в поддержку.</p>' +
          '<div class="empty-actions"><button type="button" class="btn btn-primary" data-action="stats-retry">' + icon('refresh', 14) + 'Повторить</button><a class="btn btn-secondary" href="#/support">Поддержка</a></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function statsPeriodButtonsHtml(activeId) {
    return '<div class="stats-period" role="group" aria-label="Период статистики">' +
      SELLER_STATS_PERIODS.map(function (p) {
        return '<button type="button" class="stats-period-btn' + (p.id === activeId ? ' active' : '') + '" data-action="stats-period" data-period="' + p.id + '" aria-pressed="' + (p.id === activeId ? 'true' : 'false') + '">' + p.label + '</button>';
      }).join('') +
    '</div>';
  }

  function statsMetricCardHtml(opts) {
    var tag = opts.action ? 'button' : 'div';
    var attrs = (opts.action ? ' type="button" data-action="' + esc(opts.action) + '"' : '') + ' title="' + esc(opts.hint || opts.label) + '"';
    return '<' + tag + ' class="stats-metric' + (opts.action ? ' is-clickable' : '') + '"' + attrs + '>' +
      '<span class="stats-metric-label">' + icon(opts.icon, 14) + '<span>' + esc(opts.label) + '</span>' + (opts.action ? '<span class="stats-metric-info">' + icon('info', 13) + '</span>' : '') + '</span>' +
      '<strong class="stats-metric-value' + (opts.tone ? ' ' + opts.tone : '') + '">' + opts.value + '</strong>' +
      (opts.note ? '<span class="stats-metric-note">' + opts.note + '</span>' : '') +
      (opts.hint ? '<span class="stats-metric-hint">' + opts.hint + '</span>' : '') +
    '</' + tag + '>';
  }

  function statsLotRowsHtml(rows) {
    if (!rows.length) {
      return '<div class="stats-lots-empty">' +
        '<div class="stats-lots-empty-icon">' + icon('hanger', 24) + '</div>' +
        '<strong>Объявлений пока нет</strong>' +
        '<span>Опубликуй первый лот — его просмотры и заказы появятся здесь.</span>' +
        '<a class="btn btn-primary" href="#/profile">Разместить объявление</a>' +
      '</div>';
    }
    return rows.map(function (row) {
      var meta = STATS_LOT_STATUS[row.status] || STATS_LOT_STATUS.active;
      return '<article class="stats-lot-row" data-stats-lot data-title="' + esc(row.title) + '">' +
        '<div class="stats-lot-main">' +
          '<img class="stats-lot-thumb" src="' + esc(safeImage(row.image)) + '" alt="">' +
          '<div class="stats-lot-copy"><strong>' + esc(row.title) + '</strong><span class="status-badge status-' + meta.tone + '">' + esc(meta.label) + '</span></div>' +
        '</div>' +
        '<div class="stats-lot-metric"><span>Просмотры</span><strong>' + statsNumber(row.views) + '</strong></div>' +
        '<div class="stats-lot-metric"><span>В избранном</span><strong>' + statsNumber(row.favorites) + '</strong></div>' +
        '<div class="stats-lot-metric"><span>Запросы</span><strong>' + statsNumber(row.requests) + '</strong></div>' +
        '<div class="stats-lot-metric"><span>Завершено</span><strong>' + statsNumber(row.completed) + '</strong></div>' +
        '<div class="stats-lot-metric is-earned"><span>Заработано</span><strong>' + rubles(row.earned) + '</strong></div>' +
      '</article>';
    }).join('');
  }

  function renderSellerStatsPage() {
    if (!sellerStatsAllowed()) return statsAccessDeniedHtml();
    var stats;
    try {
      stats = buildSellerStats('me', statsPeriodId());
    } catch (e) {
      return statsErrorHtml();
    }
    var periodId = statsPeriodId();
    var sortId = statsSortId();
    var totals = stats.totals;
    var earnedHtml = rubles(totals.earned);
    var allTimeHtml = 'За всё время: ' + rubles(totals.allTimeEarned);
    var requestNote = 'Получено ' + statsNumber(totals.requests) + ' · отменено ' + statsNumber(totals.requestsCancelled) + ' · принято ' + statsNumber(totals.requestsAccepted);
    var head = '<div class="account-head"><div><h1>Статистика</h1><p class="page-subtitle">Показатели твоих объявлений и заказов</p></div></div>';
    var sidebar = accountSidebar('stats');
    var period = statsPeriodButtonsHtml(periodId);

    if (!stats.hasAnyData) {
      return '<div class="account-layout stats-account-layout">' + sidebar +
        '<div class="account-main stats-page">' + head +
          '<div class="empty-state stats-access-empty">' +
            '<div class="empty-orbit">' + icon('chart', 27) + '</div>' +
            '<h2 class="empty-title">Пока нет данных</h2>' +
            '<p class="empty-text">Когда покупатели начнут просматривать твои объявления, здесь появится статистика.</p>' +
            '<div class="empty-actions"><a class="btn btn-primary" href="#/profile">К профилю</a><a class="btn btn-secondary" href="#/catalog">В каталог</a></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    var metrics = '<div class="stats-metrics">' +
      statsMetricCardHtml({
        action: 'stats-earned-info',
        icon: 'creditCard',
        label: 'Заработано',
        value: earnedHtml,
        tone: 'pink',
        note: allTimeHtml,
        hint: 'Доход по завершённым заказам'
      }) +
      statsMetricCardHtml({
        icon: 'checkCircle',
        label: 'Завершённые заказы',
        value: statsNumber(totals.completedOrders),
        hint: 'Только заказы со статусом «Завершён»'
      }) +
      statsMetricCardHtml({
        icon: 'message',
        label: 'Запросы на заказ',
        value: statsNumber(totals.requests),
        note: requestNote,
        hint: 'Запросы покупателей по твоим лотам'
      }) +
      statsMetricCardHtml({
        icon: 'heart',
        label: 'Добавили в избранное',
        value: statsNumber(totals.favorites),
        hint: 'Уникальные покупатели за период'
      }) +
      statsMetricCardHtml({
        icon: 'eye',
        label: 'Просмотры лотов',
        value: statsNumber(totals.views),
        hint: 'Открытия полной страницы объявления'
      }) +
    '</div>';

    var notes = '';
    if (!totals.hasConfirmedEarnings) {
      notes += '<div class="stats-note">' + icon('info', 14) + '<span>Данные о заработке появятся после подключения и подтверждения оплаты через площадку.</span></div>';
    }
    if (totals.externalOrders > 0) {
      notes += '<div class="stats-warning">' + icon('alert', 16) + '<div><strong>Оплата вне НОШЕНО</strong><span>Площадка не может подтвердить получение денег и автоматически рассчитать заработок по этому заказу. Такие сделки не входят в подтверждённую сумму «Заработано».</span></div></div>';
    }

    var sortedRows = statsSortedRows(stats.lots, sortId);
    var lotsPanel = '<section class="stats-lots-panel panel">' +
      '<div class="stats-lots-head"><div><h2>По объявлениям</h2><p>История сохраняется даже после снятия лота с публикации</p></div>' +
        '<div class="stats-lots-tools">' +
          '<label class="stats-search">' + icon('search', 14) + '<input type="search" id="statsLotSearch" placeholder="Поиск по названию" autocomplete="off" aria-label="Поиск по названию лота"></label>' +
          '<label class="stats-sort"><span>Сортировка</span><select id="statsLotSort" aria-label="Сортировка лотов">' +
            ['views', 'favorites', 'requests', 'earned'].map(function (id) {
              return '<option value="' + id + '"' + (id === sortId ? ' selected' : '') + '>' + statsSortLabel(id) + '</option>';
            }).join('') +
          '</select></label>' +
        '</div>' +
      '</div>' +
      '<div class="stats-lots-table" data-stats-lots>' + statsLotRowsHtml(sortedRows) + '</div>' +
      '<div class="stats-lots-search-empty" id="statsLotSearchEmpty" hidden>Ничего не найдено. Попробуй изменить запрос.</div>' +
    '</section>';

    return '<div class="account-layout stats-account-layout">' + sidebar +
      '<div class="account-main stats-page">' + head +
        '<div class="stats-toolbar">' + period + '<span class="stats-period-caption">' + esc(statsPeriodLabel(periodId)) + '</span></div>' +
        metrics + notes + lotsPanel +
      '</div>' +
    '</div>';
  }

  function bindStatsLots() {
    var input = $('#statsLotSearch');
    if (input) {
      input.addEventListener('input', function () {
        var query = String(input.value || '').trim().toLowerCase().replace(/ё/g, 'е');
        var visible = 0;
        $$('[data-stats-lot]').forEach(function (row) {
          var title = String(row.getAttribute('data-title') || '').toLowerCase().replace(/ё/g, 'е');
          var match = !query || title.indexOf(query) !== -1;
          row.hidden = !match;
          if (match) visible++;
        });
        var empty = $('#statsLotSearchEmpty');
        if (empty) empty.hidden = visible !== 0;
      });
    }
    var select = $('#statsLotSort');
    if (select) {
      select.addEventListener('change', function () {
        state.ui.statsSort = statsSortIdFromValue(select.value);
        saveState();
        render();
      });
    }
  }

  function statsSortIdFromValue(value) {
    var id = String(value || 'views');
    return ['views', 'favorites', 'requests', 'earned'].indexOf(id) === -1 ? 'views' : id;
  }

  function openStatsEarnedInfo() {
    var stats = null;
    try { stats = buildSellerStats('me', statsPeriodId()); } catch (e) { stats = null; }
    var deliveryLine = stats && stats.totals.deliveryIncome > 0
      ? '<div><span>Доставка, переданная продавцу</span><strong>' + rubles(stats.totals.deliveryIncome) + ' · отдельно, в «Заработано» не входит</strong></div>'
      : '';
    openModal('<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Статистика</div><div class="modal-title">Как считается «Заработано»</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="stats-info-callout">' + icon('info', 18) + '<p>Доход рассчитан по завершённым заказам с подтверждённой оплатой. Доставка в сумму не входит.</p></div>' +
      '<div class="stats-info-list"><div><span>Сумма продавца</span><strong>зафиксирована при оформлении заказа</strong></div><div><span>Комиссия НОШЕНО</span><strong>удержана с продавца</strong></div><div><span>Возвраты и расходы</span><strong>уменьшают итог</strong></div><div><span>Оплата вне площадки</span><strong>не входит в подтверждённую сумму</strong></div>' + deliveryLine + '</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-primary" data-action="close-modal">Понятно</button></div>', { className: 'stats-info-modal' });
  }

  function renderSellGate() {
    if (verificationStatus() === 'approved') return renderSellPage();
    return renderVerificationPage();
  }

  function renderSellerApplicationStatusPage(st, app) {
    var meta = SELLER_APP_STATUS[st] || SELLER_APP_STATUS.pending;
    var reason = (app && (app.reason || app.userText)) || state.verification.decisionReason || '';
    var isRejected = st === 'rejected';
    var isClarify = st === 'clarify';
    var isReview = st === 'review';
    var title = isRejected ? 'Заявка не одобрена' : isClarify ? 'Нужно уточнение' : isReview ? 'На дополнительной проверке' : 'Заявка на проверке';
    var lead = isRejected
      ? 'Модератор проверил заявку и не подтвердил условия получения статуса продавца. Покупки, заказы и чаты остаются доступны.'
      : isClarify
        ? 'Не удалось проверить документ. Добавь или замени файл и отправь заявку на проверку повторно.'
        : isReview
          ? 'Заявку проверяет старший модератор. От тебя пока ничего не требуется — результат появится в профиле и уведомлениях.'
          : 'Заявка отправлена. Она поступила на проверку. Статус можно посмотреть в профиле и уведомлениях.';
    var reasonBlock = reason && (isRejected || isClarify)
      ? '<div class="seller-app-reason"><span>' + (isClarify ? 'Что нужно уточнить' : 'Причина отказа') + '</span><p>' + esc(reason) + '</p></div>'
      : '';
    var requirementBlock = isRejected
      ? '<div class="seller-app-conditions">' + icon('idCard', 15) + '<span>Блокировки аккаунта нет. Новую заявку можно подать в любой момент — понадобится подтвердить возраст 18+ и гражданство РФ.</span></div>'
      : '';
    var primary = (isRejected || isClarify)
      ? '<button type="button" class="btn btn-primary" data-action="retry-verification">' + icon('refresh', 14) + (isClarify ? 'Заменить документ' : 'Подать новую заявку') + '</button>'
      : '<a class="btn btn-primary" href="#/catalog">В каталог</a>';
    return '<div class="full-layout verify-page">' +
      '<div class="seller-app-status panel">' +
        '<div class="seller-app-mark ' + (isRejected ? 'is-rejected' : isClarify ? 'is-clarify' : 'is-pending') + '">' +
          (isRejected ? icon('alert', 26) : isClarify ? icon('alert', 26) : '<span class="verify-spinner"></span>' + icon('idCard', 24)) +
        '</div>' +
        '<span class="badge badge-' + meta.tone + '">' + icon(meta.icon, 11) + meta.label + '</span>' +
        '<h1>' + title + '</h1>' +
        '<p class="seller-app-lead">' + lead + '</p>' +
        reasonBlock + requirementBlock +
        (st === 'pending' || isReview ? '<div class="verify-timeline"><div class="verify-step done">' + icon('check', 11) + '<span>Документы загружены</span></div><div class="verify-step active"><span class="verify-spinner small"></span><span>' + (isReview ? 'Дополнительная проверка' : 'Проверка модератором') + '</span></div><div class="verify-step"><span>Доступ к публикации</span></div></div>' : '') +
        '<div class="seller-app-meta"><span>' + icon('calendar', 12) + 'Подана ' + formatDateShort((app && app.submittedAt) || state.verification.submittedAt) + '</span><span>' + icon('lock', 12) + 'Документ видел только проверяющий модератор</span></div>' +
        '<div class="seller-app-actions">' + primary + '<button type="button" class="btn btn-secondary" data-action="open-support-chat">' + icon('telegram', 15) + 'Поддержка</button></div>' +
      '</div>' +
    '</div>';
  }

  var VERIFY_DOCS = [
    { id: 'passport', label: 'Паспорт РФ', hint: 'Фото главной страницы паспорта', upload: 'Загрузить фото паспорта' },
    { id: 'foreign', label: 'Загранпаспорт', hint: 'Фото страницы с фотографией', upload: 'Загрузить фото загранпаспорта' },
    { id: 'military', label: 'Военный билет', hint: 'Фото страницы с фотографией', upload: 'Загрузить фото военного билета' }
  ];

  function verifyDocById(id) {
    return VERIFY_DOCS.filter(function (d) { return d.id === id; })[0] || VERIFY_DOCS[0];
  }

  function renderVerificationPage() {
    var st = verificationStatus();
    if (st === 'approved') return renderSellPage();
    var app = currentSellerApplication();
    if (['pending', 'clarify', 'review', 'rejected'].indexOf(st) !== -1) return renderSellerApplicationStatusPage(st, app);

    var savedPhoto = verificationPhoto || state.verification.photo || '';
    var hasPhoto = !!savedPhoto;
    var docId = state.verification.documentType || 'passport';
    var doc = verifyDocById(docId);
    var preview = hasPhoto
      ? '<img src="' + esc(savedPhoto) + '" alt="Фото документа"><span class="passport-replace">Заменить фото</span>'
      : '<span class="passport-icon">' + icon('idCard', 30) + '</span><span class="passport-title" id="passportTitle">' + esc(doc.upload) + '</span><span class="passport-hint">JPG или PNG · до 10 МБ</span>';
    var docButtons = VERIFY_DOCS.map(function (d) {
      return '<button type="button" class="verify-doc-pill ' + (d.id === docId ? 'active' : '') + '" data-action="verify-doc-type" data-doc="' + d.id + '">' + esc(d.label) + '</button>';
    }).join('');

    return '<div class="full-layout verify-page">' +
      '<a class="back-link verify-back" href="#/catalog">' + icon('arrowLeft', 14) + 'На главную</a>' +
      '<div class="verify-layout">' +
        '<div class="verify-intro">' +
          '<span class="badge badge-pink verify-seq" style="--i:0">' + icon('checkCircle', 12) + 'Статус продавца</span>' +
          '<h1 class="verify-seq" style="--i:1">Заявка на статус<br>продавца НОШЕНО</h1>' +
          '<p class="verify-seq" style="--i:2">Публиковать объявления могут только совершеннолетние пользователи с гражданством РФ. Это защищает покупателей и продавцов.</p>' +
          '<div class="seller-app-requirements verify-seq" style="--i:3">' + icon('idCard', 18) + '<div><strong>Для получения статуса продавца необходимо быть не младше 18 лет и иметь гражданство РФ.</strong><span>Оба условия проверяет модератор по загруженному документу. Покупки и чаты доступны без этой заявки.</span></div></div>' +
          '<div class="verify-benefits">' +
            '<div class="verify-benefit verify-seq" style="--i:4">' + icon('lock', 18) + '<div><strong>Закрытый просмотр</strong><span>Документ видит только модератор заявок продавцов. Он не публикуется и не передаётся покупателям.</span></div></div>' +
            '<div class="verify-benefit verify-seq" style="--i:5">' + icon('idCard', 18) + '<div><strong>Один раз</strong><span>После одобрения можно публиковать любое количество лотов.</span></div></div>' +
            '<div class="verify-benefit verify-seq" style="--i:6">' + icon('clock', 18) + '<div><strong>Проверка модератором</strong><span>Результат появится в профиле и уведомлениях. Если данных не хватит, модератор попросит уточнение.</span></div></div>' +
          '</div>' +
          '<div class="verify-legal verify-seq" style="--i:7">' + icon('info', 13) + 'Документ нужен для проверки возраста и гражданства. Загружайте только вымышленные данные в демо-версии. Срок хранения реальных документов определяется правилами площадки и согласуется с юристом до запуска.</div>' +
        '</div>' +
        '<form class="verify-card panel ' + (hasPhoto ? 'doc-ready' : '') + '" data-form="seller-verification">' +
          '<div class="verify-card-head"><span class="step-num">01</span><div><h2>Документы</h2><span id="verifyDocHint">' + esc(doc.hint) + '</span></div></div>' +
          '<div class="verify-doc-select"><span class="verify-doc-label">Что отправляем на проверку?</span><div class="verify-doc-options" role="group" aria-label="Тип документа">' + docButtons + '</div></div>' +
          '<label class="passport-upload ' + (hasPhoto ? 'has-image' : '') + '" id="passportUpload">' +
            '<input type="file" id="passportFile" accept="image/jpeg,image/png,image/webp">' +
            preview +
          '</label>' +
          '<div class="verify-extra" id="verifyExtra">' +
            '<div class="verify-card-head second"><span class="step-num">02</span><div><h2>Адрес прописки</h2><span>Укажите адрес как в документе</span></div></div>' +
            '<div class="field"><label>Адрес регистрации</label><input class="input" name="address" autocomplete="street-address" placeholder="г. Пенза, ул. Московская, д. 12, кв. 45" minlength="6" value="' + esc(state.verification.address || '') + '" required></div>' +
            '<div class="form-grid" style="margin-top:12px"><div class="field"><label>Дата рождения</label><input class="input" type="date" name="birthDate" max="' + new Date().toISOString().slice(0, 10) + '" value="' + esc(state.verification.birthDate || '') + '" required></div>' +
              '<div class="field"><label>Гражданство</label><input class="input" value="РФ" readonly></div></div>' +
            '<label class="check-row verify-confirm"><input type="checkbox" name="adultConfirm" required><span class="check-box">' + icon('check', 10, '', 2.4) + '</span><span class="check-label">Мне исполнилось 18 лет, у меня есть гражданство РФ, данные верны и я согласен с правилами платформы</span></label>' +
            '<div class="modal-error" id="verifyError"></div>' +
            '<button type="submit" class="btn btn-primary btn-lg btn-block verify-submit">' + icon('checkCircle', 15) + 'Отправить заявку на проверку</button>' +
            '<div class="verify-submit-note">' + icon('clock', 12) + 'Решение модератора появится в профиле и уведомлениях</div>' +
          '</div>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  function ageFromDate(value) {
    if (!value) return null;
    var d = new Date(value);
    if (isNaN(d.getTime())) return null;
    var now = new Date();
    var age = now.getFullYear() - d.getFullYear();
    var m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age;
  }

  function submitSellerVerification(form) {
    var err = $('#verifyError');
    function fail(msg) { if (err) { err.textContent = msg; err.classList.add('show'); } toast(msg, 'error'); }
    var sellerRestriction = moderationRestriction('seller_status');
    if (sellerRestriction) return fail(restrictionToastText(sellerRestriction));
    var photo = verificationPhoto || state.verification.photo || '';
    if (!photo) return fail('Загрузите фото документа');
    var address = String(form.address.value || '').trim();
    var birthDate = String(form.birthDate.value || '');
    var age = ageFromDate(birthDate);
    if (address.length < 6) return fail('Укажите полный адрес регистрации');
    if (age === null) return fail('Укажите дату рождения');
    if (!form.adultConfirm.checked) return fail('Подтвердите возраст 18+ и гражданство РФ');

    var now = Date.now();
    var app = {
      id: 'APP-' + String(now).slice(-6) + Math.random().toString(36).slice(2, 5).toUpperCase(),
      status: 'pending',
      submittedAt: now,
      updatedAt: now,
      documentType: state.verification.documentType || 'passport',
      photo: photo,
      address: address,
      birthDate: birthDate,
      citizenship: 'РФ',
      ageChecked: false,
      citizenshipChecked: false,
      reason: '',
      internalNote: '',
      history: [{ type: 'submitted', at: now, actor: state.user.nickname, note: 'Заявка отправлена пользователем' }]
    };
    state.sellerApplications = state.sellerApplications || [];
    state.sellerApplications.push(app);
    state.verification = Object.assign({}, state.verification, {
      status: 'pending',
      photo: photo,
      address: address,
      birthDate: birthDate,
      applicationId: app.id,
      decisionReason: '',
      submittedAt: now,
      decidedAt: null,
      reapplyAt: null
    });
    state.user.verified = false;
    state.sellerNotice = null;
    pushNotification({
      type: 'verification',
      title: 'Заявка отправлена',
      text: 'Она поступила на проверку. Статус можно посмотреть в профиле и уведомлениях.',
      link: '#/sell'
    });
    saveState();
    updateHeader();
    render();
    verificationSuccessModal('pending');
    toast('Заявка отправлена на проверку', 'success');
  }

  function verificationSuccessModal(kind) {
    var html = '<div class="verify-success-modal">' +
      '<div class="success-burst"><span></span><span></span><span></span></div>' +
      '<div class="verify-success-icon">' + icon('check', 30, '', 2.6) + '</div>' +
      '<h2>Заявка отправлена</h2>' +
      '<p>Она поступила на проверку. Статус можно посмотреть в профиле и уведомлениях.</p>' +
      '<div class="verify-success-meta"><span>' + icon('checkCircle', 13) + 'Данные защищены</span><span>' + icon('clock', 13) + 'Проверка модератором</span></div>' +
      '<div class="verify-success-actions"><button type="button" class="btn btn-primary btn-block" data-action="close-modal">Понятно</button></div>' +
    '</div>';
    openModal(html, { narrow: true, noFocus: true });
  }

  function maybeShowSellerNotice() {
    var notice = state.sellerNotice;
    if (!notice || notice.seen) return;
    notice.seen = true;
    saveState();
    var approved = notice.type === 'approved';
    var reason = String(notice.reason || '');
    var unmet = Array.isArray(notice.unmet) ? notice.unmet : [];
    var unmetLabels = unmet.map(function (key) {
      return key === 'age' ? 'возраст 18+' : key === 'citizenship' ? 'гражданство РФ' : '';
    }).filter(Boolean);
    var unmetText = unmetLabels.length
      ? 'Аккаунт не заблокирован. Проверь ' + unmetLabels.join(' и ') + ' и подай новую заявку в любое время.'
      : 'Аккаунт не заблокирован. Проверь условия и подай новую заявку в любое время.';
    var html = approved
      ? '<div class="seller-notice-modal is-approved">' +
          '<div class="success-burst"><span></span><span></span><span></span></div>' +
          '<div class="verify-success-icon">' + icon('check', 30, '', 2.6) + '</div>' +
          '<h2>Поздравляем!</h2>' +
          '<p>Заявка одобрена. Тебе присвоен статус продавца НОШЕНО.</p>' +
          '<div class="seller-notice-badge">' + icon('checkCircle', 15) + 'Продавец</div>' +
          '<button type="button" class="btn btn-primary btn-block" data-action="close-modal">Начать продавать</button>' +
        '</div>'
      : '<div class="seller-notice-modal is-rejected">' +
          '<div class="seller-notice-mark">' + icon('alert', 28) + '</div>' +
          '<h2>Заявка не одобрена</h2>' +
          '<p>' + esc(reason || 'Модератор не подтвердил условия получения статуса продавца.') + '</p>' +
          '<p class="seller-notice-hint">' + esc(unmetText) + '</p>' +
          '<button type="button" class="btn btn-primary btn-block" data-action="close-modal">Понятно</button>' +
        '</div>';
    openModal(html, { narrow: true, noFocus: true, className: 'seller-notice-modal-wrap' });
  }

  function retryVerificationModal() {
    var app = currentSellerApplication();
    var reason = (app && app.reason) || state.verification.decisionReason || '';
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Новая заявка</div><div class="modal-sub">Статус продавца</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' +
        (reason ? '<div class="warning-box" style="margin:0 0 12px">' + icon('info', 15) + esc(reason) + '</div>' : '') +
        '<p style="color:#a99db3;font-size:12px;line-height:1.65">Новую заявку можно подать в любой момент. Подтвердите оба условия и загрузите документ заново — заявка снова поступит в очередь на проверку.</p>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><button type="button" class="btn btn-primary" data-action="restart-seller-application">' + icon('refresh', 14) + 'Подать заявку</button></div>';
    openModal(html);
  }

  function profileVerificationBlock() {
    var st = verificationStatus();
    var app = currentSellerApplication();
    var reason = (app && app.reason) || state.verification.decisionReason || '';
    if (st === 'rejected') {
      return '<div class="profile-lock-card is-rejected">' +
        '<span class="profile-lock-icon">' + icon('alert', 19) + '</span>' +
        '<div class="profile-lock-text"><strong>Заявка на статус продавца отклонена</strong><span>' + esc(reason || 'Условия получения статуса продавца не подтверждены.') + ' Покупки и чаты остаются доступны. Новую заявку можно подать сразу, подтвердив требования: 18 лет и гражданство РФ.</span></div>' +
        '<div class="profile-lock-actions">' +
          '<button type="button" class="icon-circle" data-action="open-support-chat" title="Поддержка в Telegram" aria-label="Поддержка в Telegram">' + icon('telegram', 17) + '</button>' +
          '<button type="button" class="icon-circle" data-action="retry-verification" title="Подать новую заявку" aria-label="Подать новую заявку">' + icon('refresh', 17) + '</button>' +
        '</div>' +
      '</div>';
    }
    if (st === 'clarify') {
      return '<div class="profile-lock-card pending">' +
        '<span class="profile-lock-icon">' + icon('alert', 19) + '</span>' +
        '<div class="profile-lock-text"><strong>Нужно уточнение</strong><span>' + esc(reason || 'Не удалось проверить документ. Добавьте или замените файл и отправьте заявку снова.') + '</span></div>' +
        '<div class="profile-lock-actions"><button type="button" class="icon-circle" data-action="retry-verification" title="Исправить заявку" aria-label="Исправить заявку">' + icon('refresh', 17) + '</button></div>' +
      '</div>';
    }
    if (st === 'pending' || st === 'review') {
      return '<div class="profile-lock-card pending">' +
        '<span class="profile-lock-icon">' + icon('clock', 19) + '</span>' +
        '<div class="profile-lock-text"><strong>' + (st === 'review' ? 'На дополнительной проверке' : 'Заявка на проверке') + '</strong><span>' + (st === 'review' ? 'Старший модератор проверяет заявку. От вас ничего не требуется — результат появится здесь и в уведомлениях.' : 'Заявку проверяет модератор. Результат появится здесь и в уведомлениях.') + '</span></div>' +
        '<span class="verify-spinner small"></span>' +
      '</div>';
    }
    return '';
  }

  /* ============================================================
     Support chat
     ============================================================ */

  var SUPPORT_EMOJIS = ['❤️', '👍', '🔥', '😮', '🙏'];
  var supportReplyTo = null;
  var chatReplyTo = null;
  var CHAT_REACTIONS = ['❤️', '🔥', '😍', '👍'];
  var supportReplyTimer = null;

  function ensureSupportGreeting() {
    if (state.supportChat.greeted && state.supportChat.messages.length) return;
    state.supportChat.messages.push({
      id: uid('sup'),
      from: 'agent',
      text: 'Здравствуйте! Меня зовут Аня, я на связи и помогу разобраться. В NOSHENO мы одинаково ценим покупателей и продавцов и готовы помочь с любым вопросом — от заказа и доставки до верификации и обращений в поддержку. Опишите ситуацию, и я подключу нужного специалиста. В пиковые часы ответ может занять несколько часов — спасибо за понимание ♡',
      ts: Date.now()
    });
    state.supportChat.greeted = true;
    saveState();
  }

  function supportMessageHtml(m) {
    var mine = m.from === 'me';
    var reply = null;
    if (m.replyTo) reply = state.supportChat.messages.filter(function (x) { return x.id === m.replyTo; })[0];
    var reactions = m.reactions || {};
    var reactionKeys = Object.keys(reactions).filter(function (k) { return reactions[k]; });
    return '<div class="support-msg ' + (mine ? 'mine' : '') + '" data-msg-id="' + esc(m.id) + '">' +
      (!mine ? '<img class="support-msg-avatar" src="assets/support-avatar.jpg" alt="">' : '') +
      '<div class="support-msg-main">' +
        (reply ? '<div class="support-quote">' + icon('reply', 10) + '<span>' + (reply.from === 'me' ? 'Вы' : 'Аня') + ': ' + esc(String(reply.text).slice(0, 80)) + '</span></div>' : '') +
        '<div class="support-bubble">' + esc(m.text) + '<span class="support-time">' + formatTimeHM(m.ts) + (mine ? ' ' + icon('check', 9) : '') + '</span></div>' +
        (reactionKeys.length ? '<div class="support-reactions">' + reactionKeys.map(function (em) { return '<span class="support-reaction-pill">' + em + ' ' + (reactions[em] > 1 ? reactions[em] : '') + '</span>'; }).join('') + '</div>' : '') +
        '<div class="support-msg-tools">' +
          '<div class="support-emojis">' + SUPPORT_EMOJIS.map(function (em) { return '<button type="button" data-action="support-react" data-id="' + esc(m.id) + '" data-emoji="' + em + '">' + em + '</button>'; }).join('') + '</div>' +
          '<button type="button" class="support-tool" data-action="support-reply" data-id="' + esc(m.id) + '">' + icon('reply', 13) + '</button>' +
          '<button type="button" class="support-tool" data-action="support-copy" data-id="' + esc(m.id) + '">' + icon('copy', 13) + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function supportChatHtml() {
    var msgs = state.supportChat.messages || [];
    var replyMsg = supportReplyTo ? msgs.filter(function (m) { return m.id === supportReplyTo; })[0] : null;
    return '<div class="drawer-panel support-chat-panel">' +
      '<div class="support-chat-head">' +
        '<div class="support-chat-person"><span class="support-avatar-wrap"><img src="assets/support-avatar.jpg" alt="Аня, поддержка NOSHENO"><span class="online-dot"></span></span><div><strong>Аня</strong><span>Поддержка NOSHENO · онлайн</span></div></div>' +
        '<div class="support-head-meta"><span class="badge badge-green">' + icon('clock', 10) + 'Поддержка</span><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '</div>' +
      '<div class="support-chat-note">' + icon('info', 12) + 'Отвечаем в порядке очереди. В пиковые часы задержка может достигать нескольких часов.' + '</div>' +
      '<div class="support-chat-stream" id="supportChatStream">' + msgs.map(supportMessageHtml).join('') + '</div>' +
      '<div class="support-reply-strip ' + (replyMsg ? '' : 'hidden') + '" id="supportReplyStrip">' + icon('reply', 12) + '<span class="support-reply-text">' + (replyMsg ? 'Ответ на: ' + esc(String(replyMsg.text).slice(0, 70)) : '') + '</span><button type="button" data-action="support-cancel-reply" aria-label="Отменить">' + icon('x', 13) + '</button></div>' +
      '<form class="support-composer" data-form="support-chat">' +
        '<textarea name="message" id="supportInput" rows="1" maxlength="1200" placeholder="Опишите вопрос — мы поможем..."></textarea>' +
        '<button type="submit" class="send-btn" aria-label="Отправить">' + icon('send', 17) + '</button>' +
      '</form>' +
      '<div class="support-chat-foot">' + icon('checkCircle', 11) + 'Официальный чат NOSHENO · никогда не просим пароль или seed-фразу</div>' +
    '</div>';
  }

  function openSupportChat() {
    ensureSupportGreeting();
    supportReplyTo = null;
    closeModal();
    navigateTo('#/messages/support');
  }

  function refreshSupportChat() {
    var stream = $('#supportChatStream');
    if (!stream) return;
    stream.innerHTML = (state.supportChat.messages || []).map(supportMessageHtml).join('');
    stream.scrollTop = stream.scrollHeight;
    var replyMsg = supportReplyTo ? (state.supportChat.messages || []).filter(function (m) { return m.id === supportReplyTo; })[0] : null;
    var strip = $('#supportReplyStrip');
    if (strip) {
      strip.classList.toggle('hidden', !replyMsg);
      var t = strip.querySelector('.support-reply-text');
      if (t && replyMsg) t.textContent = 'Ответ на: ' + String(replyMsg.text).slice(0, 70);
    }
    var preview = document.querySelector('.support-chat-item .chat-item-preview .txt');
    if (preview) preview.textContent = supportPreviewText();
  }

  function setSupportReply(msgId) {
    supportReplyTo = msgId;
    refreshSupportChat();
    var input = $('#supportInput');
    if (input && window.innerWidth > 820) input.focus();
  }

  function sendSupportMessage(text) {
    text = String(text || '').trim();
    if (!text) return;
    if (text.indexOf('@') !== -1) {
      toast('Символ @ запрещён в чатах', 'error');
      var supportInput = $('#supportInput');
      if (supportInput) supportInput.focus();
      return;
    }
    state.supportChat.messages.push({
      id: uid('sup'),
      from: 'me',
      text: text,
      ts: Date.now(),
      replyTo: supportReplyTo || null
    });
    supportReplyTo = null;
    saveState();
    refreshSupportChat();
    if (supportReplyTimer) clearTimeout(supportReplyTimer);
    supportReplyTimer = setTimeout(function () {
      state.supportChat.messages.push({
        id: uid('sup'),
        from: 'agent',
        text: 'Спасибо, что написали! Я передала обращение специалисту и уже уточняю детали. Обычно отвечаем в течение нескольких минут, в пиковые часы — до нескольких часов. Пожалуйста, оставайтесь в этом чате: ответ придёт сюда, и мы обязательно поможем ♡',
        ts: Date.now()
      });
      saveState();
      if ($('#supportChatStream')) refreshSupportChat();
      else toast('Поддержка ответила в чате', 'info');
    }, 1600);
  }

  function toggleSupportReaction(msgId, emoji) {
    var msg = (state.supportChat.messages || []).filter(function (m) { return m.id === msgId; })[0];
    if (!msg || !emoji) return;
    if (!msg.reactions) msg.reactions = {};
    var wasActive = !!msg.reactions[emoji];
    msg.reactions = {};
    if (!wasActive) msg.reactions[emoji] = 1;
    saveState();
    refreshSupportChat();
  }

  /* ============================================================
     Seller profile
     ============================================================ */

  function sellerReviewsFor(seller) {
    var dynamic = (state.reviews || []).filter(function (r) {
      return String(r.sellerId) === String(seller.id);
    }).map(function (r) {
      return { id: r.id, orderId: r.orderId, author: r.author, rating: Number(r.rating) || 5, text: r.text, ts: r.ts, reply: r.reply, dynamic: true };
    });
    var base = [
      { author: 'n***7', rating: 5, text: 'Лот пришёл точно как на фото, упаковка полностью анонимная. Продавец на связи, отправка в день оплаты.', days: 2 },
      { author: 'm***4', rating: 5, text: 'Очень аккуратно всё сложено, аромат сохранился. Продавец отправил в срок, рекомендую.', days: 9 },
      { author: 'k***2', rating: 4, text: 'Всё хорошо, доставка заняла на день дольше. Продавец предупредил заранее и держал в курсе.', days: 21 }
    ];
    var seeded = base.map(function (r) {
      return Object.assign({}, r, { seller: seller.name, ts: Date.now() - r.days * 86400000 });
    });
    return dynamic.concat(seeded).sort(function (a, b) { return Number(b.ts) - Number(a.ts); });
  }

  function sellerReviewTotal(seller, reviews) {
    var dynamic = (state.reviews || []).filter(function (r) { return String(r.sellerId) === String(seller.id); }).length;
    return (Number(seller.reviews) || 0) + dynamic || (reviews || []).length;
  }

  function sellerRatingValue(seller) {
    var dynamic = (state.reviews || []).filter(function (r) { return String(r.sellerId) === String(seller.id); });
    if (!dynamic.length) return Number(seller.rating) || 0;
    var baseCount = Number(seller.reviews) || 0;
    var sum = (Number(seller.rating) || 0) * baseCount;
    dynamic.forEach(function (r) { sum += Number(r.rating) || 5; });
    return round2(sum / (baseCount + dynamic.length));
  }

  function orderSellerId(order) {
    var item = ((order && order.items) || []).filter(function (it) { return it.seller && it.seller.id; })[0];
    return item ? item.seller.id : null;
  }

  function orderReviewExists(orderId) {
    return (state.reviews || []).some(function (r) { return r.orderId === orderId; });
  }

  function reviewStarsHtml(rating) {
    var html = '';
    for (var i = 1; i <= 5; i++) {
      html += '<button type="button" class="review-star' + (i <= rating ? ' is-active' : '') + '" data-action="review-star" data-value="' + i + '" aria-label="Оценка ' + i + ' из 5">' + icon('star', 32) + '</button>';
    }
    return '<div class="review-stars" data-review-stars>' + html + '</div>';
  }

  function openReviewModal(orderId, sellerId, mode) {
    var order = orderId ? orderById(orderId) : null;
    if (!order) {
      toast('Отзыв можно оставить только по заказу, созданному на НОШЕНО', 'info');
      return;
    }
    if (orderReviewExists(orderId)) {
      toast('Вы уже оставили отзыв по этому заказу', 'info');
      return;
    }
    if (order.status !== 'completed' || !order.buyerConfirmed) {
      toast('Сначала подтвердите получение заказа', 'info');
      return;
    }
    sellerId = orderSellerId(order) || sellerId;
    var seller = sellerId ? (SELLERS[sellerId] || sellerById(sellerId)) : null;
    var sellerName = seller ? seller.name : 'продавцу';
    var chatMode = mode === 'chat';
    var rating = 5;
    var html = '<div class="modal-head review-modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">' + (chatMode ? 'Оставить отзыв' : 'Как прошла покупка?') + '</div>' +
        '<div class="modal-sub">' + (chatMode ? 'Отзыв о ' + esc(sellerName) + ' сразу появится в профиле продавца.' : 'Пара слов о ' + esc(sellerName) + ' поможет другим покупателям.') + '</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="review" data-id="' + esc(orderId || '') + '" data-seller="' + esc(sellerId || '') + '" novalidate>' +
        '<div class="modal-body review-modal-body">' +
          '<div class="review-stars-label">Оцените покупку</div>' +
          reviewStarsHtml(rating) +
          '<input type="hidden" name="rating" value="' + rating + '">' +
          '<label class="review-field"><span>Что понравилось</span><textarea name="liked" rows="3" maxlength="400" placeholder="Упаковка, состояние, скорость отправки…"></textarea></label>' +
          '<label class="review-field"><span>' + (chatMode ? 'Что можно улучшить' : 'Что нет') + '</span><textarea name="improve" rows="3" maxlength="400" placeholder="' + (chatMode ? 'Если всё отлично — можно пропустить' : 'Можно оставить пустым') + '"></textarea></label>' +
          '<div class="review-modal-note">' + icon('package', 12) + 'Отзыв по сделке на НОШЕНО · заказ #' + esc(order.id) + ' · один отзыв на заказ.</div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Позже</button><button type="submit" class="btn btn-primary">' + icon('star', 14) + 'Опубликовать отзыв</button></div>' +
      '</form>';
    if (!state.reviewPromptSeen) {
      state.reviewPromptSeen = true;
      saveState();
    }
    openModal(html, { className: 'review-modal' });
  }

  function submitReview(form) {
    var rating = clamp(Number(form.querySelector('[name="rating"]').value) || 0, 0, 5);
    if (!rating) {
      toast('Поставьте оценку от 1 до 5', 'error');
      return;
    }
    var orderId = form.getAttribute('data-id') || null;
    var order = orderId ? orderById(orderId) : null;
    if (!order || order.status !== 'completed' || !order.buyerConfirmed) {
      toast('Отзыв доступен только после подтверждения получения заказа', 'info');
      closeModal();
      return;
    }
    var sellerId = orderSellerId(order) || form.getAttribute('data-seller') || null;
    if (orderReviewExists(orderId)) {
      toast('Вы уже оставили отзыв по этому заказу', 'info');
      closeModal();
      return;
    }
    var liked = String((form.querySelector('[name="liked"]') || {}).value || '').trim();
    var improve = String((form.querySelector('[name="improve"]') || {}).value || '').trim();
    var textParts = [];
    if (liked) textParts.push(liked);
    if (improve) textParts.push('Можно улучшить: ' + improve);
    var review = {
      id: uid('review'),
      sellerId: sellerId || 'unknown',
      orderId: orderId,
      author: state.user.nickname || 'Покупатель',
      rating: rating,
      liked: liked,
      improve: improve,
      text: textParts.join(' · ') || ('Оценка ' + rating + ' из 5'),
      ts: Date.now()
    };
    state.reviews.unshift(review);
    state.reviewPromptSeen = true;
    if (order) {
      order.reviewPromptSeen = true;
      order.reviewedAt = review.ts;
    }
    saveState();
    closeModal();
    render();
    toast('Спасибо! Отзыв опубликован в профиле продавца', 'success');
  }

  function openReviewReplyModal(reviewId) {
    var review = (state.reviews || []).filter(function (r) { return r.id === reviewId; })[0];
    if (!review) return;
    if (String(review.sellerId) !== 'me') {
      toast('Ответить на отзыв может только продавец', 'error');
      return;
    }
    var editing = !!(review.reply && review.reply.text);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-kicker">Отзыв по сделке</div><div class="modal-title">' + (editing ? 'Изменить ответ' : 'Ответить на отзыв') + '</div><div class="modal-sub">Ответ будет виден в профиле под отзывом покупателя.</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<form data-form="review-reply" data-id="' + esc(review.id) + '">' +
        '<div class="modal-body"><div class="review-reply-quote"><span>' + esc(review.author || 'Покупатель') + ' · ' + money(review.rating) + ' ' + icon('star', 11) + '</span><p>' + esc(review.text) + '</p></div>' +
        '<label class="review-field"><span>Твой ответ</span><textarea name="reply" rows="4" maxlength="500" required placeholder="Поблагодари покупателя или уточни детали">' + esc(editing ? review.reply.text : '') + '</textarea></label>' +
        (editing ? '<div class="review-reply-hint">' + icon('info', 12) + 'Изменённый ответ будет помечен как отредактированный.</div>' : '') + '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('send', 14) + (editing ? 'Сохранить ответ' : 'Опубликовать ответ') + '</button></div>' +
      '</form>';
    openModal(html, { className: 'review-reply-modal' });
    setTimeout(function () { var ta = $('.review-reply-modal textarea'); if (ta) ta.focus(); }, 80);
  }

  function submitReviewReply(form) {
    var review = (state.reviews || []).filter(function (r) { return r.id === form.getAttribute('data-id'); })[0];
    if (!review) return;
    if (String(review.sellerId) !== 'me') {
      toast('Ответить на отзыв может только продавец', 'error');
      return;
    }
    var text = String((form.querySelector('[name="reply"]') || {}).value || '').trim();
    if (text.length < 3) {
      toast('Напиши ответ подробнее', 'error');
      return;
    }
    var wasEdited = !!(review.reply && review.reply.text);
    review.reply = { text: text, ts: Date.now(), edited: wasEdited };
    saveState();
    closeModal();
    render();
    toast(wasEdited ? 'Ответ обновлён' : 'Ответ опубликован под отзывом', 'success');
  }

  function maybeShowReviewPrompt() {
    if (state.reviewPromptSeen) return;
    if (ageGateStatus() !== 'adult' || !isAuthenticated()) return;
    var pending = state.orders.filter(function (o) {
      return o.status === 'completed' && o.reviewPromptReady && !o.reviewPromptSeen && !orderReviewExists(o.id);
    })[0];
    if (!pending) return;
    state.reviewPromptSeen = true;
    saveState();
    setTimeout(function () { openReviewModal(pending.id, orderSellerId(pending), 'purchase'); }, 450);
  }

  function openSellerProfile(sellerId) {
    var seller = sellerId === 'me'
      ? { id: 'me', name: state.user.nickname, avatar: state.user.avatar, verified: state.user.verified, rating: state.user.rating, reviews: state.user.reviews, online: true }
      : (SELLERS[sellerId] || sellerById(sellerId));
    if (!seller) return;
    var lots = sellerId === 'me'
      ? state.lots.filter(lotIsPublic)
      : DEMO_LOTS.filter(function (l) { return l.sellerId === sellerId && lotIsPublic(l); });
    var reviews = sellerReviewsFor(seller);
    var deals = Number(seller.reviews || 0) + 14;
    var isSelf = sellerId === 'me';

    var lotsHtml = lots.length ? '<div class="sp-lot-grid">' + lots.slice(0, 6).map(function (lot) {
      return '<button type="button" class="sp-lot" data-action="seller-open-lot" data-id="' + esc(lot.id) + '">' +
        '<span class="sp-lot-media"><img src="' + esc(lotImages(lot)[0]) + '" alt="" loading="lazy"><span class="sp-lot-price">' + rub(lot.price) + '</span><span class="sp-lot-heart">' + icon('heart', 15) + '</span></span>' +
        '<span class="sp-lot-body"><span class="sp-lot-title">' + esc(lot.title) + '</span><span class="sp-lot-meta">' + esc(CATEGORY_LABELS[lot.category] || 'Каталог') + ' · ' + (lot.createdAt ? formatDateShort(lot.createdAt) : 'недавно') + '</span></span>' +
        '<span class="sp-lot-arrow">' + icon('arrowRight', 15) + '</span>' +
      '</button>';
    }).join('') + '</div>' : '<div class="empty-state compact" style="min-height:130px;padding:16px"><div class="empty-text" style="margin:0">У продавца пока нет активных объявлений.</div></div>';

    var reviewRows = reviews.map(function (r) {
      return '<div class="sp-review"><span class="sp-review-avatar">' + esc(r.author.charAt(0).toUpperCase()) + '</span><div class="sp-review-main"><div class="sp-review-top"><strong>' + esc(r.author) + '</strong><span class="sp-review-stars">' + Array.apply(null, Array(r.rating)).map(function () { return icon('star', 11); }).join('') + '</span><span class="sp-review-date">' + formatDateShort(r.ts) + '</span></div><p>' + esc(r.text) + '</p></div></div>';
    }).join('');

    var tabs = [
      { id: 'listings', label: 'Объявления' },
      { id: 'reviews', label: 'Отзывы', count: seller.reviews },
      { id: 'info', label: 'Информация' },
      { id: 'stats', label: 'Статистика' }
    ].map(function (t, i) {
      return '<button type="button" class="sp-tab ' + (i === 0 ? 'active' : '') + '" data-action="seller-tab" data-tab="' + t.id + '">' + t.label + (t.count ? '<span class="sp-tab-count">' + t.count + '</span>' : '') + '</button>';
    }).join('');

    var listingsPanel = '<div class="sp-panel active" data-panel="listings">' +
      '<div class="sp-section"><div class="sp-section-head"><h2>Объявления продавца</h2><button type="button" class="link-arrow" data-action="seller-all-lots" data-seller="' + esc(sellerId) + '">Все объявления ' + icon('arrowRight', 12) + '</button></div>' + lotsHtml + '</div>' +
      '<div class="sp-section"><div class="sp-section-head"><h2>Отзывы</h2><span class="sp-rating-chip">' + icon('star', 11) + money(seller.rating) + '</span><button type="button" class="link-arrow" data-action="seller-tab" data-tab="reviews">Все отзывы ' + icon('arrowRight', 12) + '</button></div>' + reviewRows + '</div>' +
    '</div>';

    var reviewsPanel = '<div class="sp-panel" data-panel="reviews"><div class="sp-section"><div class="sp-section-head"><h2>Отзывы покупателей</h2><span class="sp-rating-chip">' + icon('star', 11) + money(seller.rating) + ' · ' + seller.reviews + '</span></div>' + reviewRows + '</div></div>';

    var infoPanel = '<div class="sp-panel" data-panel="info"><div class="sp-section"><div class="sp-section-head"><h2>О продавце</h2></div>' +
      '<div class="sp-info-grid">' +
        '<div class="sp-info-row">' + icon('user', 15) + '<span>Продавец</span><strong>' + esc(seller.name) + '</strong></div>' +
        '<div class="sp-info-row">' + icon('package', 15) + '<span>Специализация</span><strong>Женское бельё и аксессуары</strong></div>' +
        '<div class="sp-info-row">' + icon('truck', 15) + '<span>Доставка</span><strong>СДЭК, Ozon · в постамат</strong></div>' +
        '<div class="sp-info-row">' + icon('calendar', 15) + '<span>На платформе</span><strong>с 2024 года</strong></div>' +
        '<div class="sp-info-row">' + icon('checkCircle', 15) + '<span>Проверка</span><strong>Документы и товары проверены</strong></div>' +
      '</div></div></div>';

    var statsPanel = '<div class="sp-panel" data-panel="stats"><div class="sp-section"><div class="sp-section-head"><h2>Статистика</h2></div>' +
      '<div class="sp-stat-grid">' +
        '<div class="sp-stat-big"><span>Завершённых сделок</span><strong>' + deals + '</strong><small>на НОШЕНО</small></div>' +
        '<div class="sp-stat-big"><span>Средний рейтинг</span><strong class="rating-tone' + ratingToneClass(seller.rating) + '">' + money(seller.rating) + '</strong><small>из 5.00</small></div>' +
        '<div class="sp-stat-big"><span>Отзывов</span><strong>' + seller.reviews + '</strong><small>за всё время</small></div>' +
      '</div></div></div>';

    var html = '<div class="seller-profile-modal sp-profile">' +
      '<button type="button" class="modal-close seller-modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '<div class="sp-cover"><span class="sp-cover-glow one"></span><span class="sp-cover-glow two"></span><button type="button" class="sp-more" data-action="seller-menu" data-seller="' + esc(sellerId) + '" aria-label="Ещё">' + icon('more', 18) + '</button></div>' +
      '<div class="sp-head">' +
        '<div class="seller-profile-avatar sp-avatar">' + (seller.avatar ? '<img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' : '<span>' + esc(String(seller.name).charAt(0).toUpperCase()) + '</span>') + (seller.verified ? '<span class="seller-verified-badge" title="Проверены личность, возраст и адрес доставки">' + icon('check', 11, '', 3) + '</span>' : '') + '</div>' +
        '<div class="sp-identity"><h2>' + esc(seller.name) + (seller.verified ? '<span class="sp-verified" title="Проверены личность, возраст и адрес доставки">' + icon('check', 11, '', 3) + '</span>' : '') + '</h2>' +
          '<div class="seller-profile-meta"><span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' + (seller.online ? 'Онлайн' : 'Был(а) недавно') + '<span>·</span><span class="rating-tone' + ratingToneClass(seller.rating) + '">' + money(seller.rating) + ' ' + icon('star', 11) + '</span><span>·</span><span>' + seller.reviews + ' ' + plural(seller.reviews, ['отзыв', 'отзыва', 'отзывов']) + '</span></div>' +
          '<div class="seller-profile-badges"><span class="status-badge status-verified" title="Проверены личность, возраст и адрес доставки">' + icon('checkCircle', 11) + 'Продавец</span><span class="badge badge-muted">' + icon('package', 10) + deals + ' сделок</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="sp-stats">' +
        '<div><span class="sp-stat-icon">' + icon('message', 18) + '</span><strong>' + lots.length + '</strong><span>Объявлений</span></div>' +
        '<div><span class="sp-stat-icon">' + icon('package', 18) + '</span><strong>' + deals + '</strong><span>Сделок на НОШЕНО</span></div>' +
        '<div><span class="sp-stat-icon">' + icon('star', 18) + '</span><strong>' + money(seller.rating) + '</strong><span>Рейтинг</span></div>' +
      '</div>' +
      '<div class="sp-tabs" role="tablist">' + tabs + '</div>' +
      listingsPanel + reviewsPanel + infoPanel + statsPanel +
      '<div class="sp-trust"><span>' + icon('checkCircle', 16) + '<strong>Продавец</strong><small>Проверены личность, возраст и адрес доставки</small></span><span>' + icon('bolt', 16) + '<strong>Оплата через НОШЕНО</strong><small>Средства на платформе</small></span><span>' + icon('lock', 16) + '<strong>Анонимная доставка</strong><small>Ваша конфиденциальность</small></span></div>' +
      '<div class="sp-foot">' +
        (isSelf || !canMessageSeller(sellerId) ? '' : '<button type="button" class="btn btn-secondary" data-action="start-chat" data-seller="' + esc(sellerId) + '">' + icon('message', 14) + 'Написать продавцу</button>') +
        (lots.length ? '<button type="button" class="btn btn-primary" data-action="seller-buy" data-id="' + esc(lots[0].id) + '">' + icon('cart', 14) + 'Купить сейчас</button>' : '<button type="button" class="btn btn-secondary" data-action="seller-all-lots" data-seller="' + esc(sellerId) + '">Все объявления</button>') +
      '</div>' +
    '</div>';
    openModal(html, { wide: true, className: 'seller-modal-wide' });
  }

  function openSellerLot(lotId) {
    var demo = DEMO_LOTS.filter(function (l) { return l.id === lotId; })[0];
    if (demo) state.showDemo = true;
    saveState();
    closeModal();
    navigateTo('#/product/' + encodeURIComponent(lotId));
  }

  function showSellerLots(sellerId) {
    var seller = SELLERS[sellerId] || sellerById(sellerId);
    if (!seller) return;
    state.showDemo = true;
    state.ui.query = seller.name;
    state.ui.page = 1;
    saveState();
    closeModal();
    navigateTo('#/catalog');
    render();
  }


  /* ============================================================
     Publish modal (round 6)
     ============================================================ */

  var publishDraftState = null;
  var publishVideo = null;
  var publishPreviewPeek = false;
  var publishDraftTimer = null;
  var publishSubmitting = false;
  var publishPromoPaid = false;
  var pendingPromotionPayment = null;
  var profileSettingsDirty = false;
  var editingPublishLotId = null;
  var publishPreviewWished = false;
  var profileSettingsSaving = false;
  var profileSettingsTab = 'appearance';
  var profileBannerTemp = undefined;
  var profileBannerPosTemp = undefined;
  var profileBannerAspectTemp = undefined;
  var profileAvatarTemp = undefined;
  var profileWelcomePhotoTemp = undefined;

  function sanitizeRichTextHtml(html) {
    var root = document.createElement('div');
    root.innerHTML = String(html || '');
    var allowed = { B: 'b', STRONG: 'strong', I: 'i', EM: 'em', U: 'u' };
    function clean(parent) {
      var frag = document.createDocumentFragment();
      Array.prototype.forEach.call(parent.childNodes, function (node) {
        if (node.nodeType === 3) { frag.appendChild(document.createTextNode(node.nodeValue)); return; }
        if (node.nodeType !== 1) return;
        var tag = String(node.tagName || '').toUpperCase();
        if (tag === 'BR') { frag.appendChild(document.createElement('br')); return; }
        if (tag === 'DIV' || tag === 'P') {
          if (frag.childNodes.length) frag.appendChild(document.createElement('br'));
          frag.appendChild(clean(node));
          return;
        }
        if (allowed[tag]) {
          var el = document.createElement(allowed[tag]);
          el.appendChild(clean(node));
          frag.appendChild(el);
          return;
        }
        frag.appendChild(clean(node));
      });
      return frag;
    }
    var out = document.createElement('div');
    out.appendChild(clean(root));
    return out.innerHTML.trim();
  }

  function defaultPublishDraft() {
    return {
      mode: 'fixed',
      title: '',
      description: '',
      descriptionHtml: '',
      price: '',
      startBid: '',
      buyout: '',
      duration: 24,
      category: 'sets',
      customCategory: '',
      size: 'M',
      footSize: 'M',
      wear: '1-2',
      scent: 'natural',
      photos: [],
      cover: 0,
      coverVideo: false,
      videoName: '',
      videoDuration: 0,
      optionRows: [
        { id: 'review', title: 'Видео-обзор', price: '5', on: true, builtin: true, videoName: '', duration: 0 },
        { id: 'extra-photo', title: 'Дополнительное фото', price: '4', on: false, builtin: true, videoName: '', duration: 0 }
      ],
      premium: false,
      pin: '',
      delivery: 'ready',
      packaging: state.user.packaging !== false,
      rules: false,
      tags: '',
      savedAt: 0
    };
  }

  function normalizePublishDraft(raw) {
    var d = Object.assign(defaultPublishDraft(), raw || {});
    d.mode = d.mode === 'auction' ? 'auction' : 'fixed';
    d.category = canonicalCategoryId(d.category, d.customCategory || d.subcategory || '');
    d.customCategory = String(d.customCategory || (d.category === 'other' && d.subcategory && d.subcategory !== 'Другое' ? d.subcategory : '') || '').slice(0, 40);
    d.photos = Array.isArray(d.photos) ? d.photos.slice(0, 8).map(function (item) {
      if (typeof item === 'string') return { type: 'image', url: item };
      if (!item || !item.url) return null;
      return item;
    }).filter(Boolean) : [];
    if (Number(d.cover) >= d.photos.length) d.cover = 0;
    d.cover = clamp(Number(d.cover) || 0, 0, Math.max(0, d.photos.length - 1));
    d.premium = d.premium === true;
    d.pin = PIN_PRICES_RUB[String(d.pin)] ? String(d.pin) : '';
    d.optionRows = Array.isArray(d.optionRows) && d.optionRows.length ? d.optionRows.slice(0, 5) : defaultPublishDraft().optionRows;
    d.optionRows.forEach(function (o, i) {
      o.id = o.id || 'opt-' + i;
      var defaultTitle = o.id === 'review' ? 'Видео-обзор' : o.id === 'extra-photo' ? 'Дополнительное фото' : (i === 0 ? 'Видео-обзор' : 'Своя опция');
      var defaultPrice = o.id === 'review' ? '5' : o.id === 'extra-photo' ? '4' : (i === 0 ? '5' : '3');
      o.title = String(o.title || defaultTitle).slice(0, 30);
      o.price = o.price === '' || o.price == null ? defaultPrice : String(o.price);
      o.on = o.on !== false;
      o.builtin = o.id === 'review' || o.id === 'extra-photo';
    });
    if (!d.optionRows[0].builtin) d.optionRows[0].builtin = true;
    if (!d.optionRows.some(function (o) { return o.id === 'extra-photo'; })) {
      d.optionRows.splice(1, 0, { id: 'extra-photo', title: 'Дополнительное фото', price: '4', on: false, builtin: true, videoName: '', duration: 0 });
    }
    d.duration = [24, 48, 72].indexOf(Number(d.duration)) !== -1 ? Number(d.duration) : 24;
    d.title = String(d.title || '').slice(0, 60);
    d.wear = canonicalWear(d.wear);
    d.scent = canonicalScent(d.scent);
    delete d.packaging;
    return d;
  }

  function publishCategoryById(id) {
    return PUBLISH_CATEGORY_OPTIONS.filter(function (c) { return c.id === id; })[0] || PUBLISH_CATEGORY_OPTIONS[2];
  }
  function publishCategorySublabel(d) {
    var cat = publishCategoryById(d && d.category);
    if (cat.id === 'other') return String((d && d.customCategory) || '').trim() || 'Другое';
    return cat.subcategory;
  }
  function publishWearById(id) {
    return PUBLISH_WEAR.filter(function (w) { return w.id === id; })[0] || PUBLISH_WEAR[0];
  }
  function publishScentById(id) {
    return PUBLISH_SCENTS.filter(function (s) { return s.id === id; })[0] || PUBLISH_SCENTS[0];
  }

  function publishPillGroup(action, items, value, name) {
    return '<div class="publish-pills">' + items.map(function (it) {
      var active = String(value) === String(it.id);
      return '<button type="button" class="publish-pill' + (active ? ' active' : '') + '" data-action="' + action + '" data-value="' + esc(it.id) + '"' + (name ? ' data-group="' + esc(name) + '"' : '') + '>' + esc(it.label) + '</button>';
    }).join('') + '</div>';
  }

  function publishMediaTileHtml(item, index) {
    var isVideo = item.type === 'video';
    var status = isVideo ? (item.status || 'ready') : 'ready';
    var poster = isVideo ? (item.poster || item.preview || '') : '';
    var statusHtml = '';
    if (isVideo && status === 'processing') {
      statusHtml = '<span class="publish-media-status">' + icon('clock', 11) + 'Видео обрабатывается…</span>';
    } else if (isVideo && status === 'error') {
      statusHtml = '<span class="publish-media-status is-error">' + icon('alert', 11) + 'Файл не загрузился</span><span class="publish-video-actions"><button type="button" data-action="publish-video-retry">Повторить</button><button type="button" class="primary" data-action="publish-video-skip">Без видео</button></span>';
    } else if (isVideo) {
      statusHtml = '<span class="publish-media-status is-ready">' + icon('checkCircle', 11) + 'Видео готово' + (item.compressed === false ? ' · оригинал' : '') + '</span>';
    }
    return '<div class="publish-media-tile' + (isVideo ? ' is-video' : '') + (isVideo && status === 'processing' ? ' is-processing' : '') + (publishDraftState.cover === index && !publishDraftState.coverVideo ? ' is-cover' : '') + '" draggable="true" data-publish-photo-index="' + index + '">' +
      (isVideo
        ? '<video src="' + esc(item.url || '') + '" poster="' + esc(poster) + '" muted playsinline preload="metadata"></video><span class="publish-media-play">' + icon('play', 15) + '</span>'
        : '<img src="' + esc(item.thumb || item.url) + '" alt="Фото ' + (index + 1) + '">') +
      ((publishDraftState.cover === index && !publishDraftState.coverVideo) || (isVideo && publishDraftState.coverVideo) ? '<span class="publish-media-cover">Обложка</span>' : '') +
      (!isVideo ? '<span class="publish-media-ok">' + icon('check', 10) + 'Фото загружено</span>' : '') +
      (isVideo ? '<span class="publish-media-duration">' + formatVideoDuration(item.duration) + '</span>' : '') +
      '<button type="button" class="publish-media-remove" data-action="' + (isVideo ? 'publish-video-clear' : 'publish-media-remove') + '"' + (!isVideo ? ' data-index="' + index + '"' : '') + ' aria-label="Удалить">' + icon('x', 11) + '</button>' +
      (!isVideo ? '<button type="button" class="publish-media-cover-btn" data-action="publish-set-cover" data-index="' + index + '">Сделать обложкой</button>' : '') +
      (isVideo && status === 'ready' ? '<button type="button" class="publish-media-cover-btn" data-action="publish-video-cover">' + (publishDraftState.coverVideo ? 'Вернуть фото' : 'Сделать обложкой') + '</button>' : '') +
      statusHtml +
    '</div>';
  }

  function formatVideoDuration(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    return Math.floor(sec / 60) + ':' + pad(sec % 60);
  }

  function publishMediaGridHtml() {
    var items = publishDraftState.photos || [];
    var tiles = items.map(publishMediaTileHtml).join('');
    if (publishVideo) {
      var videoTile = publishMediaTileHtml(Object.assign({ type: 'video' }, publishVideo), items.length);
      tiles = publishDraftState.coverVideo ? videoTile + tiles : tiles + videoTile;
    } else if (publishDraftState.videoName) {
      var lostTile = '<div class="publish-media-tile publish-video-lost"><span class="publish-video-lost-icon">' + icon('video', 22) + '</span><b>' + esc(publishDraftState.videoName) + '</b><small>Видео нужно добавить заново</small><button type="button" class="publish-media-remove" data-action="publish-video-clear" aria-label="Убрать">' + icon('x', 11) + '</button></div>';
      tiles = publishDraftState.coverVideo ? lostTile + tiles : tiles + lostTile;
    }
    if (items.length < 8 || !publishVideo) {
      var addTitle = items.length >= 8 ? 'Видео' : (items.length ? 'Ещё фото' : 'Добавить фото');
      var addSub = items.length >= 8 ? 'до 30 сек' : (publishVideo ? 'до 8 фото' : 'или видео');
      tiles += '<button type="button" class="publish-media-add-tile" data-action="publish-media-add">' + icon('plus', 18) + '<b>' + addTitle + '</b><span>' + addSub + '</span></button>';
    }
    return tiles;
  }

  function publishOptionRowsHtml() {
    var rows = publishDraftState.optionRows || [];
    return rows.map(function (o, i) {
      var isVideo = i === 0 || o.id === 'review';
      var isExtraPhoto = o.id === 'extra-photo';
      var tip = isExtraPhoto
        ? 'Покупатель сможет запросить дополнительное фото лота за указанную цену.'
        : 'Если продавец делает опцию доступной, покупатель вправе запросить прислать ему видео-обзор.';
      return '<div class="publish-option-row" data-option-index="' + i + '">' +
        '<span class="publish-option-icon">' + icon(isVideo ? 'video' : isExtraPhoto ? 'image' : 'diamond', 15) + '</span>' +
        '<div class="publish-option-title-wrap">' +
          '<input class="publish-option-title" data-publish-option-title="' + i + '" maxlength="30" value="' + esc(o.title) + '" aria-label="Название опции">' +
          ((isVideo || isExtraPhoto) ? '<button type="button" class="publish-option-info" data-action="publish-option-info" aria-label="Что значит эта опция">' + icon('info', 11) + '<span class="publish-option-tip">' + tip + '</span></button>' : '') +
        '</div>' +
        '<label class="publish-option-price"><span>$</span><input type="number" min="3" max="50" step="0.5" data-publish-option-price="' + i + '" value="' + esc(o.price) + '" aria-label="Цена опции"></label>' +
        '<label class="switch publish-option-switch"><input type="checkbox" data-publish-option-on="' + i + '" ' + (o.on ? 'checked' : '') + '><span class="switch-track"></span></label>' +
        ((i > 0 && !o.builtin) ? '<button type="button" class="publish-option-remove" data-action="publish-remove-option" data-index="' + i + '" aria-label="Удалить опцию">' + icon('x', 12) + '</button>' : '') +
      '</div>';
    }).join('');
  }

  function publishFillIndicatorsHtml() {
    var defs = [
      { key: 'title', icon: 'edit', label: 'Заголовок заполнен' },
      { key: 'description', icon: 'message', label: 'Описание заполнено' },
      { key: 'media', icon: 'image', label: 'Фото или видео загружено' },
      { key: 'price', icon: 'creditCard', label: 'Стоимость указана' }
    ];
    return '<div class="publish-fill-indicators" id="publishFillIndicators" aria-label="Заполненность объявления">' +
      defs.map(function (x) {
        return '<span class="publish-fill" data-publish-fill="' + x.key + '" title="' + esc(x.label) + '" aria-label="' + esc(x.label) + '">' + icon(x.icon, 12) + '</span>';
      }).join('') + '</div>';
  }

  function publishDraftNoteText() {
    var draft = state.publishDraft;
    if (!draft || !draft.savedAt) return 'Черновик сохраняется автоматически';
    var t = new Date(draft.savedAt);
    return 'Черновик сохранён в ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) + ' · восстанавливается автоматически';
  }

  function syncPublishDraftNote() {
    var note = $('#publishDraftNote');
    if (!note) return;
    var span = note.querySelector('span');
    if (span) span.textContent = publishDraftNoteText();
  }

  function syncPublishTotals() {
    var box = $('#publishTotals');
    if (box) box.outerHTML = publishTotalsHtml();
  }

  function savePublishDraftManually() {
    if (!publishDraftState) return;
    savePublishDraft(true);
    var d = publishDraftState;
    var empty = !String(d.title || '').trim() && !String(d.description || '').trim() && !(d.photos || []).length;
    syncPublishDraftNote();
    toast(empty ? 'Пустой черновик не сохранён' : 'Черновик сохранён', empty ? 'info' : 'success');
  }

  function publishPromoPanelHtml() {
    var d = publishDraftState;
    if (!d) return '';
    var premiumInfo = premiumLimitInfo(d.category);
    var editable = !editingPublishLotId;
    var costRub = promotionCostRub(d);
    return '<div class="publish-promo-panel" id="publishPromoPanel">' +
      '<div class="publish-promo-title">' + icon('sparkles', 14) + 'Продвижение лота</div>' +
      '<div class="publish-promo-note">Необязательно. Оплата картой или через СБП на следующем шаге, без автопродления. Premium не меняет место в общей выдаче.</div>' +
      '<div class="publish-promo-list">' +
        '<button type="button" class="publish-promo-option' + (d.premium ? ' is-active' : '') + (!editable || !premiumInfo.available ? ' is-disabled' : '') + '" data-action="publish-promo-premium"' + (!editable || !premiumInfo.available ? ' disabled' : '') + '>' +
          '<span class="publish-promo-check">' + icon('check', 10, '', 2.6) + '</span>' +
          '<span class="publish-promo-copy"><strong>Premium-карточка</strong><span>' + (editable ? (premiumInfo.available ? 'Аккуратный премиальный стиль, шиммер и бейдж Premium. Лимит: 1 лот на продавца и не более 10% активных лотов категории.' : premiumInfo.reason) : 'Доступно при публикации нового лота') + '</span></span>' +
          '<span class="publish-promo-price">' + PREMIUM_PRICE_RUB + ' ₽<small> / ' + PREMIUM_DAYS + ' дней</small></span>' +
        '</button>' +
        '<button type="button" class="publish-promo-option' + (d.pin === '12' ? ' is-active' : '') + (!editable ? ' is-disabled' : '') + '" data-action="publish-promo-pin" data-pin="12"' + (!editable ? ' disabled' : '') + '>' +
          '<span class="publish-promo-check">' + icon('check', 10, '', 2.6) + '</span>' +
          '<span class="publish-promo-copy"><strong>Закрепить в каталоге · 12 ч</strong><span>Выше бесплатных лотов только в этой категории и в поиске. Среди платных — ротация.</span></span>' +
          '<span class="publish-promo-price">' + PIN_PRICES_RUB['12'] + ' ₽</span>' +
        '</button>' +
        '<button type="button" class="publish-promo-option' + (d.pin === '24' ? ' is-active' : '') + (!editable ? ' is-disabled' : '') + '" data-action="publish-promo-pin" data-pin="24"' + (!editable ? ' disabled' : '') + '>' +
          '<span class="publish-promo-check">' + icon('check', 10, '', 2.6) + '</span>' +
          '<span class="publish-promo-copy"><strong>Закрепить в каталоге · 24 ч</strong><span>Тот же приоритет на сутки, с меткой «Продвигается» и таймером после одобрения.</span></span>' +
          '<span class="publish-promo-price">' + PIN_PRICES_RUB['24'] + ' ₽</span>' +
        '</button>' +
      '</div>' +
      '<div class="publish-promo-total">' +
        '<span>К оплате за продвижение</span>' +
        '<strong>' + (costRub ? costRub + ' ₽' : '0 ₽') + '</strong>' +
        '<small>картой или через СБП</small>' +
      '</div>' +
      '<div class="publish-promo-pay-note">Оплата через НОШЕНО · карта или СБП · без автопродления</div>' +
    '</div>';
  }

  function openPromotionPaymentOverlay(amountRub, callback) {
    var host = document.querySelector('.modal.publish-modal');
    if (!host) return;
    var old = host.querySelector('.publish-payment-overlay');
    if (old) old.remove();
    var d = publishDraftState || {};
    var summary = [];
    if (d.premium) summary.push('Premium-карточка');
    if (d.pin) summary.push('Закрепление · ' + d.pin + ' ч');
    pendingPromotionPayment = { amountRub: amountRub, callback: callback || null };
    var overlay = document.createElement('div');
    overlay.className = 'publish-payment-overlay';
    overlay.innerHTML = '<div class="publish-payment-card" role="dialog" aria-modal="true" aria-label="Оплата продвижения">' +
      '<div class="publish-payment-head">' +
        '<div><span class="publish-payment-kicker">Продвижение лота</span><h3>Оплата продвижения</h3></div>' +
        '<button type="button" class="publish-payment-close" data-action="promo-pay-cancel" aria-label="Отменить оплату">' + icon('x', 17) + '</button>' +
      '</div>' +
      '<div class="publish-payment-body">' +
        '<div class="publish-payment-summary"><span>' + esc(summary.join(' · ') || 'Продвижение') + '</span><strong>' + rubles(amountRub) + '</strong></div>' +
        '<div class="publish-payment-label">Способ оплаты</div>' +
        '<div class="publish-payment-methods">' +
          '<button type="button" class="publish-payment-method is-active" data-action="promo-pay-method" data-method="sbp"><span>СБП</span><small>По QR-коду</small></button>' +
          '<button type="button" class="publish-payment-method" data-action="promo-pay-method" data-method="card"><span>Банковская карта</span><small>МИР, Visa, Mastercard</small></button>' +
        '</div>' +
        '<div class="publish-payment-note">' + icon('lock', 13) + '<span>Платёж проходит через НОШЕНО. Автопродления нет.</span></div>' +
      '</div>' +
      '<div class="publish-payment-foot">' +
        '<button type="button" class="btn btn-secondary" data-action="promo-pay-cancel">Отмена</button>' +
        '<button type="button" class="btn btn-primary" data-action="promo-pay-confirm">Оплатить ' + rubles(amountRub) + '</button>' +
      '</div>' +
    '</div>';
    host.appendChild(overlay);
    var focusTarget = overlay.querySelector('[data-action="promo-pay-confirm"]');
    if (focusTarget) setTimeout(function () { try { focusTarget.focus({ preventScroll: true }); } catch (e) {} }, 40);
  }

  function refreshPublishPromoPanel() {
    var box = $('#publishPromoPanel');
    var scroller = document.querySelector('.publish-side-scroll');
    var keepScroll = scroller ? scroller.scrollTop : 0;
    if (box) box.outerHTML = publishPromoPanelHtml();
    if (scroller) scroller.scrollTop = keepScroll;
    syncPublishTotals();
    syncPublishCompletion();
    updatePublishInlinePreview();
    syncPublishSubmitState();
  }

  function publishServicesCostRub(d) {
    if (!d || !Array.isArray(d.optionRows)) return 0;
    var sumUsd = d.optionRows.reduce(function (acc, o) {
      if (!o || !o.on) return acc;
      return acc + (Number(o.price) || 0);
    }, 0);
    return Math.round(sumUsd * RUB_RATE);
  }

  function publishTotalsHtml() {
    var d = publishDraftState || {};
    var services = publishServicesCostRub(d);
    var promo = promotionCostRub(d);
    var total = services + promo;
    return '<div class="publish-totals" id="publishTotals">' +
      '<div class="publish-totals-head">' + icon('creditCard', 14) + 'Стоимость размещения</div>' +
      '<div class="publish-totals-row"><span>Платные опции лота</span><b>' + rubles(services) + '</b></div>' +
      '<div class="publish-totals-row"><span>Продвижение' + (promo ? ' · ' + (d.premium ? 'Premium' : '') + (d.premium && d.pin ? ' + ' : '') + (d.pin ? 'закрепление ' + d.pin + ' ч' : '') : '') + '</span><b>' + rubles(promo) + '</b></div>' +
      '<div class="publish-totals-total"><span>К оплате</span><strong>' + rubles(total) + '</strong></div>' +
      '<div class="publish-totals-note">' + (total
        ? 'Оплата картой или через СБП после публикации. Сама публикация бесплатна.'
        : 'Публикация бесплатна. Платные опции и продвижение выключены.') + '</div>' +
    '</div>';
  }

  function publishCompletionInfo() {
    var d = publishDraftState || {};
    var checks = [
      String(d.title || '').trim().length >= 10,
      String(d.description || '').trim().length >= 20,
      (d.photos || []).length > 0 || !!publishVideo,
      Number(d.mode === 'auction' ? d.startBid : d.price) > 0,
      !!d.category,
      !!d.delivery,
      !!d.rules
    ];
    var done = checks.filter(Boolean).length;
    return { done: done, total: checks.length, percent: Math.round(done / checks.length * 100) };
  }

  function publishCompletionHtml() {
    var info = publishCompletionInfo();
    return '<div class="publish-completion">' +
      '<div class="publish-completion-bar"><i style="width:' + info.percent + '%"></i></div>' +
      '<span class="publish-completion-text">' + info.percent + '% · ' + info.done + ' из ' + info.total + ' шагов</span>' +
    '</div>';
  }

  function syncPublishCompletion() {
    var host = $('#publishHeadMeta');
    if (host) host.innerHTML = publishCompletionHtml();
  }

  function publishFormHtml(draft) {
    var d = draft;
    var cat = publishCategoryById(d.category);
    var isAuction = d.mode === 'auction';
    var titleCount = String(d.title || '').length;
    var descCount = String(d.description || '').length;
    var priceValue = isAuction ? d.startBid : d.price;
    var priceIsReal = isFinite(priceValue) && priceValue > 0;
    var usdValue = priceIsReal ? usd(Number(priceValue)) : '';
    var priceRubField = usdtToRubField(d.price);
    var startRubField = usdtToRubField(d.startBid);
    var buyoutRubField = usdtToRubField(d.buyout);
    var payoutBaseRub = Number(isAuction ? startRubField : priceRubField) || 0;
    var payoutValue = payoutBaseRub ? rubles(payoutBaseRub * (1 - PLATFORM_FEE)) : '0 ₽';
    var maxRubField = MAX_LOT_PRICE_RUB;

    var sectionFormat = '<section class="publish-section">' +
      '<div class="publish-section-head"><span class="publish-step">1</span><div><h3>Формат продажи</h3><p>Обычная продажа или аукцион с таймером.</p></div></div>' +
      '<div class="publish-mode">' +
        '<button type="button" class="publish-mode-btn' + (!isAuction ? ' active' : '') + '" data-action="publish-mode" data-mode="fixed">' + icon('bolt', 15) + 'Обычная продажа</button>' +
        '<button type="button" class="publish-mode-btn' + (isAuction ? ' active' : '') + '" data-action="publish-mode" data-mode="auction">' + icon('gavel', 15) + 'Аукцион</button>' +
      '</div>' +
    '</section>';

    var sectionTitle = '<section class="publish-section">' +
      '<div class="publish-section-head"><span class="publish-step">2</span><div><h3>Заголовок</h3><p>От 10 до 60 символов — этого хватает для карточки ленты.</p></div></div>' +
      '<div class="publish-input-wrap"><input id="publishTitle" name="title" maxlength="60" value="' + esc(d.title) + '" placeholder="Черное кружево, носила 1–2 дня" autocomplete="off"><span class="publish-counter" id="publishTitleCount">' + titleCount + '/60</span></div>' +
    '</section>';

    var sectionDescription = '<section class="publish-section">' +
      '<div class="publish-section-head"><span class="publish-step">3</span><div><h3>Описание</h3><p>Расскажите о вещи, носке и аромате. Без контактов и ссылок.</p></div></div>' +
      '<div class="publish-editor">' +
        '<div class="publish-toolbar"><button type="button" data-action="publish-format" data-format="bold" title="Жирный"><b>B</b></button><button type="button" data-action="publish-format" data-format="italic" title="Курсив"><i>К</i></button><button type="button" data-action="publish-format" data-format="underline" title="Подчеркнутый"><u>U</u></button></div>' +
        '<div class="publish-editor-area" id="publishDesc" contenteditable="true" data-placeholder="Расскажите о товаре: состояние, носка, аромат" data-publish-desc>' + (d.descriptionHtml ? sanitizeRichTextHtml(d.descriptionHtml) : esc(d.description).replace(/\n/g, '<br>')) + '</div>' +
        '<input type="hidden" name="description" id="publishDescription" value="' + esc(d.description) + '">' +
        '<span class="publish-counter publish-desc-counter" id="publishDescCount">' + descCount + '/1500</span>' +
      '</div>' +
      '<div class="publish-inline-error" id="publishDlpError">' + icon('alert', 13) + '<span>Упоминание контактов запрещено. Убери @ник, ссылки и телефоны.</span></div>' +
    '</section>';

    var sectionPrice = '<section class="publish-section publish-price-section">' +
      '<div class="publish-section-head"><span class="publish-step">4</span><div><h3>Цена и доход</h3><p>Цена лота от ' + rubles(MIN_LOT_PRICE_RUB) + ' до ' + rubles(MAX_LOT_PRICE_RUB) + '.</p></div></div>' +
      '<div id="publishFixedPrice" class="publish-price-block publish-price-fixed' + (isAuction ? ' is-collapsed' : ' is-open') + '">' +
        '<label class="publish-label" for="publishPrice">Стоимость</label>' +
        '<div class="publish-price-input"><span>₽</span><input id="publishPrice" name="price" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="7" value="' + esc(priceRubField) + '" placeholder="0 ₽"><em>RUB</em></div>' +
      '</div>' +
      '<div id="publishAuctionPrice" class="publish-price-block publish-price-auction' + (!isAuction ? ' is-collapsed' : ' is-open') + '">' +
        '<label class="publish-label publish-label-info" for="publishStartBid">Стартовая ставка<span class="publish-info" tabindex="0" aria-label="Что такое стартовая ставка">' + icon('info', 11) + '<span class="publish-info-tip">Ставка, с которой начинается аукцион. Покупатели повышают её до блиц-цены или до конца таймера.</span></span></label><div class="publish-price-input"><span>₽</span><input id="publishStartBid" name="startBid" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="7" value="' + esc(startRubField) + '" placeholder="0 ₽"><em>RUB</em></div>' +
        '<label class="publish-label publish-label-info" for="publishBuyout">Блиц-цена выкупа<span class="publish-info" tabindex="0" aria-label="Что такое блиц-цена">' + icon('info', 11) + '<span class="publish-info-tip">Цена, по которой покупатель может сразу забрать лот, не дожидаясь окончания аукциона.</span></span></label><div class="publish-price-input"><span>₽</span><input id="publishBuyout" name="buyout" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="7" value="' + esc(buyoutRubField) + '" placeholder="0 ₽"><em>RUB</em></div>' +
        '<div class="publish-label">Длительность</div>' + publishPillGroup('publish-duration', PUBLISH_AUCTION_DURATIONS.map(function (h) { return { id: h, label: h + ' ч' }; }), d.duration) +
      '</div>' +
      '<div class="publish-convert' + (priceIsReal ? ' is-visible' : '') + '"><span>≈ <b id="publishUsd">' + usdValue + '</b> · курс ' + RUB_RATE + ' ₽</span></div>' +
      '<div class="publish-calc"><span>Комиссия сервиса ' + Math.round(PLATFORM_FEE * 100) + '%</span><strong>Ты получишь <b id="publishPayout">' + payoutValue + '</b></strong></div>' +
      '<div class="publish-inline-error" id="publishPriceError"></div>' +
    '</section>';

    var sectionParams = '<section class="publish-section">' +
      '<div class="publish-section-head"><span class="publish-step">5</span><div><h3>Параметры</h3><p>Без них лот не найдут в фильтрах.</p></div></div>' +
      '<div id="publishCategory"><div class="publish-label">Категория</div>' + publishPillGroup('publish-category', PUBLISH_CATEGORY_OPTIONS.map(function (c) { return { id: c.id, label: c.label }; }), d.category) + '</div>' +
      '<div class="publish-category-note is-visible" id="publishCategoryNote">' + icon('info', 12) + '<span>Аксессуары к белью: пояса для чулок, подвязки, съёмные бретели.</span></div>' +
      '<div class="publish-custom-category' + (cat.id === 'other' ? ' is-open' : '') + '" id="publishCustomCategoryGroup" aria-hidden="' + (cat.id === 'other' ? 'false' : 'true') + '">' +
        '<label class="publish-label" for="publishCustomCategory">Что именно продаёте?</label>' +
        '<div class="publish-input-wrap"><input id="publishCustomCategory" name="customCategory" maxlength="40" value="' + esc(d.customCategory || '') + '" placeholder="Например, пояс для чулок" autocomplete="off"><span class="publish-counter" id="publishCustomCategoryCount">' + String(d.customCategory || '').length + '/40</span></div>' +
        '<div class="publish-custom-hint">До 40 символов. Покупатели увидят это в карточке и фильтрах.</div>' +
      '</div>' +
      '<div id="publishSizeGroup" class="' + (cat.id === 'other' ? 'hidden' : '') + '"><div class="publish-label">Размер</div>' + publishPillGroup('publish-size', PUBLISH_SIZES.map(function (x) { return { id: x, label: x }; }), d.size) + '</div>' +
      '<div id="publishFootGroup" class="' + (cat.id === 'stockings' || cat.id === 'socks' ? '' : 'hidden') + '"><div class="publish-label">Размер ноги</div>' + publishPillGroup('publish-foot-size', PUBLISH_FOOT_SIZES.map(function (x) { return { id: x, label: x }; }), d.footSize) + '</div>' +
      '<div id="publishWearGroup"><div class="publish-label">Срок носки</div>' + publishPillGroup('publish-wear', PUBLISH_WEAR, d.wear) + '</div>' +
      '<div id="publishScentGroup"><div class="publish-label">Аромат</div>' + publishPillGroup('publish-scent', PUBLISH_SCENTS, d.scent) + '</div>' +
    '</section>';

    var sectionMedia = '<section class="publish-section" id="publishMediaSection">' +
      '<div class="publish-section-head"><span class="publish-step">6</span><div><h3>Фото и видео</h3><p>Минимум одно фото. Первое станет обложкой.</p></div></div>' +
      '<input type="file" id="publishMediaInput" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,video/mp4,video/quicktime,video/x-m4v,video/webm" multiple class="hidden">' +
      '<div class="publish-media-grid" id="publishMediaGrid">' + publishMediaGridHtml() + '</div>' +
      '<div class="publish-media-note">' + icon('checkCircle', 14) + '<span>До 8 фото (JPG, PNG, WebP, HEIC/HEIF, каждое до 20 МБ) и одно видео до 30 сек / 100 МБ. Длинная сторона фото уменьшается до 1600 px, видео — до 720p; геолокация и EXIF стираются.</span></div>' +
    '</section>';

    var sectionOptions = '<section class="publish-section publish-options-section" id="publishOptionsSection">' +
      '<div class="publish-section-head"><span class="publish-step">7</span><div><h3>Платные опции</h3><p>Допродажи, которые покупатель увидит в карточке.</p></div><button type="button" class="publish-options-toggle" id="publishOptionsToggle" data-action="publish-toggle-options" aria-expanded="false">Показать' + icon('chevronDown', 13) + '</button></div>' +
      '<div class="publish-options-body" id="publishOptionsBody">' +
        '<div class="publish-options" id="publishOptions">' + publishOptionRowsHtml() + '</div>' +
        '<button type="button" class="publish-add-option" data-action="publish-add-option" ' + ((d.optionRows || []).length >= 5 ? 'disabled' : '') + '>' + icon('plus', 14) + 'Добавить свою опцию</button>' +
        '<div class="publish-hint">До 5 платных опций.</div>' +
      '</div>' +
    '</section>';

    var sectionReady = '<section class="publish-section">' +
      '<div class="publish-section-head"><span class="publish-step">8</span><div><h3>Готовность</h3><p>Покупатель увидит срок отправки.</p></div></div>' +
      '<div class="publish-delivery" id="publishDeliveryGroup">' + PUBLISH_DELIVERY.map(function (x) {
        return '<label class="publish-radio' + (d.delivery === x.id ? ' active' : '') + '"><input type="radio" name="delivery" value="' + x.id + '" ' + (d.delivery === x.id ? 'checked' : '') + '><span class="publish-radio-dot"></span><span>' + esc(x.label) + '</span></label>';
      }).join('') + '</div>' +
    '</section>';

    var rules = '<section class="publish-rules">' +
      '<div class="publish-rules-title">' + icon('lock', 17) + 'Правила публикации</div>' +
      '<ul><li>Запрещены обнаженные половые органы в фото и видео.</li><li>Запрещен призыв в другие соцсети и мессенджеры.</li><li>При нарушении опция публикации блокируется.</li></ul>' +
      '<label class="publish-check publish-rules-check" id="publishRulesCheck"><input type="checkbox" name="rules" ' + (d.rules ? 'checked' : '') + '><span class="publish-check-box">' + icon('check', 10, '', 3) + '</span><span>Подтверждаю, что медиа и текст соответствуют правилам.</span></label>' +
    '</section>';

    var preview = '<section class="publish-inline-preview" id="publishInlinePreview">' +
      '<div class="publish-inline-head"><span>' + icon('eye', 13) + 'Предпросмотр</span>' +
        '<span class="publish-inline-head-actions">' +
          '<button type="button" class="publish-inline-peek' + (publishPreviewPeek ? ' is-active' : '') + '" data-action="publish-premium-peek" title="Как выглядит карточка с Premium">' + icon('sparkles', 12) + 'Premium-вид</button>' +
          '<button type="button" class="publish-inline-toggle" data-action="publish-inline-toggle" aria-expanded="true" aria-label="Свернуть предпросмотр">' + icon('minus', 14) + '</button>' +
        '</span>' +
      '</div>' +
      '<div class="publish-inline-body" id="publishInlinePreviewBody"></div>' +
    '</section>';

    return '<div class="publish-shell">' +
      '<header class="publish-head">' +
        '<div class="publish-head-main">' +
          '<div class="publish-kicker">Продать вещь<span> · черновик</span></div>' +
          '<h2>Новое объявление</h2>' +
          '<div class="publish-head-sub">Предпросмотр обновляется сразу — карточку можно проверить до публикации.</div>' +
          '<div class="publish-head-meta" id="publishHeadMeta">' + publishCompletionHtml() + '</div>' +
        '</div>' +
        '<button type="button" class="publish-close" data-action="close-publish" aria-label="Закрыть">' + icon('x', 19) + '</button>' +
      '</header>' +
      '<form class="publish-form" data-form="publish-lot" novalidate>' +
        '<div class="publish-body">' +
          '<div class="publish-main">' +
            sectionFormat + sectionTitle + sectionDescription + sectionPrice + sectionParams + sectionMedia + sectionOptions + sectionReady + rules +
          '</div>' +
          '<aside class="publish-side">' +
            '<div class="publish-side-scroll">' + preview + publishPromoPanelHtml() + '</div>' +
            '<div class="publish-side-total">' + publishTotalsHtml() + '</div>' +
          '</aside>' +
        '</div>' +
        '<footer class="publish-foot">' +
          '<div class="publish-inline-error publish-foot-error" id="publishFormError"></div>' +
          '<div class="publish-foot-status">' +
            '<div class="publish-foot-note" id="publishDraftNote">' + icon('checkCircle', 12) + '<span>' + publishDraftNoteText() + '</span></div>' +
            publishFillIndicatorsHtml() +
          '</div>' +
          '<div class="publish-foot-actions">' +
            '<button type="button" class="publish-preview-jump" data-action="publish-preview-jump" title="Показать предпросмотр" aria-label="Показать предпросмотр">' + icon('eye', 16) + '</button>' +
            '<button type="button" class="publish-draft-btn" data-action="save-publish-draft" title="Сохранить черновик и вернуться позже">' + icon('clock', 14) + 'Сохранить черновик</button>' +
            '<button type="submit" class="publish-submit" id="publishSubmit">Опубликовать ' + icon('send', 15) + '</button>' +
          '</div>' +
        '</footer>' +
      '</form>' +
    '</div>';
  }
  function lockPublishModalHeight() {
    var modal = document.querySelector('.modal.publish-modal');
    if (!modal) return;
    var height = Math.round(modal.offsetHeight || modal.getBoundingClientRect().height);
    if (!height) return;
    modal.style.height = height + 'px';
    modal.style.maxHeight = height + 'px';
  }

  function openPublishModal(editId, keepVideo) {
    if (guardAuth({ type: 'publish', href: location.hash || '#/catalog' }, AUTH_GATE_COPY.sell)) return;
    /* Every publish entry point goes through the document check first. */
    if (verificationStatus() !== 'approved') {
      var gateStatus = verificationStatus();
      closeAllModals();
      if (location.hash === '#/sell') {
        render();
        var gateRoot = $('#viewRoot');
        if (gateRoot) {
          gateRoot.classList.remove('route-enter');
          void gateRoot.offsetWidth;
          gateRoot.classList.add('route-enter');
        }
      } else {
        navigateTo('#/sell');
      }
      if (gateStatus === 'none') toast('Подтвердите документы, чтобы размещать лоты', 'info');
      return;
    }
    var publishRestriction = moderationRestriction('publications') || moderationRestriction('seller_status');
    if (publishRestriction) {
      closeAllModals();
      toast(restrictionToastText(publishRestriction), 'error');
      navigateTo('#/profile');
      return;
    }
    if (!keepVideo) editingPublishLotId = editId || null;
    if (!keepVideo && !editId && state.publishDraft && state.publishDraft.editingId) state.publishDraft = null;
    var restored = !!state.publishDraft;
    var draftSnapshot = state.publishDraft || null;
    publishDraftState = normalizePublishDraft(draftSnapshot || defaultPublishDraft());
    publishPreviewWished = false;
    publishPromoPaid = false;
    pendingPromotionPayment = null;
    if (!keepVideo && !restored) publishVideo = null;
    openModal(publishFormHtml(publishDraftState), { className: 'publish-modal', noFocus: true });
    lockPublishModalHeight();
    var publishModalNode = document.querySelector('.modal.publish-modal');
    if (publishModalNode) {
      publishModalNode.addEventListener('scroll', function () {
        /* The shell must never scroll. Focused rules/delivery controls used to
           move the whole window up and leave a blank white card. */
        if (this.scrollTop) this.scrollTop = 0;
      });
    }
    startPublishAutosave();
    updatePublishCounter();
    updatePublishPricing();
    updatePublishInlinePreview();
    syncPublishSubmitState();
    if (restored) toast(editingPublishLotId ? 'Редактирование лота' : 'Черновик восстановлен', 'info');
  }

  function closePublishModal() {
    savePublishDraft(true);
    var backdrop = document.querySelector('#modalRoot .modal-backdrop');
    if (!backdrop) {
      closeModal();
      toast('Черновик сохранён', 'info');
      return;
    }
    backdrop.classList.add('publish-closing');
    setTimeout(function () {
      closeAllModals();
      toast('Черновик сохранён', 'info');
    }, 180);
  }

  function startPublishAutosave() {
    if (publishDraftTimer) clearInterval(publishDraftTimer);
    publishDraftTimer = setInterval(function () {
      if (!document.querySelector('.publish-modal')) return;
      savePublishDraft(false);
    }, 1000);
  }

  function stopPublishAutosave() {
    if (publishDraftTimer) { clearInterval(publishDraftTimer); publishDraftTimer = null; }
  }

  function collectPublishForm() {
    var form = document.querySelector('form[data-form="publish-lot"]');
    if (!form || !publishDraftState) return publishDraftState;
    var d = publishDraftState;
    var get = function (name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.value : ''; };
    d.title = String(get('title') || '').slice(0, 60);
    var descEl = $('#publishDesc');
    d.description = descEl ? String(descEl.innerText || descEl.textContent || '').replace(/\u00a0/g, ' ').trim() : d.description;
    d.descriptionHtml = descEl ? sanitizeRichTextHtml(descEl.innerHTML) : (d.descriptionHtml || '');
    var priceFieldValue = String(get('price') || '').trim();
    d.price = priceFieldValue === '' ? '' : String(rubFieldToUsdt(priceFieldValue));
    d.startBid = String(rubFieldToUsdt(get('startBid')) || '');
    d.buyout = String(rubFieldToUsdt(get('buyout')) || '');
    var customEl = form.querySelector('[name="customCategory"]');
    if (customEl) d.customCategory = String(customEl.value || '').slice(0, 40);
    var delivery = form.querySelector('[name="delivery"]:checked');
    if (delivery) d.delivery = delivery.value;
    var packaging = form.querySelector('[name="packaging"]');
    if (packaging) { d.packaging = !!packaging.checked; state.user.packaging = d.packaging; }
    var rules = form.querySelector('[name="rules"]');
    if (rules) d.rules = !!rules.checked;
    return d;
  }

  function savePublishDraft(force) {
    if (!publishDraftState) return;
    collectPublishForm();
    var snapshot = Object.assign({}, publishDraftState, {
      photos: (publishDraftState.photos || []).slice(0, 8),
      videoName: publishVideo ? publishVideo.name : (publishDraftState.videoName || ''),
      videoDuration: publishVideo ? publishVideo.duration : (publishDraftState.videoDuration || 0),
      editingId: editingPublishLotId || '',
      savedAt: Date.now()
    });
    delete snapshot.optionUrls;
    state.publishDraft = snapshot;
    try {
      saveState();
    } catch (e) {
      /* Quota can be tight with photos; the text draft still survives in memory. */
    }
  }

  function markPublishLimit(counter, count, limit) {
    if (!counter) return;
    var atLimit = count >= (limit || 500);
    if (atLimit) {
      if (!counter.classList.contains('is-limit')) {
        counter.classList.remove('is-limit');
        void counter.offsetWidth;
        counter.classList.add('is-limit');
      }
    } else {
      counter.classList.remove('is-limit');
    }
  }

  function updatePublishFillIndicators() {
    var box = $('#publishFillIndicators');
    if (!box || !publishDraftState) return;
    var d = publishDraftState;
    var descEl = $('#publishDesc');
    var desc = descEl ? String(descEl.innerText || descEl.textContent || '').trim() : String(d.description || '').trim();
    var price = d.mode === 'auction' ? d.startBid : d.price;
    var filled = {
      title: !!String(d.title || '').trim(),
      description: !!desc,
      media: !!((d.photos || []).length || publishVideo || d.videoName),
      price: Number(price) > 0
    };
    Object.keys(filled).forEach(function (key) {
      var el = box.querySelector('[data-publish-fill="' + key + '"]');
      if (el) el.classList.toggle('is-filled', !!filled[key]);
    });
  }

  function syncPublishDescPlaceholder() {
    var desc = $('#publishDesc');
    if (!desc) return;
    var empty = !String(desc.innerText || desc.textContent || '').replace(/\u200b/g, '').trim();
    desc.classList.toggle('is-empty', empty);
  }

  function updatePublishCounter() {
    var title = $('#publishTitle');
    var titleCount = $('#publishTitleCount');
    var titleLength = title ? String(title.value || '').length : 0;
    if (titleCount) {
      titleCount.textContent = titleLength + '/60';
      markPublishLimit(titleCount, titleLength, 60);
    }
    var desc = $('#publishDesc');
    syncPublishDescPlaceholder();
    var descCount = $('#publishDescCount');
    var descLength = desc ? String(desc.innerText || '').length : 0;
    if (descCount) {
      descCount.textContent = descLength + '/1500';
      markPublishLimit(descCount, descLength, 1500);
    }
    updatePublishFillIndicators();
    syncPublishSubmitState();
  }

  function updatePublishPricing() {
    if (!publishDraftState) return;
    var form = document.querySelector('form[data-form="publish-lot"]');
    if (!form) return;
    var auction = publishDraftState.mode === 'auction';
    var raw = auction ? form.querySelector('[name="startBid"]').value : form.querySelector('[name="price"]').value;
    var rubAmount = Number(String(raw || '').replace(/[^0-9]/g, ''));
    var val = isFinite(rubAmount) && rubAmount > 0 ? round2(rubAmount / RUB_RATE) : 0;
    var usdEl = $('#publishUsd');
    var payoutEl = $('#publishPayout');
    var real = isFinite(val) && val > 0;
    if (usdEl) usdEl.textContent = real ? usd(val) : '';
    var convert = document.querySelector('.publish-convert');
    if (convert) convert.classList.toggle('is-visible', real);
    var section = document.querySelector('.publish-price-section');
    if (section) section.classList.toggle('has-real-price', real);
    if (payoutEl) payoutEl.textContent = real ? rubles(rubAmount * (1 - PLATFORM_FEE)) : '0 ₽';
    validatePublishPriceRange();
    updatePublishFillIndicators();
  }

  function setPublishPriceFieldInvalid(input, invalid) {
    if (!input) return;
    var wrap = input.closest ? input.closest('.publish-price-input') : null;
    if (wrap) wrap.classList.toggle('is-invalid', !!invalid);
    input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
  }

  function validatePublishPriceRange() {
    var auction = !!(publishDraftState && publishDraftState.mode === 'auction');
    var priceInput = $('#publishPrice');
    var startInput = $('#publishStartBid');
    var buyoutInput = $('#publishBuyout');
    var message = '';
    var priceText = priceInput ? String(priceInput.value || '').replace(/[^0-9]/g, '') : '';
    var startText = startInput ? String(startInput.value || '').replace(/[^0-9]/g, '') : '';
    var buyoutText = buyoutInput ? String(buyoutInput.value || '').replace(/[^0-9]/g, '') : '';
    var priceValue = priceText ? Number(priceText) : 0;
    var startValue = startText ? Number(startText) : 0;
    var buyoutValue = buyoutText ? Number(buyoutText) : 0;
    var priceInvalid = !auction && !!priceText && (priceValue < MIN_LOT_PRICE_RUB || priceValue > MAX_LOT_PRICE_RUB);
    var startInvalid = auction && !!startText && (startValue < MIN_LOT_PRICE_RUB || startValue > MAX_LOT_PRICE_RUB);
    var buyoutInvalid = auction && !!buyoutText && (buyoutValue < MIN_LOT_PRICE_RUB || buyoutValue > MAX_LOT_PRICE_RUB || (startValue > 0 && buyoutValue < startValue));
    if (!auction) setPublishPriceFieldInvalid(priceInput, priceInvalid);
    setPublishPriceFieldInvalid(startInput, startInvalid);
    setPublishPriceFieldInvalid(buyoutInput, buyoutInvalid);
    if (priceInvalid || startInvalid) message = 'Цена лота — от ' + rubles(MIN_LOT_PRICE_RUB) + ' до ' + rubles(MAX_LOT_PRICE_RUB);
    else if (buyoutInvalid) message = 'Блиц-цена должна быть не ниже стартовой и не выше ' + rubles(MAX_LOT_PRICE_RUB);
    var box = $('#publishPriceError');
    if (box) {
      box.innerHTML = message ? icon('alert', 13) + '<span>' + esc(message) + '</span>' : '';
      box.classList.toggle('show', !!message);
    }
    return !message;
  }

  function flashPublishFunds() {
    var el = $('#publishFundsError');
    if (!el) return;
    el.classList.remove('is-show');
    void el.offsetWidth;
    el.classList.add('is-show');
    setTimeout(function () { el.classList.remove('is-show'); }, 2850);
  }

  function checkPublishContactLive() {
    if (!publishDraftState) return false;
    var title = String((($('#publishTitle') || {}).value) || '');
    var descEl = $('#publishDesc');
    var desc = descEl ? String(descEl.innerText || '') : '';
    var bad = DLP_REGEX.test(title + ' ' + desc);
    var edge = document.querySelector('.publish-editor');
    if (edge) edge.classList.toggle('is-error', bad);
    var box = $('#publishDlpError');
    if (box) box.classList.toggle('show', bad);
    return bad;
  }

  function setPublishMode(mode) {
    if (!publishDraftState) return;
    publishDraftState.mode = mode === 'auction' ? 'auction' : 'fixed';
    var fixed = $('#publishFixedPrice');
    var auction = $('#publishAuctionPrice');
    if (fixed) { fixed.classList.toggle('is-collapsed', publishDraftState.mode === 'auction'); fixed.classList.toggle('is-open', publishDraftState.mode !== 'auction'); }
    if (auction) { auction.classList.toggle('is-collapsed', publishDraftState.mode !== 'auction'); auction.classList.toggle('is-open', publishDraftState.mode === 'auction'); }
    $$('.publish-mode-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mode') === publishDraftState.mode); });
    updatePublishPricing();
    updatePublishInlinePreview();
    syncPublishSubmitState();
    savePublishDraft(false);
  }

  function refreshPublishMedia() {
    var grid = $('#publishMediaGrid');
    if (grid) grid.innerHTML = publishMediaGridHtml();
    updatePublishInlinePreview();
    updatePublishFillIndicators();
    syncPublishSubmitState();
  }

  function reorderPublishPhotos(from, to) {
    if (!publishDraftState) return;
    var photos = publishDraftState.photos || [];
    if (from == null || to == null || from === to || from < 0 || from >= photos.length || to < 0 || to >= photos.length) return;
    var moved = photos.splice(from, 1)[0];
    photos.splice(to, 0, moved);
    if (publishDraftState.cover === from) publishDraftState.cover = to;
    else if (from < publishDraftState.cover && to >= publishDraftState.cover) publishDraftState.cover--;
    else if (from > publishDraftState.cover && to <= publishDraftState.cover) publishDraftState.cover++;
    refreshPublishMedia();
    savePublishDraft(false);
  }

  function refreshPublishOptions() {
    var box = $('#publishOptions');
    if (box) box.innerHTML = publishOptionRowsHtml();
    var add = $('[data-action="publish-add-option"]');
    if (add) add.disabled = (publishDraftState.optionRows || []).length >= 5;
    updatePublishInlinePreview();
    syncPublishSubmitState();
    savePublishDraft(false);
  }

  function refreshPublishCategory() {
    var cat = publishCategoryById(publishDraftState.category);
    var size = $('#publishSizeGroup');
    var hideSize = cat.id === 'other';
    if (size) size.classList.toggle('hidden', hideSize);
    var foot = $('#publishFootGroup');
    if (foot) foot.classList.toggle('hidden', !(cat.id === 'stockings' || cat.id === 'socks'));
    var custom = $('#publishCustomCategoryGroup');
    if (custom) {
      var open = cat.id === 'other';
      custom.classList.toggle('is-open', open);
      custom.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open) {
        var input = $('#publishCustomCategory');
        if (input) setTimeout(function () { try { input.focus(); } catch (e) {} }, 160);
      }
    }
    $$('[data-action="publish-category"]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-value') === publishDraftState.category); });
    refreshPublishPromoPanel();
  }

  function videoMeta(file, callback) {
    var url = URL.createObjectURL(file);
    var video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = function () {
      var duration = Number(video.duration) || 0;
      URL.revokeObjectURL(url);
      callback(duration);
    };
    video.onerror = function () { URL.revokeObjectURL(url); callback(0); };
    video.src = url;
  }

  function videoPosterData(video) {
    var vw = Number(video.videoWidth) || 480;
    var vh = Number(video.videoHeight) || 270;
    var scale = Math.min(1, 480 / Math.max(vw, vh));
    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vw * scale));
    canvas.height = Math.max(1, Math.round(vh * scale));
    var ctx = canvas.getContext('2d');
    try {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      return { poster: canvas.toDataURL('image/jpeg', 0.8), width: canvas.width, height: canvas.height };
    } catch (e) { return null; }
  }

  function transcodeVideoTo720(video, duration, callback) {
    var done = false;
    function finish(blob) {
      if (done) return;
      done = true;
      try { video.pause(); } catch (e) {}
      callback(blob || null);
    }
    if (!window.MediaRecorder || !video.captureStream) { finish(null); return; }
    var vw = Number(video.videoWidth) || 0;
    var vh = Number(video.videoHeight) || 0;
    if (!vw || !vh) { finish(null); return; }
    var scale = Math.min(1, 720 / vh);
    var cw = Math.max(2, Math.round(vw * scale / 2) * 2);
    var ch = Math.max(2, Math.round(vh * scale / 2) * 2);
    var canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    var ctx = canvas.getContext('2d');
    var stream;
    try { stream = canvas.captureStream(30); } catch (e) { finish(null); return; }
    try {
      var source = video.captureStream ? video.captureStream() : null;
      if (source) source.getAudioTracks().forEach(function (track) { try { stream.addTrack(track); } catch (e) {} });
    } catch (e) {}
    var mime = '';
    ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].forEach(function (candidate) {
      if (!mime && window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(candidate)) mime = candidate;
    });
    if (!mime) { finish(null); return; }
    var chunks = [];
    var recorder;
    var raf = 0;
    var timeout = 0;
    function stop() {
      if (done) return;
      try { if (recorder && recorder.state !== 'inactive') recorder.stop(); } catch (e) { finish(null); }
    }
    try {
      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2200000 });
    } catch (e) { finish(null); return; }
    recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onerror = function () { finish(null); };
    recorder.onstop = function () {
      if (raf) cancelAnimationFrame(raf);
      if (timeout) clearTimeout(timeout);
      var blob = chunks.length ? new Blob(chunks, { type: mime.split(';')[0] }) : null;
      finish(blob && blob.size > 1200 ? blob : null);
    };
    function draw() {
      if (done || video.paused || video.ended) return;
      try { ctx.drawImage(video, 0, 0, cw, ch); } catch (e) {}
      raf = requestAnimationFrame(draw);
    }
    video.loop = false;
    video.muted = true;
    try { video.currentTime = 0; } catch (e) {}
    var playPromise = video.play();
    if (playPromise && playPromise.catch) playPromise.catch(function () { finish(null); });
    recorder.start(250);
    draw();
    timeout = setTimeout(stop, Math.max(1200, (Number(duration) || 1) * 1000 + 5000));
    video.addEventListener('ended', stop, { once: true });
  }

  function processPublishVideo(file) {
    if (!isSupportedVideo(file)) { toast('Видео: MP4, MOV, M4V или WebM', 'error'); return; }
    if (file.size > 100 * 1024 * 1024) { toast('Видео больше 100 МБ', 'error'); return; }
    if (publishVideo && publishVideo.status === 'processing') { toast('Видео уже обрабатывается', 'info'); return; }
    var sourceUrl = URL.createObjectURL(file);
    var probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.muted = true;
    probe.playsInline = true;
    probe.style.position = 'fixed';
    probe.style.left = '-9999px';
    probe.style.width = '2px';
    probe.style.height = '2px';
    probe.onloadedmetadata = function () {
      var duration = Number(probe.duration) || 0;
      var vw = Number(probe.videoWidth) || 0;
      var vh = Number(probe.videoHeight) || 0;
      if (!isFinite(duration) || duration <= 0) {
        URL.revokeObjectURL(sourceUrl);
        publishVideo = null;
        toast('Не удалось прочитать видео. Попробуйте другой файл.', 'error');
        refreshPublishMedia();
        return;
      }
      if (duration > 30.5) {
        URL.revokeObjectURL(sourceUrl);
        publishVideo = null;
        toast('Видео длиннее 30 секунд', 'error');
        refreshPublishMedia();
        return;
      }
      publishVideo = {
        sourceFile: file,
        sourceUrl: sourceUrl,
        url: sourceUrl,
        name: file.name,
        duration: duration,
        width: vw,
        height: vh,
        status: 'processing',
        compressed: false,
        poster: '',
        preview: ''
      };
      publishDraftState.videoName = file.name;
      publishDraftState.videoDuration = duration;
      document.body.appendChild(probe);
      refreshPublishMedia();
      savePublishDraft(false);
      toast('Видео загружено — готовим его для каталога', 'info');
      function afterPoster() {
        transcodeVideoTo720(probe, duration, function (blob) {
          if (!publishVideo) { try { probe.remove(); } catch (e) {} return; }
          if (blob) {
            publishVideo.url = URL.createObjectURL(blob);
            publishVideo.compressed = true;
            try { URL.revokeObjectURL(sourceUrl); } catch (e) {}
            publishVideo.sourceUrl = '';
          }
          publishVideo.status = 'ready';
          publishVideo.poster = publishVideo.poster || '';
          try { probe.remove(); } catch (e) {}
          refreshPublishMedia();
          savePublishDraft(false);
          toast('Видео готово для каталога', 'success');
        });
      }
      var posterStarted = false;
      function capturePoster() {
        if (posterStarted || !publishVideo) return;
        posterStarted = true;
        var shot = videoPosterData(probe);
        if (shot) {
          publishVideo.poster = shot.poster;
          publishVideo.preview = shot.poster;
          publishVideo.previewWidth = shot.width;
          publishVideo.previewHeight = shot.height;
        }
        afterPoster();
      }
      if (duration > 0.25) {
        try { probe.currentTime = Math.min(0.2, duration / 3); } catch (e) {}
        probe.addEventListener('seeked', capturePoster, { once: true });
        setTimeout(function () {
          if (publishVideo && publishVideo.status === 'processing' && !publishVideo.poster) capturePoster();
        }, 1200);
      } else {
        setTimeout(capturePoster, 120);
      }
    };
    probe.onerror = function () {
      URL.revokeObjectURL(sourceUrl);
      publishVideo = null;
      toast('Не удалось прочитать видео. Повторите или опубликуйте без видео.', 'error');
      refreshPublishMedia();
    };
    probe.src = sourceUrl;
  }

  function handlePublishMediaFiles(files) {
    if (!files || !files.length) return;
    var list = Array.prototype.slice.call(files);
    var photos = publishDraftState.photos || [];
    var pendingImages = 0;
    var videoSeen = !!publishVideo;
    list.forEach(function (file) {
      if (isSupportedVideo(file)) {
        if (videoSeen) { toast('Можно добавить только одно видео', 'info'); return; }
        videoSeen = true;
        processPublishVideo(file);
        return;
      }
      if (!isSupportedPhoto(file)) {
        toast(isHeicFile(file) ? 'Файл не загрузился: HEIC/HEIF не поддерживается — сохраните как JPG' : 'Файл не загрузился: нужен JPG, PNG, WebP, HEIC или HEIF', 'error');
        return;
      }
      if ((publishDraftState.photos || []).length + pendingImages >= 8) { toast('Можно загрузить не более 8 фото', 'error'); return; }
      if (file.size > 20 * 1024 * 1024) { toast('Фото больше 20 МБ', 'error'); return; }
      pendingImages++;
      compressImagePair(file, 1600, 0.86, function (data) {
        pendingImages = Math.max(0, pendingImages - 1);
        if (!data) {
          toast(isHeicFile(file) ? 'Файл не загрузился: HEIC/HEIF не прочитан. В iPhone включите «Совместимость».' : 'Файл не загрузился: ' + file.name, 'error');
          return;
        }
        if (!publishDraftState || (publishDraftState.photos || []).length >= 8) return;
        publishDraftState.photos.push({
          type: 'image',
          url: data.url,
          thumb: data.thumb,
          width: data.width,
          height: data.height,
          thumbWidth: data.thumbWidth,
          thumbHeight: data.thumbHeight
        });
        if (publishDraftState.cover >= publishDraftState.photos.length) publishDraftState.cover = 0;
        refreshPublishMedia();
        savePublishDraft(false);
      });
    });
  }

  function updatePublishRules() {
    if (!publishDraftState) return;
    var form = document.querySelector('form[data-form="publish-lot"]');
    var rules = form && form.querySelector('[name="rules"]');
    if (rules) publishDraftState.rules = !!rules.checked;
    var rulesCheck = document.querySelector('.publish-rules-check');
    if (rulesCheck) rulesCheck.classList.toggle('is-checked', !!(rules && rules.checked));
    syncPublishSubmitState();
  }

  function publishIsReady() {
    if (!publishDraftState) return false;
    var d = collectPublishForm();
    if (!d || !d.rules) return false;
    var title = String(d.title || '').trim();
    var description = String(d.description || '').trim();
    if (title.length < 10 || title.length > 60) return false;
    if (description.length < 30 || description.length > 500) return false;
    if (DLP_REGEX.test(title + ' ' + description)) return false;
    if (!String(d.category || '').trim()) return false;
    if (d.category === 'other' && !String(d.customCategory || '').trim()) return false;
    if (d.category !== 'other' && !String(d.size || '').trim()) return false;
    if ((d.category === 'stockings' || d.category === 'socks') && !String(d.footSize || '').trim()) return false;
    if (!String(d.wear || '').trim() || !String(d.scent || '').trim() || !String(d.delivery || '').trim()) return false;
    if (!(d.photos || []).length) return false;
    if (publishVideo && publishVideo.status !== 'ready') return false;
    var price = d.mode === 'auction' ? Number(d.startBid) : Number(d.price);
    if (!isFinite(price) || price < MIN_LOT_PRICE_RUB / RUB_RATE || price > MAX_LOT_PRICE_RUB / RUB_RATE) return false;
    if (d.mode === 'auction') {
      var buyout = Number(d.buyout);
      if (!isFinite(buyout) || buyout < price || buyout > MAX_LOT_PRICE) return false;
    }
    var enabledOptions = (d.optionRows || []).filter(function (o) { return o.on; });
    return enabledOptions.every(function (o) {
      var p = Number(o.price);
      return String(o.title || '').trim().length > 0 && String(o.title || '').length <= 30 && isFinite(p) && p >= 3 && p <= 50;
    });
  }

  function syncPublishSubmitState() {
    var submit = $('#publishSubmit');
    if (!submit) return;
    var ready = publishIsReady() && !publishSubmitting;
    var wasReady = submit.classList.contains('is-ready');
    /* The button stays available at all times; validation happens on click. */
    submit.disabled = !!publishSubmitting;
    submit.classList.toggle('is-ready', !!ready);
    if (ready && !wasReady && !publishSubmitting) {
      submit.classList.remove('is-ready-pulse');
      void submit.offsetWidth;
      submit.classList.add('is-ready-pulse');
      setTimeout(function () { submit.classList.remove('is-ready-pulse'); }, 900);
    }
  }

  function publishFieldError(message, selector) {
    var box = $('#publishFormError');
    if (box) { box.innerHTML = icon('alert', 13) + '<span>' + esc(message) + '</span>'; box.classList.add('show'); }
    if (selector) {
      var field = $(selector);
      if (field) {
        field.classList.add('publish-warn');
        try { field.scrollIntoView({ behavior: 'smooth', block: 'center' }); field.focus({ preventScroll: true }); } catch (e) {}
      }
    }
    toast(message, 'error');
  }

  function clearPublishErrors() {
    var box = $('#publishFormError');
    if (box) { box.classList.remove('show'); box.innerHTML = ''; }
    var root = document.querySelector('.publish-modal') || document;
    $$('.is-error, .publish-warn', root).forEach(function (el) { if (el.closest && el.closest('.publish-modal')) el.classList.remove('is-error', 'publish-warn'); });
  }

  function openPublishOptionsSection() {
    var body = $('#publishOptionsBody');
    var toggle = $('#publishOptionsToggle');
    var section = $('#publishOptionsSection');
    if (!body || body.classList.contains('is-open')) return;
    body.classList.add('is-open');
    if (toggle) {
      toggle.innerHTML = 'Скрыть' + icon('chevronDown', 13);
      toggle.setAttribute('aria-expanded', 'true');
    }
    if (section) section.classList.add('is-open');
  }

  function showPublishValidation(problems) {
    if (!problems.length) return;
    if (problems.some(function (p) { return p.options; })) openPublishOptionsSection();
    var box = $('#publishFormError');
    if (box) {
      box.innerHTML = icon('alert', 13) + '<span>' + esc(problems[0].message) + '</span>';
      box.classList.add('show');
    }
    var first = null;
    var seen = {};
    problems.forEach(function (problem) {
      if (!problem.selector || seen[problem.selector]) return;
      seen[problem.selector] = true;
      var el = $(problem.selector);
      if (!el) return;
      el.classList.remove('publish-warn');
      void el.offsetWidth;
      el.classList.add('publish-warn');
      if (!first) first = el;
      setTimeout(function () { el.classList.remove('publish-warn'); }, 2100);
    });
    if (first) {
      try { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      var focusTarget = first.matches && first.matches('input, [contenteditable]') ? first : null;
      if (focusTarget) { try { focusTarget.focus({ preventScroll: true }); } catch (e) {} }
    }
    toast(problems[0].message, 'error');
  }

  function submitPublishLot(form) {
    if (publishSubmitting) return;
    clearPublishErrors();
    collectPublishForm();
    var d = publishDraftState;
    var title = String(d.title || '').trim();
    var description = String(d.description || '').trim();
    var problems = [];
    if (title.length < 10 || title.length > 60) {
      problems.push({ selector: '#publishTitle', message: 'Заголовок: от 10 до 60 символов' });
    }
    if (description.length < 30 || description.length > 500) {
      problems.push({ selector: '.publish-editor', message: 'Описание: от 30 до 1500 символов' });
    }
    if (DLP_REGEX.test(title + ' ' + description)) {
      var dlp = $('#publishDlpError');
      if (dlp) dlp.classList.add('show');
      problems.push({ selector: '.publish-editor', message: 'Упоминание контактов запрещено, публикация заблокирована' });
    }
    if (!String(d.category || '').trim()) {
      problems.push({ selector: '#publishCategory', message: 'Выбери категорию лота' });
    }
    if (d.category === 'other' && !String(d.customCategory || '').trim()) {
      problems.push({ selector: '#publishCustomCategory', message: 'Укажи, что именно продаёшь (до 40 символов)' });
    }
    if (d.category !== 'other' && !String(d.size || '').trim()) {
      problems.push({ selector: '#publishSizeGroup', message: 'Выбери размер' });
    }
    if ((d.category === 'stockings' || d.category === 'socks') && !String(d.footSize || '').trim()) {
      problems.push({ selector: '#publishFootGroup', message: 'Выбери размер ноги' });
    }
    if (!String(d.wear || '').trim()) {
      problems.push({ selector: '#publishWearGroup', message: 'Выбери срок носки' });
    }
    if (!String(d.scent || '').trim()) {
      problems.push({ selector: '#publishScentGroup', message: 'Выбери аромат' });
    }
    if (!String(d.delivery || '').trim()) {
      problems.push({ selector: '#publishDeliveryGroup', message: 'Выбери готовность к отправке' });
    }
    if (!(d.photos || []).length) {
      problems.push({
        selector: '#publishMediaSection',
        message: (publishVideo || d.videoName) ? 'Добавь хотя бы одно фото — одного видео недостаточно' : 'Добавь хотя бы одно фото'
      });
    }
    if (publishVideo && publishVideo.status === 'processing') {
      problems.push({ selector: '#publishMediaSection', message: 'Видео ещё обрабатывается — публикация станет доступна после статуса «Готово»' });
    } else if (publishVideo && publishVideo.status === 'error') {
      problems.push({ selector: '#publishMediaSection', message: 'Видео не обработалось. Повторите загрузку или опубликуйте без видео' });
    }
    var price = d.mode === 'auction' ? Number(d.startBid) : Number(d.price);
    if (!isFinite(price) || price < MIN_LOT_PRICE_RUB / RUB_RATE || price > MAX_LOT_PRICE_RUB / RUB_RATE) {
      problems.push({ selector: d.mode === 'auction' ? '#publishStartBid' : '#publishPrice', message: 'Цена лота — от ' + rubles(MIN_LOT_PRICE_RUB) + ' до ' + rubles(MAX_LOT_PRICE_RUB) });
    }
    if (d.mode === 'auction') {
      var buyout = Number(d.buyout);
      if (!isFinite(buyout) || buyout < price || buyout > MAX_LOT_PRICE_RUB / RUB_RATE) {
        problems.push({ selector: '#publishBuyout', message: 'Блиц-цена должна быть не ниже стартовой и не выше ' + rubles(MAX_LOT_PRICE_RUB) });
      }
    }
    (d.optionRows || []).forEach(function (o, i) {
      if (!o || !o.on) return;
      var p = Number(o.price);
      if (!String(o.title || '').trim() || String(o.title || '').length > 30 || !isFinite(p) || p < 3 || p > 50) {
        problems.push({ selector: '.publish-option-row[data-option-index="' + i + '"]', message: 'Платная опция: название до 30 символов, цена от $3 до $50', options: true });
      }
    });
    if (!d.rules) {
      problems.push({ selector: '#publishRulesCheck', message: 'Подтверди, что медиа и текст соответствуют правилам' });
    }
    if (d.premium && !premiumLimitInfo(d.category).available && !editingPublishLotId) {
      problems.push({ selector: '#publishPromoPanel', message: premiumLimitInfo(d.category).reason || 'Лимит Premium в категории занят' });
    }
    var promoRub = editingPublishLotId ? 0 : promotionCostRub(d);
    if (problems.length) return showPublishValidation(problems);
    if (promoRub > 0 && !publishPromoPaid) {
      openPromotionPaymentOverlay(promoRub, function () {
        publishPromoPaid = true;
        submitPublishLot(form);
      });
      return;
    }

    publishSubmitting = true;
    var submit = $('#publishSubmit');
    if (submit) { submit.classList.add('is-loading'); submit.disabled = true; submit.innerHTML = '<span class="publish-spinner"></span>Публикуем…'; }
    $$('.publish-modal input, .publish-modal button, .publish-modal [contenteditable]').forEach(function (el) { el.disabled = true; el.setAttribute('contenteditable', 'false'); });

    setTimeout(function () {
      try {
        var cat = publishCategoryById(d.category);
        var photoUrls = (d.photos || []).slice(0, 8).map(function (p) { return p.url; });
        var photoThumbs = (d.photos || []).slice(0, 8).map(function (p) { return p.thumb || p.url; });
        var videoUrl = publishVideo ? publishVideo.url : '';
        var videoPoster = publishVideo && publishVideo.poster ? publishVideo.poster : '';
        var wear = publishWearById(d.wear);
        var scent = publishScentById(d.scent);
        var hideSize = cat.id === 'other';
        var lotSize = hideSize ? '' : d.size;
        var subcategory = publishCategorySublabel(d);
        var lotTags = [subcategory, lotSize, wear.label, d.scent === 'none' ? '' : scent.label].filter(Boolean);
        var lotId = uid('lot');
        var lot = {
          id: lotId,
          title: title,
          category: cat.category,
          subcategory: subcategory,
          customCategory: cat.id === 'other' ? subcategory : '',
          scent: d.scent,
          wear: d.wear,
          price: round2(price),
          sellerId: 'me',
          rating: Number(state.user.rating) || 5,
          reviews: 0,
          images: photoUrls,
          thumbs: photoThumbs,
          video: videoUrl || '',
          videoDuration: publishVideo ? Number(publishVideo.duration) || 0 : 0,
          videoCover: (d.coverVideo ? videoUrl : '') || '',
          videoPoster: videoPoster,
          tags: lotTags,
          description: description,
          descriptionHtml: sanitizeRichTextHtml(d.descriptionHtml || ''),
          options: { perfume: true, video: !!(d.optionRows[0] && d.optionRows[0].on) },
          paidOptions: (d.optionRows || []).map(function (o) { return { title: o.title, price: Number(o.price), on: o.on, duration: Number(o.duration) || 0 }; }),
          premium: d.premium ? { active: true, paidAt: Date.now(), approvedAt: Date.now(), until: Date.now() + PREMIUM_DAYS * 86400000, priceRub: PREMIUM_PRICE_RUB } : null,
          promotion: { pin: d.pin ? { active: true, paidAt: Date.now(), approvedAt: Date.now(), until: Date.now() + Number(d.pin) * 3600000, hours: Number(d.pin), priceRub: PIN_PRICES_RUB[String(d.pin)] } : null },
          status: 'moderation',
          submittedAt: Date.now(),
          moderationNote: '',
          stock: 1,
          views: 0,
          favorites: 0,
          delivery: d.delivery,
          packaging: !!d.packaging,
          size: lotSize,
          footSize: d.footSize,
          createdAt: Date.now()
        };
        var destination = '#/profile';
        if (editingPublishLotId) {
          var existing = state.lots.filter(function (l) { return l.id === editingPublishLotId; })[0];
          if (existing) {
            lot.id = existing.id;
            lot.createdAt = existing.createdAt || Date.now();
            lot.views = existing.views || 0;
            lot.favorites = existing.favorites || 0;
            lot.video = videoUrl || existing.video || '';
            lot.videoDuration = publishVideo ? (Number(publishVideo.duration) || existing.videoDuration || 0) : (existing.videoDuration || 0);
            lot.videoCover = d.coverVideo ? (videoUrl || existing.videoCover || '') : '';
            lot.thumbs = photoThumbs.length ? photoThumbs : (existing.thumbs || []);
            lot.videoPoster = videoPoster || existing.videoPoster || '';
            lot.premium = existing.premium || null;
            lot.promotion = existing.promotion || null;
            state.lots = state.lots.map(function (l) { return l.id === existing.id ? lot : l; });
            destination = '#/profile';
          } else {
            state.lots.unshift(lot);
          }
        } else {
          state.lots.unshift(lot);
        }
        if (d.mode === 'auction') {
          var auc = {
            id: uid('auc'),
            title: title,
            category: cat.category,
            subcategory: subcategory,
            customCategory: cat.id === 'other' ? subcategory : '',
            sellerId: 'me',
            images: photoUrls,
            description: description,
            startPrice: round2(price),
            currentBid: round2(price),
            minStep: Math.max(1, round2(price * 0.05)),
            buyout: round2(Number(d.buyout)),
            endsAt: Date.now() + Number(d.duration) * 3600 * 1000,
            status: 'moderation',
            submittedAt: Date.now(),
            moderationNote: '',
            bids: []
          };
          state.auctions.unshift(auc);
          lot.auctionId = auc.id;
          state.ui.auctionNew = true;
          destination = '#/profile';
        }
        pushNotification({
          type: 'moderation',
          title: editingPublishLotId ? 'Изменения отправлены на проверку' : 'Объявление отправлено на проверку',
          text: 'Модератор проверит карточку и медиа. Статус появится в профиле и уведомлениях.',
          link: '#/profile'
        });
        if (promoRub > 0) {
          pushNotification({
            type: 'order',
            title: 'Продвижение оплачено',
            text: 'Оплата ' + rubles(promoRub) + ' прошла через НОШЕНО. Premium и закрепление активированы на ' + (d.premium ? PREMIUM_DAYS + ' дней' : '') + (d.premium && d.pin ? ' и ' : '') + (d.pin ? d.pin + ' ч' : '') + '. Автопродления нет.',
            link: '#/product/' + lot.id
          });
        }
        state.publishDraft = null;
        publishDraftState = null;
        publishVideo = null;
        editingPublishLotId = null;
        state.user.deals = Number(state.user.deals) || 0;
        saveState();
        updateHeader();
        closeModal();
        toast(editingPublishLotId ? 'Изменения отправлены на проверку' : (d.mode === 'auction' ? 'Аукцион отправлен на проверку' : 'Объявление отправлено на проверку'), 'success');
        navigateTo(destination);
        publishSubmitting = false;
        publishPromoPaid = false;
      } catch (err) {
        publishSubmitting = false;
        toast('Не удалось опубликовать лот', 'error');
      }
    }, 720);
  }


  function publishPreviewLot() {
    var d = publishDraftState;
    if (!d) return null;
    var photos = d.photos || [];
    var coverIndex = clamp(Number(d.cover) || 0, 0, Math.max(0, photos.length - 1));
    var cover = photos[coverIndex];
    var showVideo = !!(publishVideo && (d.coverVideo || !cover));
    var auction = d.mode === 'auction';
    var priceValue = auction ? Number(d.startBid) : Number(d.price);
    return {
      id: 'publish-preview',
      title: String(d.title || '').trim() || 'Название объявления',
      price: isFinite(priceValue) && priceValue > 0 ? priceValue : 0,
      images: (photos || []).map(function (photo) { return photo && photo.url; }).filter(Boolean),
      thumbs: (photos || []).map(function (photo) { return (photo && (photo.thumb || photo.url)) || ''; }).filter(Boolean),
      videoCover: showVideo ? publishVideo.url : '',
      wear: d.wear,
      category: d.category,
      sellerId: 'me',
      seller: {
        id: 'me',
        name: state.user.nickname,
        avatar: state.user.avatar,
        verified: state.user.verified,
        rating: state.user.rating,
        reviews: state.user.reviews,
        online: true
      },
      rating: Number(state.user.rating) || 0,
      reviews: Number(state.user.reviews) || 0,
      premium: d.premium === true,
      boosted: !!d.pin
    };
  }

  function publishInlinePreviewMediaKey() {
    if (!publishDraftState) return '';
    var d = publishDraftState;
    var photos = d.photos || [];
    var cover = photos[clamp(Number(d.cover) || 0, 0, Math.max(0, photos.length - 1))];
    if (publishVideo && (d.coverVideo || !cover)) return 'video:' + publishVideo.url;
    return cover ? 'image:' + (cover.thumb || cover.url) : 'empty';
  }

  function publishInlinePreviewBadgesHtml(d) {
    var html = '';
    if (d.premium) html += '<span class="premium-badge">' + icon('star', 9) + 'Premium</span>';
    if (d.pin) html += '<span class="promoted-mark">' + icon('pin', 9) + 'Продвигается</span>';
    return html;
  }

  function publishInlinePreviewHtml() {
    var lot = publishPreviewLot();
    if (!lot) return '';
    return '<div class="publish-inline-card">' + productCardHtml(lot, { preview: true }) + '</div>';
  }

  function updatePublishInlinePreview() {
    var body = $('#publishInlinePreviewBody');
    if (!body || !publishDraftState) return;
    var d = publishDraftState;
    var key = publishInlinePreviewMediaKey();
    var card = body.querySelector('.product-card');
    /* The media element is rebuilt only when its source changes: re-creating a
       video on every keystroke restarted playback and looked like flicker. */
    if (!card || body._previewMediaKey !== key) {
      body.innerHTML = publishInlinePreviewHtml();
      body._previewMediaKey = key;
      card = body.querySelector('.product-card');
    } else {
      var lot = publishPreviewLot();
      var titleEl = card.querySelector('[data-preview-title]');
      var priceEl = card.querySelector('[data-preview-price]');
      var rubEl = card.querySelector('[data-preview-rub]');
      var wearEl = card.querySelector('[data-preview-wear]');
      var cartEl = card.querySelector('.btn-cart');
      if (titleEl) titleEl.textContent = lot.title;
      if (priceEl) priceEl.textContent = rub(lot.price);
      if (rubEl) rubEl.textContent = '≈ ' + usd(lot.price);
      if (wearEl) wearEl.textContent = wearLabel(d.wear);
      if (cartEl) cartEl.classList.toggle('premium-cta', !!d.premium);
      card.classList.toggle('is-premium', !!d.premium || publishPreviewPeek);
      card.classList.toggle('is-promoted', !!d.pin);
      var media = card.querySelector('.product-media');
      var badges = card.querySelector('.media-badges');
      var badgesHtml = publishInlinePreviewBadgesHtml(d);
      if (badgesHtml && !badges && media) {
        badges = document.createElement('span');
        badges.className = 'media-badges';
        media.appendChild(badges);
      }
      if (badges) {
        badges.innerHTML = badgesHtml;
        if (!badgesHtml) badges.parentNode.removeChild(badges);
      }
    }
    var preview = $('#publishInlinePreview');
    if (preview) preview.classList.toggle('is-premium', !!d.premium || publishPreviewPeek);
    syncPublishTotals();
    syncPublishCompletion();
    syncPublishDraftNote();
  }

  function openPublishPreview() {
    collectPublishForm();
    var d = publishDraftState;
    var cat = publishCategoryById(d.category);
    var price = d.mode === 'auction' ? (Number(d.startBid) || 0) : (Number(d.price) || 0);
    var previewSubcategory = publishCategorySublabel(d);
    var mock = {
      id: 'preview',
      title: d.title || 'Название товара',
      category: cat.category,
      subcategory: previewSubcategory,
      customCategory: cat.id === 'other' ? previewSubcategory : '',
      scent: d.scent,
      wear: d.wear,
      price: price,
      sellerId: 'me',
      rating: Number(state.user.rating) || 5,
      reviews: Number(state.user.reviews) || 0,
      images: (d.photos || []).map(function (p) { return p.url; }),
      video: publishVideo ? publishVideo.url : '',
      videoCover: d.coverVideo && publishVideo ? publishVideo.url : '',
      description: d.description,
      tags: []
    };
    var previewMedia = (mock.images || []).map(function (src, i) {
      return '<img src="' + esc(src) + '" alt="Фото ' + (i + 1) + '">';
    }).join('');
    if (publishVideo) {
      previewMedia += '<video src="' + esc(publishVideo.url) + '" controls autoplay muted loop playsinline></video>';
    }
    openModal('<div class="publish-preview-modal"><div class="modal-head"><div class="modal-head-text"><div class="modal-title">Предпросмотр карточки</div><div class="modal-sub">Так лот увидят в каталоге</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div><div class="publish-preview-body">' + productCardHtml(mock, { preview: true }) + '<div class="publish-preview-copy"><b>' + esc(mock.title) + '</b><p>' + esc(mock.description || 'Описание появится здесь.') + '</p><span>' + rub(price) + ' · ≈ ' + usd(price) + ' · ' + esc(cat.label) + (cat.id === 'other' ? (previewSubcategory && previewSubcategory !== 'Другое' ? ' · ' + esc(previewSubcategory) : '') : ' · ' + esc(d.size)) + '</span>' + (previewMedia ? '<div class="publish-preview-media">' + previewMedia + '</div>' : '') + '</div></div><div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="publish-preview-back">Вернуться к редактированию</button></div></div>', { wide: true, className: 'publish-preview-wrap-modal' });
  }

  function shareProfileLink(sellerId) {
    var path = sellerId && sellerId !== 'me' ? '#/seller/' + encodeURIComponent(sellerId) : '#/profile';
    var url = location.origin + location.pathname + path;
    copyText(url, 'Ссылка скопирована');
  }


  /* ============================================================
     Profile settings & lot actions
     ============================================================ */

  function profileSettingsLabel(iconName, text, extra) {
    return '<div class="profile-settings-label">' + icon(iconName, 18) +
      '<span class="profile-settings-title">' + text + '</span>' + (extra || '') + '</div>';
  }

  function profileSettingsTabHtml() {
    var sellerTabs = currentUserIsSeller()
      ? '<button type="button" class="profile-settings-tab' + (profileSettingsTab === 'seller' ? ' active' : '') + '" data-action="profile-settings-tab" data-tab="seller">' + icon('truck', 18) + '<span>Способы доставки</span></button>'
      : '';
    return '<div class="profile-settings-tabs" role="tablist">' +
      '<button type="button" class="profile-settings-tab' + (profileSettingsTab === 'appearance' ? ' active' : '') + '" data-action="profile-settings-tab" data-tab="appearance">' + icon('image', 18) + '<span>Внешний вид и профиль</span></button>' +
      sellerTabs +
      '<button type="button" class="profile-settings-tab' + (profileSettingsTab === 'security' ? ' active' : '') + '" data-action="profile-settings-tab" data-tab="security">' + icon('lock', 18) + '<span>Безопасность и аккаунт</span></button>' +
    '</div>';
  }

  function profileSettingsPanelsHtml() {
    var user = state.user;
    var banner = profileBannerTemp === undefined ? (user.banner || '') : profileBannerTemp;
    var bannerPos = profileBannerPosTemp === undefined ? (Number(user.bannerPosition) || 50) : profileBannerPosTemp;
    var bannerAspect = profileBannerAspectTemp === undefined ? (Number(user.bannerAspect) || 0) : profileBannerAspectTemp;
    var bannerAspectStyle = banner && bannerAspect > 1 ? ';aspect-ratio:' + bannerAspect + ';height:auto' : '';
    var avatar = profileAvatarTemp === undefined ? (user.avatar || '') : profileAvatarTemp;
    var welcomePhoto = profileWelcomePhotoTemp === undefined ? (user.welcomePhoto || '') : profileWelcomePhotoTemp;
    var disputeOpen = state.disputes.some(function (d) { return d.status === 'open'; });
    var seller = profileSellerFromUser();
    var isSeller = currentUserIsSeller();
    var delivery = user.delivery || {};
    return '<div class="profile-settings-panel' + (profileSettingsTab === 'appearance' ? ' active' : '') + '" data-profile-panel="appearance">' +
        '<div class="profile-settings-group">' + profileSettingsLabel('image', 'Баннер профиля') +
          '<div class="profile-banner-preview' + (banner ? ' has-image' : '') + '" id="profileBannerPreview"' + (banner ? ' style="background-image:url(' + "'" + esc(safeImage(banner, PROFILE_BANNER_FALLBACK)) + "'" + ');background-position:center ' + bannerPos + '%' + bannerAspectStyle + '"' : '') + '><span>' + icon('image', 24) + '<small>JPG, PNG, WEBP · до 4 МБ</small></span>' +
            '<div class="profile-banner-actions"><button type="button" class="btn btn-secondary" data-action="profile-banner-choose">' + icon('upload', 15) + 'Загрузить баннер</button><button type="button" class="btn btn-secondary" data-action="profile-banner-remove"' + (banner ? '' : ' hidden') + '>' + icon('trash', 15) + 'Удалить баннер</button></div>' +
          '</div>' +
          '<input type="file" id="profileBannerInput" accept="image/jpeg,image/png,image/webp" class="hidden">' +
        '</div>' +
        '<div class="profile-settings-group">' + profileSettingsLabel('user', 'Аватар') +
          '<div class="profile-avatar-edit"><div class="profile-avatar-wrap"><div class="profile-settings-avatar" id="profileAvatarPreview">' + (avatar ? '<img src="' + esc(avatarUrl(user.nickname, avatar)) + '" alt="">' : '<span>' + esc(String(user.nickname).charAt(0).toUpperCase()) + '</span>') + '</div></div>' +
          '<div class="profile-settings-actions"><button type="button" class="btn btn-secondary" data-action="profile-avatar-choose">' + icon('camera', 15) + 'Загрузить фото</button><button type="button" class="btn btn-secondary profile-avatar-remove" data-action="profile-avatar-reset" title="Удалить фото" aria-label="Удалить фото"' + (avatar ? '' : ' hidden') + '>' + icon('trash', 16) + '</button></div>' +
          '<input type="file" id="profileAvatarInput" accept="image/jpeg,image/png,image/webp" class="hidden">' +
        '</div></div>' +
        '<div class="profile-settings-group">' + profileSettingsLabel('tag', 'Никнейм') +
          '<div class="profile-input-shell"><input class="input profile-settings-input" name="nickname" maxlength="24" value="' + esc(user.nickname) + '" ' + (disputeOpen ? 'disabled' : '') + '><span class="profile-input-check" id="profileNickCheck" aria-hidden="true">' + icon('checkCircle', 21) + '</span></div><div class="profile-settings-hint">' + (disputeOpen ? 'Смена никнейма временно заблокирована, пока есть активное обращение в поддержку.' : 'Только буквы и цифры, 3–24 символов.') + '</div><div class="profile-settings-hint profile-nick-status" id="profileNickStatus"></div>' +
        '</div>' +
        '<div class="profile-settings-group">' + profileSettingsLabel('idCard', 'ID пользователя') +
          '<div class="profile-input-shell"><input class="input profile-settings-input" id="profileUserId" name="userId" maxlength="20" value="' + esc(user.userId || '') + '" autocomplete="off" spellcheck="false"><button type="button" class="profile-input-copy" data-action="profile-copy-id" aria-label="Скопировать ID">' + icon('copy', 18) + '</button></div><div class="profile-settings-hint">4–20 символов: латиница, цифры, дефис или подчёркивание.</div><div class="profile-settings-hint profile-nick-status" id="profileUserIdStatus"></div>' +
        '</div>' +
        (isSeller ? '<div class="profile-settings-group">' + profileSettingsLabel('info', 'О себе', '<span class="profile-settings-counter" id="profileBioCount">' + String(user.bio || '').length + '/300</span>') +
          '<textarea class="textarea profile-settings-textarea" name="bio" maxlength="300" placeholder="Расскажи о стиле вещей и графике отправок">' + esc(user.bio || '') + '</textarea>' +
          '<div class="profile-settings-hint">Без ссылок, контактов и форматирования.</div>' +
        '</div>' : '') +
        (isSeller ? '<div class="profile-settings-group">' + profileSettingsLabel('message', 'Приветственное сообщение', '<span class="profile-settings-counter" id="profileWelcomeCount">' + String(user.welcomeMessage || '').length + '/500</span>') +
          '<textarea class="textarea profile-settings-textarea profile-welcome-textarea" name="welcomeMessage" maxlength="500" rows="4" placeholder="Например: на связи с 10:00 до 22:00, обсуждаю только заказ и доставку">' + esc(user.welcomeMessage || '') + '</textarea>' +
          '<div class="profile-welcome-photo' + (welcomePhoto ? ' has-photo' : '') + '" id="profileWelcomePhoto">' +
            '<div class="profile-welcome-photo-preview" id="profileWelcomePhotoPreview">' + (welcomePhoto ? '<img src="' + esc(safeImage(welcomePhoto, welcomePhoto)) + '" alt="Фото к приветствию">' : icon('image', 22)) + '</div>' +
            '<div class="profile-welcome-photo-copy"><strong>Фото к приветствию</strong><span>Только фото. Сжимается на устройстве без видимой потери качества.</span></div>' +
            '<div class="profile-welcome-photo-actions">' +
              '<button type="button" class="btn btn-secondary" data-action="profile-welcome-photo-choose">' + icon('camera', 15) + (welcomePhoto ? 'Заменить' : 'Прикрепить фото') + '</button>' +
              '<button type="button" class="btn btn-secondary profile-welcome-photo-remove" data-action="profile-welcome-photo-remove" title="Убрать фото" aria-label="Убрать фото"' + (welcomePhoto ? '' : ' hidden') + '>' + icon('trash', 16) + '</button>' +
            '</div>' +
            '<input type="file" id="profileWelcomePhotoInput" accept="image/jpeg,image/png,image/webp" class="hidden">' +
          '</div>' +
          '<div class="profile-settings-hint">До 500 символов. Отправляется автоматически при открытии чата и после оформления заказа. Фото отправляется вместе с приветствием. Без ссылок, контактов и упоминаний соцсетей.</div>' +
        '</div>' : '') +
      '</div>' +
      (isSeller ? '<div class="profile-settings-panel' + (profileSettingsTab === 'seller' ? ' active' : '') + '" data-profile-panel="seller">' +
        '<div class="profile-settings-group delivery-settings-group">' +
          '<div class="delivery-settings-head"><span class="delivery-settings-icon">' + icon('truck', 18) + '</span><div><div class="profile-settings-title">Способы доставки</div><p class="profile-settings-lead">Отметьте варианты доставки, которые вы используете для отправки заказов</p></div></div>' +
          '<div class="delivery-options">' +
            '<label class="delivery-option"><input type="checkbox" name="delivery5post" ' + (delivery['5post'] !== false ? 'checked' : '') + '><span class="delivery-logo delivery-logo-5post">5</span><span class="delivery-copy"><strong>5Post</strong><small>Доставка в пункты выдачи 5Post по всей России</small></span><span class="delivery-check">' + icon('check', 12, '', 3) + '</span></label>' +
            '<label class="delivery-option"><input type="checkbox" name="deliveryYandex" ' + (delivery.yandex !== false ? 'checked' : '') + '><span class="delivery-logo delivery-logo-yandex">Я</span><span class="delivery-copy"><strong>Яндекс</strong><small>Доставка через Яндекс Доставку</small></span><span class="delivery-check">' + icon('check', 12, '', 3) + '</span></label>' +
            '<label class="delivery-option"><input type="checkbox" name="deliveryCdek" ' + (delivery.cdek !== false ? 'checked' : '') + '><span class="delivery-logo delivery-logo-cdek">CD</span><span class="delivery-copy"><strong>CDEK ID</strong><small>Доставка по России и за границу</small></span><span class="delivery-check">' + icon('check', 12, '', 3) + '</span></label>' +
            '<label class="delivery-option"><input type="checkbox" name="deliveryOzon" ' + (delivery.ozon !== false ? 'checked' : '') + '><span class="delivery-logo delivery-logo-ozon">O</span><span class="delivery-copy"><strong>Ozon доставка</strong><small>Доставка в пункты выдачи Ozon</small></span><span class="delivery-check">' + icon('check', 12, '', 3) + '</span></label>' +
            '<label class="delivery-option"><input type="checkbox" name="deliveryRussianPost" ' + (delivery.russianpost === true ? 'checked' : '') + '><span class="delivery-logo delivery-logo-post">П</span><span class="delivery-copy"><strong>Почта России</strong><small>Доставка в отделения Почты России</small></span><span class="delivery-check">' + icon('check', 12, '', 3) + '</span></label>' +
          '</div>' +
        '</div>' +
      '</div>' : '') +
      '<div class="profile-settings-panel' + (profileSettingsTab === 'security' ? ' active' : '') + '" data-profile-panel="security">' +
        '<div class="profile-settings-group">' + profileSettingsLabel('key', 'Резервный ключ') + '<div class="profile-key-row"><code>' + esc(state.auth.recoveryKey || 'Ключ не создан') + '</code><button type="button" class="btn btn-secondary" data-action="profile-copy-key">' + icon('copy', 13) + 'Копировать</button></div>' +
        '</div>' +
        '<div class="profile-settings-group">' + profileSettingsLabel('lock', 'Смена пароля') +
          (state.auth.passwordHash ? '<div class="profile-password-field"><input class="input profile-settings-input" type="password" id="profileCurrentPassword" name="currentPassword" placeholder="Текущий пароль" autocomplete="current-password"><button type="button" class="profile-password-eye" data-action="profile-toggle-password" data-target="profileCurrentPassword" aria-label="Показать пароль">' + icon('eye', 16) + '</button></div>' : '<div class="profile-settings-hint">Пароль ещё не установлен — можно задать новый.</div>') +
          '<div class="profile-password-field"><input class="input profile-settings-input" type="password" id="profileNewPassword" name="newPassword" placeholder="Новый пароль: минимум 8 символов, буквы и цифры" autocomplete="new-password"><button type="button" class="profile-password-eye" data-action="profile-toggle-password" data-target="profileNewPassword" aria-label="Показать пароль">' + icon('eye', 16) + '</button></div>' +
          '<div class="profile-settings-hint">Оставь поле пустым, если не меняешь пароль.</div>' +
        '</div>' +
        '<div class="profile-settings-group">' + profileSettingsLabel('bell', 'Уведомления') +
          '<label class="profile-settings-toggle"><span>Сообщения в чатах</span><span class="switch"><input type="checkbox" name="notifyMessages" ' + (state.settings.notifyMessages ? 'checked' : '') + '><span class="switch-track"></span></span></label>' +
          (isSeller ? '<label class="profile-settings-toggle"><span>Статусы заказов</span><span class="switch"><input type="checkbox" name="notifyOrders" ' + (state.settings.notifyOrders ? 'checked' : '') + '><span class="switch-track"></span></span></label>' : '') +
        '</div>' +
      '</div>';
  }

  function profileSettingsHtml() {
    return '<div class="modal-head profile-settings-head"><div class="modal-head-text"><div class="modal-title">Настройки профиля</div><div class="modal-sub">' + (currentUserIsSeller() ? 'Баннер, описание, приветствие и безопасность' : 'Баннер и безопасность') + '</div></div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 20) + '</button></div>' +
      '<form class="profile-settings-form" data-form="profile-settings" novalidate>' + profileSettingsTabHtml() +
      '<div class="profile-settings-body">' + profileSettingsPanelsHtml() + '<div class="profile-settings-error" id="profileSettingsError"></div>' +
      '</div>' +
      '<div class="profile-settings-foot"><button type="submit" class="btn btn-primary" id="profileSettingsSave">' + icon('check', 17) + 'Сохранить изменения</button></div></form>';
  }

  function openProfileSettings() {
    if (guardAuth({ type: 'profile', href: '#/profile' }, AUTH_GATE_COPY.account)) return;
    profileSettingsTab = 'appearance';
    profileBannerTemp = undefined;
    profileBannerPosTemp = undefined;
    profileBannerAspectTemp = undefined;
    profileAvatarTemp = undefined;
    profileWelcomePhotoTemp = undefined;
    profileSettingsDirty = false;
    profileSettingsSaving = false;
    openModal(profileSettingsHtml(), { className: 'profile-settings-modal', wide: true });
  }

  function markProfileSettingsDirty() {
    profileSettingsDirty = true;
  }

  function profileWelcomePhotoValue() {
    return profileWelcomePhotoTemp === undefined ? String(state.user.welcomePhoto || '') : String(profileWelcomePhotoTemp || '');
  }

  function updateProfileWelcomePhotoUi() {
    var photo = profileWelcomePhotoValue();
    var box = $('#profileWelcomePhoto');
    var preview = $('#profileWelcomePhotoPreview');
    if (box) box.classList.toggle('has-photo', !!photo);
    if (preview) preview.innerHTML = photo ? '<img src="' + esc(safeImage(photo, photo)) + '" alt="Фото к приветствию">' : icon('image', 22);
    var choose = document.querySelector('[data-action="profile-welcome-photo-choose"]');
    if (choose) choose.innerHTML = icon('camera', 15) + (photo ? 'Заменить' : 'Прикрепить фото');
    var remove = document.querySelector('[data-action="profile-welcome-photo-remove"]');
    if (remove) remove.hidden = !photo;
  }

  function profileSettingsError(message) {
    var box = $('#profileSettingsError');
    if (box) { box.innerHTML = icon('alert', 13) + '<span>' + esc(message) + '</span>'; box.classList.add('show'); }
    toast(message, 'error');
  }

  function saveProfileSettings(form, opts) {
    opts = opts || {};
    if (profileSettingsSaving) return;
    var nickname = String((form.nickname || {}).value || '').trim();
    var userId = normalizeUserId((form.userId || {}).value);
    var bio = String((form.bio || {}).value || '').trim();
    var welcomeMessage = String((form.welcomeMessage || {}).value || '').trim();
    var disputeOpen = state.disputes.some(function (d) { return d.status === 'open'; });
    if (!/^[0-9A-Za-zА-Яа-яЁё]{3,24}$/.test(nickname)) return profileSettingsError('Никнейм: 3–24 символов, только буквы и цифры');
    if (!userIdLooksValid(userId)) return profileSettingsError('ID пользователя: 4–20 символов, только латиница, цифры, дефис и подчёркивание');
    if (userIdIsTaken(userId)) return profileSettingsError('Этот ID уже занят другим пользователем');
    if (DLP_REGEX.test(nickname + ' ' + bio)) return profileSettingsError('Убери контакты и ссылки из профиля');
    if (nickname !== state.user.nickname && disputeOpen) return profileSettingsError('Смена никнейма заблокирована, пока есть активное обращение');
    var reserved = ['admin', 'support', 'escrow', 'nosheno', 'moderator'];
    if (reserved.indexOf(nickname.toLowerCase()) !== -1) return profileSettingsError('Этот никнейм зарезервирован администрацией');
    if (nickname !== state.user.nickname && AUTH_TAKEN.indexOf(nickname.toLowerCase()) !== -1) return profileSettingsError('Никнейм уже занят');
    if (nickname !== state.user.nickname && accountNicknameTaken(nickname)) return profileSettingsError('Никнейм уже занят другим аккаунтом на этом устройстве');
    if (bio.length > 300) return profileSettingsError('О себе: не больше 300 символов');
    if (currentUserIsSeller() && welcomeMessage.length > 500) return profileSettingsError('Приветственное сообщение: не больше 500 символов');
    if (currentUserIsSeller() && welcomeMessage && (DLP_REGEX.test(welcomeMessage) || WELCOME_FORBIDDEN_REGEX.test(welcomeMessage))) return profileSettingsError('Приветственное сообщение: уберите ссылки, контакты и упоминания соцсетей');
    var newPassword = String((form.newPassword || {}).value || '');
    if (newPassword) {
      if (newPassword.length < 8 || !/[A-Za-zА-Яа-я]/.test(newPassword) || !/\d/.test(newPassword)) return profileSettingsError('Новый пароль: минимум 8 символов, буквы и цифры');
      if (state.auth.passwordHash) {
        var current = String((form.currentPassword || {}).value || '');
        if (hashAuthPassword(current, state.auth.salt) !== state.auth.passwordHash) return profileSettingsError('Текущий пароль неверный');
      } else {
        state.auth.salt = uid('salt');
        state.auth.passwordHash = hashAuthPassword(newPassword, state.auth.salt);
      }
      if (state.auth.passwordHash && state.auth.salt) state.auth.passwordHash = hashAuthPassword(newPassword, state.auth.salt);
    }
    profileSettingsSaving = true;
    var save = $('#profileSettingsSave');
    if (save) { save.disabled = true; save.textContent = 'Сохраняем…'; }
    state.user.nickname = nickname;
    state.user.userId = userId;
    if (state.auth && state.auth.hasAccount) state.auth.nickname = nickname;
    if (currentUserIsSeller()) {
      state.user.bio = bio;
      state.user.welcomeMessage = welcomeMessage;
    }
    if (profileBannerTemp !== undefined) {
      state.user.banner = profileBannerTemp || null;
      if (!state.user.banner) state.user.bannerAspect = 0;
      else if (profileBannerAspectTemp !== undefined && Number(profileBannerAspectTemp) > 1) state.user.bannerAspect = Number(profileBannerAspectTemp);
      if (profileBannerPosTemp !== undefined) state.user.bannerPosition = clamp(Number(profileBannerPosTemp) || 50, 0, 100);
    }
    if (form.bannerPosition) state.user.bannerPosition = clamp(Number(form.bannerPosition.value) || 50, 0, 100);
    if (profileAvatarTemp !== undefined) state.user.avatar = profileAvatarTemp || null;
    if (currentUserIsSeller() && profileWelcomePhotoTemp !== undefined) state.user.welcomePhoto = profileWelcomePhotoTemp || '';
    if (currentUserIsSeller()) {
      state.user.delivery = {
        '5post': !!(form.delivery5post && form.delivery5post.checked),
        yandex: !!(form.deliveryYandex && form.deliveryYandex.checked),
        cdek: !!(form.deliveryCdek && form.deliveryCdek.checked),
        ozon: !!(form.deliveryOzon && form.deliveryOzon.checked),
        russianpost: !!(form.deliveryRussianPost && form.deliveryRussianPost.checked)
      };
    }
    if (form.notifyMessages) state.settings.notifyMessages = !!form.notifyMessages.checked;
    if (form.notifyOrders) state.settings.notifyOrders = !!form.notifyOrders.checked;
    saveState();
    updateHeader();
    profileSettingsDirty = false;
    closeProfileSettingsAnimated();
    render();
    toast('Настройки профиля сохранены', 'success');
  }

  function openProfileLotMenu(id) {
    var lot = state.lots.filter(function (l) { return l.id === id; })[0];
    if (!lot) return;
    var hasDeal = state.orders.some(function (o) { return (o.items || []).some(function (it) { return it.lotId === lot.id; }); });
    var lotAuction = state.auctions.filter(function (a) { return a.id === lot.auctionId; })[0];
    var hasBid = !!(lotAuction && lotAuction.bids && lotAuction.bids.length);
    var removeAction = hasDeal || hasBid ? 'profile-archive-lot' : 'profile-delete-lot';
    var removeLabel = hasDeal || hasBid ? 'Переместить в архив' : ((lot.status || 'active') === 'draft' ? 'Удалить черновик' : 'Удалить объявление');
    openModal('<div class="modal-head"><div class="modal-head-text"><div class="modal-title">' + esc(lot.title) + '</div><div class="modal-sub">' + esc(lotStatusLabel(lot)) + ' · ' + rub(lot.price) + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body profile-lot-menu">' +
        '<a class="profile-lot-menu-row" href="#/product/' + encodeURIComponent(lot.id) + '" data-action="close-modal">' + icon('eye', 16) + '<span>Открыть объявление</span>' + icon('chevronRight', 14) + '</a>' +
        '<button type="button" class="profile-lot-menu-row" data-action="profile-edit-lot" data-id="' + esc(lot.id) + '">' + icon('edit', 16) + '<span>Редактировать</span>' + icon('chevronRight', 14) + '</button>' +
        '<button type="button" class="profile-lot-menu-row" data-action="share-product" data-id="' + esc(lot.id) + '">' + icon('share', 16) + '<span>Поделиться</span>' + icon('chevronRight', 14) + '</button>' +
        '<button type="button" class="profile-lot-menu-row danger" data-action="' + removeAction + '" data-id="' + esc(lot.id) + '">' + icon(hasDeal || hasBid ? 'archive' : 'trash', 16) + '<span>' + removeLabel + '</span>' + icon('chevronRight', 14) + '</button>' +
      '</div>', { narrow: true });
  }

  function editLotInPublish(id) {
    var lot = state.lots.filter(function (l) { return l.id === id; })[0];
    if (!lot) return;
    var catOpt = publishCategoryById(canonicalCategoryId(lot.category, lot.subcategory));
    var options = lot.paidOptions && lot.paidOptions.length ? lot.paidOptions.map(function (o, i) {
      var title = String(o.title || '');
      var optionId = title === 'Дополнительное фото' ? 'extra-photo' : title === 'Видео-обзор' ? 'review' : 'opt-' + i;
      return { id: optionId, title: o.title, price: String(o.price), on: o.on !== false, builtin: optionId === 'review' || optionId === 'extra-photo', videoName: '', duration: o.duration || 0 };
    }) : defaultPublishDraft().optionRows;
    state.publishDraft = normalizePublishDraft({
      mode: lot.auctionId ? 'auction' : 'fixed',
      title: lot.title,
      description: lot.description,
      descriptionHtml: lot.descriptionHtml || '',
      price: String(lot.price),
      startBid: String(lot.price),
      buyout: lot.auctionId ? String((state.auctions.filter(function (a) { return a.id === lot.auctionId; })[0] || {}).buyout || lot.price) : '',
      category: catOpt.id,
      customCategory: catOpt.id === 'other' ? String(lot.customCategory || lot.subcategory || '').slice(0, 40) : '',
      size: lot.size || 'M',
      wear: lot.wear || '1-2',
      scent: lot.scent || 'natural',
      photos: (lot.images || []).map(function (url, i) {
        return { type: 'image', url: url, thumb: (lot.thumbs || [])[i] || url };
      }),
      cover: 0,
      optionRows: options,
      delivery: lot.delivery || 'ready',
      packaging: lot.packaging !== false,
      rules: true
    });
    var existingVideo = String(lot.video || lot.videoCover || '');
    closeAllModals();
    publishVideo = null;
    openPublishModal(lot.id);
    if (existingVideo && publishDraftState) {
      publishVideo = {
        sourceFile: null,
        url: existingVideo,
        name: 'Видео лота',
        duration: Number(lot.videoDuration) || 0,
        status: 'ready',
        compressed: true,
        poster: lot.videoPoster || '',
        preview: lot.videoPoster || ''
      };
      publishDraftState.videoName = 'Видео лота';
      publishDraftState.videoDuration = Number(lot.videoDuration) || 0;
      publishDraftState.coverVideo = !!lot.videoCover;
      refreshPublishMedia();
      savePublishDraft(false);
    }
  }

  /* ============================================================
     Events
     ============================================================ */

  function bumpAnim() {
    state.ui.animTick = (Number(state.ui.animTick) || 0) + 1;
  }

  function rerenderKeepingFilters() {
    var open = document.body.classList.contains('filters-open');
    render();
    if (open) document.body.classList.add('filters-open');
  }

  function handleActionClick(e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');
    var id = el.getAttribute('data-id');
    var handled = true;

    switch (action) {
      case 'notif-toggle':
        toggleNotificationsPanel();
        break;
      case 'notif-close':
        closeNotificationsPanel();
        break;
      case 'notif-read-all':
        markAllNotificationsRead();
        break;
      case 'notif-open':
        openNotification(id);
        break;
      case 'journal-category':
        journalState.category = el.getAttribute('data-category') || 'all';
        journalState.limit = 3;
        journalRefreshFeed(true);
        break;
      case 'journal-reload':
        location.reload();
        break;
      case 'journal-load-more': {
        if (el.getAttribute('aria-busy') === 'true') break;
        var journalBefore = document.querySelectorAll('.journal-feed-grid .journal-card').length;
        el.setAttribute('aria-busy', 'true');
        el.classList.add('is-loading');
        var journalLoadLabel = el.querySelector('.journal-load-label');
        if (journalLoadLabel) journalLoadLabel.textContent = 'Загружаем ещё';
        setTimeout(function () {
          journalState.limit = Math.max(3, journalState.limit || 3) + 3;
          journalRefreshFeed(true);
          var cards = document.querySelectorAll('.journal-feed-grid .journal-card');
          if (cards[journalBefore] && window.innerWidth > 820) {
            try { cards[journalBefore].focus({ preventScroll: true }); } catch (err) {}
          }
        }, 180);
        break;
      }
      case 'age-gate-confirm':
        setAgeGateStatus('adult');
        render();
        break;
      case 'age-gate-deny':
        setAgeGateStatus('blocked');
        document.body.classList.remove('auth-mode', 'auth-input-focus');
        render();
        break;
      case 'order-flow-link':
        e.preventDefault();
        softNavigateTo('#/how-orders-work', { soft: true });
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'close-filters':
        document.body.classList.remove('filters-open');
        break;
      case 'toggle-scent-filter': {
        var scentGroup = $('#scentFilterGroup');
        var scentOpen = scentGroup ? !scentGroup.classList.contains('is-open') : false;
        if (scentGroup) {
          scentGroup.classList.toggle('is-open', scentOpen);
          var scentHead = scentGroup.querySelector('.filter-collapse-head');
          if (scentHead) scentHead.setAttribute('aria-expanded', scentOpen ? 'true' : 'false');
        }
        state.ui.scentFilterOpen = scentOpen;
        saveState();
        break;
      }
      case 'auth-mode':
        authUi.mode = el.getAttribute('data-mode') === 'login' ? 'login' : 'signup';
        authUi.step = 'form';
        authUi.signupStep = 'form';
        authUi.error = '';
        authUi.loading = false;
        authUi.fieldErrors = {};
        authUi.ageOk = false;
        authUi.emailSent = false;
        authUi.openEmail = false;
        authUi.loginFormOpen = false;
        authUi.values = {};
        renderAuthNow();
        break;
      case 'auth-login-toggle': {
        var loginPanelOpen = !authUi.loginFormOpen;
        authUi.loginFormOpen = loginPanelOpen;
        var loginPanel = $('#authLoginPanel');
        if (loginPanel) {
          loginPanel.classList.toggle('is-open', loginPanelOpen);
          loginPanel.inert = !loginPanelOpen;
        }
        el.classList.toggle('is-open', loginPanelOpen);
        el.setAttribute('aria-expanded', loginPanelOpen ? 'true' : 'false');
        if (loginPanelOpen) {
          setTimeout(function () {
            var loginInput = $('#authLoginId');
            if (loginInput) { try { loginInput.focus({ preventScroll: true }); } catch (e) {} }
          }, 460);
        }
        break;
      }
      case 'auth-close':
        closeAuthGate();
        break;
      case 'auth-signup-anon':
        authUi.signupStep = 'nickname';
        authUi.error = '';
        authUi.fieldErrors = {};
        renderAuthNow();
        break;
      case 'auth-signup-back':
        authUi.signupStep = authUi.signupStep === 'password' ? 'nickname' : 'choose';
        authUi.error = '';
        authUi.fieldErrors = {};
        authUi.ageOk = false;
        renderAuthNow();
        break;
      case 'open-auth':
        openAuthGate(null, AUTH_GATE_COPY.general);
        break;
      case 'auth-slide':
        restartAuthSliderFrom(Number(el.getAttribute('data-index')) || 0);
        break;
      case 'auth-toggle-password': {
        var pwTarget = $('#' + el.getAttribute('data-target'));
        if (pwTarget) {
          var showPw = pwTarget.type === 'password';
          pwTarget.type = showPw ? 'text' : 'password';
          el.innerHTML = icon(showPw ? 'eyeOff' : 'eye', 16);
          el.setAttribute('aria-label', showPw ? 'Скрыть пароль' : 'Показать пароль');
          try { pwTarget.focus({ preventScroll: true }); } catch (err) {}
        }
        break;
      }
      case 'auth-forgot':
        authUi.step = 'forgot';
        authUi.forgotTab = 'key';
        authUi.error = '';
        authUi.loading = false;
        authUi.fieldErrors = {};
        authUi.emailSent = false;
        renderAuthNow();
        break;
      case 'auth-back':
        authUi.step = 'form';
        authUi.error = '';
        authUi.loading = false;
        authUi.fieldErrors = {};
        authUi.emailSent = false;
        renderAuthNow();
        break;
      case 'auth-legal':
        openLegalSheet(el.getAttribute('data-doc'));
        break;
      case 'auth-quick':
        openQuickAuth(el.getAttribute('data-method') === 'ton' ? 'ton' : 'telegram');
        break;
      case 'auth-copy-key': {
        copyText(state.auth.recoveryKey || '', 'Секретный ключ скопирован');
        el.classList.add('is-copied');
        el.innerHTML = icon('check', 15) + 'Скопировано';
        if (authCopyTimer) clearTimeout(authCopyTimer);
        authCopyTimer = setTimeout(function () {
          if (!el || !el.isConnected) return;
          el.classList.remove('is-copied');
          el.innerHTML = icon('copy', 15) + 'Копировать код';
        }, 2200);
        break;
      }
      case 'auth-download-key':
        downloadRecoveryKeyFile();
        break;
      case 'auth-enter': {
        var savedBox = $('#authKeySaved');
        if (!savedBox || !savedBox.checked) {
          toast('Сначала подтвердите, что сохранили ключ', 'error');
          break;
        }
        state.auth.authenticated = true;
        state.auth.pendingKey = false;
        saveState();
        completeAuthEntry('Добро пожаловать на NOSHENO', { redirect: '#/catalog' });
        break;
      }
      case 'logout':
        openLogoutModal();
        break;
      case 'confirm-logout':
        authLogout();
        break;
      case 'delete-account':
        openDeleteAccountModal();
        break;
      case 'toggle-filters':
        document.body.classList.toggle('filters-open');
        break;
      case 'reset-filters':
        if (priceFilterTimer) { clearTimeout(priceFilterTimer); priceFilterTimer = null; }
        if (priceSliderTimer) { clearTimeout(priceSliderTimer); priceSliderTimer = null; }
        state.ui.filters = { wear: 'all', categories: [], scents: [], extras: [], priceMin: '', priceMax: '' };
        bumpAnim();
        state.ui.query = '';
        state.ui.page = 1;
        saveState();
        updateHeader();
        rerenderKeepingFilters();
        break;
      case 'filter-wear':
        state.ui.filters.wear = el.getAttribute('data-wear');
        bumpAnim();
        state.ui.page = 1;
        saveState();
        rerenderKeepingFilters();
        break;
      case 'toggle-sort-menu': {
        var sortWrap = el.closest('.mobile-sort-wrap');
        if (!sortWrap) break;
        var sortOpen = !sortWrap.classList.contains('is-open');
        $$('.mobile-sort-wrap.is-open').forEach(function (wrap) {
          if (wrap === sortWrap) return;
          wrap.classList.remove('is-open');
          var otherBtn = wrap.querySelector('.mobile-sort-btn');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });
        sortWrap.classList.toggle('is-open', sortOpen);
        el.setAttribute('aria-expanded', sortOpen ? 'true' : 'false');
        break;
      }
      case 'sort':
        closeMobileSortMenus();
        state.ui.sort = el.getAttribute('data-sort');
        bumpAnim();
        state.ui.page = 1;
        saveState();
        render();
        break;
      case 'favorites-sort': {
        var nextFavSort = el.getAttribute('data-sort');
        var knownFavSort = FAVORITES_SORTS.some(function (item) { return item.id === nextFavSort; });
        if (!knownFavSort || favoritesSort() === nextFavSort) break;
        state.ui.favoritesSort = nextFavSort;
        saveState();
        render();
        var activeFavSortBtn = document.querySelector('.fav-sort [data-action="favorites-sort"][data-sort="' + nextFavSort + '"]');
        if (activeFavSortBtn) { try { activeFavSortBtn.focus({ preventScroll: true }); } catch (e) {} }
        break;
      }
      case 'view-mode':
        state.ui.view = el.getAttribute('data-view');
        bumpAnim();
        saveState();
        render();
        break;
      case 'catalog-page': {
        var nextPage = Number(el.getAttribute('data-page')) || 1;
        if (nextPage === state.ui.page) break;
        state.ui.page = nextPage;
        bumpAnim();
        saveState();
        render();
        var catalogMain = document.querySelector('.catalog-main');
        if (catalogMain) {
          catalogMain.classList.add('is-page-transition');
          setTimeout(function () {
            var liveMain = document.querySelector('.catalog-main');
            if (liveMain) liveMain.classList.remove('is-page-transition');
          }, 520);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      }
      case 'load-demo':
        state.showDemo = true;
        bumpAnim();
        saveState();
        render();
        toast('Демо-витрина загружена. Её можно скрыть в любой момент', 'info');
        break;
      case 'hide-demo':
        state.showDemo = false;
        saveState();
        render();
        toast('Демо-витрина скрыта', 'info');
        break;
      case 'toggle-wish': {
        var wid = id;
        var wishLot = getLotById(wid);
        var idx = state.wishlist.indexOf(wid);
        var added = idx === -1;
        /* Guards only apply to saving: anything already saved — including lots
           that were sold or delisted since — must stay removable. */
        if (added) {
          if (isOwnLot(wishLot)) { toast('Своё объявление нельзя добавить в избранное', 'info'); break; }
          if (lotIsUnavailable(wishLot)) { toast('Объявление больше недоступно', 'info'); break; }
          state.wishlist.push(wid);
        } else {
          state.wishlist.splice(idx, 1);
        }
        var likedLot = getLotById(wid);
        if (likedLot) {
          likedLot.favorites = Math.max(0, (Number(likedLot.favorites) || 0) + (added ? 1 : -1));
          if (added) recordStatsFavorite(likedLot);
        }
        saveState();
        /* The heart answers immediately, the page catches up after the beat. */
        $$('[data-action="toggle-wish"][data-id="' + wid + '"]').forEach(function (heart) {
          heart.classList.toggle('active', added);
          heart.classList.toggle('is-active', added);
          heart.setAttribute('aria-pressed', added ? 'true' : 'false');
          var nextLabel = added ? 'Убрать из избранного' : 'В избранное';
          heart.setAttribute('aria-label', nextLabel);
          heart.setAttribute('title', nextLabel);
          heart.classList.remove('is-popping');
          void heart.offsetWidth;
          heart.classList.add('is-popping');
          setTimeout(function () { heart.classList.remove('is-popping'); }, 460);
          var wishLabel = heart.querySelector('.ref-wish-label');
          if (wishLabel) wishLabel.textContent = added ? 'В избранном' : 'Добавить в избранное';
        });
        if (currentRoute.name === 'favorites') {
          if (!added) {
            /* Let the card leave before the grid closes the gap, then offer undo. */
            var leavingCard = el.closest ? el.closest('.product-card') : null;
            if (leavingCard) leavingCard.classList.add('is-fav-leaving');
            toast('Убрано из избранного', 'info', {
              actionLabel: 'Вернуть',
              duration: 6500,
              onAction: function () { restoreFavorite(wid, idx); }
            });
          }
          setTimeout(function () {
            if (currentRoute.name === 'favorites') render();
          }, 260);
        }
        break;
      }
      case 'toggle-follow': {
        var followSellerId = el.getAttribute('data-seller');
        if (!followSellerId) break;
        if (!Array.isArray(state.follows)) state.follows = [];
        var followIdx = state.follows.indexOf(followSellerId);
        var nowFollowing = followIdx === -1;
        if (nowFollowing) state.follows.push(followSellerId);
        else state.follows.splice(followIdx, 1);
        saveState();
        $$('[data-action="toggle-follow"][data-seller="' + followSellerId + '"]').forEach(function (btn) {
          btn.classList.toggle('is-active', nowFollowing);
          btn.setAttribute('aria-pressed', nowFollowing ? 'true' : 'false');
          var label = btn.querySelector('.ref-follow-label');
          if (label) label.textContent = nowFollowing ? 'Вы подписаны' : 'Подписаться';
        });
        $$('[data-follow-count][data-seller="' + followSellerId + '"]').forEach(function (counter) {
          var base = Math.max(0, Number(counter.getAttribute('data-follow-base')) || 0);
          counter.textContent = formatFollowerCount(base + (nowFollowing ? 1 : 0));
        });
        break;
      }
      case 'open-lot':
        if (el._suppressClick) break;
        if (id) navigateTo('#/product/' + encodeURIComponent(id));
        break;
      case 'card-media-prev':
        scrollCardMedia(el.closest('.product-media'), -1, false);
        break;
      case 'card-media-next':
        scrollCardMedia(el.closest('.product-media'), 1, false);
        break;
      case 'card-media-dot':
        scrollCardMedia(el.closest('.product-media'), Number(el.getAttribute('data-index')), true);
        break;
      case 'add-to-cart':
        addToCart(id);
        break;
      case 'remove-cart':
        if (el.getAttribute('data-inline') === '1') {
          /* Update the card and header in place: a full route render used to
             reset the catalog scroll position on phones. */
          removeCartItem(id, { drawer: false, toast: false });
        } else {
          removeCartItem(id);
        }
        break;
      case 'checkout-cart':
        if (guardAuth({ type: 'checkout-cart', href: location.hash || '#/catalog' }, AUTH_GATE_COPY.checkout)) break;
        openCheckoutForCart();
        break;
      case 'request-order':
        if (guardAuth({ type: 'delivery-request', lotId: id, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.delivery)) break;
        openDeliveryRequestModal(id);
        break;
      case 'delivery-offer':
        openDeliveryOfferModal(el.getAttribute('data-request'));
        break;
      case 'cancel-delivery-request':
        cancelDeliveryRequest(el.getAttribute('data-request'));
        break;
      case 'decline-delivery-request':
        declineDeliveryRequestBySeller(el.getAttribute('data-request'));
        break;
      case 'decline-delivery-offer':
        declineDeliveryOffer(el.getAttribute('data-request'));
        break;
      case 'reopen-delivery-request':
        reopenDeliveryRequest(el.getAttribute('data-request'));
        break;
      case 'delivery-ask-point':
        askDeliveryPoint(el.getAttribute('data-request'));
        break;
      case 'demo-reject-buyer-request':
        demoRejectBuyerRequest(el.getAttribute('data-request'));
        break;
      case 'open-buyer-requests':
        buyerRequestsTab = 'buyer';
        navigateTo('#/requests');
        break;
      case 'open-seller-requests':
        buyerRequestsTab = 'seller';
        navigateTo('#/requests');
        break;
      case 'open-buyer-request':
        openBuyerRequestModal();
        break;
      case 'request-tab':
        buyerRequestsTab = el.getAttribute('data-tab') === 'seller' ? 'seller' : 'buyer';
        render();
        break;
      case 'request-filter-reset':
        buyerRequestFilters = { category: '', size: '' };
        render();
        break;
      case 'open-buyer-offer':
        openBuyerOfferModal(el.getAttribute('data-request'));
        break;
      case 'accept-buyer-offer':
        acceptBuyerOfferAction(el.getAttribute('data-offer'));
        break;
      case 'decline-buyer-offer':
        declineBuyerOfferAction(el.getAttribute('data-offer'));
        break;
      case 'ask-buyer-offer':
        askBuyerOfferAction(el.getAttribute('data-offer'));
        break;
      case 'withdraw-buyer-offer':
        withdrawBuyerOfferAction(el.getAttribute('data-offer'));
        break;
      case 'open-close-buyer-request':
        openCloseBuyerRequestModal(el.getAttribute('data-request'));
        break;
      case 'confirm-close-buyer-request':
        confirmCloseBuyerRequest(el.getAttribute('data-request'));
        break;
      case 'order-lot':
        if (guardAuth({ type: 'checkout-lot', lotId: id, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.checkout)) break;
        openCheckoutForLot(id);
        break;
      case 'gallery-prev':
        setGalleryIndex(galleryState.index - 1);
        break;
      case 'gallery-next':
        setGalleryIndex(galleryState.index + 1);
        break;
      case 'gallery-thumb':
        setGalleryIndex(Number(el.getAttribute('data-index')));
        break;
      case 'gallery-dot':
        setGalleryIndex(Number(el.getAttribute('data-index')));
        break;
      case 'gallery-open': {
        var openLot = getLotById(galleryState.lotId);
        var openImages = openLot ? lotImages(openLot) : [];
        var openVideo = openLot ? (openLot.video || openLot.videoCover || '') : '';
        if (openVideo && openImages.length && galleryState.index === openImages.length) videoModal(openLot.id);
        else openGalleryLightbox(galleryState.index);
        break;
      }
      case 'lightbox-close':
        closeModal();
        break;
      case 'lightbox-prev': {
        var prevCount = lotGalleryCount(getLotById(lightboxState.lotId));
        lightboxState.index = (lightboxState.index - 1 + prevCount) % prevCount;
        updateLightbox();
        break;
      }
      case 'lightbox-next': {
        var nextCount = lotGalleryCount(getLotById(lightboxState.lotId));
        lightboxState.index = (lightboxState.index + 1) % nextCount;
        updateLightbox();
        break;
      }
      case 'lightbox-dot':
        lightboxState.index = Number(el.getAttribute('data-index'));
        updateLightbox();
        break;
      case 'share-product':
        shareProductModal(id);
        break;
      case 'product-menu':
        productMenuModal(id);
        break;
      case 'report-product': {
        var reportTarget = getLotById(id);
        if (isOwnLot(reportTarget)) { toast('На своё объявление пожаловаться нельзя', 'info'); break; }
        if (reportTarget) {
          appendModerationReport({
            applicant: state.user.userId,
            targetType: 'lot',
            targetId: reportTarget.id,
            targetTitle: reportTarget.title,
            seller: reportTarget.sellerId || '',
            category: 'Жалоба на объявление',
            text: 'Пользователь пожаловался на объявление из карточки товара: проверьте описание, фото и цену.',
            attachments: 0
          });
        }
        closeModal();
        toast('Жалоба отправлена модератору — она появится в разделе «Жалобы»', 'success');
        break;
      }
      case 'open-video':
        videoModal(id);
        break;
      case 'individual-request':
        openBuyerRequestModal();
        break;
      case 'chat-seller':
        if (el.tagName === 'A') e.preventDefault();
        if (guardAuth({ type: 'chat', sellerId: el.getAttribute('data-seller'), lotId: el.getAttribute('data-lot') || null, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.chat)) break;
        openChatWithSeller(el.getAttribute('data-seller'), el.getAttribute('data-lot') || null);
        break;
      case 'start-chat':
        if (guardAuth({ type: 'chat', sellerId: el.getAttribute('data-seller'), lotId: el.getAttribute('data-lot') || null, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.chat)) break;
        openChatWithSeller(el.getAttribute('data-seller'), el.getAttribute('data-lot') || null);
        break;
      case 'dismiss-anti-leak':
        dismissAntiLeak(id);
        break;
      case 'buy-ppv':
        if (guardAuth({ type: 'ppv', chatId: el.getAttribute('data-chat'), msgId: el.getAttribute('data-msg'), href: location.hash || '#/catalog' }, AUTH_GATE_COPY.ppv)) break;
        buyPpvModal(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'confirm-ppv':
        if (guardAuth({ href: location.hash || '#/catalog' }, AUTH_GATE_COPY.ppv)) break;
        unlockPpv(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'ppv-full':
        openPpvFull(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'chat-info':
        sellerInfoModal(id);
        break;
      case 'chat-menu':
        chatMenuModal(id);
        break;
      case 'open-review':
        openReviewModal(el.getAttribute('data-order'), el.getAttribute('data-seller'), el.getAttribute('data-from') === 'chat' ? 'chat' : 'purchase');
        break;
      case 'review-star': {
        var starWrap = el.closest('[data-review-stars]');
        var starForm = el.closest('form');
        var starValue = Number(el.getAttribute('data-value')) || 5;
        if (starWrap) {
          $$('.review-star', starWrap).forEach(function (star) {
            var active = Number(star.getAttribute('data-value')) <= starValue;
            star.classList.toggle('is-active', active);
            if (star === el || active) {
              star.classList.remove('is-bouncing');
              void star.offsetWidth;
              star.classList.add('is-bouncing');
              setTimeout(function () { star.classList.remove('is-bouncing'); }, 360);
            }
          });
        }
        if (starForm) starForm.querySelector('[name="rating"]').value = starValue;
        break;
      }
      case 'clear-chat':
        clearChatModal(id);
        break;
      case 'toggle-chat-block': {
        var blockChat = chatById(id);
        if (blockChat) {
          blockChat.blockedByMe = !blockChat.blockedByMe;
          saveState();
          closeModal();
          render();
          updateHeader();
          toast(blockChat.blockedByMe ? 'Чат заблокирован' : 'Чат разблокирован', blockChat.blockedByMe ? 'info' : 'success');
        }
        break;
      }
      case 'confirm-clear-chat': {
        var chat = chatById(id);
        if (chat) {
          chat.messages = [];
          chat.updatedAt = Date.now();
          saveState();
        }
        closeModal();
        render();
        updateHeader();
        toast('Переписка очищена', 'info');
        break;
      }
      case 'report-user': {
        var reportChat = chatById(id);
        var reportSellerId = reportChat ? reportChat.sellerId : null;
        if (guardAuth({ type: 'complaint', sellerId: reportSellerId, chatId: id, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.complaint)) break;
        closeModal();
        openComplaintModal(reportSellerId, id);
        break;
      }
      case 'attach-chat': {
        var chatFileInput = $('#chatFile');
        if (chatFileInput) chatFileInput.click();
        break;
      }
      case 'chat-attach-remove':
        removeChatAttachment(Number(el.getAttribute('data-index')));
        break;
      case 'chat-pin':
        chatPinToggle(el.getAttribute('data-id'));
        break;
      case 'chat-gallery':
        chatGalleryModal(el.getAttribute('data-id'));
        break;
      case 'chat-gallery-view':
        openChatImage(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'chat-gallery-tab':
        filterChatGallery(el.getAttribute('data-kind'));
        break;
      case 'chat-notify-settings':
        chatNotifySettings();
        break;
      case 'chat-notify-toggle':
        toggleChatNotifyPref(el.getAttribute('data-key'));
        break;
      case 'chat-edit':
        editChatMessageModal(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'confirm-chat-edit':
        saveChatMessageEdit(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'chat-delete':
        deleteChatMessageModal(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'confirm-chat-delete':
        deleteChatMessage(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'ppv-restore':
        restorePpvAccess(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'toggle-emoji': {
        var wrap = el.closest('.composer-emoji');
        if (!wrap) break;
        var existing = wrap.querySelector('.emoji-pop');
        if (existing) { existing.remove(); break; }
        var emojis = ['😊', '😍', '🔥', '❤️', '💋', '💎', '🎁', '✨', '👀', '🖤', '🥰', '💦'];
        var pop = document.createElement('div');
        pop.className = 'emoji-pop';
        pop.innerHTML = emojis.map(function (em) { return '<button type="button" data-action="insert-emoji" data-emoji="' + em + '">' + em + '</button>'; }).join('');
        wrap.appendChild(pop);
        break;
      }
      case 'insert-emoji': {
        var em = el.getAttribute('data-emoji') || '';
        var input = $('#chatInput');
        if (input) {
          var start = input.selectionStart || input.value.length;
          var end = input.selectionEnd || input.value.length;
          input.value = input.value.slice(0, start) + em + input.value.slice(end);
          input.focus();
          try { input.setSelectionRange(start + em.length, start + em.length); } catch (e) {}
        }
        break;
      }
      case 'copy-order':
        copyText('#' + id, 'Номер заказа скопирован');
        break;
      case 'copy-link':
        copyText(el.getAttribute('data-link'), 'Ссылка скопирована');
        break;
      case 'open-confirm-receipt':
        confirmReceiptModal(id);
        break;
      case 'advance-order':
        advanceOrderDemo(id);
        break;
      case 'report-order-problem':
      case 'open-dispute':
        openOrderProblemModal(id);
        break;
      case 'review-reply':
        openReviewReplyModal(id);
        break;
      case 'problem-photo-open':
        problemScreenshotModal(el.getAttribute('data-src'));
        break;
      case 'order-problem-add-photo': {
        var problemInput = $('#orderProblemInput');
        if (problemInput) problemInput.click();
        break;
      }
      case 'order-problem-remove-photo': {
        var photoIndex = Number(el.getAttribute('data-index'));
        if (!isNaN(photoIndex)) orderProblemPhotos.splice(photoIndex, 1);
        renderOrderProblemPhotos();
        break;
      }
      case 'order-filter':
        state.ui.orderFilter = el.getAttribute('data-filter');
        saveState();
        render();
        break;
      case 'faq-toggle': {
        var item = el.closest('.faq-item');
        if (item) item.classList.toggle('open');
        break;
      }
      case 'verify-seller':
        if (isSellBlocked()) retryVerificationModal();
        else openPublishModal();
        break;
      case 'choose-avatar': {
        var avInput = $('#settingsAvatarFile');
        if (avInput) avInput.click();
        break;
      }
      case 'remove-avatar':
        state.user.avatar = null;
        saveState();
        updateHeader();
        var settingsAvatar = $('#settingsAvatar');
        if (settingsAvatar) settingsAvatar.textContent = String(state.user.nickname).charAt(0).toUpperCase();
        break;
      case 'reset-data':
        resetDataModal();
        break;
      case 'confirm-reset':
        doReset();
        break;
      case 'delete-lot':
        deleteLot(id);
        break;
      case 'confirm-delete-lot': {
        removeOffersForDeletedLot(id);
        state.lots = state.lots.filter(function (l) { return l.id !== id; });
        state.wishlist = state.wishlist.filter(function (w) { return w !== id; });
        state.cart = state.cart.filter(function (c) { return c.lotId !== id; });
        saveState();
        closeModal();
        updateHeader();
        if (location.hash.indexOf('#/product/') === 0) location.hash = '#/catalog';
        else render();
        toast('Объявление удалено', 'info');
        break;
      }
      case 'remove-photo': {
        var photoIndex = Number(el.getAttribute('data-index'));
        if (!isNaN(photoIndex)) sellPhotos.splice(photoIndex, 1);
        updateUploadGrid();
        break;
      }
      case 'cancel-dispute':
        cancelDisputeModal(id);
        break;
      case 'confirm-cancel-dispute': {
        var d = disputeById(id);
        if (d) {
          d.status = 'closed';
          d.closedAt = Date.now();
          d.messages.push({ from: 'system', text: 'Обращение закрыто покупателем. Статус заказа не изменился.', ts: Date.now() });
          pushNotification({
            type: 'order',
            title: 'Обращение №' + supportRequestNumber(d) + ' закрыто',
            text: 'Статус: обращение закрыто',
            link: '#/disputes/' + d.id
          });
          saveState();
        }
        closeModal();
        render();
        toast('Обращение закрыто', 'info');
        break;
      }
      case 'open-publish':
        if (el.tagName === 'A') e.preventDefault();
        openPublishModal();
        break;
      case 'close-publish':
        closePublishModal();
        break;
      case 'publish-mode':
        setPublishMode(el.getAttribute('data-mode'));
        break;
      case 'publish-format': {
        var fmt = el.getAttribute('data-format');
        var editor = $('#publishDesc');
        if (editor) {
          editor.focus();
          try { document.execCommand(fmt, false, null); } catch (err) {}
          editor.dispatchEvent(new Event('input', { bubbles: true }));
        }
        break;
      }
      case 'publish-media-add': {
        var mediaInput = $('#publishMediaInput');
        if (mediaInput) mediaInput.click();
        break;
      }
      case 'publish-media-remove': {
        var mediaIndex = Number(el.getAttribute('data-index'));
        if (!isNaN(mediaIndex) && publishDraftState) {
          publishDraftState.photos.splice(mediaIndex, 1);
          if (publishDraftState.cover > mediaIndex) publishDraftState.cover--;
          if (publishDraftState.cover >= publishDraftState.photos.length) publishDraftState.cover = 0;
          refreshPublishMedia();
          savePublishDraft(false);
        }
        break;
      }
      case 'publish-set-cover': {
        var coverIndex = Number(el.getAttribute('data-index'));
        if (!isNaN(coverIndex) && publishDraftState) {
          var coverPhoto = (publishDraftState.photos || []).splice(coverIndex, 1)[0];
          if (coverPhoto) {
            publishDraftState.photos.unshift(coverPhoto);
            publishDraftState.cover = 0;
            publishDraftState.coverVideo = false;
            refreshPublishMedia();
            savePublishDraft(false);
          }
        }
        break;
      }
      case 'publish-video-cover':
        if (publishDraftState) {
          publishDraftState.coverVideo = !publishDraftState.coverVideo;
          refreshPublishMedia();
          savePublishDraft(false);
        }
        break;
      case 'publish-video-clear':
        publishVideo = null;
        if (publishDraftState) { publishDraftState.videoName = ''; publishDraftState.videoDuration = 0; publishDraftState.coverVideo = false; refreshPublishMedia(); savePublishDraft(false); }
        break;
      case 'publish-video-retry':
        if (publishVideo && publishVideo.sourceFile) processPublishVideo(publishVideo.sourceFile);
        break;
      case 'publish-video-skip':
        publishVideo = null;
        if (publishDraftState) { publishDraftState.videoName = ''; publishDraftState.videoDuration = 0; publishDraftState.coverVideo = false; refreshPublishMedia(); savePublishDraft(false); }
        toast('Публикация продолжится без видео', 'info');
        break;
      case 'publish-preview-fav':
        publishPreviewWished = !publishPreviewWished;
        el.classList.toggle('active', publishPreviewWished);
        break;
      case 'publish-promo-pay': {
        if (!publishDraftState) break;
        var promoAmount = promotionCostRub(publishDraftState);
        if (!promoAmount) {
          toast('Выберите Premium или закрепление', 'info');
          break;
        }
        openPromotionPaymentOverlay(promoAmount, function () {
          publishPromoPaid = true;
          var publishForm = document.querySelector('form[data-form="publish-lot"]');
          if (publishForm) publishForm.requestSubmit();
        });
        break;
      }
      case 'promo-pay-method': {
        var payBox = el.closest('.publish-payment-overlay');
        if (payBox) $$('.publish-payment-method', payBox).forEach(function (button) { button.classList.toggle('is-active', button === el); });
        break;
      }
      case 'promo-pay-cancel': {
        var payCancelBox = el.closest('.publish-payment-overlay');
        if (payCancelBox) payCancelBox.remove();
        pendingPromotionPayment = null;
        break;
      }
      case 'promo-pay-confirm': {
        var payment = pendingPromotionPayment;
        if (!payment) break;
        var payCard = el.closest('.publish-payment-overlay');
        if (payCard) payCard.remove();
        pendingPromotionPayment = null;
        toast('Оплата прошла. Публикуем объявление', 'success');
        if (typeof payment.callback === 'function') {
          setTimeout(function () { payment.callback(); }, 80);
        }
        break;
      }
      case 'publish-preview-jump': {
        var previewBox = document.querySelector('#publishInlinePreview');
        if (previewBox) {
          var inline = previewBox.querySelector('.publish-inline-toggle');
          if (previewBox.classList.contains('is-collapsed') && inline) inline.click();
          previewBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        break;
      }
      case 'save-publish-draft':
        savePublishDraftManually();
        break;
      case 'publish-promo-premium':
        if (publishDraftState && !editingPublishLotId) {
          var premiumInfo = premiumLimitInfo(publishDraftState.category);
          if (!premiumInfo.available && !publishDraftState.premium) break;
          publishDraftState.premium = !publishDraftState.premium;
          publishPromoPaid = false;
          refreshPublishPromoPanel();
          savePublishDraft(false);
        }
        break;
      case 'publish-promo-pin':
        if (publishDraftState && !editingPublishLotId) {
          var pinValue = String(el.getAttribute('data-pin') || '');
          if (!PIN_PRICES_RUB[pinValue]) break;
          publishDraftState.pin = publishDraftState.pin === pinValue ? '' : pinValue;
          publishPromoPaid = false;
          refreshPublishPromoPanel();
          savePublishDraft(false);
        }
        break;
      case 'publish-category':
        if (publishDraftState) { publishDraftState.category = el.getAttribute('data-value'); refreshPublishCategory(); savePublishDraft(false); }
        break;
      case 'publish-size':
        if (publishDraftState) { publishDraftState.size = el.getAttribute('data-value'); $$('[data-action="publish-size"]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-value') === publishDraftState.size); }); updatePublishInlinePreview(); savePublishDraft(false); }
        break;
      case 'publish-foot-size':
        if (publishDraftState) { publishDraftState.footSize = el.getAttribute('data-value'); $$('[data-action="publish-foot-size"]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-value') === publishDraftState.footSize); }); updatePublishInlinePreview(); savePublishDraft(false); }
        break;
      case 'publish-wear':
        if (publishDraftState) { publishDraftState.wear = el.getAttribute('data-value'); $$('[data-action="publish-wear"]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-value') === publishDraftState.wear); }); updatePublishInlinePreview(); savePublishDraft(false); }
        break;
      case 'publish-scent':
        if (publishDraftState) { publishDraftState.scent = el.getAttribute('data-value'); $$('[data-action="publish-scent"]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-value') === publishDraftState.scent); }); updatePublishInlinePreview(); savePublishDraft(false); }
        break;
      case 'publish-duration':
        if (publishDraftState) { publishDraftState.duration = Number(el.getAttribute('data-value')) || 24; $$('[data-action="publish-duration"]').forEach(function (b) { b.classList.toggle('active', Number(b.getAttribute('data-value')) === publishDraftState.duration); }); savePublishDraft(false); }
        break;
      case 'publish-toggle-options': {
        var optionsBody = $('#publishOptionsBody');
        var optionsToggle = $('#publishOptionsToggle');
        var optionsSection = $('#publishOptionsSection');
        if (optionsBody) {
          var openOptions = !optionsBody.classList.contains('is-open');
          optionsBody.classList.toggle('is-open', openOptions);
          if (optionsToggle) {
            optionsToggle.innerHTML = (openOptions ? 'Скрыть' : 'Показать') + icon('chevronDown', 13);
            optionsToggle.setAttribute('aria-expanded', openOptions ? 'true' : 'false');
          }
          if (optionsSection) optionsSection.classList.toggle('is-open', openOptions);
        }
        break;
      }
      case 'publish-add-option':
        if (publishDraftState && publishDraftState.optionRows.length < 5) {
          publishDraftState.optionRows.push({ id: uid('opt'), title: 'Своя опция', price: '3', on: false, builtin: false, videoName: '', duration: 0 });
          refreshPublishOptions();
          var newRow = document.querySelector('.publish-option-row[data-option-index="' + (publishDraftState.optionRows.length - 1) + '"]');
          if (newRow) { newRow.classList.add('is-entering'); setTimeout(function () { newRow.classList.remove('is-entering'); }, 320); }
          var lastTitle = $('[data-publish-option-title="' + (publishDraftState.optionRows.length - 1) + '"]');
          if (lastTitle) { lastTitle.focus(); lastTitle.select(); }
        }
        break;
      case 'publish-remove-option': {
        var optIndex = Number(el.getAttribute('data-index'));
        if (publishDraftState && optIndex > 0) {
          var removeRow = el.closest('.publish-option-row');
          if (removeRow) {
            removeRow.classList.add('is-leaving');
            setTimeout(function () {
              if (!publishDraftState || !publishDraftState.optionRows[optIndex]) return;
              publishDraftState.optionRows.splice(optIndex, 1);
              refreshPublishOptions();
            }, 180);
          } else {
            publishDraftState.optionRows.splice(optIndex, 1);
            refreshPublishOptions();
          }
        }
        break;
      }
      case 'publish-option-video': {
        var optVideoIndex = Number(el.getAttribute('data-index'));
        var optFile = $('#publishOptionVideoInput');
        if (optFile) { optFile.setAttribute('data-index', String(optVideoIndex)); optFile.click(); }
        break;
      }
      case 'publish-option-info': {
        var optionInfoOpen = !el.classList.contains('is-open');
        $$('.publish-option-info.is-open').forEach(function (b) { if (b !== el) b.classList.remove('is-open'); });
        el.classList.toggle('is-open', optionInfoOpen);
        el.setAttribute('aria-expanded', optionInfoOpen ? 'true' : 'false');
        break;
      }
      case 'publish-premium-peek':
        publishPreviewPeek = !publishPreviewPeek;
        updatePublishInlinePreview();
        {
          var peekBtn = document.querySelector('[data-action="publish-premium-peek"]');
          if (peekBtn) peekBtn.classList.toggle('is-active', publishPreviewPeek);
        }
        break;
      case 'publish-inline-toggle': {
        var inlinePreview = $('#publishInlinePreview');
        var inlineBody = $('#publishInlinePreviewBody');
        if (inlinePreview) {
          var collapsed = inlinePreview.classList.toggle('is-collapsed');
          el.innerHTML = icon(collapsed ? 'plus' : 'minus', 14);
          el.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
          el.setAttribute('aria-label', collapsed ? 'Развернуть предпросмотр' : 'Свернуть предпросмотр');
          if (inlineBody) inlineBody.style.maxHeight = '';
        }
        break;
      }
      case 'publish-preview':
        savePublishDraft(true);
        openPublishPreview();
        break;
      case 'publish-preview-back':
        openPublishModal(null, true);
        break;
      case 'share-profile':
        shareProfileLink(el.getAttribute('data-seller') || 'me');
        break;
      case 'profile-tab': {
        var nextProfileTab = el.getAttribute('data-tab') === 'reviews' ? 'reviews' : 'listings';
        var tabFilter = el.getAttribute('data-filter');
        if (tabFilter && ['active', 'moderation', 'sold', 'rejected'].indexOf(tabFilter) !== -1) profileLotFilter = tabFilter;
        if (nextProfileTab === profileTab && el.getAttribute('data-filter')) { renderProfileWithFade(); break; }
        profileTab = nextProfileTab;
        renderProfileWithFade();
        break;
      }
      case 'profile-lot-filter':
        profileLotFilter = el.getAttribute('data-filter') || 'active';
        if (['active', 'moderation', 'sold', 'rejected'].indexOf(profileLotFilter) === -1) profileLotFilter = 'active';
        renderProfileWithFade();
        break;
      case 'profile-review-filter':
        profileReviewFilter = el.getAttribute('data-filter') || 'all';
        profileReviewsLimit = 4;
        renderProfileWithFade();
        break;
      case 'profile-review-sort':
        profileReviewSort = el.getAttribute('data-sort') || 'new';
        profileReviewsLimit = 4;
        renderProfileWithFade();
        break;
      case 'profile-reviews-more':
        profileReviewsLimit = (Number(profileReviewsLimit) || 4) + 4;
        render();
        break;
      case 'profile-review-expand': {
        var reviewBody = el.parentNode ? el.parentNode.querySelector('.pf-review-text') : null;
        if (reviewBody) {
          var expanded = reviewBody.classList.toggle('is-clamped') === false;
          el.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          el.textContent = expanded ? 'Свернуть' : 'Читать полностью';
        }
        break;
      }
      case 'report-profile':
        if (guardAuth({ type: 'complaint', sellerId: el.getAttribute('data-id'), href: location.hash || '#/catalog' }, AUTH_GATE_COPY.complaint)) break;
        openComplaintModal(el.getAttribute('data-id'), null, { title: 'Жалоба на профиль', lead: 'Опишите, что нарушает правила площадки — модератор проверит обращение в течение 24 часов', category: 'Жалоба на профиль' });
        break;
      case 'report-review': {
        var reportedReview = (state.reviews || []).filter(function (r) { return r.id === id; })[0];
        var reportedSeller = reportedReview ? reportedReview.sellerId : null;
        if (guardAuth({ type: 'complaint', sellerId: reportedSeller, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.complaint)) break;
        openComplaintModal(reportedSeller, null, { title: 'Жалоба на отзыв', lead: 'Опишите, почему отзыв нарушает правила. Модератор проверит его вручную', category: 'Жалоба на отзыв' });
        break;
      }
      case 'profile-lot-menu':
        openProfileLotMenu(el.getAttribute('data-id'));
        break;
      case 'open-profile-settings':
        openProfileSettings();
        break;
      case 'profile-settings-tab': {
        profileSettingsTab = el.getAttribute('data-tab') || 'appearance';
        if (profileSettingsTab === 'seller' && !currentUserIsSeller()) profileSettingsTab = 'appearance';
        $$('.profile-settings-tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === profileSettingsTab); });
        $$('[data-profile-panel]').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-profile-panel') === profileSettingsTab); });
        break;
      }
      case 'stats-period': {
        var statsPeriod = String(el.getAttribute('data-period') || '30');
        state.ui.statsPeriod = SELLER_STATS_PERIODS.some(function (p) { return p.id === statsPeriod; }) ? statsPeriod : '30';
        saveState();
        render();
        break;
      }
      case 'stats-earned-info':
        openStatsEarnedInfo();
        break;
      case 'stats-retry':
        render();
        break;
      case 'profile-banner-choose': {
        var pbInput = $('#profileBannerInput');
        if (pbInput) pbInput.click();
        break;
      }
      case 'profile-banner-remove':
        profileBannerTemp = '';
        profileBannerAspectTemp = 0;
        markProfileSettingsDirty();
        var pbPreview = $('#profileBannerPreview');
        if (pbPreview) { pbPreview.classList.remove('has-image'); pbPreview.style.backgroundImage = ''; pbPreview.style.backgroundPosition = ''; pbPreview.style.aspectRatio = ''; pbPreview.style.height = ''; }
        el.hidden = true;
        break;
      case 'profile-avatar-choose': {
        var paInput = $('#profileAvatarInput');
        if (paInput) paInput.click();
        break;
      }
      case 'profile-avatar-reset':
        profileAvatarTemp = '';
        markProfileSettingsDirty();
        var paPreview = $('#profileAvatarPreview');
        if (paPreview) {
          paPreview.innerHTML = '<span>' + esc(String(state.user.nickname).charAt(0).toUpperCase()) + '</span>';
          paPreview.classList.remove('is-fresh-avatar');
        }
        el.hidden = true;
        break;
      case 'profile-welcome-photo-choose': {
        var pwpInput = $('#profileWelcomePhotoInput');
        if (pwpInput) pwpInput.click();
        break;
      }
      case 'profile-welcome-photo-remove':
        profileWelcomePhotoTemp = '';
        markProfileSettingsDirty();
        updateProfileWelcomePhotoUi();
        break;
      case 'profile-settings-cancel':
        closeModal();
        break;
      case 'profile-toggle-password': {
        var pwdEl = $('#' + el.getAttribute('data-target'));
        if (pwdEl) {
          var showProfilePwd = pwdEl.type === 'password';
          pwdEl.type = showProfilePwd ? 'text' : 'password';
          el.innerHTML = icon(showProfilePwd ? 'eyeOff' : 'eye', 16);
          el.setAttribute('aria-label', showProfilePwd ? 'Скрыть пароль' : 'Показать пароль');
        }
        break;
      }
      case 'profile-copy-key':
        copyText(state.auth.recoveryKey || '', 'Резервный ключ скопирован');
        break;
      case 'profile-copy-id': {
        var idInput = $('#profileUserId');
        var idValue = (idInput && idInput.value) || state.user.userId || '';
        copyText(String(idValue), 'ID пользователя скопирован');
        break;
      }
      case 'copy-user-id':
        copyText(el.getAttribute('data-user-id') || '', 'ID пользователя скопирован');
        break;
      case 'profile-connect-telegram':
        if (state.auth.method === 'telegram') {
          state.auth.method = 'nickname';
          toast('Telegram-бот отключён', 'info');
        } else {
          state.auth.method = 'telegram';
          toast('Telegram-бот подключён', 'success');
        }
        saveState();
        break;
      case 'profile-edit-lot':
        editLotInPublish(el.getAttribute('data-id'));
        break;
      case 'profile-archive-lot':
        var archiveLot = state.lots.filter(function (l) { return l.id === id; })[0];
        if (archiveLot) {
          archiveLot.status = 'archived';
          removeOffersForDeletedLot(archiveLot.id);
          saveState();
          closeAllModals();
          render();
          toast('Объявление перемещено в архив', 'info');
        }
        break;
      case 'profile-delete-lot':
        closeAllModals();
        deleteLot(el.getAttribute('data-id'));
        break;
      case 'open-cart':
        openCartDrawer();
        break;
      case 'auction-bid':
        if (guardAuth({ type: 'bid', id: id, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.bid)) break;
        openAuctionBidModal(id);
        break;
      case 'auction-quick': {
        var bidInput = document.querySelector('form[data-form="auction-bid"] input[name="amount"]');
        if (bidInput) { bidInput.value = el.getAttribute('data-amount'); bidInput.focus(); }
        break;
      }
      case 'auction-checkout':
        if (guardAuth({ type: 'auction-checkout', id: id, mode: el.getAttribute('data-mode') || 'win', href: location.hash || '#/catalog' }, AUTH_GATE_COPY.checkout)) break;
        openAuctionCheckout(id, el.getAttribute('data-mode') || 'win');
        break;
      case 'seller-profile': {
        if (el.tagName === 'A') e.preventDefault();
        var sellerTarget = el.getAttribute('data-seller') || id || 'me';
        var sellerPath = sellerTarget === 'me' ? '#/profile' : '#/seller/' + encodeURIComponent(sellerTarget);
        if (currentRoute.name === 'messages') softNavigateTo(sellerPath);
        else navigateTo(sellerPath);
        break;
      }
      case 'seller-tab': {
        var tab = el.getAttribute('data-tab');
        var modal = el.closest('.seller-profile-modal');
        if (modal) {
          $$('.sp-tab', modal).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === tab); });
          $$('.sp-panel', modal).forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-panel') === tab); });
          var body = modal.parentElement;
          if (body) body.scrollTop = 0;
        }
        break;
      }
      case 'seller-open-lot':
        openSellerLot(id);
        break;
      case 'seller-buy': {
        var buyLot = getLotById(id);
        if (buyLot) {
          if (guardAuth({ type: 'checkout-lot', lotId: buyLot.id, href: location.hash || '#/catalog' }, AUTH_GATE_COPY.checkout)) break;
          closeModal();
          openCheckoutForLot(buyLot.id);
        }
        break;
      }
      case 'seller-menu':
        sellerMenuModal(el.getAttribute('data-seller'));
        break;
      case 'seller-complaint':
        if (guardAuth({ type: 'complaint', sellerId: el.getAttribute('data-seller'), href: location.hash || '#/catalog' }, AUTH_GATE_COPY.complaint)) break;
        closeModal();
        openComplaintModal(el.getAttribute('data-seller'));
        break;
      case 'complaint-add-photo': {
        var photoInput = $('#complaintPhotoInput');
        if (photoInput) photoInput.click();
        break;
      }
      case 'complaint-remove-photo': {
        var photoIndex = Number(el.getAttribute('data-index'));
        if (!isNaN(photoIndex)) complaintPhotos.splice(photoIndex, 1);
        renderComplaintPhotoGrid();
        break;
      }
      case 'complaint-submit':
        submitComplaint();
        break;
      case 'seller-all-lots':
        showSellerLots(el.getAttribute('data-seller'));
        break;
      case 'retry-verification':
      case 'restart-seller-application':
        closeAllModals();
        verificationPhoto = null;
        state.verification = Object.assign({}, state.verification, {
          status: 'none',
          photo: null,
          applicationId: '',
          decisionReason: '',
          reapplyAt: null
        });
        state.sellerNotice = null;
        state.user.verified = false;
        saveState();
        updateHeader();
        navigateTo('#/sell');
        render();
        toast('Заполните заявку и отправьте её на проверку', 'info');
        break;
      case 'theme-toggle':
        setTheme((state.settings.theme || 'dark') === 'light' ? 'dark' : 'light');
        break;
      case 'open-support-chat':
        openSupportTelegram();
        break;
      case 'verify-doc-type': {
        var docId = el.getAttribute('data-doc');
        state.verification.documentType = docId;
        saveState();
        $$('.verify-doc-pill').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-doc') === docId); });
        var def = verifyDocById(docId);
        var hint = $('#verifyDocHint');
        if (hint) hint.textContent = def.hint;
        var title = $('#passportTitle');
        if (title) title.textContent = def.upload;
        break;
      }
      case 'support-reply':
        setSupportReply(id);
        break;
      case 'support-cancel-reply':
        supportReplyTo = null;
        refreshSupportChat();
        break;
      case 'chat-react':
        toggleChatReaction(el.getAttribute('data-chat'), el.getAttribute('data-msg'), el.getAttribute('data-emoji'));
        break;
      case 'chat-reply':
        setChatReply(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'chat-cancel-reply':
        clearChatReply();
        break;
      case 'chat-copy': {
        var copyMsg = null;
        state.chats.some(function (c) {
          copyMsg = c.messages.filter(function (m) { return m.id === id; })[0];
          return !!copyMsg;
        });
        if (copyMsg) {
          copyText(copyMsg.text || 'Фото', '');
          el.classList.add('copied');
          setTimeout(function () { el.classList.remove('copied'); }, 1600);
        }
        break;
      }
      case 'support-react':
        toggleSupportReaction(id, el.getAttribute('data-emoji'));
        break;
      case 'support-copy': {
        var supMsg = (state.supportChat.messages || []).filter(function (m) { return m.id === id; })[0];
        if (supMsg) {
          copyText(supMsg.text, '');
          el.classList.add('copied');
          setTimeout(function () { el.classList.remove('copied'); }, 1600);
        }
        break;
      }
      default:
        handled = false;
    }

    if (handled && action === 'chat-seller') {
      e.preventDefault();
    }
  }

  var publishDragFrom = null;
  var publishTouchDrag = null;
  document.addEventListener('dragstart', function (e) {
    var tile = e.target.closest && e.target.closest('.publish-media-tile[data-publish-photo-index]');
    if (!tile || !tile.closest('.publish-modal')) return;
    publishDragFrom = Number(tile.getAttribute('data-publish-photo-index'));
    tile.classList.add('is-dragging');
    try { e.dataTransfer.setData('text/plain', String(publishDragFrom)); e.dataTransfer.effectAllowed = 'move'; } catch (err) {}
  });
  document.addEventListener('dragover', function (e) {
    var tile = e.target.closest && e.target.closest('.publish-media-tile[data-publish-photo-index]');
    if (tile && tile.closest('.publish-modal')) e.preventDefault();
  });
  document.addEventListener('drop', function (e) {
    var tile = e.target.closest && e.target.closest('.publish-media-tile[data-publish-photo-index]');
    if (!tile || !tile.closest('.publish-modal')) return;
    e.preventDefault();
    var to = Number(tile.getAttribute('data-publish-photo-index'));
    if (publishDragFrom != null) reorderPublishPhotos(publishDragFrom, to);
    publishDragFrom = null;
  });
  document.addEventListener('dragend', function () {
    publishDragFrom = null;
    $$('.publish-media-tile.is-dragging').forEach(function (t) { t.classList.remove('is-dragging'); });
  });
  document.addEventListener('pointerdown', function (e) {
    var tile = e.target.closest && e.target.closest('.publish-media-tile[data-publish-photo-index]');
    if (!tile || !tile.closest('.publish-modal') || e.pointerType === 'mouse') return;
    publishTouchDrag = { from: Number(tile.getAttribute('data-publish-photo-index')), startX: e.clientX, startY: e.clientY, active: false, tile: tile, timer: null };
    publishTouchDrag.timer = setTimeout(function () {
      if (!publishTouchDrag) return;
      publishTouchDrag.active = true;
      tile.classList.add('is-dragging');
      if (navigator.vibrate) { try { navigator.vibrate(12); } catch (err) {} }
    }, 320);
  });
  document.addEventListener('pointermove', function (e) {
    if (!publishTouchDrag) return;
    if (!publishTouchDrag.active) {
      if (Math.abs(e.clientX - publishTouchDrag.startX) > 8 || Math.abs(e.clientY - publishTouchDrag.startY) > 8) {
        clearTimeout(publishTouchDrag.timer);
        publishTouchDrag = null;
      }
      return;
    }
    e.preventDefault();
    var el = document.elementFromPoint(e.clientX, e.clientY);
    var target = el && el.closest ? el.closest('.publish-media-tile[data-publish-photo-index]') : null;
    $$('.publish-media-tile.drag-over').forEach(function (t) { t.classList.remove('drag-over'); });
    if (target) target.classList.add('drag-over');
  }, { passive: false });
  document.addEventListener('pointerup', function (e) {
    if (!publishTouchDrag) return;
    clearTimeout(publishTouchDrag.timer);
    if (publishTouchDrag.active) {
      var el = document.elementFromPoint(e.clientX, e.clientY);
      var target = el && el.closest ? el.closest('.publish-media-tile[data-publish-photo-index]') : null;
      if (target) reorderPublishPhotos(publishTouchDrag.from, Number(target.getAttribute('data-publish-photo-index')));
    }
    $$('.publish-media-tile.is-dragging, .publish-media-tile.drag-over').forEach(function (t) { t.classList.remove('is-dragging', 'drag-over'); });
    publishTouchDrag = null;
  });
  document.addEventListener('pointercancel', function () {
    if (publishTouchDrag) clearTimeout(publishTouchDrag.timer);
    publishTouchDrag = null;
    $$('.publish-media-tile.is-dragging, .publish-media-tile.drag-over').forEach(function (t) { t.classList.remove('is-dragging', 'drag-over'); });
  });

  /* A locked proof can't be saved, dragged or copied out of the chat. */
  function isLockedProofTarget(target) {
    var card = target && target.closest ? target.closest('.ppv-card') : null;
    return !!(card && !card.classList.contains('unlocked'));
  }

  document.addEventListener('contextmenu', function (e) {
    if (isLockedProofTarget(e.target)) e.preventDefault();
  });
  document.addEventListener('dragstart', function (e) {
    if (isLockedProofTarget(e.target)) e.preventDefault();
  });
  document.addEventListener('copy', function (e) {
    var sel = window.getSelection && window.getSelection();
    if (!sel || !sel.anchorNode) return;
    var node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
    if (isLockedProofTarget(node)) e.preventDefault();
  });

  document.addEventListener('focusin', function (e) {
    var publishModal = e.target && e.target.closest ? e.target.closest('.modal.publish-modal') : null;
    if (publishModal && publishModal.scrollTop) publishModal.scrollTop = 0;
  });

  document.addEventListener('click', function (e) {
    handleActionClick(e);
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-modal-backdrop')) {
      closeModal();
    }
    if (!e.target.closest || !e.target.closest('.mobile-sort-wrap')) closeMobileSortMenus();
  });

  /* Smooth custom selects in the buyer-requests filter bar. */
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest ? e.target.closest('[data-request-filter-trigger]') : null;
    if (trigger) {
      var select = trigger.closest('.brq-filter-select');
      var open = !select.classList.contains('is-open');
      $$('.brq-filter-select.is-open').forEach(function (item) {
        if (item !== select) {
          item.classList.remove('is-open');
          var btn = item.querySelector('[data-request-filter-trigger]');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });
      select.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      e.preventDefault();
      return;
    }
    var option = e.target.closest ? e.target.closest('[data-request-filter-value]') : null;
    if (option) {
      var box = option.closest('.brq-filter-select');
      var key = box.getAttribute('data-request-filter');
      if (key === 'category' || key === 'size') {
        buyerRequestFilters[key] = option.getAttribute('data-request-filter-value') || '';
        render();
      }
      e.preventDefault();
      return;
    }
    $$('.brq-filter-select.is-open').forEach(function (item) {
      item.classList.remove('is-open');
      var btn = item.querySelector('[data-request-filter-trigger]');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', function (e) {
    var chatField = e.target && e.target.id === 'chatInput' ? e.target : null;
    if (chatField && e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      var chatForm = chatField.closest('form[data-form="chat"]');
      if (chatForm) {
        var submitBtn = chatForm.querySelector('.send-btn');
        if (submitBtn && submitBtn.disabled) return;
        if (typeof chatForm.requestSubmit === 'function') chatForm.requestSubmit();
        else chatForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
      return;
    }
    if (chatField && e.key === 'Enter' && e.shiftKey) {
      /* Shift + Enter keeps the default textarea behaviour (new line). */
      return;
    }
    if (e.key === 'Escape') {
      closeMobileSortMenus();
      $$('.brq-filter-select.is-open').forEach(function (item) {
        item.classList.remove('is-open');
        var btn = item.querySelector('[data-request-filter-trigger]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });
  window.addEventListener('scroll', closeMobileSortMenus, { passive: true });
  window.addEventListener('resize', closeMobileSortMenus);

  var headerScrollFrame = null;
  function syncHeaderScrolled() {
    headerScrollFrame = null;
    var header = document.getElementById('siteHeader');
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', function () {
    if (headerScrollFrame) return;
    headerScrollFrame = requestAnimationFrame(syncHeaderScrolled);
  }, { passive: true });
  syncHeaderScrolled();

  /* On touch screens a message opens its reaction bar only after a real tap.
     Another tap elsewhere closes it, so the chat stays uncluttered. */
  document.addEventListener('click', function (e) {
    if (!window.matchMedia || !window.matchMedia('(hover: none)').matches) return;
    var row = e.target.closest ? e.target.closest('.message-row') : null;
    if (e.target.closest && e.target.closest('.msg-actions')) return;
    if (!row) {
      $$('.message-row.is-actions-open').forEach(function (r) { r.classList.remove('is-actions-open'); });
      return;
    }
    if (!e.target.closest('.bubble, .bubble-quote, .bubble-reactions')) return;
    var open = !row.classList.contains('is-actions-open');
    $$('.message-row.is-actions-open').forEach(function (r) { if (r !== row) r.classList.remove('is-actions-open'); });
    row.classList.toggle('is-actions-open', open);
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    var type = form.getAttribute('data-form');
    var id = form.getAttribute('data-id');

    if (type === 'auth-signup') {
      handleAuthSignup(form);
    } else if (type === 'auth-login') {
      handleAuthLogin(form);
    } else if (type === 'auth-forgot-key') {
      handleAuthForgotKey(form);
    } else if (type === 'auth-quick') {
      handleQuickAuth(form);
    } else if (type === 'delete-account') {
      var confirmEl = form.querySelector('[name="confirm"]');
      var confirmValue = String((confirmEl || {}).value || '').trim();
      if (confirmValue.toLowerCase() !== String(state.user.nickname).toLowerCase()) {
        var delErr = $('#deleteAccountError');
        if (delErr) { delErr.textContent = 'Введите никнейм без ошибок, чтобы подтвердить удаление.'; delErr.classList.add('is-show'); }
        if (confirmEl) confirmEl.classList.add('is-error');
        return;
      }
      deleteAccount();
    } else if (type === 'purchase-age') {
      confirmPurchaseAge(form);
    } else if (type === 'registration-age') {
      var ageCheck = form.querySelector('[data-auth-consent]');
      var ageBox = form.querySelector('.auth-error');
      if (!ageCheck || !ageCheck.checked) {
        if (ageBox) {
          ageBox.innerHTML = icon('alert', 15) + '<span>Отметьте подтверждение возраста.</span>';
          ageBox.classList.add('is-show');
        }
        return;
      }
      var registrationCallback = pendingRegistrationAge;
      pendingRegistrationAge = null;
      closeModal();
      if (registrationCallback) setTimeout(registrationCallback, 190);
    } else if (type === 'checkout') {
      createOrderFromCheckout();
    } else if (type === 'delivery-request') {
      submitDeliveryRequest(form);
    } else if (type === 'delivery-offer') {
      submitDeliveryOffer(form);
    } else if (type === 'confirm-receipt') {
      completeOrder(id);
    } else if (type === 'review') {
      submitReview(form);
    } else if (type === 'review-reply') {
      submitReviewReply(form);
    } else if (type === 'order-problem') {
      var problemReason = String((form.querySelector('[name="reason"]:checked') || {}).value || '').trim();
      var problemDescription = String((form.querySelector('[name="description"]') || {}).value || '').trim();
      var problemError = $('#orderProblemError');
      var problemTa = form.querySelector('[name="description"]');
      if (!problemReason) {
        if (problemError) { problemError.textContent = 'Выбери, что случилось'; problemError.classList.add('show'); }
        return;
      }
      if (problemDescription.length < 15) {
        if (problemError) { problemError.textContent = 'Опиши проблему подробнее — минимум 15 символов'; problemError.classList.add('show'); }
        if (problemTa) { problemTa.classList.add('is-error'); try { problemTa.focus(); } catch (e) {} }
        return;
      }
      var problemOrder = orderById(id);
      if (!problemOrder) return;
      var existingProblem = orderSupportRequest(problemOrder);
      if (existingProblem && existingProblem.status !== 'closed') {
        closeModal();
        problemSubmittedModal(existingProblem.id);
        return;
      }
      var problemNow = Date.now();
      var problemNumber = 'NSH-' + problemNow.toString(36).slice(-6).toUpperCase();
      var problemTicket = {
        id: 'sup-' + problemNow.toString(36),
        number: problemNumber,
        kind: 'support',
        orderId: problemOrder.id,
        reason: problemReason,
        description: problemDescription,
        screenshots: orderProblemPhotos.slice(),
        status: 'review',
        createdAt: problemNow,
        messages: [
          { from: 'me', text: problemDescription, ts: problemNow },
          { from: 'support', text: 'Обращение №' + problemNumber + ' принято. Поддержка проверит, были ли нарушены правила НОШЕНО. Средства хранятся на платформе, поэтому поддержка проверит обстоятельства и статус оплаты.', ts: problemNow + 1000 }
        ]
      };
      state.disputes.unshift(problemTicket);
      problemOrder.supportRequestId = problemTicket.id;
      orderProblemPhotos = [];
      orderProblemOrderId = null;
      pushNotification({
        type: 'order',
        title: 'Обращение по заказу №' + problemOrder.id + ' принято',
        text: 'Статус: на рассмотрении поддержки',
        link: '#/disputes/' + problemTicket.id
      });
      saveState();
      closeModal();
      updateHeader();
      render();
      setTimeout(function () { problemSubmittedModal(problemTicket.id); }, 90);
    } else if (type === 'buyer-request') {
      submitBuyerRequest(form);
    } else if (type === 'buyer-offer') {
      submitBuyerOffer(form);
    } else if (type === 'chat') {
      var chatField = form.querySelector('[name="message"]');
      var chatText = chatField ? chatField.value : '';
      var uploading = chatAttachments.some(function (a) { return a.status === 'uploading'; });
      if (uploading) { toast('Дождитесь загрузки вложения', 'info'); return; }
      var readyFiles = chatAttachments.filter(function (a) { return a.status === 'ready' && a.data; }).map(function (a) { return a.data; });
      if (!String(chatText || '').trim() && !readyFiles.length) {
        if (chatField) chatField.focus();
        return;
      }
      sendChatMessage(id, chatText, chatReplyTo && chatReplyTo.chatId === id ? chatReplyTo.msgId : null, readyFiles);
      if (chatField) { chatField.value = ''; autosizeChatInput(chatField); }
      syncChatSendState();
    } else if (type === 'arbitration') {
      var dispute = disputeById(id);
      var message = String(form.message.value || '').trim();
      if (!dispute || !message) return;
      dispute.messages.push({ from: 'me', text: message, ts: Date.now() });
      saveState();
      render();
      setTimeout(function () {
        var d = disputeById(id);
        if (!d || d.status !== 'open') return;
        d.messages.push({ from: 'support', text: 'Спасибо, информация добавлена к обращению. Статус проверки обновится здесь и в уведомлениях.', ts: Date.now() });
        pushNotification({
          type: 'order',
          title: 'Обращение №' + supportRequestNumber(d),
          text: 'Поддержка получила ваше сообщение. Статус: на рассмотрении поддержки',
          link: '#/disputes/' + d.id
        });
        saveState();
        refreshNotificationsUi();
        if (currentRoute.name === 'dispute' && currentRoute.id === id) render();
      }, 1800);
    } else if (type === 'support') {
      var subject = form.subject.value;
      var text = String(form.message.value || '').trim();
      if (!text) return;
      state.tickets.unshift({ id: uid('ticket'), subject: subject, message: text, createdAt: Date.now(), status: 'open' });
      saveState();
      render();
      toast('Обращение №' + state.tickets[0].id.slice(-5).toUpperCase() + ' создано', 'success');
    } else if (type === 'settings') {
      var nickname = String(form.nickname.value || '').trim();
      if (!/^[0-9A-Za-zА-Яа-яЁё]{3,24}$/.test(nickname)) { toast('Никнейм: 3–24 символов, только буквы и цифры', 'error'); return; }
      if (['admin', 'support', 'escrow', 'nosheno', 'moderator'].indexOf(nickname.toLowerCase()) !== -1) { toast('Этот никнейм зарезервирован', 'error'); return; }
      var settingsUserId = normalizeUserId(form.userId && form.userId.value);
      if (!userIdLooksValid(settingsUserId)) { toast('ID пользователя: 4–20 символов, только латиница, цифры, дефис и подчёркивание', 'error'); return; }
      if (userIdIsTaken(settingsUserId)) { toast('Этот ID уже занят другим пользователем', 'error'); return; }
      state.user.nickname = nickname;
      state.user.userId = settingsUserId;
      if (state.auth && state.auth.hasAccount) state.auth.nickname = nickname;
      state.settings.notifyMessages = form.notifyMessages.checked;
      if (form.notifyOrders) state.settings.notifyOrders = form.notifyOrders.checked;
      state.settings.hideOnline = form.hideOnline.checked;
      state.settings.twoFactor = false;
      state.settings.ageConfirmed = true;
      saveState();
      updateHeader();
      render();
      toast('Настройки сохранены', 'success');
    } else if (type === 'publish-lot') {
      submitPublishLot(form);
    } else if (type === 'profile-settings') {
      saveProfileSettings(form);
    } else if (type === 'sell') {
      publishLot(form);
    } else if (type === 'verification') {
      submitVerification(form);
    } else if (type === 'seller-verification') {
      submitSellerVerification(form);
    } else if (type === 'auction-bid') {
      placeAuctionBid(id, form);
    } else if (type === 'support-chat') {
      var supportInput = form.querySelector('textarea[name="message"]');
      if (supportInput && supportInput.value.trim()) {
        sendSupportMessage(supportInput.value);
        supportInput.value = '';
        supportInput.style.height = '';
      }
    }
  });

  document.addEventListener('focusin', function (e) {
    if (e.target && e.target.matches && e.target.matches('.auth-input')) {
      document.body.classList.add('auth-input-focus');
    }
  });

  document.addEventListener('focusout', function (e) {
    if (!e.target || !e.target.matches || !e.target.matches('.auth-input')) return;
    setTimeout(function () {
      var active = document.activeElement;
      var insidePanel = active && active.closest && active.closest('.auth-panel');
      if (!authUi.loading && !insidePanel && !document.querySelector('.auth-input:focus')) {
        document.body.classList.remove('auth-input-focus');
      }
    }, 120);
  });

  document.addEventListener('focusout', function (e) {
    if (e.target && e.target.matches && e.target.matches('[data-filter-price]')) {
      validatePriceFilterInput(e.target);
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;

    if (t && t.id === 'chatInput') {
      autosizeChatInput(t);
      syncChatSendState();
    }

    if (t && (t.id === 'chatInput' || t.id === 'supportInput') && t.value.indexOf('@') !== -1) {
      t.value = t.value.replace(/@/g, '');
      if (Date.now() - lastChatAtToast > 900) {
        lastChatAtToast = Date.now();
        toast('Символ @ запрещён в чатах', 'error');
      }
      return;
    }

    if (t && t.name === 'userId' && (t.id === 'settingsUserId' || t.id === 'profileUserId')) {
      updateUserIdStatus(t);
      return;
    }

    if (t.classList && t.classList.contains('auth-input')) {
      var authForm = t.closest('.auth-form');
      if (authForm) {
        var authErrBox = authForm.querySelector('.auth-error');
        if (authErrBox) {
          authErrBox.classList.remove('is-show');
          authErrBox.innerHTML = '';
        }
        var authAgeRow = authForm.querySelector('.auth-agree-row.is-error');
        if (authAgeRow) authAgeRow.classList.remove('is-error');
      }
    }

    if (t.id === 'authNickname') {
      t.value = String(t.value || '').replace(/[^0-9A-Za-zА-Яа-яЁё]/g, '').slice(0, 24);
      var status = $('#authNickStatus');
      var stateName = authNicknameStatus(t.value);
      if (status) {
        status.className = 'auth-nick-status' + (stateName ? ' is-' + stateName : '');
        status.innerHTML = stateName === 'free' ? icon('checkCircle', 15) + 'Свободен' : stateName === 'taken' ? icon('alert', 15) + 'Занят' : '';
      }
      t.classList.remove('is-error');
      clearAuthFieldError(t.closest('.auth-field'));
      return;
    }

    if (t.id === 'authPassword' || t.id === 'authForgotNew' || t.id === 'authEmailNew') {
      updateAuthStrengthDom(t.value, t.closest('form') || document);
      t.classList.remove('is-error');
      clearAuthFieldError(t.closest('.auth-field'));
      return;
    }

    if (t.id === 'authEmailCode' || t.id === 'authQuickCode') {
      t.value = String(t.value || '').replace(/\D/g, '').slice(0, 6);
      t.classList.remove('is-error');
      clearAuthFieldError(t.closest('.auth-field'));
      var quickErr = $('#quickAuthError');
      if (quickErr) { quickErr.classList.remove('is-show'); quickErr.textContent = ''; }
      return;
    }

    if (t.id === 'deleteAccountConfirm') {
      t.classList.remove('is-error');
      var delError = $('#deleteAccountError');
      if (delError) { delError.classList.remove('is-show'); delError.textContent = ''; }
      return;
    }

    if (t.id === 'authEmailLookup' || t.id === 'authLoginId' || t.id === 'authForgotNick' || t.id === 'authForgotKey' || t.id === 'authEmail') {
      t.classList.remove('is-error');
      clearAuthFieldError(t.closest('.auth-field'));
      return;
    }

    if (t.closest && t.closest('.profile-settings-modal')) {
      markProfileSettingsDirty();
      if (t.name === 'nickname') {
        t.value = String(t.value || '').replace(/[^0-9A-Za-zА-Яа-яЁё]/g, '').slice(0, 24);
        var nickStatus = $('#profileNickStatus');
        if (nickStatus) {
          var nickValue = String(t.value || '').trim();
          var nickOwn = String(state.user.nickname || '').toLowerCase() === nickValue.toLowerCase();
          if (nickValue.length < 3) { nickStatus.textContent = 'Минимум 3 символа'; nickStatus.className = 'profile-settings-hint profile-nick-status is-bad'; }
          else if (nickValue.length > 24) { nickStatus.textContent = 'Максимум 24 символа'; nickStatus.className = 'profile-settings-hint profile-nick-status is-bad'; }
          else if (!nickOwn && authNicknameTaken(nickValue)) { nickStatus.textContent = 'Этот никнейм уже занят'; nickStatus.className = 'profile-settings-hint profile-nick-status is-bad'; }
          else { nickStatus.textContent = 'Никнейм свободен'; nickStatus.className = 'profile-settings-hint profile-nick-status is-ok'; }
          var nickCheck = $('#profileNickCheck');
          if (nickCheck) nickCheck.classList.toggle('is-bad', !!(nickValue.length < 3 || (!nickOwn && authNicknameTaken(nickValue))));
        }
      }
      if (t.name === 'bannerPosition') {
        profileBannerPosTemp = clamp(Number(t.value) || 50, 0, 100);
        var bannerPreview = $('#profileBannerPreview');
        var bannerPosLabel = $('#profileBannerPosLabel');
        if (bannerPreview) bannerPreview.style.backgroundPosition = 'center ' + profileBannerPosTemp + '%';
        if (bannerPosLabel) bannerPosLabel.textContent = profileBannerPosTemp + '%';
      }
      if (t.name === 'bio') {
        var bioCount = $('#profileBioCount');
        if (bioCount) bioCount.textContent = String(t.value || '').length + '/300';
      }
      if (t.name === 'welcomeMessage') {
        var welcomeCount = $('#profileWelcomeCount');
        if (welcomeCount) welcomeCount.textContent = String(t.value || '').length + '/500';
      }
      return;
    }

    if (t.closest && t.closest('.publish-modal')) {
      if (t.id === 'publishPrice' || t.id === 'publishStartBid' || t.id === 'publishBuyout') {
        var digitsOnly = String(t.value || '').replace(/[^0-9]/g, '').slice(0, String(MAX_LOT_PRICE_RUB).length + 2);
        if (digitsOnly !== t.value) t.value = digitsOnly;
        updatePublishPricing();
      }
      if (t.id === 'publishCustomCategory') {
        var customValue = String(t.value || '').slice(0, 40);
        if (customValue !== t.value) t.value = customValue;
        var customCount = $('#publishCustomCategoryCount');
        if (customCount) customCount.textContent = customValue.length + '/40';
      }
      if (t.id === 'publishDesc') {
        var descText = String(t.innerText || '');
        if (descText.length > 1500) {
          t.innerText = descText.slice(0, 1500);
          try {
            var descRange = document.createRange();
            descRange.selectNodeContents(t);
            descRange.collapse(false);
            var descSel = window.getSelection();
            descSel.removeAllRanges();
            descSel.addRange(descRange);
          } catch (err) {}
        }
        var hiddenDesc = $('#publishDescription');
        if (hiddenDesc) hiddenDesc.value = String(t.innerText || '');
      }
      if (t.matches && t.matches('[data-publish-option-title]')) {
        var oti = Number(t.getAttribute('data-publish-option-title'));
        if (publishDraftState && publishDraftState.optionRows[oti]) publishDraftState.optionRows[oti].title = String(t.value || '');
      }
      if (t.matches && t.matches('[data-publish-option-price]')) {
        var opi = Number(t.getAttribute('data-publish-option-price'));
        if (publishDraftState && publishDraftState.optionRows[opi]) publishDraftState.optionRows[opi].price = String(t.value || '');
      }
      collectPublishForm();
      updatePublishCounter();
      updatePublishPricing();
      checkPublishContactLive();
      updatePublishInlinePreview();
      return;
    }

    if (t.id === 'globalSearch' || t.id === 'globalSearchMobile') {
      state.ui.query = t.value;
      state.ui.page = 1;
      saveState();
      var other = t.id === 'globalSearch' ? $('#globalSearchMobile') : $('#globalSearch');
      if (other && other.value !== t.value) other.value = t.value;
      var clear = $('#searchClear');
      if (clear) clear.classList.toggle('hidden', !t.value);
      if (currentRoute.name !== 'catalog') {
        if (location.hash !== '#/catalog') location.hash = '#/catalog';
        else render();
      } else {
        render();
        var active = document.activeElement;
        if (active && (active.id === 'globalSearch' || active.id === 'globalSearchMobile')) {
          try { active.setSelectionRange(t.value.length, t.value.length); } catch (err) {}
        }
      }
      return;
    }

    if (t.id === 'searchClear') return;

    if (t.matches && t.matches('[data-price-range]')) {
      handlePriceSliderInput(t);
      return;
    }

    if (t.matches && t.matches('[data-filter-price]')) {
      var which = t.getAttribute('data-filter-price');
      var priceRaw = String(t.value || '').trim();
      var priceRub = priceRaw === '' ? null : Number(priceRaw);
      if (priceRub != null && (!isFinite(priceRub) || priceRub < MIN_FILTER_PRICE_RUB || priceRub > MAX_FILTER_PRICE_RUB)) {
        if (priceFilterTimer) { clearTimeout(priceFilterTimer); priceFilterTimer = null; }
        return;
      }
      var otherField = document.querySelector('[data-filter-price="' + (which === 'min' ? 'max' : 'min') + '"]');
      var otherFieldValue = otherField && String(otherField.value || '').trim() !== '' ? Number(otherField.value) : null;
      if (priceRub != null && otherFieldValue != null && isFinite(otherFieldValue) &&
          ((which === 'min' && priceRub > otherFieldValue) || (which === 'max' && priceRub < otherFieldValue))) {
        if (priceFilterTimer) { clearTimeout(priceFilterTimer); priceFilterTimer = null; }
        return;
      }
      clearPriceFilterError(t);
      var storedPrice = priceRaw === '' ? '' : String(round2(priceRub / RUB_RATE));
      if (priceSliderTimer) { clearTimeout(priceSliderTimer); priceSliderTimer = null; }
      if (priceFilterTimer) clearTimeout(priceFilterTimer);
      priceFilterTimer = setTimeout(function () {
        state.ui.filters[which === 'min' ? 'priceMin' : 'priceMax'] = storedPrice;
        state.ui.page = 1;
        bumpAnim();
        saveState();
        rerenderKeepingFilters();
        var again = document.querySelector('[data-filter-price="' + which + '"]');
        if (again) {
          again.focus({ preventScroll: true });
          try { again.setSelectionRange(again.value.length, again.value.length); } catch (err) {}
        }
        priceFilterTimer = null;
      }, 380);
      return;
    }

    if (t.matches && (t.matches('[data-preview-title]') || t.matches('[data-preview-price]') || t.matches('select[name="category"]'))) {
      updateSellPreview();
      return;
    }

    if (t.id === 'supportInput') {
      t.style.height = 'auto';
      t.style.height = Math.min(t.scrollHeight, 120) + 'px';
      return;
    }

  });

  document.addEventListener('change', function (e) {
    var t = e.target;

    if (t.matches && t.matches('[data-buyer-filter]')) {
      buyerRequestFilters[t.getAttribute('data-buyer-filter')] = String(t.value || '');
      render();
      return;
    }

    if (t.matches && t.matches('[data-price-range]')) {
      var sliderWhich = t.getAttribute('data-price-range');
      if (priceSliderTimer) clearTimeout(priceSliderTimer);
      priceSliderTimer = setTimeout(function () {
        priceSliderTimer = null;
        bumpAnim();
        saveState();
        rerenderKeepingFilters();
        var again = document.querySelector('[data-price-range="' + sliderWhich + '"]');
        if (again) {
          try { again.focus({ preventScroll: true }); } catch (err) {}
        }
      }, 140);
      return;
    }

    if (t.closest && t.closest('.publish-modal')) {
      if (t.id === 'publishMediaInput') {
        handlePublishMediaFiles(t.files);
        t.value = '';
        return;
      }
      if (t.id === 'publishOptionVideoInput') {
        var ovIndex = Number(t.getAttribute('data-index'));
        var ovFile = t.files && t.files[0];
        if (ovFile && publishDraftState && publishDraftState.optionRows[ovIndex]) {
          if (!/^video\/(mp4|quicktime|webm)$/.test(ovFile.type)) { toast('Формат видео: MP4, MOV или WebM', 'error'); t.value = ''; return; }
          if (ovFile.size > 100 * 1024 * 1024) { toast('Видео больше 100 МБ', 'error'); t.value = ''; return; }
          videoMeta(ovFile, function (duration) {
            if (duration > 120) { toast('Платное видео — до 120 секунд', 'error'); return; }
            publishDraftState.optionRows[ovIndex].videoName = ovFile.name;
            publishDraftState.optionRows[ovIndex].duration = duration;
            refreshPublishOptions();
          });
        }
        t.value = '';
        return;
      }
      if (t.name === 'rules') {
        updatePublishRules();
        savePublishDraft(false);
        return;
      }
      if (t.name === 'delivery') {
        if (publishDraftState) publishDraftState.delivery = t.value;
        $$('.publish-radio').forEach(function (r) { var inp = r.querySelector('input'); r.classList.toggle('active', !!(inp && inp.checked)); });
        savePublishDraft(false);
        return;
      }
      if (t.name === 'packaging') {
        if (publishDraftState) { publishDraftState.packaging = !!t.checked; state.user.packaging = !!t.checked; }
        savePublishDraft(false);
        return;
      }
      if (t.matches && t.matches('[data-publish-option-on]')) {
        var ooi = Number(t.getAttribute('data-publish-option-on'));
        if (publishDraftState && publishDraftState.optionRows[ooi]) publishDraftState.optionRows[ooi].on = !!t.checked;
        updatePublishInlinePreview();
        savePublishDraft(false);
        return;
      }
    }

    if (t.id === 'profileBannerInput' && t.files && t.files[0]) {
      var bannerFile = t.files[0];
      if (bannerFile.size > 4 * 1024 * 1024) { toast('Баннер больше 4 МБ', 'error'); t.value = ''; return; }
      openMediaCropper('banner', bannerFile, function (data, meta) {
        if (!data) { toast('Не удалось загрузить баннер', 'error'); return; }
        profileBannerTemp = data;
        profileBannerPosTemp = 50;
        profileBannerAspectTemp = meta && meta.aspect > 1 ? meta.aspect : PROFILE_BANNER_ASPECT;
        markProfileSettingsDirty();
        var prev = $('#profileBannerPreview');
        if (prev) {
          prev.classList.add('has-image');
          prev.style.backgroundImage = 'url(' + JSON.stringify(data) + ')';
          prev.style.backgroundPosition = 'center 50%';
          prev.style.aspectRatio = String(profileBannerAspectTemp);
          prev.style.height = 'auto';
        }
        var bannerRemoveBtn = document.querySelector('[data-action="profile-banner-remove"]');
        if (bannerRemoveBtn) bannerRemoveBtn.hidden = false;
      });
      t.value = '';
      return;
    }

    if (t.id === 'profileAvatarInput' && t.files && t.files[0]) {
      var avatarFile = t.files[0];
      if (avatarFile.size > 20 * 1024 * 1024) { toast('Фото больше 20 МБ', 'error'); t.value = ''; return; }
      openMediaCropper('avatar', avatarFile, function (data) {
        if (!data) { toast('Не удалось загрузить фото', 'error'); return; }
        profileAvatarTemp = data;
        markProfileSettingsDirty();
        var prev = $('#profileAvatarPreview');
        if (prev) {
          prev.innerHTML = '<img src="' + esc(data) + '" alt="">';
          prev.classList.remove('is-fresh-avatar');
          void prev.offsetWidth;
          prev.classList.add('is-fresh-avatar');
          setTimeout(function () { prev.classList.remove('is-fresh-avatar'); }, 2050);
          playAvatarConfetti(prev);
        }
        var avatarRemoveBtn = document.querySelector('[data-action="profile-avatar-reset"]');
        if (avatarRemoveBtn) avatarRemoveBtn.hidden = false;
      });
      t.value = '';
      return;
    }

    if (t.id === 'profileWelcomePhotoInput' && t.files && t.files[0]) {
      var welcomePhotoFile = t.files[0];
      if (!isSupportedPhoto(welcomePhotoFile)) { toast('Можно прикрепить только фото', 'error'); t.value = ''; return; }
      if (welcomePhotoFile.size > 20 * 1024 * 1024) { toast('Фото больше 20 МБ', 'error'); t.value = ''; return; }
      compressImage(welcomePhotoFile, 1600, 1600, 0.9, function (data) {
        if (!data) { toast('Не удалось прикрепить фото', 'error'); return; }
        profileWelcomePhotoTemp = data;
        markProfileSettingsDirty();
        updateProfileWelcomePhotoUi();
      });
      t.value = '';
      return;
    }

    if (t.id === 'orderProblemInput') {
      addOrderProblemPhotos(t.files);
      t.value = '';
      return;
    }

    if (t.id === 'complaintPhotoInput') {
      readComplaintPhotos(t.files);
      t.value = '';
      return;
    }

    if (t.matches('[data-auth-consent]')) {
      var consentRow = t.closest('.auth-consent');
      if (consentRow) {
        consentRow.classList.toggle('is-checked', !!t.checked);
        consentRow.classList.remove('is-error', 'is-shake');
      }
      if (t.checked) {
        var consentForm = t.closest('form');
        if (consentForm) {
          var consentError = consentForm.querySelector('.auth-error');
          if (consentError) { consentError.classList.remove('is-show'); consentError.innerHTML = ''; }
        }
        var quickConsentError = $('#quickAuthError');
        if (quickConsentError && t.closest('.auth-quick-modal')) {
          quickConsentError.classList.remove('is-show');
          quickConsentError.textContent = '';
        }
      }
      return;
    }

    if (t.matches('[data-auth-age]')) {
      if (t.id === 'authAge') authUi.ageOk = !!t.checked;
      var ageRow = t.closest('.auth-agree-row');
      ageRow.classList.toggle('is-checked', !!t.checked);
      ageRow.classList.remove('is-error');
      var ageForm = t.closest('.auth-form');
      if (ageForm) {
        var ageBox = ageForm.querySelector('.auth-error');
        if (ageBox) { ageBox.classList.remove('is-show'); ageBox.innerHTML = ''; }
      } else {
        var quickAgeBox = $('#quickAuthError');
        if (quickAgeBox) { quickAgeBox.classList.remove('is-show'); quickAgeBox.textContent = ''; }
      }
      return;
    }

    if (t.matches('[data-key-saved]')) {
      var keyBtn = $('#authKeyEnter');
      if (keyBtn) keyBtn.disabled = !t.checked;
      var keyRow = t.closest('.auth-key-confirm');
      if (keyRow) keyRow.classList.toggle('is-checked', !!t.checked);
      return;
    }

    if (t.matches('[data-filter-cat]')) {
      var cat = t.getAttribute('data-filter-cat');
      var cats = state.ui.filters.categories;
      var idx = cats.indexOf(cat);
      if (t.checked && idx === -1) cats.push(cat);
      if (!t.checked && idx !== -1) cats.splice(idx, 1);
      bumpAnim();
      state.ui.page = 1;
      saveState();
      rerenderKeepingFilters();
      return;
    }

    if (t.matches('[data-filter-scent]')) {
      var scent = t.getAttribute('data-filter-scent');
      var scents = state.ui.filters.scents;
      var si = scents.indexOf(scent);
      if (t.checked && si === -1) scents.push(scent);
      if (!t.checked && si !== -1) scents.splice(si, 1);
      bumpAnim();
      state.ui.page = 1;
      saveState();
      rerenderKeepingFilters();
      return;
    }

    if (t.matches('[data-filter-extra]')) {
      var extra = t.getAttribute('data-filter-extra');
      var extras = state.ui.filters.extras || (state.ui.filters.extras = []);
      var ei = extras.indexOf(extra);
      if (t.checked && ei === -1) extras.push(extra);
      if (!t.checked && ei !== -1) extras.splice(ei, 1);
      bumpAnim();
      state.ui.page = 1;
      saveState();
      rerenderKeepingFilters();
      return;
    }

    if (t.matches('[data-option]')) {
      updateProductTotals(true);
      return;
    }

    if (t.id === 'settingsAvatarFile' && t.files && t.files[0]) {
      var settingsAvatarFile = t.files[0];
      if (settingsAvatarFile.size > 20 * 1024 * 1024) { toast('Фото больше 20 МБ', 'error'); t.value = ''; return; }
      openMediaCropper('avatar', settingsAvatarFile, function (data) {
        if (!data) { toast('Не удалось загрузить изображение', 'error'); return; }
        state.user.avatar = data;
        saveState();
        updateHeader();
        var av = $('#settingsAvatar');
        if (av) {
          av.innerHTML = '<img src="' + esc(data) + '" alt="">';
          playAvatarConfetti(av);
        }
      });
      t.value = '';
      return;
    }

    if (t.id === 'lotPhotos' && t.files && t.files.length) {
      var files = Array.prototype.slice.call(t.files);
      var free = 6 - sellPhotos.length;
      if (free <= 0) { toast('Можно загрузить не более 6 фото', 'error'); return; }
      if (files.length > free) toast('Загружено только ' + free + ' фото (максимум 6)', 'info');
      var selected = files.slice(0, free);
      var done = 0;
      selected.forEach(function (file) {
        compressImage(file, 1000, 760, 0.82, function (data) {
          if (data) sellPhotos.push(data);
          done++;
          if (done === selected.length) updateUploadGrid();
        });
      });
      return;
    }

    if (t.id === 'chatFile' && t.files && t.files.length && currentRoute.name === 'messages') {
      var chatId = currentRoute.id;
      var chat = chatById(chatId);
      if (!chat) return;
      var picked = Array.prototype.slice.call(t.files);
      t.value = '';
      var free = Math.max(0, 4 - chatAttachments.filter(function (a) { return !a.error; }).length);
      if (!picked.length || free <= 0) {
        toast('К одному сообщению можно прикрепить до 4 фото', 'info');
        return;
      }
      picked.slice(0, free).forEach(function (file) {
        if (!/^image\//.test(file.type || '')) {
          toast('Можно прикреплять только изображения', 'error');
          return;
        }
        var item = { status: 'uploading', progress: 12, data: '', name: file.name || 'фото' };
        chatAttachments.push(item);
        renderChatAttachments();
        var tick = setInterval(function () {
          if (chatAttachments.indexOf(item) === -1 || item.status !== 'uploading') { clearInterval(tick); return; }
          item.progress = Math.min(90, (item.progress || 12) + 16);
          renderChatAttachments();
        }, 150);
        compressImage(file, 900, 900, 0.8, function (data) {
          clearInterval(tick);
          if (chatAttachments.indexOf(item) === -1) return;
          if (!data) {
            chatAttachments = chatAttachments.filter(function (a) { return a !== item; });
            renderChatAttachments();
            toast('Не удалось загрузить фото — попробуйте ещё раз', 'error');
            return;
          }
          item.status = 'ready';
          item.data = data;
          item.progress = 100;
          renderChatAttachments();
        });
      });
      return;
    }

    if (t.id === 'passportFile' && t.files && t.files[0]) {
      compressImage(t.files[0], 900, 900, 0.82, function (data) {
        if (!data) { toast('Не удалось загрузить фото', 'error'); return; }
        verificationPhoto = data;
        var label = $('#passportUpload');
        if (label) {
          label.classList.add('has-image');
          label.innerHTML = '<input type="file" id="passportFile" accept="image/jpeg,image/png,image/webp"><img src="' + esc(data) + '" alt="Фото документа"><span class="passport-replace">Заменить фото</span>';
          var form = label.closest('form');
          if (form) form.classList.add('doc-ready');
          var extra = $('#verifyExtra');
          if (extra) {
            extra.classList.add('is-open');
            setTimeout(function () { try { extra.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (err) {} }, 120);
          }
        }
        var verr = $('#verifyError');
        if (verr) verr.classList.remove('show');
        toast('Фото документа загружено', 'success');
      });
      return;
    }

    if (t.id === 'verifyFile' && t.files && t.files[0]) {
      verifyFileSelected = true;
      var nameEl = $('#verifyFileName');
      if (nameEl) nameEl.textContent = t.files[0].name;
      return;
    }
  });

  document.addEventListener('paste', function (e) {
    var desc = e.target && e.target.closest && e.target.closest('#publishDesc');
    if (!desc) return;
    e.preventDefault();
    var text = '';
    try { text = (e.clipboardData || window.clipboardData).getData('text/plain') || ''; } catch (err) {}
    text = text.replace(/\r/g, '');
    document.execCommand('insertText', false, text);
  });

  document.addEventListener('scroll', function (e) {
    if (e.target && e.target.classList && e.target.classList.contains('sort-tabs')) updateSortTabsFade(e.target);
  }, true);

  window.addEventListener('load', function () { updateSortTabsFade(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { updateSortTabsFade(); });
  }

  /* Short viewports collapse the long footer blurb behind a disclosure;
     desktop keeps it open so the legal copy stays visible. */
  function syncFooterAbout() {
    var about = document.getElementById('footerAbout');
    if (!about || !window.matchMedia) return;
    about.open = !window.matchMedia('(max-width: 640px)').matches;
  }

  if (window.matchMedia) {
    var footerAboutMq = window.matchMedia('(max-width: 640px)');
    if (footerAboutMq.addEventListener) footerAboutMq.addEventListener('change', syncFooterAbout);
    else if (footerAboutMq.addListener) footerAboutMq.addListener(syncFooterAbout);
  }

  window.addEventListener('resize', function () {
    updateSortTabsFade();
    var modal = document.querySelector('.modal.publish-modal');
    if (!modal) return;
    modal.style.height = '';
    modal.style.maxHeight = '';
    requestAnimationFrame(lockPublishModalHeight);
  });

  document.addEventListener('keydown', function (e) {
    if ($('.gallery-lightbox-modal')) {
      var lbCount = lotGalleryCount(getLotById(lightboxState.lotId));
      if (e.key === 'ArrowLeft') { e.preventDefault(); lightboxState.index = (lightboxState.index - 1 + lbCount) % lbCount; updateLightbox(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); lightboxState.index = (lightboxState.index + 1) % lbCount; updateLightbox(); return; }
    }
    if (e.key === 'Enter' && !e.shiftKey && document.activeElement && document.activeElement.id === 'supportInput') {
      e.preventDefault();
      var supForm = document.activeElement.closest('form');
      if (supForm && supForm.requestSubmit) supForm.requestSubmit();
      return;
    }
    if (e.key === 'Escape') {
      var notifPanel = $('#notifPanel');
      if (notifPanel && notifPanel.classList.contains('is-open')) { closeNotificationsPanel(); return; }
      closeModal();
      document.body.classList.remove('filters-open');
      var pop = $('.emoji-pop');
      if (pop) pop.remove();
    }
  });

  /* ============================================================
     Init
     ============================================================ */

  function bindEvents() {
    installImageFallback();
    document.addEventListener('click', function (e) {
      var panel = $('#notifPanel');
      if (!panel || !panel.classList.contains('is-open')) return;
      if (e.target.closest && (e.target.closest('#notifWrap') || e.target.closest('#notifBackdrop'))) return;
      closeNotificationsPanel();
    });
    var avatarBtn = $('#avatarButton');
    if (avatarBtn) avatarBtn.addEventListener('click', function () { navigateTo('#/profile'); });
    var cartBtn = $('#cartButton');
    if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);

    var clear = $('#searchClear');
    if (clear) {
      clear.addEventListener('click', function () {
        state.ui.query = '';
        state.ui.page = 1;
        saveState();
        updateHeader();
        render();
        $('#globalSearch').focus();
      });
    }

    var globalSearch = $('#globalSearch');
    if (globalSearch) {
      globalSearch.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') e.preventDefault();
      });
    }

    window.addEventListener('hashchange', function () {
      closeAllModals();
      closeNotificationsPanel();
      var rootEl = $('#viewRoot');
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!rootEl || reduced || !rootEl.innerHTML) {
        render();
        window.scrollTo(0, 0);
        return;
      }
      rootEl.classList.add('route-leave');
      setTimeout(function () {
        rootEl.classList.remove('route-leave');
        render();
        window.scrollTo(0, 0);
      }, 155);
    });
  }

  /* ============================================================
     Account access blocks
     ============================================================ */

  function formatAccessBlockDate(value) {
    var d = new Date(Number(value) || Date.now());
    if (isNaN(d.getTime())) return '';
    var date = String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
    return date + ' в ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function currentAccessBlock() {
    if (!window.NoshenoBlocks || !state || !state.user) return null;
    return window.NoshenoBlocks.activeForIdentity(state.user.userId, state.auth && state.auth.accountId);
  }

  function accessBlockScreenHtml(block) {
    var permanent = block.type === 'permanent';
    var title = permanent ? 'Аккаунт заблокирован навсегда' : 'Доступ к аккаунту заморожен';
    var lead = permanent
      ? 'Доступ к аккаунту закрыт без срока. Снять блокировку может только поддержка НОШЕНО.'
      : 'Доступ к аккаунту временно приостановлен. Вы сможете вернуться после окончания срока или после решения поддержки.';
    return '<div class="access-block-screen" data-block-id="' + esc(block.id) + '" role="dialog" aria-modal="true" aria-labelledby="accessBlockTitle">' +
      '<div class="access-block-card">' +
        '<div class="access-block-mark" aria-hidden="true">' + icon('lock', 26) + '</div>' +
        '<span class="access-block-kicker">' + (permanent ? 'Бессрочная блокировка' : 'Временная блокировка') + '</span>' +
        '<h1 class="access-block-title" id="accessBlockTitle" tabindex="-1">' + title + '</h1>' +
        '<p class="access-block-lead">' + lead + '</p>' +
        '<div class="access-block-reason"><span>Причина блокировки</span><p>' + esc(block.reason) + '</p></div>' +
        '<div class="access-block-code">' +
          '<span>Номер блокировки</span>' +
          '<b>' + esc(block.id) + '</b>' +
          '<button type="button" class="access-block-copy" data-access-block-copy aria-label="Скопировать номер блокировки" title="Скопировать номер">' + icon('copy', 16) + '</button>' +
        '</div>' +
        (permanent
          ? '<p class="access-block-until">Блокировка действует до решения поддержки.</p>'
          : '<p class="access-block-until">Доступ восстановится ' + esc(formatAccessBlockDate(block.until)) + '.</p>') +
        '<a class="access-block-support" href="https://t.me/nosheno_help_bot" target="_blank" rel="noopener noreferrer">' +
          icon('telegram', 18) + '<span>Обратиться в поддержку</span>' +
        '</a>' +
        '<p class="access-block-foot">При обращении укажите номер блокировки — так поддержка быстрее найдёт аккаунт.</p>' +
      '</div>' +
    '</div>';
  }

  function setAccessBlockInert(enabled) {
    Array.prototype.forEach.call(document.body.children, function (child) {
      if (!child.classList) return;
      if (child.classList.contains('access-block-screen') || child.classList.contains('toast-root')) return;
      if (enabled) {
        child.setAttribute('data-access-inert', '1');
        child.setAttribute('inert', '');
      } else if (child.getAttribute('data-access-inert')) {
        child.removeAttribute('inert');
        child.removeAttribute('data-access-inert');
      }
    });
  }

  function syncAccessBlockOverlay() {
    var existing = $('.access-block-screen');
    var block = currentAccessBlock();
    if (!block) {
      if (existing) existing.parentNode.removeChild(existing);
      document.body.classList.remove('access-blocked');
      setAccessBlockInert(false);
      return;
    }
    if (existing && existing.getAttribute('data-block-id') === block.id) return;
    if (existing) existing.parentNode.removeChild(existing);
    var host = document.createElement('div');
    host.innerHTML = accessBlockScreenHtml(block);
    var screen = host.firstChild;
    document.body.appendChild(screen);
    document.body.classList.add('access-blocked');
    setAccessBlockInert(true);
    var copy = screen.querySelector('[data-access-block-copy]');
    if (copy) copy.addEventListener('click', function () {
      copyText(block.id, '');
      copy.innerHTML = icon('check', 16);
      copy.classList.add('is-copied');
      copy.setAttribute('aria-label', 'Номер блокировки скопирован');
      setTimeout(function () {
        copy.innerHTML = icon('copy', 16);
        copy.classList.remove('is-copied');
        copy.setAttribute('aria-label', 'Скопировать номер блокировки');
      }, 1500);
    });
    var title = screen.querySelector('.access-block-title');
    if (title) {
      try { title.focus({ preventScroll: true }); } catch (e) { title.focus(); }
    }
  }

  window.addEventListener('storage', function (event) {
    if (event.key === (window.NoshenoBlocks && window.NoshenoBlocks.key)) syncAccessBlockOverlay();
    if (event.key === MODERATION_STORE_KEY) { syncAccessBlockOverlay(); render(); return; }
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      var incoming = JSON.parse(event.newValue);
      if (!incoming || incoming.v !== 1 || !incoming.user) return;
      var currentAccount = state.auth && state.auth.accountId;
      var incomingAccount = incoming.auth && incoming.auth.accountId;
      if (currentAccount && incomingAccount && String(currentAccount) !== String(incomingAccount)) return;
      if (String(incoming.user.userId || '') !== String(state.user.userId || '')) return;
      var previousVerification = state.verification && state.verification.status;
      var previousNoticeId = state.sellerNotice && state.sellerNotice.id;
      state = normalizeState(incoming);
      var nextVerification = state.verification && state.verification.status;
      var nextNoticeId = state.sellerNotice && state.sellerNotice.id;
      updateHeader();
      syncAccessBlockOverlay();
      render();
      setTimeout(maybeShowSellerNotice, 120);
      if (previousVerification !== nextVerification || previousNoticeId !== nextNoticeId) {
        toast('Статус аккаунта обновлён модератором', 'info');
      }
    } catch (e) {}
  });

  function hideAppSkeleton() {
    var el = document.getElementById('appSkeleton');
    if (!el) return;
    el.classList.add('is-hidden');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
  }

  function bindAuthViewportRefresh() {
    if (!window.matchMedia) return;
    var mq = window.matchMedia('(max-width: 900px)');
    var onChange = function () {
      if (authUi && authUi.open) renderAuthNow();
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  function init() {
    if (!location.hash) {
      try { history.replaceState(null, '', '#/catalog'); } catch (e) { location.hash = '#/catalog'; }
    }
    bindEvents();
    bindAuthViewportRefresh();
    syncFooterAbout();
    syncAccessBlockOverlay();
    processBuyerRequestTimers();
    render();
    hideAppSkeleton();
    startCountdownTicker();
    setTimeout(maybeShowSellerNotice, 420);
    setTimeout(maybeShowReviewPrompt, 650);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
