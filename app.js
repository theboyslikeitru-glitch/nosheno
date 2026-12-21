(function () {
  'use strict';

  /* ============================================================
     Constants & reference data
     ============================================================ */

  var STORAGE_KEY = 'nosheno_market_v1';
  var RUB_RATE = 86.04;
  var PAGE_SIZE = 9;
  var EXTRA_PRICES = { perfume: 5, video: 3, vacuum: 2 };

  var CATEGORIES = [
    { id: 'lingerie', label: 'Нижнее бельё', subs: ['Комплекты', 'Трусики', 'Боди'] },
    { id: 'bras', label: 'Бюстгальтеры', subs: ['Кружевные', 'Балконет', 'Бралетт'] },
    { id: 'tops', label: 'Топы', subs: ['Кроп-топы', 'Бюстье', 'Майки'] },
    { id: 'stockings', label: 'Чулки и колготки', subs: ['Чулки', 'Колготки', 'Носки'] },
    { id: 'swim', label: 'Купальники', subs: ['Раздельные', 'Слитные'] },
    { id: 'erotic', label: 'Эротическое бельё', subs: ['Боди', 'Костюмы', 'Комплекты'] },
    { id: 'accessories', label: 'Аксессуары', subs: ['Украшения', 'Маски', 'Прочее'] },
    { id: 'other', label: 'Другое', subs: ['Другое'] }
  ];

  var SCENTS = [
    { id: 'none', label: 'Без запаха' },
    { id: 'fruit', label: 'Фруктовый' },
    { id: 'floral', label: 'Цветочный' },
    { id: 'vanilla', label: 'Ванильный' },
    { id: 'other', label: 'Другой' }
  ];

  var WEAR_FILTERS = [
    { id: '1-3', label: '1–3 ч' },
    { id: '3-6', label: '3–6 ч' },
    { id: '6-12', label: '6–12 ч' },
    { id: '12+', label: '12+ ч' },
    { id: 'all', label: 'Любой' }
  ];

  var WEAR_LABELS = { '1-3': '1–3 ч', '3-6': '3–6 ч', '6-12': '6–12 ч', '12+': '12+ ч' };
  var ORDER_WEAR = [
    { id: '1-2', label: '1–2 дн' },
    { id: '3-4', label: '3–4 дн' },
    { id: '5-6', label: '5–6 дн' },
    { id: '7+', label: '7+ дн' }
  ];
  var ORDER_WEAR_LABELS = { '1-2': '1–2 дня', '3-4': '3–4 дня', '5-6': '5–6 дней', '7+': '7+ дней' };
  var SCENT_LABELS = {};
  SCENTS.forEach(function (s) { SCENT_LABELS[s.id] = s.label; });
  var CATEGORY_LABELS = {};
  CATEGORIES.forEach(function (c) { CATEGORY_LABELS[c.id] = c.label; });

  var SELLERS = {
    luna: { id: 'luna', name: 'LunaShop', avatar: 'assets/avatars/luna.jpg', verified: true, rating: 5.0, reviews: 12, online: true },
    dark: { id: 'dark', name: 'DarkLace', avatar: 'assets/avatars/dark.jpg', verified: true, rating: 4.9, reviews: 34, online: true },
    kitty: { id: 'kitty', name: 'KittyDream', avatar: 'assets/avatars/kitty.jpg', verified: true, rating: 4.9, reviews: 28, online: false },
    sweet: { id: 'sweet', name: 'SweetLace', avatar: 'assets/avatars/sweet.jpg', verified: true, rating: 4.8, reviews: 19, online: false },
    roses: { id: 'roses', name: 'RosesShop', avatar: 'assets/avatars/roses.jpg', verified: true, rating: 4.9, reviews: 41, online: true },
    ardor: { id: 'ardor', name: 'ArdorStore', avatar: 'assets/avatars/ardor.jpg', verified: true, rating: 4.8, reviews: 23, online: false },
    mira: { id: 'mira', name: 'MiraProof', avatar: 'assets/avatars/violet.jpg', verified: true, rating: 4.9, reviews: 8, online: true }
  };

  var DEMO_LOTS = [
    {
      id: 'demo-1',
      demo: true,
      title: 'Нежный комплект с бантиками',
      category: 'lingerie',
      subcategory: 'Комплекты',
      scent: 'floral',
      wear: '1-3',
      price: 62,
      sellerId: 'luna',
      rating: 4.9,
      reviews: 342,
      images: ['assets/products/pink1.jpg', 'assets/products/pink1-zoom.jpg', 'assets/products/pink2.jpg'],
      tags: ['Премиум качество', 'Мягкий шёлк', 'Сексуальный дизайн'],
      description: 'Нежный розовый комплект с кружевными бантиками. Носился 1–3 часа: лёгкий цветочный аромат, следы носки отсутствуют. Идеален для особых вечеров и фотосессий.\nВ комплект входят бюстгальтер и трусики. Отправка в анонимной вакуумной упаковке.',
      options: { perfume: true, video: true, vacuum: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 26
    },
    {
      id: 'demo-2',
      demo: true,
      title: 'Чёрный кружевной комплект',
      category: 'lingerie',
      subcategory: 'Комплекты',
      scent: 'vanilla',
      wear: '3-6',
      price: 59,
      sellerId: 'dark',
      rating: 4.8,
      reviews: 127,
      images: ['assets/products/black1.jpg', 'assets/products/black1-zoom.jpg', 'assets/products/black2.jpg'],
      tags: ['Кружево', 'Ванильный аромат', 'Анонимная доставка'],
      description: 'Классический чёрный комплект из мягкого кружева. Носился 3–6 часов, аромат ванили держится на ткани до 14 дней благодаря вакуумной упаковке.\nСостояние отличное, все элементы целы. Готов к отправке в день заказа.',
      options: { perfume: true, video: true, vacuum: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 52
    },
    {
      id: 'demo-3',
      demo: true,
      title: 'Милый комплект с розовыми бантиками',
      category: 'lingerie',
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
      options: { perfume: true, video: false, vacuum: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 18
    },
    {
      id: 'demo-4',
      demo: true,
      title: 'Сексуальный комплект «Heart»',
      category: 'erotic',
      subcategory: 'Комплекты',
      scent: 'none',
      wear: '12+',
      price: 69,
      sellerId: 'roses',
      rating: 4.9,
      reviews: 176,
      images: ['assets/products/red1.jpg', 'assets/products/red1-zoom.jpg', 'assets/products/black1.jpg'],
      tags: ['Эксклюзив', 'Без запаха', 'Долгая носка'],
      description: 'Красный кружевной комплект «Heart» с акцентными вырезами. Носился более 12 часов, без парфюма — сохранил натуральный аромат тела.\nДля коллекционеров и ценителей деталей. Упаковываю в двойной вакуум.',
      options: { perfume: true, video: true, vacuum: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 70
    },
    {
      id: 'demo-5',
      demo: true,
      title: 'Боди с подвязками',
      category: 'erotic',
      subcategory: 'Боди',
      scent: 'other',
      wear: '1-3',
      price: 74,
      sellerId: 'ardor',
      rating: 4.8,
      reviews: 93,
      images: ['assets/products/black2.jpg', 'assets/products/black2-zoom.jpg', 'assets/products/black1.jpg'],
      tags: ['Боди', 'Кружево', 'Премиум качество'],
      description: 'Чёрное кружевное боди с регулируемыми подвязками. Носилось 1–3 часа, лёгкий мускусный аромат. Размер S/M, регулируемые застёжки.\nПолный комплект, отправка в анонимной упаковке.',
      options: { perfume: true, video: true, vacuum: true },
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
      tags: ['Кружево', 'Цветочный аромат', 'Размер 75B'],
      description: 'Кружевной бюстгальтер Aurora в нежном белом цвете. Носился 1–3 часа, лёгкий цветочный аромат. Размер 75B, регулируемые бретели.\nСостояние идеальное, без затяжек. Отправка в анонимной упаковке.',
      options: { perfume: true, video: true, vacuum: true },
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
      description: 'Атласный кроп-топ с кружевной отделкой по краю. Носился 3–6 часов, мягкий ванильный аромат. Размер S/M, тянется.\nОтлично сочетается с комплектом из каталога. Отправлю в день оплаты.',
      options: { perfume: true, video: false, vacuum: true },
      createdAt: Date.now() - 1000 * 60 * 60 * 6
    },
    {
      id: 'demo-6',
      demo: true,
      title: 'Нежный лавандовый комплект',
      category: 'lingerie',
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
      options: { perfume: true, video: true, vacuum: false },
      createdAt: Date.now() - 1000 * 60 * 60 * 38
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

  var DLP_REGEX = /(?:\+7|8)[\s\-()]?\d{3}[\s\-()]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}|@[\w\d_]{3,}|(?:t\.me|telegram|телеграм|телега|тг|whatsapp|ватсап|vk\.com|вконтакте|instagram|инстаграм|onlyfans)|https?:\/\/|www\./i;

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
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.8 7.4-4.6M8.3 13.2l7.4 4.6"/>',
    more: '<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    play: '<path d="M7 4.5 19 12 7 19.5V4.5Z"/>',
    truck: '<path d="M14 17V6a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/><path d="M14 9h4l4 4v3a1 1 0 0 1-1 1h-1"/><circle cx="6.5" cy="17.5" r="2.2"/><circle cx="17.5" cy="17.5" r="2.2"/><path d="M8.7 17.5H15"/>',
    package: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    mapPin: '<path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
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
    vacuum: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 11h16M12 6v14"/><path d="M16 3 8 21"/>',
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
    users: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0M16 5.2a3.4 3.4 0 0 1 0 5.6M17.5 20a6.2 6.2 0 0 0-2-4.6"/>'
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
    return new Intl.NumberFormat('en-US').format(value) + ' ₽';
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

  function formatDate(ts) {
    var d = new Date(ts);
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function formatDateShort(ts) {
    var d = new Date(ts);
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

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function safeImage(url, fallback) {
    if (typeof url === 'string' && (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(url) || /^assets\/[a-z0-9/_.-]+$/i.test(url) || /^https:\/\//i.test(url))) return url;
    return fallback || placeholderImage();
  }

  function placeholderImage() {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="680" viewBox="0 0 900 680">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#241729"/><stop offset="1" stop-color="#0e0a12"/></linearGradient><radialGradient id="r" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#ff2f78" stop-opacity=".18"/><stop offset="1" stop-color="#ff2f78" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="900" height="680" fill="url(#g)"/><rect width="900" height="680" fill="url(#r)"/>' +
      '<g fill="none" stroke="#ff5b95" stroke-opacity=".45" stroke-width="4" stroke-linecap="round">' +
      '<rect x="350" y="290" width="200" height="150" rx="18"/><path d="M350 330h200M450 290v150"/></g>' +
      '<text x="450" y="500" text-anchor="middle" fill="#8d7a98" font-family="Inter, sans-serif" font-size="24">Фото скоро появится</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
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

  function copyText(text, successMessage) {
    function done() { toast(successMessage || 'Скопировано', 'success'); }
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

  function toast(message, type) {
    var root = $('#toastRoot');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'success');
    var ic = type === 'error' ? 'alert' : (type === 'info' ? 'info' : 'checkCircle');
    el.innerHTML = '<span class="toast-icon">' + icon(ic, 15) + '</span><span class="toast-text">' + esc(message) + '</span>';
    root.appendChild(el);
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 3200);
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
        options: { wear: '1-2', perfume: true, video: false, vacuum: true },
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
      buyerConfirmed: false,
      reviewPromptPending: false,
      reviewPromptSeen: false,
      reviewed: false
    };
  }

  function seedChats() {
    return [
      {
        id: 'luna',
        sellerId: 'luna',
        unread: 1,
        updatedAt: atDayOffset(0, 15, 24),
        bannerDismissed: false,
        messages: [
          { id: 'm-l-1', type: 'text', from: 'seller', text: 'Привет! Да, комплект ещё доступен ♡', ts: atDayOffset(0, 15, 22) },
          { id: 'm-l-2', type: 'text', from: 'seller', text: 'Хорошо, отправляю сегодня ♡', ts: atDayOffset(0, 15, 24) },
          { id: 'm-l-3', type: 'text', from: 'me', text: 'А можно фото получше? ♡', ts: atDayOffset(0, 15, 25), read: true },
          { id: 'm-l-4', type: 'blocked', from: 'system', text: 'Попытка отправить контакт заблокирована', sub: 'Обмен контактами запрещён на платформе NOSHENO', ts: atDayOffset(0, 15, 25) },
          { id: 'm-l-5', type: 'ppv', from: 'seller', image: 'assets/products/pink1.jpg', price: 3, unlocked: false, ts: atDayOffset(0, 15, 26) }
        ]
      },
      {
        id: 'mira',
        sellerId: 'mira',
        unread: 1,
        updatedAt: atDayOffset(0, 16, 10),
        bannerDismissed: false,
        messages: [
          { id: 'm-mi-1', type: 'text', from: 'seller', text: 'Привет! Свежий пруф этого комплекта — ниже ♡', ts: atDayOffset(0, 16, 8) },
          { id: 'm-mi-2', type: 'ppv', from: 'seller', image: 'assets/products/black1.jpg', price: 4, unlocked: false, ts: atDayOffset(0, 16, 10) }
        ]
      },
      {
        id: 'dark',
        sellerId: 'dark',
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
        unread: 0,
        updatedAt: atDayOffset(5, 20, 5),
        bannerDismissed: false,
        blockedByOther: true,
        messages: [
          { id: 'm-a-1', type: 'text', from: 'seller', text: 'Хорошего вечера! ♡', ts: atDayOffset(5, 20, 5) }
        ]
      }
    ];
  }

  function seedTransactions() {
    return [
      {
        id: 'TXN482731', type: 'deposit', title: 'Пополнение (USDT)', amount: 50, status: 'success',
        ts: new Date(2026, 11, 16, 14, 20).getTime(), network: 'TRC-20'
      },
      {
        id: 'TXN482730', type: 'escrow_hold', title: 'Холд в Escrow', amount: -70, status: 'hold',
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
        nickname: 'anon_48273',
        avatar: null,
        verified: false,
        premium: false,
        joinedAt: new Date(2026, 10, 8).getTime(),
        rating: 4.9,
        reviews: 7,
        bio: 'Красивое бельё, быстрая доставка',
        responseTime: '1–2 часа',
        deals: 0,
        banner: null,
        bannerPosition: 50,
        delivery: { '5post': false, yandex: true, cdek: true, ozon: true }
      },
      balance: 45,
      showDemo: false,
      lots: [],
      auctions: seedAuctions(),
      verification: {
        status: 'none',
        photo: null,
        address: '',
        birthDate: '',
        submittedAt: null,
        decidedAt: null,
        reapplyAt: null
      },
      supportChat: { messages: [], greeted: false },
      wishlist: [],
      cart: [],
      orders: [seedOrder()],
      chats: seedChats(),
      reviews: [],
      transactions: seedTransactions(),
      disputes: [],
      tickets: [],
      settings: {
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
        filters: { wear: 'all', categories: [], scents: [] },
        depositNetwork: 'TRC20',
        orderFilter: 'all',
        txFilter: 'all',
        chatQuery: '',
        profileTab: 'listings',
        lotFilter: 'all'
      }
    };
  }

  function normalizeState(saved) {
    var base = defaultState();
    if (!saved || typeof saved !== 'object') return base;
    var s = saved;
    s.v = 1;
    s.user = Object.assign({}, base.user, s.user || {});
    s.user.delivery = Object.assign({}, base.user.delivery, s.user.delivery || {});
    s.settings = Object.assign({}, base.settings, s.settings || {});
    s.ui = Object.assign({}, base.ui, s.ui || {});
    s.ui.filters = Object.assign({}, base.ui.filters, (s.ui && s.ui.filters) || {});
    if (s.ui.profileTab !== 'reviews') s.ui.profileTab = 'listings';
    if (!s.ui.lotFilter) s.ui.lotFilter = 'all';
    ['lots', 'wishlist', 'cart', 'orders', 'chats', 'transactions', 'disputes', 'tickets', 'auctions', 'reviews'].forEach(function (k) {
      if (!Array.isArray(s[k])) s[k] = base[k];
    });
    s.verification = Object.assign({}, base.verification, s.verification || {});
    s.supportChat = Object.assign({}, base.supportChat, s.supportChat || {});
    if (!Array.isArray(s.supportChat.messages)) s.supportChat.messages = [];
    s.auctions.forEach(function (a) {
      if (!Array.isArray(a.bids)) a.bids = [];
    });
    if (typeof s.balance !== 'number' || isNaN(s.balance)) s.balance = 45;
    if (typeof s.showDemo !== 'boolean') s.showDemo = false;
    s.chats.forEach(function (c) {
      if (!Array.isArray(c.messages)) c.messages = [];
      c.unread = Number(c.unread) || 0;
      if (c.sellerId === 'ardor' && typeof c.blockedByOther !== 'boolean') c.blockedByOther = true;
    });
    var miraSeed = seedChats().filter(function (c) { return c.sellerId === 'mira'; })[0];
    if (miraSeed && !s.chats.some(function (c) { return c.sellerId === 'mira'; })) s.chats.push(miraSeed);
    s.orders.forEach(function (o) {
      if (typeof o.reviewPromptSeen !== 'boolean') o.reviewPromptSeen = false;
      if (typeof o.reviewPromptPending !== 'boolean') o.reviewPromptPending = false;
      if (typeof o.reviewed !== 'boolean') o.reviewed = false;
    });
    return s;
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      toast('Не удалось сохранить данные: хранилище заполнено', 'error');
    }
  }

  var state = loadState();

  /* ============================================================
     Data helpers
     ============================================================ */

  function allLots() {
    return (state.showDemo ? DEMO_LOTS.slice() : []).concat(state.lots.slice());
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
      name: state.user.nickname,
      avatar: state.user.avatar,
      verified: state.user.verified,
      rating: state.user.rating,
      reviews: state.user.reviews,
      online: true
    };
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

  function cartCount() {
    return state.cart.reduce(function (sum, item) { return sum + (Number(item.qty) || 1); }, 0);
  }

  function cartItems() {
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
    return { base: base, extras: extras, total: round2(base + extras) };
  }

  function optionsText(opts, lot) {
    var parts = [];
    if (opts) {
      if (opts.wear) parts.push('Носка: ' + (ORDER_WEAR_LABELS[opts.wear] || opts.wear));
      if (opts.perfume && (!lot || !lot.options || lot.options.perfume !== false)) parts.push('Духи');
      if (opts.video && (!lot || !lot.options || lot.options.video !== false)) parts.push('Видео распаковки');
      if (opts.vacuum && (!lot || !lot.options || lot.options.vacuum !== false)) parts.push('Вакуумная упаковка');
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
  var lastRouteKey = null;
  var lastAnimTick = -1;
  var sellPhotos = [];
  var sellInitialized = false;
  var replyTimers = {};

  function parseRoute() {
    var hash = (location.hash || '').replace(/^#\/?/, '');
    var parts = hash.split('/').filter(Boolean);
    var name = parts[0] || 'catalog';
    var id = parts[1] || null;
    var known = ['catalog', 'product', 'favorites', 'messages', 'wallet', 'orders', 'order', 'disputes', 'dispute', 'profile', 'settings', 'support', 'sell', 'escrow', 'auctions', 'auction', 'verify'];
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

  function navGroupFor(name) {
    if (name === 'catalog' || name === 'product' || name === 'sell' || name === 'verify') return 'catalog';
    if (name === 'auctions' || name === 'auction') return 'auctions';
    if (name === 'favorites') return 'favorites';
    if (name === 'messages') return 'messages';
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

    var bal = $('#headerBalance');
    if (bal) bal.textContent = usdt(state.balance);

    var unread = totalUnread();
    var navBadge = $('#navMessagesBadge');
    if (navBadge) {
      navBadge.textContent = unread;
      navBadge.classList.toggle('hidden', unread === 0);
    }
    var mobBadge = $('#mobileMessagesBadge');
    if (mobBadge) {
      mobBadge.textContent = unread;
      mobBadge.classList.toggle('hidden', unread === 0);
    }
    var cartBadge = $('#cartBadge');
    if (cartBadge) {
      cartBadge.textContent = cartCount();
      cartBadge.classList.toggle('hidden', cartCount() === 0);
    }

    var blocked = verificationStatus() === 'blocked';
    var sellBtn = $('#headerSellButton');
    if (sellBtn) sellBtn.classList.toggle('hidden', blocked);
    document.body.classList.toggle('sell-blocked', blocked);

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
    var root = $('#modalRoot');
    if (root) root.innerHTML = '';
    document.body.classList.remove('modal-open');
    document.body.classList.remove('cart-drawer-open');
    document.body.classList.remove('support-chat-open');
    supportReplyTo = null;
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
      wrap.innerHTML = '<div class="modal ' + (opts.wide ? 'wide' : '') + ' ' + (opts.narrow ? 'narrow' : '') + '" role="dialog" aria-modal="true">' + innerHtml + '</div>';
    }
    root.appendChild(wrap);
    document.body.classList.add('modal-open');
    var focusable = wrap.querySelector('input, select, textarea, button');
    if (focusable && !opts.noFocus) {
      setTimeout(function () { try { focusable.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
  }

  function closeModal() {
    closeAllModals();
  }

  function setPage(viewName) {
    document.body.setAttribute('data-view', viewName);
    document.body.classList.remove('filters-open');
  }

  function render() {
    var route = parseRoute();
    currentRoute = route;
    setPage(route.name);

    var routeKey = route.name + '/' + (route.id || '');
    var routeChanged = routeKey !== lastRouteKey;
    var animTick = Number(state.ui.animTick) || 0;
    var tickChanged = animTick !== lastAnimTick;
    lastRouteKey = routeKey;
    lastAnimTick = animTick;

    var root = $('#viewRoot');
    var html = '';

    switch (route.name) {
      case 'catalog': html = renderCatalogPage(); break;
      case 'product': html = renderProductPage(route.id); break;
      case 'favorites': html = renderFavoritesPage(); break;
      case 'messages': html = renderMessagesPage(route.id); break;
      case 'wallet': html = renderWalletPage(); break;
      case 'orders': html = renderOrdersPage(); break;
      case 'order': html = renderOrderPage(route.id); break;
      case 'disputes': html = renderDisputesPage(); break;
      case 'dispute': html = renderDisputeDetailPage(route.id); break;
      case 'profile': html = renderProfilePage(); break;
      case 'settings': html = renderSettingsPage(); break;
      case 'support': html = renderSupportPage(); break;
      case 'sell': html = renderSellGate(); break;
      case 'verify': html = renderVerificationPage(); break;
      case 'auctions': html = renderAuctionsPage(); break;
      case 'auction': html = renderAuctionPage(route.id); break;
      case 'escrow': html = renderEscrowPage(); break;
      default: html = renderCatalogPage();
    }

    root.innerHTML = html;
    root.classList.remove('route-enter', 'anim-cards');
    root.setAttribute('data-route', route.name);
    if (routeChanged) root.classList.add('route-enter');
    if (routeChanged || tickChanged) {
      void root.offsetWidth;
      root.classList.add('anim-cards');
    }
    updateHeader();
    afterRender(route);
  }

  function afterRender(route) {
    if (route.name === 'product') {
      if (galleryState.lotId !== route.id) {
        galleryState = { lotId: route.id, index: 0 };
        var galleryMain = $('#galleryMainImg');
        if (galleryMain) {
          var lot = getLotById(route.id);
          if (lot) galleryMain.src = lotImages(lot)[0];
        }
      }
    }

    if (route.name === 'messages') {
      var chat = route.id ? chatById(route.id) : null;
      if (chat && chat.unread) {
        chat.unread = 0;
        saveState();
        updateHeader();
      }
      var scroller = $('.chat-scroll');
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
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
    var disputesCount = state.disputes.filter(function (d) { return d.status === 'open'; }).length;
    return '' +
      '<aside class="account-sidebar">' +
        '<nav class="account-nav">' +
          '<a class="account-link ' + (active === 'profile' ? 'active' : '') + '" href="#/profile">' + icon('user', 18) + '<span>Профиль</span></a>' +
          '<a class="account-link ' + (active === 'orders' ? 'active' : '') + '" href="#/orders">' + icon('package', 18) + '<span>Мои заказы</span><span class="link-count ' + (activeOrders().length ? '' : 'hidden') + '">' + activeOrders().length + '</span></a>' +
          '<a class="account-link ' + (active === 'wallet' ? 'active' : '') + '" href="#/wallet">' + icon('wallet', 18) + '<span>Кошелёк</span></a>' +
          '<a class="account-link ' + (active === 'disputes' ? 'active' : '') + '" href="#/disputes">' + icon('scale', 18) + '<span>Споры и арбитраж</span><span class="link-count ' + (disputesCount ? '' : 'hidden') + '">' + disputesCount + '</span></a>' +
          '<a class="account-link ' + (active === 'settings' ? 'active' : '') + '" href="#/settings">' + icon('settings', 18) + '<span>Настройки</span></a>' +
          '<a class="account-link ' + (active === 'support' ? 'active' : '') + '" href="#/support">' + icon('headset', 18) + '<span>Поддержка</span></a>' +
        '</nav>' +
        '<div class="escrow-promo">' +
          '<div class="escrow-promo-icon">' + icon('diamond', 22) + '</div>' +
          '<div class="escrow-promo-title">Безопасные сделки с Escrow</div>' +
          '<p class="escrow-promo-text">Ваши средства под защитой</p>' +
          '<a class="escrow-promo-btn" href="#/escrow">Узнать больше ' + icon('arrowRight', 12) + '</a>' +
        '</div>' +
      '</aside>';
  }

  function filterSidebar() {
    var lots = allLots();
    var catCounts = {};
    var scentCounts = {};
    CATEGORIES.forEach(function (c) { catCounts[c.id] = 0; });
    SCENTS.forEach(function (s) { scentCounts[s.id] = 0; });
    lots.forEach(function (lot) {
      if (catCounts[lot.category] != null) catCounts[lot.category]++;
      if (scentCounts[lot.scent] != null) scentCounts[lot.scent]++;
    });
    var filters = state.ui.filters;

    var catHtml = CATEGORIES.map(function (c) {
      var checked = filters.categories.indexOf(c.id) !== -1;
      return '' +
        '<label class="check-row">' +
          '<input type="checkbox" data-filter-cat="' + c.id + '" ' + (checked ? 'checked' : '') + '>' +
          '<span class="check-box">' + icon('check', 10, '', 2.4) + '</span>' +
          '<span class="check-label">' + esc(c.label) + '</span>' +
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

    var wearHtml = WEAR_FILTERS.map(function (w) {
      return '<button type="button" class="wear-pill ' + (filters.wear === w.id ? 'active' : '') + '" data-action="filter-wear" data-wear="' + w.id + '">' + w.label + '</button>';
    }).join('');

    return '' +
      '<aside class="catalog-sidebar" id="catalogSidebar">' +
        '<div class="sidebar-head">' +
          '<div class="sidebar-title">' + icon('sliders', 18) + '<span>Фильтры</span></div>' +
          '<button type="button" class="btn-reset" data-action="reset-filters">Сбросить</button>' +
          '<button type="button" class="sidebar-close" data-action="close-filters" aria-label="Закрыть фильтры">' + icon('x', 16) + '</button>' +
        '</div>' +
        '<div class="filter-group">' +
          '<div class="filter-label">' + icon('clock', 15) + 'Срок ношения</div>' +
          '<div class="wear-pills">' + wearHtml + '</div>' +
        '</div>' +
        '<div class="filter-group">' +
          '<div class="filter-label">' + icon('hanger', 15) + 'Категории</div>' +
          '<div class="check-list">' + catHtml + '</div>' +
        '</div>' +
        '<div class="filter-group">' +
          '<div class="filter-label">' + icon('perfume', 15) + 'Аромат</div>' +
          '<div class="check-list">' + scentHtml + '</div>' +
        '</div>' +
        '<div class="promo-card">' +
          '<span class="promo-crown">' + icon('crown', 26) + '</span>' +
          '<div class="promo-diamond">' + icon('diamond', 17) + '</div>' +
          '<div class="promo-title">' + (state.user.premium ? 'Премиум активен' : 'Премиум-доступ') + '</div>' +
          '<p class="promo-text">' + (state.user.premium ? 'Эксклюзивные лоты, 0% комиссии и приоритетная поддержка уже доступны.' : 'Больше эксклюзивных лотов и привилегий') + '</p>' +
          '<button type="button" class="promo-btn" data-action="open-premium">' + (state.user.premium ? 'Управлять' : 'Узнать больше') + ' ' + icon('arrowRight', 13) + '</button>' +
        '</div>' +
      '</aside>';
  }

  function cartActionsInnerHtml(lot) {
    var inCart = state.cart.some(function (c) { return c.lotId === lot.id; });
    return '<button type="button" class="btn-cart ' + (inCart ? 'added' : '') + '" data-action="add-to-cart" data-id="' + esc(lot.id) + '">' + icon(inCart ? 'check' : 'cart', 14) + (inCart ? 'В корзине' : 'В корзину') + '</button>' +
      (inCart ? '<button type="button" class="cart-minus" data-action="remove-cart" data-id="' + esc(lot.id) + '" data-source="card" aria-label="Убрать из корзины" title="Убрать из корзины">' + icon('minus', 15) + '</button>' : '');
  }

  function cartActionsHtml(lot) {
    return '<div class="cart-actions">' + cartActionsInnerHtml(lot) + '</div>';
  }

  function productCardHtml(lot, opts) {
    opts = opts || {};
    var owner = !!opts.owner;
    var seller = sellerForLot(lot);
    var images = lotImages(lot);
    var wished = state.wishlist.indexOf(lot.id) !== -1;
    return '' +
      '<article class="product-card" data-lot-card="' + esc(lot.id) + '">' +
        '<a class="product-media" href="#/product/' + encodeURIComponent(lot.id) + '" aria-label="' + esc(lot.title) + '">' +
          '<img src="' + esc(images[0]) + '" alt="' + esc(lot.title) + '" loading="lazy">' +
          '<span class="media-badges">' +
            '<span class="wear-badge">' + icon('clock', 11) + '<span>' + esc(WEAR_LABELS[lot.wear] || lot.wear) + '</span></span>' +
            '<span class="badge badge-age">' + icon('shield', 10) + '18+</span>' +
          '</span>' +
          (owner ? '<span class="pf-lot-badge ' + profileStatusClass(lot) + '">' + profileStatusLabel(lot) + '</span>' : '') +
        '</a>' +
        (owner ? '' : '<button type="button" class="fav-btn ' + (wished ? 'active' : '') + '" data-action="toggle-wish" data-id="' + esc(lot.id) + '" aria-label="В избранное">' + icon('heart', 16) + '</button>') +
        '<div class="product-body">' +
          '<div class="product-title-row">' +
            '<a class="product-title" href="#/product/' + encodeURIComponent(lot.id) + '">' + esc(lot.title) + '</a>' +
          '</div>' +
          (owner
            ? '<div class="pf-owner-meta"><span class="pf-lot-state ' + profileStatusClass(lot) + '">' + profileStatusLabel(lot) + '</span><span class="pf-lot-views">' + icon('eye', 12) + lotViewCount(lot) + '</span></div>'
            : '<div class="product-seller">' +
                '<img class="seller-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' +
                '<a class="seller-name" href="#/messages" data-action="chat-seller" data-seller="' + esc(seller.id) + '">' + esc(seller.name) + '</a>' +
                (seller.verified ? '<span class="verified-mark">' + icon('check', 9, '', 3) + '</span>' : '') +
                '<span class="product-rating">' + icon('star', 11) + money(lot.rating) + ' <span>(' + lot.reviews + ')</span></span>' +
              '</div>') +
          '<div class="product-bottom">' +
            '<span class="product-price">' + money(lot.price) + ' <span class="cur">USDT</span></span>' +
            (owner ? '<a class="pf-owner-open" href="#/product/' + encodeURIComponent(lot.id) + '">Открыть ' + icon('arrowRight', 12) + '</a>' : cartActionsHtml(lot)) +
          '</div>' +
        '</div>' +
      '</article>';
  }

  /* ============================================================
     Catalog
     ============================================================ */

  function getCatalogResults() {
    var q = state.ui.query.trim().toLowerCase();
    var f = state.ui.filters;
    var results = allLots().filter(function (lot) {
      if (f.wear !== 'all' && lot.wear !== f.wear) return false;
      if (f.categories.length && f.categories.indexOf(lot.category) === -1) return false;
      if (f.scents.length && f.scents.indexOf(lot.scent) === -1) return false;
      if (q) {
        var seller = sellerForLot(lot);
        var haystack = [lot.title, lot.description, lot.subcategory, CATEGORY_LABELS[lot.category], SCENT_LABELS[lot.scent], seller && seller.name, (lot.tags || []).join(' ')].join(' ').toLowerCase();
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
    var hasAnyLots = allLots().length > 0;
    var hasFilters = state.ui.query.trim() || state.ui.filters.wear !== 'all' || state.ui.filters.categories.length || state.ui.filters.scents.length;

    var sortItems = [
      { id: 'all', label: 'Все товары', icon: 'grid' },
      { id: 'popular', label: 'Популярные', icon: 'flame' },
      { id: 'new', label: 'Новые', icon: 'sparkles' },
      { id: 'price_asc', label: 'Сначала дешёвые', icon: 'arrowDown' },
      { id: 'price_desc', label: 'Сначала дорогие', icon: 'arrowUp' }
    ];
    var sortHtml = sortItems.map(function (s) {
      return '<button type="button" class="sort-tab ' + (state.ui.sort === s.id ? 'active' : '') + '" data-action="sort" data-sort="' + s.id + '">' + icon(s.icon, 14) + s.label + '</button>';
    }).join('');

    var content;
    if (!hasAnyLots) {
      content = '' +
        '<div class="empty-state">' +
          '<div class="empty-orbit">' + icon('sparkles', 34) + '</div>' +
          '<h2 class="empty-title">Витрина пока пуста</h2>' +
          '<p class="empty-text">Здесь появятся лоты продавцов. Разместите объявление — и оно сразу окажется в каталоге. Или посмотрите, как выглядит заполненная витрина на демо-товарах.</p>' +
          '<div class="empty-actions">' +
            '<a class="btn btn-primary" href="#/sell">' + icon('plus', 16) + 'Разместить объявление</a>' +
            '<button type="button" class="btn btn-secondary" data-action="load-demo">' + icon('eye', 16) + 'Посмотреть демо-витрину</button>' +
          '</div>' +
          '<div class="empty-note">' + icon('shieldCheck', 13) + '18+ · Все сделки защищены Escrow · Анонимная доставка</div>' +
        '</div>';
    } else if (!visible.length) {
      content = '' +
        '<div class="empty-state compact">' +
          '<div class="empty-orbit">' + icon('search', 24) + '</div>' +
          '<h2 class="empty-title">Ничего не найдено</h2>' +
          '<p class="empty-text">Попробуйте изменить фильтры или поисковый запрос.</p>' +
          '<div class="empty-actions"><button type="button" class="btn btn-secondary" data-action="reset-filters">Сбросить фильтры</button></div>' +
        '</div>';
    } else {
      content = '<div class="product-grid ' + (state.ui.view === 'list' ? 'list-view' : '') + '" id="catalogGrid">' + visible.map(productCardHtml).join('') + '</div>';
    }

    var found = total + ' ' + plural(total, ['товар', 'товара', 'товаров']);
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
        filterSidebar() +
        '<section class="catalog-main">' +
          '<div class="catalog-topline">' + marketSwitchHtml('catalog') + '<span class="catalog-live-note"><span class="live-dot"></span>' + state.auctions.filter(function (a) { return auctionStatus(a) === 'live'; }).length + ' лота на аукционах</span></div>' +
          demoBanner +
          '<div class="catalog-toolbar">' +
            '<div class="toolbar-left">' +
              '<button type="button" class="mobile-filter-btn" data-action="toggle-filters">' + icon('sliders', 15) + 'Фильтры</button>' +
              '<div class="sort-tabs" id="sortTabs">' + sortHtml + '</div>' +
            '</div>' +
            '<div class="toolbar-right">' +
              '<div class="view-toggle" role="group" aria-label="Вид каталога">' +
                '<button type="button" class="' + (state.ui.view === 'grid' ? 'active' : '') + '" data-action="view-mode" data-view="grid" title="Сетка" aria-label="Сетка">' + icon('grid', 16) + '</button>' +
                '<button type="button" class="' + (state.ui.view === 'list' ? 'active' : '') + '" data-action="view-mode" data-view="list" title="Список" aria-label="Список">' + icon('list', 16) + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          content +
          '<div class="catalog-footer">' +
            '<span class="found-label">Найдено: <strong>' + found + '</strong></span>' +
            (hasAnyLots && total > 0 ? paginationHtml(totalPages, page) : '') +
          '</div>' +
        '</section>' +
      '</div>';
  }

  /* ============================================================
     Product page
     ============================================================ */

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

    var seller = sellerForLot(lot);
    var images = lotImages(lot);
    var index = galleryState.lotId === lot.id ? clamp(galleryState.index, 0, images.length - 1) : 0;
    if (galleryState.lotId !== lot.id) galleryState = { lotId: lot.id, index: 0 };
    var wished = state.wishlist.indexOf(lot.id) !== -1;
    var category = CATEGORY_LABELS[lot.category] || 'Каталог';
    var sub = lot.subcategory || (CATEGORIES.filter(function (c) { return c.id === lot.category; })[0] || {}).subs[0] || 'Другое';
    var tags = lot.tags || [];
    var descParas = String(lot.description || '').split(/\n+/).filter(Boolean);

    var thumbs = images.map(function (src, i) {
      return '<button type="button" class="gallery-thumb ' + (i === index ? 'active' : '') + '" data-action="gallery-thumb" data-index="' + i + '" aria-label="Фото ' + (i + 1) + '"><img src="' + esc(src) + '" alt=""></button>';
    }).join('');
    thumbs += '<button type="button" class="gallery-thumb video-tile" data-action="open-video" data-id="' + esc(lot.id) + '" aria-label="Видео-превью"><img src="' + esc(images[0]) + '" alt=""><span class="video-tile-icon">' + icon('play', 12) + '</span></button>';

    var optionRows = '';
    var optDefs = [
      { key: 'perfume', label: 'Духи (ваш выбор)', price: EXTRA_PRICES.perfume, icon: 'perfume' },
      { key: 'video', label: 'Видео распаковки', price: EXTRA_PRICES.video, icon: 'video' },
      { key: 'vacuum', label: 'Вакуумная упаковка', price: EXTRA_PRICES.vacuum, icon: 'vacuum' }
    ];
    optDefs.forEach(function (opt) {
      if (lot.options && lot.options[opt.key] === false) return;
      optionRows += '' +
        '<div class="option-row">' +
          '<span class="option-icon">' + icon(opt.icon, 16) + '</span>' +
          '<div class="option-text">' +
            '<div class="option-name">' + opt.label + '</div>' +
            '<div class="option-price">+ ' + money(opt.price) + ' USDT</div>' +
          '</div>' +
          '<label class="switch">' +
            '<input type="checkbox" data-option="' + opt.key + '">' +
            '<span class="switch-track"></span>' +
          '</label>' +
        '</div>';
    });

    var wearOptions = ORDER_WEAR.map(function (w) {
      return '<button type="button" class="wear-option ' + (w.id === '1-2' ? 'active' : '') + '" data-action="wear-option" data-wear="' + w.id + '">' + w.label + '</button>';
    }).join('');

    var details = [
      { icon: 'clock', label: 'Срок ношения', value: WEAR_LABELS[lot.wear] || '—' },
      { icon: 'perfume', label: 'Аромат', value: SCENT_LABELS[lot.scent] || '—' },
      { icon: 'package', label: 'Категория', value: category + (sub ? ' · ' + sub : '') },
      { icon: 'shieldCheck', label: 'Состояние', value: 'Отличное, проверено продавцом' },
      { icon: 'truck', label: 'Доставка', value: 'Анонимно, СДЭК / Ozon' }
    ].map(function (d) {
      return '<div class="product-detail-row">' + icon(d.icon, 13) + '<span>' + d.label + ':</span> <strong>' + esc(d.value) + '</strong></div>';
    }).join('');

    return '' +
      '<div class="product-page">' +
        '<div class="crumbs">' +
          '<a class="crumb-back" href="#/catalog">' + icon('arrowLeft', 14) + '<span>Назад</span></a>' +
          '<span class="crumb-sep">' + icon('chevronRight', 12) + '</span>' +
          '<a href="#/catalog">Каталог</a>' +
          '<span class="crumb-sep">' + icon('chevronRight', 12) + '</span>' +
          '<a href="#/catalog">' + esc(category) + '</a>' +
          (sub ? '<span class="crumb-sep">' + icon('chevronRight', 12) + '</span><span class="crumb-current">' + esc(sub) + '</span>' : '') +
          '<div class="crumbs-actions">' +
            '<button type="button" class="icon-btn" data-action="share-product" data-id="' + esc(lot.id) + '" aria-label="Поделиться">' + icon('share', 16) + '</button>' +
            '<button type="button" class="icon-btn ' + (wished ? 'active' : '') + '" data-action="toggle-wish" data-id="' + esc(lot.id) + '" aria-label="В избранное">' + icon('heart', 16) + '</button>' +
            '<button type="button" class="icon-btn" data-action="product-menu" data-id="' + esc(lot.id) + '" aria-label="Ещё">' + icon('more', 16) + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="product-layout">' +
          '<div class="gallery">' +
            '<div class="gallery-main">' +
              '<img id="galleryMainImg" src="' + esc(images[index]) + '" alt="' + esc(lot.title) + '">' +
              '<div class="gallery-top-left"><span class="badge badge-age">' + icon('shield', 10) + '18+</span></div>' +
              '<span class="gallery-counter" id="galleryCounter">' + (index + 1) + '/' + images.length + '</span>' +
              '<button type="button" class="gallery-nav prev" data-action="gallery-prev" aria-label="Предыдущее фото">' + icon('chevronLeft', 18) + '</button>' +
              '<button type="button" class="gallery-nav next" data-action="gallery-next" aria-label="Следующее фото">' + icon('chevronRight', 18) + '</button>' +
            '</div>' +
            '<div class="gallery-thumbs" style="grid-template-columns:repeat(' + (images.length + 1) + ',minmax(0,1fr))">' + thumbs + '</div>' +
          '</div>' +

          '<div class="product-info">' +
            '<div class="seller-card" data-action="chat-seller" data-seller="' + esc(seller.id) + '">' +
              '<img class="seller-card-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="' + esc(seller.name) + '">' +
              '<div>' +
                '<div class="seller-card-name">' + esc(seller.name) + (seller.verified ? '<span class="verified-mark">' + icon('check', 9, '', 3) + '</span>' : '') + '</div>' +
                '<div class="seller-card-sub"><span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' + (seller.online ? 'Онлайн' : 'Не в сети') + ' · ' + seller.reviews + ' ' + plural(seller.reviews, ['отзыв', 'отзыва', 'отзывов']) + '</div>' +
              '</div>' +
              '<div class="seller-card-rating">' +
                '<div class="seller-rating-line">' + icon('star', 14) + money(seller.rating || 5) + '</div>' +
                '<div class="seller-rating-count">(' + (seller.reviews || 0) + ')</div>' +
              '</div>' +
            '</div>' +

            '<h1 class="product-h1"><span>' + esc(lot.title) + '</span>' +
              '<button type="button" class="' + (wished ? 'active' : '') + '" data-action="toggle-wish" data-id="' + esc(lot.id) + '" aria-label="В избранное">' + icon('heart', 20) + '</button>' +
            '</h1>' +

            (tags.length ? '<div class="tag-list">' + tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +

            '<div class="product-price-big">' + money(lot.price) + ' <small>USDT</small></div>' +
            '<div class="escrow-note">' + icon('shieldCheck', 13) + 'Безопасная сделка через Escrow</div>' +

            '<hr class="product-hr">' +
            '<div class="product-desc">' + descParas.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
            '<div class="product-details-list">' + details + '</div>' +

            '<div class="product-features">' +
              '<div class="product-feature"><span class="product-feature-icon">' + icon('diamond', 13) + '</span>Премиум качество</div>' +
              '<div class="product-feature"><span class="product-feature-icon">' + icon('shield', 13) + '</span>Анонимная доставка</div>' +
              '<div class="product-feature"><span class="product-feature-icon">' + icon('bolt', 13) + '</span>Быстрая обработка</div>' +
            '</div>' +
          '</div>' +

          '<div class="order-config">' +
            '<div class="config-card">' +
              '<div class="config-title">' + icon('package', 19) + 'Настройка заказа</div>' +
              '<div class="config-block">' +
                '<div class="config-label">' + icon('clock', 14) + 'Срок носки <span class="info-dot" title="Сколько дней продавец будет носить вещь перед отправкой">?</span></div>' +
                '<div class="wear-options" id="wearOptions">' + wearOptions + '</div>' +
              '</div>' +
              (optionRows ? '<div class="config-block">' +
                '<div class="config-label">' + icon('sliders', 14) + 'Доп. опции</div>' +
                '<div class="option-list" id="optionList">' + optionRows + '</div>' +
              '</div>' : '') +
            '</div>' +
            '<div class="total-card">' +
              '<div class="total-line"><span>Товар</span><span id="sumBase">' + money(lot.price) + ' USDT</span></div>' +
              '<div class="total-line sub"><span>Доп. опции</span><span id="sumOptions">0.00 USDT</span></div>' +
              '<div class="total-price"><span id="sumTotal">' + money(lot.price) + '</span><span class="cur">USDT</span></div>' +
              '<button type="button" class="btn btn-primary btn-block btn-lg" data-action="order-lot" data-id="' + esc(lot.id) + '">' + icon('lock', 15) + 'Оформить заказ через Escrow ' + icon('arrowRight', 15) + '</button>' +
              '<div class="secure-note">' + icon('shieldCheck', 12) + 'Ваши средства защищены</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function updateProductTotals() {
    var lotId = galleryState.lotId;
    var lot = getLotById(lotId);
    if (!lot) return;
    var baseEl = $('#sumBase');
    if (!baseEl) return;
    var extras = 0;
    $$('#optionList [data-option]').forEach(function (input) {
      if (input.checked) extras += EXTRA_PRICES[input.getAttribute('data-option')] || 0;
    });
    var base = round2(lot.price);
    var sumOptions = $('#sumOptions');
    var total = $('#sumTotal');
    baseEl.textContent = money(base) + ' USDT';
    sumOptions.textContent = (extras > 0 ? '+ ' : '') + money(extras) + ' USDT';
    total.textContent = money(base + extras);
  }

  function readProductOptions() {
    var opts = { wear: '1-2', perfume: false, video: false, vacuum: false };
    var activeWear = $('#wearOptions .wear-option.active');
    if (activeWear) opts.wear = activeWear.getAttribute('data-wear');
    $$('#optionList [data-option]').forEach(function (input) {
      opts[input.getAttribute('data-option')] = !!input.checked;
    });
    return opts;
  }

  function setGalleryIndex(i) {
    var lot = getLotById(galleryState.lotId);
    if (!lot) return;
    var images = lotImages(lot);
    var index = (i + images.length) % images.length;
    galleryState.index = index;
    var main = $('#galleryMainImg');
    if (main) {
      main.style.opacity = '0';
      setTimeout(function () {
        main.src = images[index];
        main.style.opacity = '1';
      }, 90);
    }
    var counter = $('#galleryCounter');
    if (counter) counter.textContent = (index + 1) + '/' + images.length;
    $$('.gallery-thumb').forEach(function (thumb) {
      var idx = thumb.getAttribute('data-index');
      if (idx !== null) thumb.classList.toggle('active', Number(idx) === index);
    });
  }

  /* ============================================================
     Favorites & cart
     ============================================================ */

  function renderFavoritesPage() {
    var lots = state.wishlist.map(getLotById).filter(Boolean);
    var content = lots.length
      ? '<div class="product-grid">' + lots.map(productCardHtml).join('') + '</div>'
      : '<div class="empty-state">' +
          '<div class="empty-orbit">' + icon('heart', 30) + '</div>' +
          '<h2 class="empty-title">В избранном пока пусто</h2>' +
          '<p class="empty-text">Нажимайте на сердечко у товара, чтобы сохранить его здесь. Избранное хранится на этом устройстве.</p>' +
          '<div class="empty-actions"><a class="btn btn-primary" href="#/catalog">' + icon('grid', 15) + 'Перейти в каталог</a></div>' +
        '</div>';

    return '<div class="full-layout favorites-page">' +
      '<div class="favorites-head">' +
        '<div><h1>Избранное</h1><div class="count">' + lots.length + ' ' + plural(lots.length, ['товар', 'товара', 'товаров']) + '</div></div>' +
        (lots.length ? '<button type="button" class="btn btn-secondary" data-action="clear-wishlist">' + icon('trash', 14) + 'Очистить избранное</button>' : '') +
      '</div>' +
      content +
    '</div>';
  }

  function addToCart(lotId) {
    var lot = getLotById(lotId);
    if (!lot) return;
    var existing = state.cart.filter(function (c) { return c.lotId === lotId; })[0];
    if (existing) {
      openCartDrawer();
      return;
    }
    state.cart.push({ lotId: lot.id, qty: 1, options: { wear: '1-2', perfume: false, video: false, vacuum: false } });
    saveState();
    updateHeader();
    toast('Товар добавлен в корзину', 'success');
    var btn = document.querySelector('[data-action="add-to-cart"][data-id="' + lotId + '"]');
    if (btn) {
      var wrap = btn.closest('.cart-actions');
      if (wrap) wrap.innerHTML = cartActionsInnerHtml(lot);
      else {
        btn.classList.add('added');
        btn.innerHTML = icon('check', 14) + 'В корзине';
      }
      btn = document.querySelector('[data-action="add-to-cart"][data-id="' + lotId + '"]');
      if (btn) { btn.classList.remove('cart-pop'); void btn.offsetWidth; btn.classList.add('cart-pop'); }
    }
  }

  function openCartDrawer() {
    var items = cartItems();
    var total = round2(items.reduce(function (sum, it) { return sum + it.price * it.qty; }, 0));
    var body = '';
    if (!items.length) {
      body = '<div class="empty-state compact">' +
        '<div class="empty-orbit">' + icon('cart', 26) + '</div>' +
        '<h2 class="empty-title">Корзина пуста</h2>' +
        '<p class="empty-text">Добавьте товары из каталога, чтобы оформить заказ через Escrow.</p>' +
        '<div class="empty-actions"><a class="btn btn-secondary" href="#/catalog" data-action="close-modal">В каталог</a></div>' +
      '</div>';
    } else {
      body = items.map(function (item) {
        return '<div class="cart-item">' +
          '<img class="cart-thumb" src="' + esc(lotImages(item.lot)[0]) + '" alt="">' +
          '<div class="cart-info">' +
            '<div class="cart-title">' + esc(item.lot.title) + '</div>' +
            '<div class="cart-meta">' + esc(item.seller.name) + (optionsText(item.options, item.lot) ? ' · ' + esc(optionsText(item.options, item.lot)) : '') + '</div>' +
            '<div class="cart-price">' + money(item.price * item.qty) + ' USDT</div>' +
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
        '<div class="drawer-total"><span>Итого</span><strong>' + money(total) + ' USDT</strong></div>' +
        '<button type="button" class="btn btn-primary btn-block btn-lg" data-action="checkout-cart">' + icon('shieldCheck', 16) + 'Оформить через Escrow</button>' +
        '<div class="drawer-note">' + icon('lock', 11) + 'Средства замораживаются до получения</div>' +
      '</div>' : '') +
    '</div>';

    openModal(html, { drawer: true });
    document.body.classList.add('cart-drawer-open');
  }

  function removeCartItem(id, source) {
    var lot = getLotById(id);
    state.cart = state.cart.filter(function (c) { return c.lotId !== id; });
    saveState();
    updateHeader();
    if (source === 'card') {
      var wrap = document.querySelector('[data-action="add-to-cart"][data-id="' + id + '"]');
      if (wrap && wrap.closest('.cart-actions') && lot) {
        wrap.closest('.cart-actions').outerHTML = cartActionsHtml(lot);
        var fresh = document.querySelector('[data-action="add-to-cart"][data-id="' + id + '"]');
        if (fresh) { fresh.classList.add('cart-pop'); }
      }
      toast('Товар убран из корзины', 'info');
      return;
    }
    openCartDrawer();
    toast('Товар удалён из корзины', 'info');
    if (currentRoute.name === 'catalog' || currentRoute.name === 'product') {
      var btn = document.querySelector('[data-action="add-to-cart"][data-id="' + id + '"]');
      if (btn && btn.closest('.cart-actions') && lot) {
        btn.closest('.cart-actions').outerHTML = cartActionsHtml(lot);
      }
    }
  }

  /* ============================================================
     Checkout
     ============================================================ */

  var pendingCheckout = null;

  function buildSnapshotItem(lot, options, qty) {
    var price = calcItemPrice(lot, options);
    var seller = sellerForLot(lot);
    return {
      lotId: lot.id,
      title: lot.title,
      image: lotImages(lot)[0],
      basePrice: price.base,
      price: price.total,
      qty: qty || 1,
      options: Object.assign({}, options),
      seller: { id: seller.id, name: seller.name, avatar: seller.avatar }
    };
  }

  function openCheckoutForLot(lotId) {
    var lot = getLotById(lotId);
    if (!lot) return;
    var options = readProductOptions();
    var item = buildSnapshotItem(lot, options, 1);
    openCheckout({
      source: 'lot',
      items: [item],
      total: round2(item.price * item.qty)
    });
  }

  function openCheckoutForCart() {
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
      return '<div class="checkout-item">' +
        '<img src="' + esc(it.image) + '" alt="">' +
        '<div><div class="checkout-item-title">' + esc(it.title) + '</div>' +
        '<div class="checkout-item-sub">' + esc(it.seller.name) + (optionsText(it.options) ? ' · ' + esc(optionsText(it.options)) : '') + ' · ' + it.qty + ' шт.</div></div>' +
        '<div style="margin-left:auto;color:#eee5f2;font-size:12px;font-weight:600;white-space:nowrap">' + money(it.price * it.qty) + ' USDT</div>' +
      '</div>';
    }).join('');

    var html = '' +
      '<div class="modal-head">' +
        '<div class="modal-head-text">' +
          '<div class="modal-title">Оформление заказа</div>' +
          '<div class="modal-sub">Оплата через Escrow · средства заморожены до подтверждения получения</div>' +
        '</div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="checkout">' +
        '<div class="modal-body">' +
          '<div class="modal-section" style="margin-top:0;padding-top:0;border-top:0">' +
            '<div class="modal-section-title">Состав заказа</div>' + itemsHtml +
          '</div>' +
          '<div class="modal-section">' +
            '<div class="modal-section-title">Доставка в постамат</div>' +
            '<select class="select" id="checkoutPickup" name="pickup">' + pickupOptionsHtml(0) + '</select>' +
            '<div class="deposit-note">' + icon('shield', 12) + 'Анонимная отправка · получатель не видит данные продавца</div>' +
          '</div>' +
          '<div class="modal-section">' +
            '<div class="checkout-summary">' +
              '<div class="checkout-line"><span>Товары</span><span>' + money(total) + ' USDT</span></div>' +
              '<div class="checkout-line"><span>Доставка</span><span>Бесплатно</span></div>' +
              '<div class="checkout-line"><span>Комиссия Escrow</span><span>0%</span></div>' +
              '<div class="checkout-line total"><span>Итого</span><strong>' + money(total) + ' USDT</strong></div>' +
            '</div>' +
            '<div class="balance-line"><span>Доступный баланс</span><strong class="' + (canPay ? '' : 'low') + '">' + money(state.balance) + ' USDT</strong></div>' +
            '<div class="insufficient-note ' + (canPay ? '' : 'show') + '" id="insufficientNote">Недостаточно средств: не хватает ' + money(Math.max(0, total - state.balance)) + ' USDT. <a class="link-arrow" href="#/wallet" data-action="close-modal">Пополнить кошелёк ' + icon('arrowRight', 12) + '</a></div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot">' +
          (canPay
            ? '<button type="submit" class="btn btn-primary btn-lg btn-block">' + icon('lock', 15) + 'Оплатить ' + money(total) + ' USDT</button>'
            : '<a class="btn btn-primary btn-lg btn-block" href="#/wallet" data-action="close-modal">' + icon('wallet', 15) + 'Пополнить кошелёк на ' + money(Math.max(0, total - state.balance)) + ' USDT</a>') +
        '</div>' +
        '<div style="padding:0 22px 20px;text-align:center"><span class="secure-note">' + icon('shieldCheck', 12) + 'Ваши средства защищены системой Escrow</span></div>' +
      '</form>';

    openModal(html);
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
    addTransaction({ type: 'escrow_hold', title: 'Холд в Escrow', amount: -total, status: 'hold', ref: '#' + order.id });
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
    var orderSeller = (order.items[0] && order.items[0].seller) ? order.items[0].seller : null;
    var orderChat = orderSeller && orderSeller.id && orderSeller.id !== 'me' ? ensureChat(orderSeller.id) : null;
    if (orderChat) {
      orderChat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Заказ #' + order.id + ' оформлен. Средства заморожены в Escrow.', ts: now });
      orderChat.updatedAt = now;
      orderChat.bannerDismissed = true;
    }
    saveState();
    pendingCheckout = null;
    closeModal();
    updateHeader();
    toast('Заказ #' + order.id + ' оплачен. Открываем чат с продавцом', 'success');
    if (orderChat) navigateTo('#/messages/' + orderChat.id);
    else navigateTo('#/order/' + order.id);
    return order;
  }

  /* ============================================================
     Orders
     ============================================================ */

  function orderStatusInfo(status) {
    switch (status) {
      case 'escrow': return { label: 'Деньги в Escrow', cls: 'badge-violet' };
      case 'shipped': return { label: 'В пути', cls: 'badge-pink' };
      case 'pickup': return { label: 'В постамате', cls: 'badge-gold' };
      case 'completed': return { label: 'Завершён', cls: 'badge-green' };
      case 'dispute': return { label: 'Спор', cls: 'badge-red' };
      default: return { label: 'В обработке', cls: 'badge-muted' };
    }
  }

  function orderTitle(order) {
    if (!order.items || !order.items.length) return 'Заказ';
    return order.items[0].title + (order.items.length > 1 ? ' + ещё ' + (order.items.length - 1) : '');
  }

  function renderOrdersPage() {
    var filter = state.ui.orderFilter || 'all';
    var counts = {
      all: state.orders.length,
      active: state.orders.filter(function (o) { return o.status === 'escrow' || o.status === 'shipped' || o.status === 'pickup'; }).length,
      completed: state.orders.filter(function (o) { return o.status === 'completed'; }).length,
      dispute: state.orders.filter(function (o) { return o.status === 'dispute'; }).length
    };
    var list = state.orders.filter(function (o) {
      if (filter === 'all') return true;
      if (filter === 'active') return o.status === 'escrow' || o.status === 'shipped' || o.status === 'pickup';
      return o.status === filter;
    });

    var tabs = [
      { id: 'all', label: 'Все заказы', count: counts.all },
      { id: 'active', label: 'Активные', count: counts.active },
      { id: 'completed', label: 'Завершённые', count: counts.completed },
      { id: 'dispute', label: 'Споры', count: counts.dispute }
    ].map(function (t) {
      return '<button type="button" class="filter-tab ' + (filter === t.id ? 'active' : '') + '" data-action="order-filter" data-filter="' + t.id + '">' + t.label + '<span class="count">' + t.count + '</span></button>';
    }).join('');

    var listHtml = list.map(function (o) {
      var st = orderStatusInfo(o.status);
      return '<div class="order-list-card">' +
        '<img class="order-list-thumb" src="' + esc(safeImage(o.items[0] && o.items[0].image)) + '" alt="">' +
        '<div class="order-list-body">' +
          '<div class="order-list-top">' +
            '<span class="order-list-num">Заказ #' + esc(o.id) + '</span>' +
            '<span class="badge ' + st.cls + '">' + st.label + '</span>' +
            '<span class="order-list-date">' + formatDate(o.createdAt) + '</span>' +
          '</div>' +
          '<div class="order-list-title">' + esc(orderTitle(o)) + '</div>' +
          '<div class="order-list-bottom"><span class="order-list-price">' + money(o.total) + ' USDT</span>' +
            '<span class="muted" style="font-size:11px">' + esc(o.delivery ? o.delivery.provider : 'СДЭК') + ' · ' + esc(o.delivery ? o.delivery.point : '') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="order-list-actions"><a class="btn btn-secondary" href="#/order/' + encodeURIComponent(o.id) + '">Открыть заказ ' + icon('arrowRight', 13) + '</a></div>' +
      '</div>';
    }).join('');

    var empty = '<div class="empty-state compact">' +
      '<div class="empty-orbit">' + icon('package', 26) + '</div>' +
      '<h2 class="empty-title">' + (filter === 'all' ? 'Заказов пока нет' : 'В этой категории пусто') + '</h2>' +
      '<p class="empty-text">' + (filter === 'all' ? 'Оформите первый заказ через Escrow — он появится здесь с трекингом и таймером подтверждения.' : 'Попробуйте выбрать другой фильтр.') + '</p>' +
      (filter === 'all' ? '<div class="empty-actions"><a class="btn btn-primary" href="#/catalog">Перейти в каталог</a></div>' : '') +
    '</div>';

    return '<div class="account-layout">' +
      accountSidebar('orders') +
      '<div class="account-main">' +
        '<div class="account-head">' +
          '<div><h1>Мои заказы</h1><p class="page-subtitle">Escrow-сделки, трекинг посылок и подтверждение получения.</p></div>' +
        '</div>' +
        '<div class="stats-row">' +
          '<div class="stat-card"><div class="stat-label">' + icon('truck', 13) + 'Активных заказов</div><div class="stat-value">' + counts.active + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">' + icon('lock', 13) + 'Заморожено в Escrow</div><div class="stat-value pink">' + money(escrowTotal()) + ' USDT</div></div>' +
          '<div class="stat-card"><div class="stat-label">' + icon('checkCircle', 13) + 'Завершено сделок</div><div class="stat-value">' + counts.completed + '</div></div>' +
        '</div>' +
        '<div class="filter-tabs">' + tabs + '</div>' +
        (list.length ? listHtml : empty) +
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
    var dispute = isDispute ? state.disputes.filter(function (d) { return d.orderId === order.id; })[0] : null;

    var timeline = '' +
      '<div class="stepper">' +
        '<div class="stepper-line"><div class="stepper-line-fill" style="width:' + fillPercent + '%"></div></div>' +
        '<div class="stepper-grid">' +
          '<div class="step done"><div class="step-node">' + icon('lock', 20) + '</div><div class="step-label">Деньги заморожены<br>в Escrow</div></div>' +
          '<div class="step ' + (step2Done ? 'done' : 'current') + '"><div class="step-node">' + icon('package', 20) + '</div><div class="step-label">Товар отправлен<br>продавцом</div></div>' +
          '<div class="step ' + (step3Done ? 'done' : (step3Current ? 'current' : '')) + '"><div class="step-node">' + icon('truck', 21) + '</div><div class="step-label">В пути<br>к постамату</div></div>' +
          '<div class="step ' + (step4Done ? 'done' : '') + '"><div class="step-node">' + icon('mapPin', 20) + '</div><div class="step-label">Товар в постамате</div></div>' +
        '</div>' +
      '</div>';

    var provider = order.delivery ? order.delivery.provider : 'СДЭК';
    var providerLogo = provider === 'Ozon' ? 'OZON' : 'CDEK';
    var providerClass = provider === 'Ozon' ? 'cdek-logo' : 'cdek-logo';
    var mapBlock = isEscrow
      ? '<div class="map-box" style="display:flex;align-items:center;justify-content:center;color:#7f7289;font-size:11px;gap:7px">' + icon('clock', 15) + 'Ожидаем отправку продавцом</div>'
      : '<div class="map-box">' + mapSvg() +
          '<div class="map-pin-label">' + esc(order.delivery.point) + '</div>' +
          '<span class="map-badge">' + icon('mapPin', 10) + 'Яндекс Карты</span>' +
          '<span class="map-expand">' + icon('expand', 12) + '</span>' +
        '</div>';

    var rightCard = '';
    if (isCompleted) {
      rightCard = '<div class="await-card panel">' +
        '<div class="await-head">' + icon('checkCircle', 18) + 'Заказ завершён</div>' +
        '<div class="countdown" style="margin:10px 0 16px"><div class="countdown-part" style="min-width:0"><div class="countdown-value" style="font-size:30px">✓</div><div class="countdown-cap">сделка закрыта</div></div></div>' +
        '<div class="warning-box" style="border-color:rgba(47,214,123,.3);background:rgba(47,214,123,.07);color:#8fe6b8">' + icon('shieldCheck', 15) + 'Средства переведены продавцу. Спасибо, что пользуетесь NOSHENO!</div>' +
        '<div class="await-actions"><a class="btn btn-primary" href="#/catalog">Вернуться в каталог</a><a class="btn btn-secondary" href="#/support">Поддержка</a></div>' +
      '</div>';
    } else if (isDispute) {
      rightCard = '<div class="await-card panel">' +
        '<div class="await-head" style="color:#ff9aac">' + icon('alert', 18) + 'Открыт спор</div>' +
        '<div class="warning-box" style="margin-top:10px">' + icon('scale', 15) + 'Арбитраж NOSHENO рассматривает обращение. Средства остаются замороженными до решения.</div>' +
        (dispute ? '<div class="delivery-provider" style="padding:4px 0 14px"><div class="verify-icon">' + icon('scale', 18) + '</div><div class="pickup-info"><div class="pickup-name">Спор #' + esc(dispute.id.slice(-6).toUpperCase()) + '</div><div class="pickup-hours">' + esc(dispute.reason) + '</div></div></div>' : '') +
        '<div class="await-actions"><a class="btn btn-outline-pink" href="#/disputes/' + (dispute ? dispute.id : '') + '">Открыть спор ' + icon('arrowRight', 13) + '</a></div>' +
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
        : (isShipped ? 'Товар едет в постамат. Подтверждение станет доступно после прибытия.' : 'Продавец готовит и упаковывает заказ. Обычно отправка занимает до 24 часов.');
      var primary = isPickup
        ? '<button type="button" class="btn btn-green" data-action="open-confirm-receipt" data-id="' + esc(order.id) + '">' + icon('checkCircle', 17) + 'Подтвердить получение и освободить средства</button>'
        : '<button type="button" class="btn btn-secondary" disabled>' + icon('clock', 15) + (isShipped ? 'Ожидается прибытие в постамат' : 'Ожидается отправка') + '</button>';

      rightCard = '<div class="await-card panel">' +
        '<div class="await-head">' + icon('clock', 18) + awaitTitle + '</div>' +
        (isPickup || isShipped ? countdownPart : '<div class="countdown" style="margin:8px 0 16px"><div class="countdown-part" style="min-width:0"><div class="countdown-value" style="font-size:30px">—</div><div class="countdown-cap">таймер начнётся после прибытия</div></div></div>') +
        '<div class="warning-box">' + icon('alert', 15) + warning + '</div>' +
        '<div class="await-actions">' + primary +
          '<button type="button" class="btn btn-danger-outline" data-action="open-dispute" data-id="' + esc(order.id) + '">' + icon('alert', 15) + 'Открыть спор / Обман</button>' +
        '</div>' +
        (!isPickup ? '<button type="button" class="btn btn-ghost" style="margin-top:8px;width:100%;font-size:11px" data-action="advance-order" data-id="' + esc(order.id) + '">Демо: продвинуть доставку ' + icon('refresh', 12) + '</button>' : '') +
      '</div>';
    }

    var deliveryHead = '<div class="delivery-head">' + icon('truck', 18) + 'Доставка через ' + esc(provider) +
      '<span class="tracking-pill">Отслеживание: <strong>#' + esc(order.delivery.tracking) + '</strong></span></div>';
    var deliveryBody = isEscrow
      ? '<div class="delivery-provider"><div class="' + providerClass + '">' + providerLogo + '</div><div class="pickup-info"><div class="pickup-name">' + esc(order.delivery.point) + '</div><div>' + icon('mapPin', 11) + ' ' + esc(order.delivery.address) + '</div><div class="pickup-hours">Режим работы: ' + esc(order.delivery.hours) + '</div></div></div>'
      : '<div class="delivery-provider"><div class="' + providerClass + '">' + providerLogo + '</div><div class="pickup-info"><div class="pickup-name">' + esc(order.delivery.point) + '</div><div>' + icon('mapPin', 11) + ' ' + esc(order.delivery.address) + '</div><div class="pickup-hours">Режим работы: ' + esc(order.delivery.hours) + '</div></div></div>';

    var itemsHtml = '<div class="order-items-panel panel">' +
      '<div class="panel-head" style="margin-bottom:4px"><div class="panel-title">' + icon('package', 16) + 'Состав заказа</div><span class="panel-sub">' + order.items.length + ' ' + plural(order.items.length, ['товар', 'товара', 'товаров']) + '</span></div>' +
      order.items.map(function (it) {
        var optText = optionsText(it.options);
        return '<div class="order-item-row">' +
          '<img class="order-item-thumb" src="' + esc(safeImage(it.image)) + '" alt="">' +
          '<div><div class="order-item-title">' + esc(it.title) + '</div><div class="order-item-sub">' + esc(it.seller ? it.seller.name : 'Продавец') + (optText ? ' · ' + esc(optText) : '') + ' · ' + it.qty + ' шт.</div></div>' +
          '<div class="order-item-price">' + money(it.price * it.qty) + ' USDT</div>' +
        '</div>';
      }).join('') +
    '</div>';

    return '<div class="account-layout order-page">' +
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
              '<span class="order-price">' + icon('box', 14) + money(order.total) + ' USDT</span>' +
            '</div>' +
          '</div>' +
          '<div class="escrow-pill' + (isCompleted ? ' completed' : '') + '">' + icon('lock', 14) + (isCompleted ? 'Сделка завершена.' : (isDispute ? 'Сделка в арбитраже' : 'Сделка под защитой Escrow')) + (isCompleted ? '' : ' <span class="info-dot" title="Средства хранятся на защищённом счёте до подтверждения">?</span>') + '</div>' +
        '</div>' +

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

        '<div class="escrow-foot">' + icon('shieldCheck', 15) +
          '<span>Ваши средства надёжно защищены. Продавец получит оплату только после вашего подтверждения.</span>' +
          '<a href="#/escrow">Как работает Escrow? ' + icon('arrowRight', 11) + '</a>' +
        '</div>' +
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
        '<div class="modal-head-text"><div class="modal-title">Подтвердить получение?</div><div class="modal-sub">Средства будут разморожены и переведены продавцу.</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="confirm-receipt" data-id="' + esc(order.id) + '">' +
        '<div class="modal-body">' +
          '<div class="receipt-row"><span class="receipt-icon">' + icon('package', 17) + '</span><div class="receipt-text">Заказ<span>#' + esc(order.id) + ' · ' + esc(order.delivery.point) + '</span></div></div>' +
          '<div class="receipt-row"><span class="receipt-icon">' + icon('lock', 17) + '</span><div class="receipt-text">Сумма в Escrow<span>Будет переведена продавцу</span></div><span class="receipt-value">' + money(order.total) + ' USDT</span></div>' +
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
    order.reviewPromptPending = true;
    order.reviewPromptSeen = false;
    saveState();
    closeModal();
    render();
    toast('Получение подтверждено. Средства переведены продавцу', 'success');
  }

  function advanceOrderDemo(orderId) {
    var order = orderById(orderId);
    if (!order) return;
    if (order.status === 'escrow') {
      order.status = 'shipped';
      order.timeline.shippedAt = Date.now();
      order.delivery.tracking = order.delivery.tracking || String(Math.floor(100000000 + Math.random() * 899999999));
      toast('Демо: продавец отметил заказ как отправленный', 'info');
    } else if (order.status === 'shipped') {
      order.status = 'pickup';
      order.timeline.pickupAt = Date.now();
      order.deadline = Date.now() + 48 * 3600 * 1000;
      toast('Демо: товар прибыл в постамат. Таймер подтверждения запущен', 'info');
    } else if (order.status === 'pickup') {
      toast('Заказ уже в постамате — подтвердите получение', 'info');
      return;
    } else {
      return;
    }
    saveState();
    render();
  }

  function openDisputeModal(orderId) {
    var order = orderById(orderId);
    if (!order) return;
    if (order.status === 'completed') {
      toast('По завершённому заказу нельзя открыть спор', 'error');
      return;
    }
    if (order.status === 'dispute') {
      toast('По этому заказу уже открыт спор', 'info');
      return;
    }
    var reasons = [
      'Товар не соответствует описанию',
      'Товар не получен',
      'Товар повреждён',
      'Продавец не выходит на связь',
      'Другое'
    ];
    var html = '' +
      '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Открыть спор</div><div class="modal-sub">Арбитр NOSHENO изучит ситуацию в течение 24 часов. Средства останутся в Escrow.</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="open-dispute" data-id="' + esc(order.id) + '">' +
        '<div class="modal-body">' +
          '<div class="field"><label>Причина спора</label><select class="select" name="reason" required>' + reasons.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select></div>' +
          '<div class="field" style="margin-top:12px"><label>Опишите проблему</label><textarea class="textarea" name="description" placeholder="Что именно не соответствует описанию? Приложите детали..." required minlength="15"></textarea></div>' +
          '<div class="modal-error" id="disputeError"></div>' +
          '<div class="info-callout" style="margin-top:12px">' + icon('info', 15) + '<span>Сумма заказа ' + money(order.total) + ' USDT будет удерживаться в Escrow до решения арбитра.</span></div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-danger-outline">Открыть спор</button></div>' +
      '</form>';
    openModal(html);
  }

  /* ============================================================
     Messages
     ============================================================ */

  function chatPreview(chat) {
    for (var pi = chat.messages.length - 1; pi >= 0; pi--) {
      var pm = chat.messages[pi];
      if (pm.type === 'text' && pm.from === 'seller') return { icon: 'message', text: pm.text };
    }
    var last = chat.messages[chat.messages.length - 1];
    if (!last) return { icon: 'message', text: chat.clearedAt ? 'Переписка очищена' : 'Начните диалог' };
    if (last.type === 'blocked') return { icon: 'lock', text: 'Контакт заблокирован' };
    if (last.type === 'ppv') return { icon: 'lock', text: 'Фото-пруф' };
    if (last.type === 'image') return { icon: 'image', text: 'Фото' };
    return { icon: last.from === 'me' ? 'check' : 'message', text: last.text || '' };
  }

  var reviewDraft = { rating: 0, orderId: null };

  function orderHasSeller(order, sellerId) {
    return !!order && (order.items || []).some(function (it) {
      return it.seller && String(it.seller.id) === String(sellerId);
    });
  }

  function reviewableOrderForSeller(sellerId) {
    return state.orders.filter(function (o) {
      return o.buyerConfirmed && o.status === 'completed' && !o.reviewed && orderHasSeller(o, sellerId);
    })[0] || null;
  }

  function reviewStarButtonsHtml(rating) {
    var values = [1, 2, 3, 4, 5];
    return values.map(function (v) {
      return '<button type="button" class="review-star-btn ' + (v <= rating ? 'active' : '') + '" data-action="review-star" data-value="' + v + '" aria-label="' + v + ' ' + plural(v, ['звезда', 'звезды', 'звёзд']) + '">' + icon('star', 30) + '</button>';
    }).join('');
  }

  function reviewRatingLabel(rating) {
    var labels = ['', 'Плохо', 'Так себе', 'Нормально', 'Хорошо', 'Отлично'];
    return labels[rating] || 'Выберите оценку';
  }

  function openReviewModal(orderId, opts) {
    var order = orderById(orderId);
    if (!order) return;
    if (order.reviewed) { toast('Вы уже оставили отзыв по этому заказу', 'info'); return; }
    reviewDraft = { rating: 0, orderId: order.id };
    var item = (order.items || [])[0] || {};
    var seller = item.seller || { name: 'Продавец' };
    var promptMode = !!(opts && opts.prompt);
    var html = '<form data-form="review" data-id="' + esc(order.id) + '" class="review-modal">' +
      '<div class="modal-head"><div class="modal-head-text">' +
        '<div class="modal-title">' + (promptMode ? 'Оцените, как прошла покупка' : 'Оставить отзыв') + '</div>' +
        '<div class="modal-sub">' + esc(seller.name) + ' · заказ #' + esc(order.id) + '</div>' +
      '</div><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' +
        '<div class="review-product"><img src="' + esc(safeImage(item.image)) + '" alt=""><div><strong>' + esc(item.title || 'Заказ') + '</strong><span>' + money(order.total) + ' USDT · Escrow</span></div><span class="review-product-done">' + icon('checkCircle', 12) + 'Получено</span></div>' +
        '<div class="review-stars-wrap">' +
          '<div class="review-stars" data-review-stars>' + reviewStarButtonsHtml(0) + '</div>' +
          '<div class="review-stars-label" id="reviewStarsLabel">Выберите оценку</div>' +
        '</div>' +
        '<div class="field"><label>Что понравилось</label><textarea class="input review-textarea" name="liked" maxlength="300" placeholder="Качество товара, упаковка, скорость отправки..."></textarea></div>' +
        '<div class="field"><label>' + (promptMode ? 'Что не понравилось' : 'Что можно улучшить') + '</label><textarea class="input review-textarea" name="improved" maxlength="300" placeholder="' + (promptMode ? 'Что не понравилось или можно сделать лучше' : 'Что стоит изменить в следующий раз') + '"></textarea></div>' +
        '<div class="modal-error" id="reviewError"></div>' +
        '<input type="hidden" name="rating" value="0">' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Позже</button><button type="submit" class="btn btn-primary">' + icon('star', 14) + 'Опубликовать отзыв</button></div>' +
    '</form>';
    openModal(html, { narrow: true });
    setTimeout(bindReviewStars, 40);
  }

  function paintReviewStars(rating) {
    var stars = document.querySelector('[data-review-stars]');
    if (!stars) return;
    Array.prototype.forEach.call(stars.querySelectorAll('.review-star-btn'), function (b) {
      b.classList.toggle('active', Number(b.getAttribute('data-value')) <= rating);
    });
    var label = $('#reviewStarsLabel');
    if (label) label.textContent = reviewRatingLabel(rating);
    var hidden = document.querySelector('form[data-form="review"] input[name="rating"]');
    if (hidden) hidden.value = String(rating);
  }

  function bindReviewStars() {
    var stars = document.querySelector('[data-review-stars]');
    if (!stars) return;
    Array.prototype.forEach.call(stars.querySelectorAll('.review-star-btn'), function (b) {
      b.addEventListener('mouseenter', function () { paintReviewStars(Number(b.getAttribute('data-value'))); });
      b.addEventListener('click', function () {
        reviewDraft.rating = Number(b.getAttribute('data-value')) || 0;
        paintReviewStars(reviewDraft.rating);
        b.classList.remove('star-pop');
        void b.offsetWidth;
        b.classList.add('star-pop');
      });
    });
    stars.addEventListener('mouseleave', function () { paintReviewStars(reviewDraft.rating); });
  }

  function submitReview(orderId, form) {
    var order = orderById(orderId);
    if (!order) return;
    var rating = Number(reviewDraft.rating || form.rating.value || 0);
    var err = $('#reviewError');
    if (!rating) {
      if (err) { err.textContent = 'Поставьте оценку от 1 до 5 звёзд'; err.classList.add('show'); }
      return;
    }
    var liked = String(form.liked.value || '').trim();
    var improved = String(form.improved.value || '').trim();
    var item = (order.items || [])[0] || {};
    var seller = item.seller || {};
    var parts = [];
    if (liked) parts.push('Что понравилось: ' + liked);
    if (improved) parts.push('Что можно улучшить: ' + improved);
    state.reviews.unshift({
      id: uid('rev'),
      orderId: order.id,
      sellerId: seller.id || null,
      sellerName: seller.name || 'Продавец',
      author: state.user.nickname,
      rating: rating,
      liked: liked,
      improved: improved,
      text: parts.join(' · ') || 'Покупка прошла отлично.',
      ts: Date.now()
    });
    order.reviewed = true;
    order.reviewedAt = Date.now();
    order.reviewRating = rating;
    order.reviewPromptPending = false;
    order.reviewPromptSeen = true;
    saveState();
    closeModal();
    render();
    updateHeader();
    toast('Спасибо! Отзыв опубликован в профиле продавца', 'success');
  }

  function maybeShowReviewPrompt() {
    var order = state.orders.filter(function (o) {
      return o.reviewPromptPending && !o.reviewPromptSeen && !o.reviewed;
    })[0];
    if (!order) return;
    order.reviewPromptSeen = true;
    saveState();
    setTimeout(function () { openReviewModal(order.id, { prompt: true }); }, 700);
  }

  function chatReviewCtaHtml(sellerId) {
    var order = reviewableOrderForSeller(sellerId);
    if (!order) return '';
    return '<div class="chat-review-cta">' +
      '<span class="chat-review-cta-icon">' + icon('star', 17) + '</span>' +
      '<div><strong>Как прошла покупка?</strong><span>Оцените продавца — отзыв появится в его профиле</span></div>' +
      '<button type="button" class="btn btn-primary" data-action="open-review" data-id="' + esc(order.id) + '">Оценить</button>' +
    '</div>';
  }

  function renderMessagesPage(chatId) {
    var chats = state.chats.slice().sort(function (a, b) { return b.updatedAt - a.updatedAt; });
    var activeChat = chatId ? chatById(chatId) : null;
    if (activeChat && activeChat.unread) { activeChat.unread = 0; saveState(); }
    var q = (state.ui.chatQuery || '').trim().toLowerCase();

    var chatListHtml = chats.map(function (chat) {
      var seller = sellerById(chat.sellerId);
      if (!seller) return '';
      var preview = chatPreview(chat);
      var hidden = q && (seller.name + ' ' + preview.text).toLowerCase().indexOf(q) === -1;
      return '<a class="chat-item ' + (activeChat && activeChat.id === chat.id ? 'active' : '') + ' ' + (hidden ? 'hidden' : '') + '" href="#/messages/' + encodeURIComponent(chat.id) + '" draggable="false">' +
        '<img class="chat-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' +
        '<div class="chat-item-main">' +
          '<div class="chat-item-top">' +
            '<span class="chat-item-name">' + esc(seller.name) + (seller.verified ? '<span class="verified-mark" style="width:13px;height:13px;margin-left:4px">' + icon('check', 8, '', 3) + '</span>' : '') + '</span>' +
            '<span class="chat-item-time">' + formatChatTime(chat.updatedAt) + '</span>' +
          '</div>' +
          '<div class="chat-item-preview">' + icon(preview.icon, 12) + '<span class="txt">' + esc(preview.text) + '</span>' +
            (chat.unread ? '<span class="unread-badge">' + chat.unread + '</span>' : '') +
          '</div>' +
        '</div>' +
      '</a>';
    }).join('');

    var listPanel = '<div class="chat-list-panel ' + (activeChat ? 'hide-mobile' : '') + '">' +
      '<div class="chat-list-head"><h1>Сообщения</h1><button type="button" class="compose-btn" data-action="new-chat" aria-label="Новое сообщение">' + icon('edit', 21) + '</button></div>' +
      '<div class="chat-search-wrap"><div class="chat-search">' + icon('search', 14) +
        '<input type="text" id="chatSearch" placeholder="Поиск по диалогам..." value="' + esc(state.ui.chatQuery || '') + '" autocomplete="off">' +
      '</div></div>' +
      '<div class="chat-list" id="chatList">' + chatListHtml + '</div>' +
      '<div class="chat-security">' + icon('shieldCheck', 19, 'shield') +
        '<div class="chat-security-text">Ваши сообщения защищены<br>системой Escrow</div>' +
        '<span class="lock-mini">' + icon('lock', 17) + '</span>' +
      '</div>' +
    '</div>';

    var chatPanel = '';
    if (!activeChat) {
      chatPanel = '<div class="chat-panel empty">' +
        icon('message', 36) +
        '<div style="font-size:15px;font-weight:600;color:#d7cbdf">Выберите диалог</div>' +
        '<div style="font-size:12px;max-width:300px">Переписка защищена Anti-Leak системой. Обмен внешними контактами запрещён.</div>' +
      '</div>';
    } else {
      var seller = sellerById(activeChat.sellerId);
      var messagesHtml = '';
      activeChat.messages.forEach(function (msg) {
        messagesHtml += messageHtml(msg, seller, activeChat);
      });
      var banner = activeChat.bannerDismissed ? '' :
        '<div class="anti-leak">' + icon('alert', 17) +
          '<span><strong>Anti-Leak Protection:</strong> Exchanging external contacts is prohibited</span>' +
          '<button type="button" data-action="dismiss-anti-leak" data-id="' + esc(activeChat.id) + '" aria-label="Скрыть">' + icon('x', 15) + '</button>' +
        '</div>';

      chatPanel = '<div class="chat-panel active">' +
        '<div class="chat-head">' +
          '<a class="chat-back icon-btn" href="#/messages" aria-label="К списку чатов">' + icon('chevronLeft', 17) + '</a>' +
          '<button type="button" class="chat-head-person" data-action="seller-profile" data-seller="' + esc(activeChat.sellerId) + '" title="Открыть профиль продавца">' +
            '<img class="chat-head-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' +
            '<span class="chat-head-text">' +
              '<span class="chat-head-name">' + esc(seller.name) + (seller.verified ? '<span class="verified-mark">' + icon('check', 9, '', 3) + '</span>' : '') + '</span>' +
              '<span class="chat-head-sub"><span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' + (seller.online ? 'Онлайн' : 'Был(а) недавно') + ' · ' + seller.reviews + ' ' + plural(seller.reviews, ['отзыв', 'отзыва', 'отзывов']) + ' · профиль</span>' +
            '</span>' +
          '</button>' +
          '<div class="chat-head-actions">' +
            '<button type="button" data-action="chat-search" data-id="' + esc(activeChat.id) + '" aria-label="Поиск">' + icon('search', 19) + '</button>' +
            '<button type="button" data-action="chat-info" data-id="' + esc(activeChat.id) + '" aria-label="Информация о продавце">' + icon('info', 19) + '</button>' +
            '<button type="button" data-action="chat-menu" data-id="' + esc(activeChat.id) + '" aria-label="Ещё">' + icon('more', 19) + '</button>' +
          '</div>' +
        '</div>' +
        banner +
        chatReviewCtaHtml(activeChat.sellerId) +
        '<div class="chat-scroll" id="chatScroll">' +
          '<div class="system-row" style="margin-top:0"><span class="badge badge-muted">' + formatChatDay(activeChat.messages[0] ? activeChat.messages[0].ts : Date.now()) + '</span></div>' +
          messagesHtml +
        '</div>' +
        (activeChat.blockedByOther ? '<div class="composer-blocked-note">' + icon('alert', 14) + '<span><strong>!</strong> Отправка сообщений ограничена.</span></div>' : '') +
        '<form class="composer' + (activeChat.blockedByOther ? ' is-blocked' : '') + '" data-form="chat" data-id="' + esc(activeChat.id) + '">' +
          '<div class="composer-inner">' +
            '<button type="button" class="composer-attach" data-action="attach-chat" aria-label="Прикрепить фото"' + (activeChat.blockedByOther ? ' disabled' : '') + '>' + icon('paperclip', 18) + '</button>' +
            '<input type="text" id="chatInput" name="message" placeholder="' + (activeChat.blockedByOther ? 'Отправка сообщений ограничена.' : 'Написать сообщение...') + '" autocomplete="off" maxlength="800"' + (activeChat.blockedByOther ? ' disabled' : '') + '>' +
            '<span class="composer-emoji">' +
              '<button type="button" data-action="toggle-emoji" aria-label="Эмодзи"' + (activeChat.blockedByOther ? ' disabled' : '') + '>' + icon('smile', 18) + '</button>' +
            '</span>' +
            '<button type="submit" class="send-btn" aria-label="Отправить"' + (activeChat.blockedByOther ? ' disabled' : '') + '>' + icon('send', 17) + '</button>' +
          '</div>' +
          '<div class="composer-note">' + icon('shieldCheck', 10) + 'Переписка защищена Escrow · Anti-Leak фильтр включён</div>' +
          '<input type="file" id="chatFile" accept="image/*" class="hidden">' +
        '</form>' +
      '</div>';
    }

    return '<div class="messages-layout">' + listPanel + chatPanel + '</div>';
  }

  function messageHtml(msg, seller, chat) {
    if (msg.type === 'blocked') {
      return '<div class="system-row"><div class="system-card blocked">' +
        '<span class="system-icon">' + icon('lock', 12) + '</span>' +
        '<div><strong>' + esc(msg.text) + '</strong>' + esc(msg.sub || '') + '<span class="system-time">' + formatTimeHM(msg.ts) + '</span></div>' +
      '</div></div>';
    }
    if (msg.type === 'system') {
      return '<div class="system-row"><div class="system-card"><span class="system-icon" style="border-color:#3c8f68;color:#5fdc9b">' + icon('check', 12) + '</span><div>' + esc(msg.text) + '<span class="system-time">' + formatTimeHM(msg.ts) + '</span></div></div></div>';
    }
    if (msg.type === 'ppv') {
      var unlocked = !!msg.unlocked;
      return '<div class="ppv-wrap"><div class="ppv-card ' + (unlocked ? 'unlocked' : '') + '">' +
        '<img src="' + esc(safeImage(msg.image)) + '" alt="Фото-пруф" draggable="false">' +
        (unlocked
          ? '<div class="ppv-unlocked-note">' + icon('checkCircle', 12) + 'Пруф разблокирован</div>'
          : '<div class="ppv-overlay"><span class="ppv-lock">' + icon('lock', 34) + '</span><span class="ppv-suspense">Секретный пруф · откроется после оплаты</span><button type="button" class="ppv-btn" data-action="buy-ppv" data-chat="' + esc(chat.id) + '" data-msg="' + esc(msg.id) + '">' + icon('lock', 12) + 'Купить пруф за ' + money(msg.price) + ' USDT</button></div>') +
        '<span class="ppv-time">' + formatTimeHM(msg.ts) + '</span>' +
      '</div></div>';
    }
    if (msg.type === 'image') {
      return '<div class="message-row ' + (msg.from === 'me' ? 'out' : '') + '">' +
        (msg.from !== 'me' ? '<img class="msg-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' : '') +
        '<div class="bubble bubble-image ' + (msg.from === 'me' ? 'out' : 'in') + '">' +
          '<img src="' + esc(safeImage(msg.image)) + '" alt="Фото">' +
          '<span class="bubble-time">' + formatTimeHM(msg.ts) + (msg.from === 'me' ? ' ' + icon('check', 9) : '') + '</span>' +
        '</div>' +
      '</div>';
    }
    return '<div class="message-row ' + (msg.from === 'me' ? 'out' : '') + '">' +
      (msg.from !== 'me' ? '<img class="msg-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' : '') +
      '<div class="bubble ' + (msg.from === 'me' ? 'out' : 'in') + '">' + esc(msg.text) +
        '<span class="bubble-time">' + formatTimeHM(msg.ts) + (msg.from === 'me' ? ' ' + icon('check', 9) + icon('check', 9) : '') + '</span>' +
      '</div>' +
    '</div>';
  }

  function ensureChat(sellerId) {
    var seller = SELLERS[sellerId];
    if (!seller) return null;
    var chat = state.chats.filter(function (c) { return c.sellerId === sellerId; })[0];
    if (!chat) {
      chat = {
        id: sellerId,
        sellerId: sellerId,
        unread: 0,
        updatedAt: Date.now(),
        bannerDismissed: false,
        messages: [
          { id: uid('msg'), type: 'text', from: 'seller', text: 'Привет! Спасибо, что написали ♡ Чем могу помочь?', ts: Date.now() }
        ]
      };
      state.chats.unshift(chat);
      saveState();
      updateHeader();
    }
    return chat;
  }

  function openChatWithSeller(sellerId) {
    if (sellerId === 'me') { toast('Это ваше объявление', 'info'); return; }
    var chat = ensureChat(sellerId);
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

  function sendChatMessage(chatId, text) {
    var chat = chatById(chatId);
    if (!chat) return { ok: false };
    text = String(text || '').trim();
    if (!text) return { ok: false };
    if (chat.blockedByOther) {
      toast('Отправка сообщений ограничена', 'error');
      return { ok: false, blocked: true };
    }

    if (DLP_REGEX.test(text)) {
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
      toast('Сообщение заблокировано Anti-Leak Protection', 'error');
      var input = $('#chatInput');
      if (input) input.focus();
      return { ok: false, blocked: true };
    }

    var msgTs = nextChatTs(chat);
    chat.messages.push({ id: uid('msg'), type: 'text', from: 'me', text: text, ts: msgTs, read: false });
    chat.updatedAt = msgTs;
    saveState();
    render();
    scheduleSellerReply(chatId, text);
    return { ok: true };
  }

  function scheduleSellerReply(chatId, lastText) {
    var chat = chatById(chatId);
    if (!chat) return;
    if (replyTimers[chatId]) clearTimeout(replyTimers[chatId]);

    var typing = document.createElement('div');
    typing.className = 'chat-typing';
    typing.id = 'chatTypingIndicator';
    typing.innerHTML = '<span class="typing-dots"><span></span><span></span><span></span></span> Продавец печатает…';
    var scroll = $('#chatScroll');
    if (scroll) {
      scroll.appendChild(typing);
      scroll.scrollTop = scroll.scrollHeight;
    }

    replyTimers[chatId] = setTimeout(function () {
      var c = chatById(chatId);
      if (!c) return;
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
      c.messages.push({ id: uid('msg'), type: 'text', from: 'seller', text: text, ts: replyTs });
      c.updatedAt = replyTs;
      replyTimers[chatId] = null;
      var isOpen = currentRoute.name === 'messages' && currentRoute.id === chatId;
      if (!isOpen) c.unread = (c.unread || 0) + 1;
      saveState();
      if (isOpen) render();
      else updateHeader();
    }, 1500);
  }

  function buyPpvModal(chatId, msgId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var msg = chat.messages.filter(function (m) { return m.id === msgId; })[0];
    if (!msg) return;
    if (msg.unlocked) { toast('Пруф уже разблокирован', 'info'); return; }
    var enough = state.balance >= msg.price;
    var html = '' +
      '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Купить фото-пруф</div><div class="modal-sub">Эксклюзивное фото от продавца. Доступ откроется сразу после оплаты.</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="ppv-card" style="width:100%;margin-bottom:14px"><img src="' + esc(safeImage(msg.image)) + '" alt=""><span class="ppv-time">' + formatTimeHM(msg.ts) + '</span></div>' +
        '<div class="checkout-line total" style="border-top:0;padding-top:0"><span>Стоимость доступа</span><strong>' + money(msg.price) + ' USDT</strong></div>' +
        '<div class="balance-line"><span>Доступный баланс</span><strong class="' + (enough ? '' : 'low') + '">' + money(state.balance) + ' USDT</strong></div>' +
        (enough ? '' : '<div class="insufficient-note show">Недостаточно средств. <a class="link-arrow" href="#/wallet" data-action="close-modal">Пополнить кошелёк ' + icon('arrowRight', 12) + '</a></div>') +
        '<div class="info-callout" style="margin-top:12px">' + icon('shieldCheck', 15) + '<span>Оплата проходит через Escrow. Пруф останется в чате навсегда.</span></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-primary" data-action="confirm-ppv" data-chat="' + esc(chatId) + '" data-msg="' + esc(msgId) + '">' + icon('lock', 14) + 'Купить за ' + money(msg.price) + ' USDT</button></div>';
    openModal(html);
  }

  function unlockPpv(chatId, msgId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var msg = chat.messages.filter(function (m) { return m.id === msgId; })[0];
    if (!msg || msg.unlocked) return;
    if (state.balance < msg.price) {
      toast('Недостаточно средств на балансе', 'error');
      return;
    }
    state.balance = round2(state.balance - msg.price);
    msg.unlocked = true;
    var unlockTs = nextChatTs(chat);
    chat.messages.push({ id: uid('msg'), type: 'system', from: 'system', text: 'Пруф разблокирован · доступ навсегда', ts: unlockTs });
    chat.updatedAt = unlockTs;
    addTransaction({ type: 'ppv', title: 'Покупка фото-пруфа', amount: -msg.price, status: 'success', ref: 'Чат · ' + (sellerById(chat.sellerId) || {}).name });
    saveState();
    closeModal();
    updateHeader();
    render();
    toast('Пруф разблокирован', 'success');
  }

  function newChatModal() {
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Новое сообщение</div><div class="modal-sub">Выберите продавца, чтобы начать защищённый диалог</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="my-lots-list">' +
        Object.keys(SELLERS).map(function (id) {
          var s = SELLERS[id];
          return '<button type="button" class="chat-item" style="width:100%" data-action="start-chat" data-seller="' + id + '">' +
            '<img class="chat-avatar" src="' + esc(avatarUrl(s.name, s.avatar)) + '" alt="">' +
            '<div class="chat-item-main"><div class="chat-item-top"><span class="chat-item-name">' + esc(s.name) + (s.verified ? ' ' + icon('checkCircle', 12) : '') + '</span></div><div class="chat-item-preview"><span class="txt">' + (s.online ? 'Онлайн' : 'Не в сети') + ' · ' + s.reviews + ' отзывов</span></div></div>' +
            icon('chevronRight', 15) +
          '</button>';
        }).join('') +
      '</div></div>';
    openModal(html);
  }

  function sellerInfoModal(chatId) {
    var chat = chatById(chatId);
    if (!chat) return;
    var seller = sellerById(chat.sellerId);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">' + esc(seller.name) + '</div><div class="modal-sub">Проверенный продавец NOSHENO</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' +
        '<div class="seller-card" style="margin-bottom:14px"><img class="seller-card-avatar" src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt=""><div><div class="seller-card-name">' + esc(seller.name) + (seller.verified ? '<span class="verified-mark">' + icon('check', 9, '', 3) + '</span>' : '') + '</div><div class="seller-card-sub"><span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' + (seller.online ? 'Онлайн' : 'Не в сети') + ' · ' + seller.reviews + ' отзывов</div></div><div class="seller-card-rating"><div class="seller-rating-line">' + icon('star', 14) + money(seller.rating) + '</div><div class="seller-rating-count">рейтинг</div></div></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('package', 16) + '</span><div class="receipt-text">Сделок через Escrow<span>Успешно завершено</span></div><span class="receipt-value">' + (seller.reviews + 14) + '</span></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('clock', 16) + '</span><div class="receipt-text">Среднее время ответа<span>В рабочее время</span></div><span class="receipt-value">~ 12 мин</span></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('shieldCheck', 16) + '</span><div class="receipt-text">Верификация<span>Фото вещи с меткой</span></div><span class="receipt-value" style="color:#59dc98">Пройдена</span></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><a class="btn btn-primary" href="#/catalog" data-action="close-modal">Смотреть товары</a></div>';
    openModal(html);
  }

  function chatMenuModal(chatId) {
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Действия с чатом</div><div class="modal-sub">Управление диалогом и безопасностью</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="settings-group" style="margin:0">' +
        '<button type="button" class="account-link" style="width:100%" data-action="chat-search" data-id="' + esc(chatId) + '">' + icon('search', 17) + '<span>Поиск по сообщениям</span></button>' +
        '<button type="button" class="account-link" style="width:100%" data-action="clear-chat" data-id="' + esc(chatId) + '">' + icon('trash', 17) + '<span>Очистить переписку</span></button>' +
        '<button type="button" class="account-link" style="width:100%" data-action="report-user" data-id="' + esc(chatId) + '">' + icon('alert', 17) + '<span>Пожаловаться на продавца</span></button>' +
      '</div></div>';
    openModal(html);
  }

  function chatSearchModal(chatId) {
    var chat = chatById(chatId);
    if (!chat) return;
    chatSearchChatId = chatId;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Поиск в диалоге</div><div class="modal-sub">Все текстовые сообщения</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="header-search" style="width:100%;margin:0 0 12px"><span class="search-icon">' + icon('search', 15) + '</span><input type="text" id="inChatSearch" placeholder="Введите слово..." autocomplete="off"></div>' +
      '<div id="inChatResults">' + chatSearchResultsHtml(chat, '') + '</div></div>';
    openModal(html);
    setTimeout(function () { var el = $('#inChatSearch'); if (el) el.focus(); }, 80);
  }

  var chatSearchChatId = null;

  function chatSearchResultsHtml(chat, query) {
    var q = String(query || '').toLowerCase();
    var list = chat.messages.filter(function (m) {
      return (m.type === 'text' || m.type === 'image') && (!q || String(m.text || '').toLowerCase().indexOf(q) !== -1);
    });
    if (!list.length) return '<div class="empty-state compact" style="min-height:150px;padding:20px"><div class="empty-text" style="margin:0">Ничего не найдено</div></div>';
    return list.map(function (m) {
      return '<div class="system-card" style="max-width:none;margin-bottom:6px"><span class="system-icon" style="border-color:#3b3046;color:#a99db3">' + icon(m.from === 'me' ? 'user' : 'message', 11) + '</span><div>' + esc(m.type === 'image' ? '[Фото]' : m.text) + '<span class="system-time">' + formatTimeHM(m.ts) + '</span></div></div>';
    }).join('');
  }

  /* ============================================================
     Wallet
     ============================================================ */

  function transactionMeta(tx) {
    var meta = { icon: 'download', cls: 'in', label: 'Операция' };
    switch (tx.type) {
      case 'deposit': meta = { icon: 'download', cls: 'in', label: 'Пополнение' }; break;
      case 'withdraw': meta = { icon: 'upload', cls: 'out', label: 'Вывод' }; break;
      case 'escrow_hold': meta = { icon: 'lock', cls: 'hold', label: 'Холд в Escrow' }; break;
      case 'escrow_release': meta = { icon: 'shieldCheck', cls: 'hold', label: 'Escrow' }; break;
      case 'ppv': meta = { icon: 'image', cls: 'out', label: 'Покупка пруфа' }; break;
      case 'premium': meta = { icon: 'diamond', cls: 'out', label: 'Premium' }; break;
      case 'purchase': meta = { icon: 'cart', cls: 'out', label: 'Покупка' }; break;
    }
    return meta;
  }

  function txStatusBadge(status) {
    if (status === 'success') return '<span class="badge badge-green">Успешно</span>';
    if (status === 'hold') return '<span class="badge badge-violet">В холде</span>';
    if (status === 'processing') return '<span class="badge badge-gold">В обработке</span>';
    return '<span class="badge badge-muted">' + esc(status || '—') + '</span>';
  }

  function renderWalletPage() {
    var net = state.ui.depositNetwork === 'TON' ? 'TON' : 'TRC20';
    var addr = WALLET_ADDRESSES[net];
    var qr = net === 'TON' ? 'assets/qr-ton.svg' : 'assets/qr-trc20.svg';
    var txFilter = state.ui.txFilter || 'all';
    var txs = state.transactions.slice().sort(function (a, b) { return b.ts - a.ts; }).filter(function (tx) {
      if (txFilter === 'all') return true;
      if (txFilter === 'deposit') return tx.type === 'deposit';
      if (txFilter === 'withdraw') return tx.type === 'withdraw';
      if (txFilter === 'escrow') return tx.type === 'escrow_hold' || tx.type === 'escrow_release';
      if (txFilter === 'purchase') return tx.type === 'ppv' || tx.type === 'premium' || tx.type === 'purchase';
      return true;
    });

    var rows = txs.map(function (tx) {
      var meta = transactionMeta(tx);
      var negative = tx.amount < 0;
      var sign = negative ? '−' : '+';
      return '<tr data-action="tx-detail" data-id="' + esc(tx.id) + '">' +
        '<td class="tx-date">' + formatDate(tx.ts) + '</td>' +
        '<td><div class="tx-type"><span class="tx-icon ' + meta.cls + '">' + icon(meta.icon, 12) + '</span>' + esc(tx.title) + '</div></td>' +
        '<td class="tx-amount ' + (negative ? 'negative' : '') + '">' + sign + money(Math.abs(tx.amount)) + ' USDT</td>' +
        '<td>' + txStatusBadge(tx.status) + '</td>' +
        '<td class="tx-id">#' + esc(tx.id) + '</td>' +
        '<td class="tx-open">' + icon('chevronRight', 13) + '</td>' +
      '</tr>';
    }).join('');

    return '<div class="account-layout">' +
      accountSidebar('wallet') +
      '<div class="account-main">' +
        '<div class="account-head"><div><h1>Кошелёк</h1><p class="page-subtitle">Баланс USDT, пополнение, вывод и история операций.</p></div></div>' +

        '<div class="wallet-top">' +
          '<div class="wallet-card">' +
            '<div class="wallet-card-icon"><span style="font-size:27px;font-weight:800;line-height:1">₮</span></div>' +
            '<div class="wallet-card-main">' +
              '<div class="wallet-card-label">Доступный баланс</div>' +
              '<div class="wallet-card-value">' + money(state.balance) + ' <span class="cur">USDT</span></div>' +
              '<div class="wallet-card-rub">≈ ' + rub(state.balance) + '</div>' +
            '</div>' +
            '<div class="wallet-card-action"><button type="button" class="btn btn-outline-pink" data-action="open-withdraw">Вывести ' + icon('arrowRight', 12) + '</button></div>' +
          '</div>' +
          '<div class="wallet-card">' +
            '<div class="wallet-card-icon locked">' + icon('lock', 23) + '</div>' +
            '<div class="wallet-card-main">' +
              '<div class="wallet-card-label">Заблокировано в Escrow</div>' +
              '<div class="wallet-card-value">' + money(escrowTotal()) + ' <span class="cur">USDT</span></div>' +
              '<div class="wallet-card-rub">≈ ' + rub(escrowTotal()) + '</div>' +
            '</div>' +
            '<div class="wallet-card-action"><a class="btn btn-outline-pink" href="#/orders">Управление ' + icon('arrowRight', 12) + '</a></div>' +
          '</div>' +
        '</div>' +

        '<div class="deposit-panel panel">' +
          '<div class="panel-head"><div class="deposit-title">' + icon('upload', 17) + 'Пополнение баланса</div><span class="deposit-info" title="Средства зачисляются автоматически после подтверждения сети">' + icon('info', 16) + '</span></div>' +
          '<div class="deposit-grid">' +
            '<div class="deposit-left">' +
              '<div class="qr-card"><img src="' + qr + '" alt="QR-код для пополнения"></div>' +
              '<div class="deposit-controls">' +
                '<div class="deposit-caption">Отсканируйте QR-код<br>для пополнения USDT</div>' +
                '<div class="network-label">Сети:</div>' +
                '<div class="network-tabs">' +
                  '<button type="button" class="network-tab ' + (net === 'TRC20' ? 'active' : '') + '" data-action="deposit-network" data-net="TRC20">TRC-20</button>' +
                  '<button type="button" class="network-tab ' + (net === 'TON' ? 'active' : '') + '" data-action="deposit-network" data-net="TON">TON</button>' +
                '</div>' +
                '<div class="address-row">' +
                  '<code title="' + esc(addr.full) + '">' + esc(addr.short) + '</code>' +
                  '<button type="button" class="copy-btn" data-action="copy-address" data-net="' + net + '">' + icon('copy', 11) + 'Копировать</button>' +
                '</div>' +
                '<div class="deposit-note">' + icon('clock', 12) + 'Средства поступят в течение 1–5 минут</div>' +
                '<div class="deposit-check"><button type="button" class="btn btn-secondary" data-action="check-deposit">' + icon('refresh', 13) + 'Проверить поступление</button></div>' +
              '</div>' +
            '</div>' +
            '<div class="deposit-right">' +
              '<div class="telegram-cards"><span class="card-shape one"><span class="chip"></span></span><span class="card-shape two"><span class="chip"></span></span><span class="paper-plane">' + icon('telegram', 48, '', 1.2) + '</span></div>' +
              '<div class="telegram-title">Оплата картой РФ<br>через Telegram @Wallet</div>' +
              '<div class="telegram-benefits">' +
                '<div class="telegram-benefit"><span class="check-circle">' + icon('check', 8, '', 3) + '</span>Быстро и безопасно</div>' +
                '<div class="telegram-benefit"><span class="check-circle">' + icon('check', 8, '', 3) + '</span>Без комиссии</div>' +
                '<div class="telegram-benefit"><span class="check-circle">' + icon('check', 8, '', 3) + '</span>Поддержка 24/7</div>' +
              '</div>' +
              '<a class="btn btn-primary telegram-btn" href="https://t.me/wallet" target="_blank" rel="noopener noreferrer">' + icon('telegram', 14) + 'Перейти в Telegram ' + icon('arrowUpRight', 12) + '</a>' +
              '<div class="telegram-orbit"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="history-panel panel">' +
          '<div class="history-head">' +
            '<div class="history-title">' + icon('clock', 17) + 'История операций</div>' +
            '<select class="history-filter" data-field="txFilter" aria-label="Фильтр операций">' +
              '<option value="all" ' + (txFilter === 'all' ? 'selected' : '') + '>Все операции</option>' +
              '<option value="deposit" ' + (txFilter === 'deposit' ? 'selected' : '') + '>Пополнения</option>' +
              '<option value="withdraw" ' + (txFilter === 'withdraw' ? 'selected' : '') + '>Выводы</option>' +
              '<option value="escrow" ' + (txFilter === 'escrow' ? 'selected' : '') + '>Escrow</option>' +
              '<option value="purchase" ' + (txFilter === 'purchase' ? 'selected' : '') + '>Покупки</option>' +
            '</select>' +
          '</div>' +
          '<div class="tx-table-wrap">' +
            (txs.length ? '<table class="tx-table"><thead><tr><th>Дата и время</th><th>Тип</th><th>Сумма</th><th>Статус</th><th>ID транзакции</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' :
              '<div class="empty-state compact" style="border:0;background:transparent;min-height:160px"><div class="empty-text" style="margin:0">Операций по этому фильтру пока нет</div></div>') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function checkDeposit() {
    var amount = 50;
    state.balance = round2(state.balance + amount);
    addTransaction({ type: 'deposit', title: 'Пополнение (USDT)', amount: amount, status: 'success', network: state.ui.depositNetwork === 'TON' ? 'TON' : 'TRC-20' });
    saveState();
    updateHeader();
    render();
    toast('Поступление подтверждено: +' + money(amount) + ' USDT', 'success');
  }

  function withdrawModal() {
    var html = '' +
      '<div class="modal-head">' +
        '<div class="modal-head-text"><div class="modal-title">Вывод USDT</div><div class="modal-sub">Доступно: ' + money(state.balance) + ' USDT · без комиссии</div></div>' +
        '<button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button>' +
      '</div>' +
      '<form data-form="withdraw">' +
        '<div class="modal-body">' +
          '<div class="field"><label>Сеть вывода</label><select class="select" name="network"><option value="TRC20">TRC-20 (Tron)</option><option value="TON">TON</option></select></div>' +
          '<div class="field" style="margin-top:12px"><label>Адрес кошелька</label><input class="input" name="address" placeholder="Вставьте адрес USDT-кошелька" required></div>' +
          '<div class="field" style="margin-top:12px"><label>Сумма</label><div style="display:flex;gap:8px"><input class="input" name="amount" type="number" step="0.01" min="1" max="' + money(state.balance) + '" placeholder="0.00" required><button type="button" class="btn btn-secondary" data-action="withdraw-max" style="flex-shrink:0;height:41px">Макс.</button></div></div>' +
          '<div class="modal-error" id="withdrawError"></div>' +
          '<div class="deposit-note" style="margin-top:12px">' + icon('info', 12) + 'Вывод обрабатывается в течение 15 минут. Проверьте адрес и сеть.</div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('upload', 14) + 'Вывести</button></div>' +
      '</form>';
    openModal(html);
  }

  function submitWithdraw(form) {
    var amount = round2(Number(form.amount.value));
    var address = String(form.address.value || '').trim();
    var network = form.network.value;
    var err = $('#withdrawError');
    function fail(msg) {
      if (err) { err.textContent = msg; err.classList.add('show'); }
    }
    if (!address || address.length < 12) return fail('Введите корректный адрес кошелька');
    if (!amount || amount <= 0) return fail('Введите сумму больше нуля');
    if (amount > state.balance) return fail('Недостаточно средств на балансе');
    state.balance = round2(state.balance - amount);
    addTransaction({ type: 'withdraw', title: 'Вывод (USDT)', amount: -amount, status: 'processing', network: network === 'TON' ? 'TON' : 'TRC-20' });
    saveState();
    updateHeader();
    closeModal();
    render();
    toast('Заявка на вывод ' + money(amount) + ' USDT создана', 'success');
  }

  function txDetailModal(txId) {
    var tx = state.transactions.filter(function (t) { return t.id === txId; })[0];
    if (!tx) return;
    var meta = transactionMeta(tx);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Транзакция #' + esc(tx.id) + '</div><div class="modal-sub">' + esc(tx.title) + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon(meta.icon, 16) + '</span><div class="receipt-text">Тип операции<span>' + esc(tx.title) + '</span></div><span class="receipt-value">' + (tx.amount < 0 ? '−' : '+') + money(Math.abs(tx.amount)) + ' USDT</span></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('clock', 16) + '</span><div class="receipt-text">Дата и время<span>' + formatDate(tx.ts) + '</span></div>' + txStatusBadge(tx.status) + '</div>' +
        (tx.network ? '<div class="receipt-row"><span class="receipt-icon">' + icon('globe', 16) + '</span><div class="receipt-text">Сеть<span>' + esc(tx.network) + '</span></div></div>' : '') +
        (tx.ref ? '<div class="receipt-row"><span class="receipt-icon">' + icon('package', 16) + '</span><div class="receipt-text">Связанный заказ<span>' + esc(tx.ref) + '</span></div></div>' : '') +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('key', 16) + '</span><div class="receipt-text">ID транзакции<span>Сохраните для поддержки</span></div><button type="button" class="copy-btn" data-action="copy-tx" data-id="' + esc(tx.id) + '">' + icon('copy', 11) + 'Копировать</button></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><a class="btn btn-primary" href="#/support" data-action="close-modal">Поддержка</a></div>';
    openModal(html);
  }

  /* ============================================================
     Disputes
     ============================================================ */

  function disputeStatusBadge(status) {
    if (status === 'resolved') return '<span class="badge badge-green">Решён</span>';
    if (status === 'closed') return '<span class="badge badge-muted">Закрыт</span>';
    return '<span class="badge badge-gold">На рассмотрении</span>';
  }

  function renderDisputesPage() {
    var list = state.disputes.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var body = list.length ? list.map(function (d) {
      var order = orderById(d.orderId);
      return '<a class="dispute-card" href="#/disputes/' + encodeURIComponent(d.id) + '" style="display:block">' +
        '<div class="dispute-top">' +
          '<span class="dispute-title">Спор #' + esc(d.id.slice(-6).toUpperCase()) + '</span>' +
          disputeStatusBadge(d.status) +
          (order ? '<span class="dispute-amount">' + money(order.total) + ' USDT</span>' : '') +
          '<span class="dispute-date">' + formatDate(d.createdAt) + '</span>' +
        '</div>' +
        '<div class="dispute-meta">Заказ #' + esc(d.orderId) + ' · ' + esc(d.reason) + '</div>' +
        '<div class="dispute-body">' + esc(d.description) + '</div>' +
      '</a>';
    }).join('') : '<div class="empty-state compact">' +
      '<div class="empty-orbit">' + icon('scale', 26) + '</div>' +
      '<h2 class="empty-title">Споров нет</h2>' +
      '<p class="empty-text">Если товар не соответствует описанию или не пришёл, откройте спор на странице заказа. Арбитр NOSHENO поможет вернуть средства.</p>' +
      '<div class="empty-actions"><a class="btn btn-secondary" href="#/orders">К моим заказам</a></div>' +
    '</div>';

    return '<div class="account-layout">' +
      accountSidebar('disputes') +
      '<div class="account-main">' +
        '<div class="account-head"><div><h1>Споры и арбитраж</h1><p class="page-subtitle">Защита покупателя: средства остаются в Escrow до решения арбитра.</p></div></div>' +
        '<div class="info-callout" style="margin-bottom:16px">' + icon('shieldCheck', 16) + '<span>Арбитраж рассматривает обращения в течение 24 часов. Средства заказа замораживаются до вынесения решения.</span></div>' +
        body +
      '</div>' +
    '</div>';
  }

  function renderDisputeDetailPage(id) {
    var d = disputeById(id);
    if (!d) {
      return '<div class="account-layout">' + accountSidebar('disputes') +
        '<div class="account-main"><div class="empty-state compact"><div class="empty-orbit">' + icon('scale', 26) + '</div><h2 class="empty-title">Спор не найден</h2><div class="empty-actions"><a class="btn btn-primary" href="#/disputes">К спорам</a></div></div></div></div>';
    }
    var order = orderById(d.orderId);
    var isOpen = d.status === 'open';
    var messages = (d.messages || []).map(function (m) {
      return '<div class="arbitration-msg"><span class="arbitration-avatar">' + (m.from === 'arbiter' ? icon('shieldCheck', 14) : icon('user', 14)) + '</span><div class="arbitration-bubble"><strong>' + (m.from === 'arbiter' ? 'Арбитр NOSHENO' : (m.from === 'me' ? 'Вы' : 'Система')) + ' · ' + formatTimeHM(m.ts) + '</strong>' + esc(m.text) + '</div></div>';
    }).join('');

    return '<div class="account-layout">' +
      accountSidebar('disputes') +
      '<div class="account-main">' +
        '<a class="order-back" href="#/disputes">' + icon('arrowLeft', 14) + 'Назад к спорам</a>' +
        '<div class="dispute-detail-hero panel">' +
          '<div class="dispute-top"><span class="dispute-title" style="font-size:19px">Спор #' + esc(d.id.slice(-6).toUpperCase()) + '</span>' + disputeStatusBadge(d.status) + '<span class="dispute-date">' + formatDate(d.createdAt) + '</span></div>' +
          '<div class="meta">Заказ #' + esc(d.orderId) + (order ? ' · ' + money(order.total) + ' USDT' : '') + ' · ' + esc(d.reason) + '</div>' +
          '<div class="reason">' + esc(d.description) + '</div>' +
        '</div>' +
        '<div class="stepper" style="margin-bottom:18px"><div class="stepper-line"><div class="stepper-line-fill" style="width:' + (isOpen ? '50%' : '100%') + '%"></div></div><div class="stepper-grid" style="grid-template-columns:repeat(3,1fr)">' +
          '<div class="step done"><div class="step-node">' + icon('alert', 19) + '</div><div class="step-label">Спор открыт</div></div>' +
          '<div class="step ' + (isOpen ? 'current' : 'done') + '"><div class="step-node">' + icon('scale', 19) + '</div><div class="step-label">' + (isOpen ? 'На рассмотрении' : 'Рассмотрено') + '</div></div>' +
          '<div class="step ' + (isOpen ? '' : 'done') + '"><div class="step-node">' + icon('checkCircle', 19) + '</div><div class="step-label">Решение</div></div>' +
        '</div></div>' +
        '<div class="arbitration-thread panel">' +
          '<div class="panel-head"><div class="panel-title">' + icon('message', 16) + 'Переписка с арбитром</div><span class="panel-sub">' + (isOpen ? 'Обычно отвечаем в течение 24 часов' : 'Спор закрыт') + '</span></div>' +
          messages +
          (isOpen ? '<form class="arbitration-form" data-form="arbitration" data-id="' + esc(d.id) + '"><input type="text" name="message" placeholder="Сообщение арбитру..." required maxlength="600"><button type="submit" class="send-btn">' + icon('send', 16) + '</button></form>' : '') +
        '</div>' +
        (isOpen ? '<div style="display:flex;gap:9px;margin-top:14px"><a class="btn btn-secondary" href="#/order/' + esc(d.orderId) + '">' + icon('package', 14) + 'Открыть заказ</a><button type="button" class="btn btn-danger-outline" data-action="cancel-dispute" data-id="' + esc(d.id) + '">Закрыть спор</button></div>' : '') +
      '</div>' +
    '</div>';
  }

  function cancelDisputeModal(id) {
    var d = disputeById(id);
    if (!d) return;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Закрыть спор?</div><div class="modal-sub">Заказ вернётся в активные сделки. Средства останутся в Escrow до подтверждения получения.</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-foot" style="padding-top:18px"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-danger-outline" data-action="confirm-cancel-dispute" data-id="' + esc(id) + '">Закрыть спор</button></div>';
    openModal(html);
  }

  /* ============================================================
     Profile
     ============================================================ */

  var PROFILE_LOT_STATUSES = [
    { id: 'all', label: 'Все' },
    { id: 'active', label: 'Активные' },
    { id: 'moderation', label: 'На модерации' },
    { id: 'paused', label: 'На паузе' },
    { id: 'draft', label: 'Черновики' },
    { id: 'sold', label: 'Проданные' }
  ];

  function ownLotStatus(lot) { return (lot && lot.status) || 'active'; }

  function profileStatusLabel(lot) {
    switch (ownLotStatus(lot)) {
      case 'moderation': return 'На модерации';
      case 'paused': return 'На паузе';
      case 'draft': return 'Черновик';
      case 'sold': return 'Продан';
      case 'archived': return 'В архиве';
      default: return 'Активно';
    }
  }

  function profileStatusClass(lot) {
    var st = ownLotStatus(lot);
    return ['active', 'moderation', 'paused', 'draft', 'sold', 'archived'].indexOf(st) === -1 ? 'active' : st;
  }

  function lotViewCount(lot) {
    if (!lot) return 0;
    if (typeof lot.views === 'number') return lot.views;
    var hash = 0;
    var str = String(lot.id || '');
    for (var i = 0; i < str.length; i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
    return 42 + Math.abs(hash % 850);
  }

  function profileSellerFromUser() {
    var u = state.user;
    return {
      id: 'me',
      name: u.nickname,
      avatar: u.avatar,
      banner: u.banner || '',
      bannerPosition: Number(u.bannerPosition) || 50,
      bio: u.bio || 'Красивое бельё, быстрая доставка',
      verified: !!u.verified || verificationStatus() === 'approved',
      premium: !!u.premium,
      rating: Number(u.rating) || 5,
      reviews: Number(u.reviews) || 0,
      deals: Number(u.deals) || 0,
      online: !state.settings.hideOnline,
      responseTime: u.responseTime || '1–2 часа',
      joinedAt: u.joinedAt,
      delivery: Object.assign({ '5post': false, yandex: true, cdek: true, ozon: true }, u.delivery || {})
    };
  }

  function ownProfileReviews() {
    return sellerReviewsFor(profileSellerFromUser());
  }

  function profileTabsHtml(reviewCount) {
    var tab = state.ui.profileTab === 'reviews' ? 'reviews' : 'listings';
    return '<div class="pf-tabs" role="tablist" aria-label="Разделы профиля">' +
      '<button type="button" class="pf-tab' + (tab === 'listings' ? ' active' : '') + '" data-action="profile-tab" data-tab="listings">Объявления</button>' +
      '<button type="button" class="pf-tab' + (tab === 'reviews' ? ' active' : '') + '" data-action="profile-tab" data-tab="reviews">Отзывы' + (reviewCount ? ' (' + reviewCount + ')' : '') + '</button>' +
    '</div>';
  }

  function profileFiltersHtml(lots) {
    var counts = { all: lots.length, active: 0, moderation: 0, paused: 0, draft: 0, sold: 0 };
    lots.forEach(function (l) {
      var st = ownLotStatus(l);
      if (counts[st] != null) counts[st]++;
    });
    var active = state.ui.lotFilter || 'all';
    return '<div class="pf-filter-pills" role="tablist" aria-label="Статусы объявлений">' + PROFILE_LOT_STATUSES.map(function (it) {
      return '<button type="button" class="pf-filter-pill' + (active === it.id ? ' active' : '') + '" data-action="lot-filter" data-filter="' + it.id + '">' + it.label + (counts[it.id] ? '<span>' + counts[it.id] + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }

  function profileReviewsHtml(reviews) {
    if (!reviews.length) {
      return '<div class="pf-empty"><div class="pf-empty-icon">' + icon('star', 24) + '</div><h3>Пока нет отзывов</h3><p>Отзывы появляются после завершённых Escrow-сделок.</p></div>';
    }
    return '<div class="pf-reviews-list">' + reviews.map(function (r) {
      return '<article class="pf-review">' +
        '<span class="pf-review-avatar">' + esc(String(r.author || 'N').charAt(0).toUpperCase()) + '</span>' +
        '<div class="pf-review-main"><div class="pf-review-top"><strong>' + esc(r.author) + '</strong><span class="pf-stars">' + Array.apply(null, Array(r.rating)).map(function () { return icon('star', 12); }).join('') + '</span><span class="pf-review-date">' + formatDateShort(r.ts) + '</span></div>' +
        '<p>' + esc(r.text) + '</p><span class="pf-review-cat">' + icon('hanger', 11) + 'Комплект · Escrow-сделка</span></div>' +
      '</article>';
    }).join('') + '</div>';
  }

  function profileHeroHtml(seller, lots, isSeller, reviewsCount) {
    var activeLots = lots.filter(function (l) { return ownLotStatus(l) === 'active'; }).length;
    var completedDeals = state.orders.filter(function (o) { return o.status === 'completed'; }).length;
    var deals = Math.max(Number(seller.deals) || 0, completedDeals);
    var banner = seller.banner
      ? ' style="background-image:linear-gradient(180deg, rgba(10,8,12,.02), rgba(20,19,26,.55)),url(\'' + esc(safeImage(seller.banner)) + '\');background-position:center ' + (Number(seller.bannerPosition) || 50) + '%"'
      : '';
    var avatar = seller.avatar
      ? '<img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">'
      : '<span>' + esc(String(seller.name || 'N').charAt(0).toUpperCase()) + '</span>';
    var deliveryMap = seller.delivery || {};
    var deliveryLabels = [['5post', '5Post'], ['yandex', 'Яндекс'], ['cdek', 'CDEK'], ['ozon', 'Ozon']].filter(function (pair) { return deliveryMap[pair[0]] !== false; });
    var deliveryHtml = '<div class="pf-delivery"><span class="pf-delivery-label">' + icon('truck', 12) + 'Доставка</span><div class="pf-delivery-chips">' +
      (deliveryLabels.length ? deliveryLabels.map(function (pair) { return '<span class="pf-delivery-chip">' + pair[1] + '</span>'; }).join('') : '<span class="pf-delivery-empty">Не указаны</span>') +
    '</div></div>';
    var role = '<span class="pf-role' + (isSeller ? ' seller' : '') + '">' + (isSeller ? 'Продавец' : 'Покупатель') + '</span>';
    var ratingValue = money(seller.rating);
    return '<section class="pf-hero">' +
      '<div class="pf-banner' + (seller.banner ? '' : ' no-image') + '"' + banner + '>' +
        '<div class="pf-banner-fallback"></div>' +
        '<a class="pf-corner-btn" href="#/settings">' + icon('settings', 16) + '<span>Настройки</span></a>' +
        (seller.premium ? '<span class="pf-vip">' + icon('crown', 12) + 'VIP Club</span>' : '') +
      '</div>' +
      '<div class="pf-head">' +
        '<div class="pf-avatar">' + avatar +
          (seller.premium ? '<span class="pf-avatar-crown" title="VIP Club">' + icon('crown', 12) + '</span>' : '') +
          (seller.verified ? '<span class="pf-verified-badge" title="Профиль проверен">' + icon('check', 12, '', 3) + '</span>' : '') +
          '<span class="pf-online-dot ' + (seller.online ? 'is-online' : 'is-offline') + '" title="' + (seller.online ? 'Онлайн' : 'Не в сети') + '" aria-label="' + (seller.online ? 'Онлайн' : 'Не в сети') + '"></span>' +
        '</div>' +
        '<div class="pf-identity">' +
          '<div class="pf-name-row"><h1>' + esc(seller.name) + '</h1>' + role + (seller.verified ? '<span class="pf-shield" title="Профиль проверен">' + icon('shieldCheck', 18) + '</span>' : '') + '</div>' +
          '<div class="pf-joined">На NOSHENO с ' + formatDateShort(seller.joinedAt) + '</div>' +
          '<p class="pf-bio">' + esc(seller.bio || 'Пользователь пока не рассказал о себе.') + '</p>' +
          deliveryHtml +
        '</div>' +
        '<div class="pf-actions">' +
          '<a class="btn btn-primary pf-main-action" href="#/sell">' + icon('plus', 15) + (isSeller ? 'Создать объявление' : 'Стать продавцом') + '</a>' +
          '<button type="button" class="btn btn-secondary" data-action="open-profile-settings">' + icon('edit', 14) + 'Редактировать профиль</button>' +
        '</div>' +
        '<div class="pf-trust">' +
          '<div class="pf-trust-item"><strong>' + activeLots + '</strong><span>Активных лотов</span></div>' +
          '<div class="pf-trust-item"><strong>' + deals + '</strong><span>Завершённых сделок</span></div>' +
          '<div class="pf-trust-item"><strong>' + ratingValue + ' <em>/5</em></strong><span>Рейтинг</span></div>' +
          '<div class="pf-trust-item"><strong>' + esc(seller.responseTime) + '</strong><span>Скорость ответа</span></div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function renderProfilePage() {
    var seller = profileSellerFromUser();
    var lots = state.lots.map(function (l) { l.status = l.status || 'active'; return l; });
    var isSeller = !!(seller.verified || lots.length || Number(state.user.deals));
    var reviews = ownProfileReviews();
    var reviewCount = Number(state.user.reviews) || reviews.length;
    var tab = state.ui.profileTab === 'reviews' ? 'reviews' : 'listings';
    var filter = state.ui.lotFilter || 'all';
    var filteredLots = filter === 'all' ? lots : lots.filter(function (l) { return ownLotStatus(l) === filter; });
    var body;
    if (tab === 'reviews') {
      body = profileReviewsHtml(reviews);
    } else {
      var emptyTitle = lots.length ? 'Ничего не найдено' : 'Объявлений ещё нет';
      var emptyText = lots.length ? 'В этом статусе пока нет объявлений.' : 'Опубликуй свой первый лот — покупатели смогут найти его через фильтры каталога.';
      body = profileFiltersHtml(lots) +
        (filteredLots.length
          ? '<div class="product-grid pf-product-grid">' + filteredLots.map(function (lot) { return productCardHtml(lot, { owner: true }); }).join('') + '</div>'
          : '<div class="pf-empty"><div class="pf-empty-icon">' + icon(lots.length ? 'search' : 'user', 26) + '</div><h3>' + emptyTitle + '</h3><p>' + emptyText + '</p>' +
            (!lots.length ? '<a class="btn btn-primary" href="#/sell">' + icon('plus', 14) + 'Разместить первое объявление</a>' : '') +
          '</div>');
    }
    return '<div class="account-layout profile-account-layout">' +
      accountSidebar('profile') +
      '<div class="account-main pf-page">' +
        profileHeroHtml(seller, lots, isSeller, reviewCount) +
        profileTabsHtml(reviewCount) +
        '<div class="pf-content" data-profile-content>' + body + '</div>' +
      '</div>' +
    '</div>';
  }

  function openProfileEditModal() {
    var u = state.user;
    var delivery = Object.assign({ '5post': false, yandex: true, cdek: true, ozon: true }, u.delivery || {});
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Редактировать профиль</div><div class="modal-sub">Публичная информация в вашем профиле</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<form data-form="profile-edit">' +
        '<div class="modal-body">' +
          '<div class="field"><label>Никнейм</label><input class="input" name="nickname" maxlength="24" value="' + esc(u.nickname) + '" required></div>' +
          '<div class="field" style="margin-top:12px"><label>О себе</label><textarea class="input review-textarea" name="bio" maxlength="140" placeholder="Коротко о вашем магазине">' + esc(u.bio || '') + '</textarea></div>' +
          '<div class="field" style="margin-top:12px"><label>Скорость ответа</label><select class="select" name="responseTime">' + ['10 минут', '30 минут', '1–2 часа', '1 день'].map(function (t) { return '<option value="' + t + '"' + (u.responseTime === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
          '<div class="settings-group-title" style="margin-top:18px">' + icon('truck', 15) + 'Доставка</div>' +
          '<div class="profile-delivery-checks">' + [['5post', '5Post'], ['yandex', 'Яндекс'], ['cdek', 'CDEK'], ['ozon', 'Ozon']].map(function (pair) {
            return '<label class="profile-delivery-check"><input type="checkbox" name="delivery" value="' + pair[0] + '"' + (delivery[pair[0]] !== false ? ' checked' : '') + '><span>' + pair[1] + '</span></label>';
          }).join('') + '</div>' +
          '<div class="hint" style="margin-top:10px">Аватар меняется в <a class="link-arrow" href="#/settings" data-action="close-modal">настройках</a>.</div>' +
        '</div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('check', 15) + 'Сохранить</button></div>' +
      '</form>';
    openModal(html);
  }

  /* ============================================================
     Settings
     ============================================================ */

  function renderSettingsPage() {
    var s = state.settings;
    return '<div class="account-layout">' +
      accountSidebar('settings') +
      '<div class="account-main">' +
        '<div class="account-head"><div><h1>Настройки</h1><p class="page-subtitle">Профиль, приватность и уведомления.</p></div></div>' +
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
            '</div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('bell', 16) + 'Уведомления</div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Сообщения в чатах</div><div class="setting-row-sub">Push-уведомления о новых сообщениях продавцов</div></div><label class="switch"><input type="checkbox" name="notifyMessages" ' + (s.notifyMessages ? 'checked' : '') + '><span class="switch-track"></span></label></div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Статусы заказов</div><div class="setting-row-sub">Отправка, прибытие в постамат, таймер подтверждения</div></div><label class="switch"><input type="checkbox" name="notifyOrders" ' + (s.notifyOrders ? 'checked' : '') + '><span class="switch-track"></span></label></div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('lock', 16) + 'Приватность и безопасность</div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Скрывать онлайн-статус</div><div class="setting-row-sub">Продавцы и покупатели не увидят, когда вы в сети</div></div><label class="switch"><input type="checkbox" name="hideOnline" ' + (s.hideOnline ? 'checked' : '') + '><span class="switch-track"></span></label></div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Двухфакторная защита</div><div class="setting-row-sub">Подтверждение вывода средств по коду</div></div><label class="switch"><input type="checkbox" name="twoFactor" ' + (s.twoFactor ? 'checked' : '') + '><span class="switch-track"></span></label></div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('gavel', 16) + 'Размещение объявлений</div>' +
            '<div class="setting-row"><div class="setting-row-text"><div class="setting-row-title">Публикация лотов' + (isSellBlocked() ? ' недоступна' : '') + '</div><div class="setting-row-sub">' + (isSellBlocked() ? 'После проверки документов размещение недоступно. Повторная заявка — через 6 месяцев.' : (verificationStatus() === 'approved' ? 'Верификация пройдена. Вы можете публиковать неограниченное количество лотов.' : 'Для публикации лотов нужно подтвердить возраст и адрес прописки.')) + '</div></div>' +
              (isSellBlocked()
                ? '<button type="button" class="btn btn-disabled" disabled>' + icon('lock', 13) + 'Недоступно</button>'
                : '<a class="btn btn-secondary" href="#/sell">' + (verificationStatus() === 'approved' ? icon('plus', 13) + 'Разместить' : icon('shieldCheck', 13) + 'Пройти проверку') + '</a>') +
            '</div>' +
            (isSellBlocked() ? '<div class="settings-lock-note">' + icon('info', 13) + '<span>Ограничение действует 6 месяцев с момента предыдущей заявки. Если вы считаете решение ошибочным, напишите в поддержку.</span></div>' : '') +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">' + icon('alert', 16) + 'Данные и безопасность</div>' +
            '<div class="danger-zone"><div class="danger-zone-text">Сбросить демо-данные: заказы, чаты, кошелёк и объявления. Действие необратимо.</div><button type="button" class="btn btn-danger-outline" data-action="reset-data">Сбросить</button></div>' +
          '</div>' +
          '<div style="display:flex;justify-content:flex-end;margin-top:18px"><button type="submit" class="btn btn-primary">' + icon('check', 15) + 'Сохранить изменения</button></div>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  /* ============================================================
     Support
     ============================================================ */

  function renderSupportPage() {
    var faq = [
      { q: 'Как защищены мои деньги?', a: 'Оплата замораживается на счёте Escrow. Продавец получает USDT только после того, как вы подтвердите получение товара. При проблеме средства остаются в Escrow до решения арбитра.' },
      { q: 'Узнает ли продавец мой адрес?', a: 'Нет. Отправка идёт в анонимный постамат. В накладной указывается только номер ячейки и обезличенный получатель. Ваши имя, телефон и адрес не передаются продавцу.' },
      { q: 'Что делать, если продавец не отправил товар?', a: 'Откройте спор на странице заказа. Если продавец не прикрепит трек-код в течение 72 часов, арбитраж вернёт 100% суммы на ваш баланс.' },
      { q: 'Почему в чате блокируются контакты?', a: 'Anti-Leak Protection запрещает обмен телефонами, ссылками и аккаунтами в мессенджерах. Это защищает от фишинга и вывода сделки за пределы Escrow.' },
      { q: 'Как пополнить баланс USDT?', a: 'В разделе «Кошелёк» выберите сеть TRC-20 или TON, отсканируйте QR-код и переведите USDT. Зачисление занимает 1–5 минут. Также доступна оплата картой РФ через Telegram @Wallet.' },
      { q: 'Что такое PPV-пруф?', a: 'Это дополнительное приватное фото или видео от продавца. Доступ открывается после разовой оплаты в чате и остаётся навсегда. Стоимость устанавливает продавец.' }
    ].map(function (f, i) {
      return '<div class="faq-item ' + (i === 0 ? 'open' : '') + '"><button type="button" class="faq-q" data-action="faq-toggle"><span>' + esc(f.q) + '</span>' + icon('chevronDown', 15) + '</button><div class="faq-a">' + esc(f.a) + '</div></div>';
    }).join('');

    var tickets = state.tickets.length ? '<div class="section-panel panel" style="margin-top:16px"><div class="section-title-row"><h2>Мои обращения</h2></div>' +
      state.tickets.map(function (t) {
        return '<div class="receipt-row"><span class="receipt-icon">' + icon('mail', 15) + '</span><div class="receipt-text">' + esc(t.subject) + '<span>' + formatDate(t.createdAt) + ' · ' + esc(t.message.slice(0, 60)) + (t.message.length > 60 ? '…' : '') + '</span></div><span class="badge badge-gold">В работе</span></div>';
      }).join('') + '</div>' : '';

    return '<div class="account-layout">' +
      accountSidebar('support') +
      '<div class="account-main">' +
        '<div class="account-head"><div><h1>Поддержка</h1><p class="page-subtitle">Помощь по Escrow, доставке и безопасности.</p></div></div>' +
        '<div class="support-grid">' +
          '<div class="section-panel panel">' +
            '<div class="section-title-row"><h2>Частые вопросы</h2></div>' + faq +
          '</div>' +
          '<div>' +
            '<div class="support-card panel support-chat-promo">' +
              '<div class="support-promo-person"><span class="support-avatar-wrap"><img src="assets/support-avatar.jpg" alt="Аня, поддержка NOSHENO"><span class="online-dot"></span></span><div><strong>Аня · поддержка NOSHENO</strong><span>Онлайн · отвечаем круглосуточно</span></div></div>' +
              '<p>Задайте вопрос в чате — поможем с заказом, оплатой, верификацией или спором. В пиковые часы ответ может занять несколько часов.</p>' +
              '<button type="button" class="btn btn-primary btn-block" data-action="open-support-chat">' + icon('message', 14) + 'Открыть чат поддержки</button>' +
              '<div class="support-promo-note">' + icon('clock', 11) + 'Среднее время ответа ~ 12 минут</div>' +
            '</div>' +
            '<div class="support-card panel" style="margin-top:14px">' +
              '<h2>Оставить обращение</h2>' +
              '<p>Для сложных случаев — тикет с историей. Отвечаем в течение 24 часов.</p>' +
              '<form data-form="support">' +
                '<div class="field"><label>Тема</label><select class="select" name="subject"><option>Вопрос по заказу</option><option>Проблема с оплатой</option><option>Безопасность и споры</option><option>Другое</option></select></div>' +
                '<div class="field" style="margin-top:10px"><label>Сообщение</label><textarea class="textarea" name="message" placeholder="Опишите ситуацию..." required minlength="10" style="min-height:110px"></textarea></div>' +
                '<button type="submit" class="btn btn-primary btn-block" style="margin-top:12px">' + icon('send', 14) + 'Отправить обращение</button>' +
              '</form>' +
            '</div>' +
            '<div class="support-card panel" style="margin-top:14px">' +
              '<h2>Быстрая связь</h2>' +
              '<div class="support-contact">' +
                '<div class="support-contact-row">' + icon('message', 15) + 'Telegram-поддержка<a href="https://t.me" target="_blank" rel="noopener noreferrer">@nosheno_support</a></div>' +
                '<div class="support-contact-row">' + icon('mail', 15) + 'E-mail<a href="mailto:help@nosheno.market">help@nosheno.market</a></div>' +
                '<div class="support-contact-row">' + icon('clock', 15) + 'Режим работы<span style="margin-left:auto;color:#a99db3">24/7</span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        tickets +
      '</div>' +
    '</div>';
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
    var scentOptions = SCENTS.map(function (s) { return '<option value="' + s.id + '">' + esc(s.label) + '</option>'; }).join('');
    var wearOptions = Object.keys(WEAR_LABELS).map(function (id) { return '<option value="' + id + '">' + esc(WEAR_LABELS[id]) + '</option>'; }).join('');

    return '<div class="full-layout" style="padding-top:24px">' +
      '<div class="account-head"><div><h1>Разместить объявление</h1><p class="page-subtitle">Лот появится в каталоге сразу после публикации. Сделки проходят через Escrow.</p></div><a class="btn btn-secondary" href="#/catalog">' + icon('arrowLeft', 14) + 'В каталог</a></div>' +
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
              '<div class="field"><label>Подкатегория</label><input class="input" name="subcategory" maxlength="32" placeholder="Комплекты"></div>' +
            '</div>' +
            '<div class="form-grid" style="margin-top:12px">' +
              '<div class="field"><label>Аромат</label><select class="select" name="scent">' + scentOptions + '</select></div>' +
              '<div class="field"><label>Срок ношения</label><select class="select" name="wear">' + wearOptions + '</select></div>' +
            '</div>' +
            '<div class="field" style="margin-top:12px"><label>Описание</label><textarea class="textarea" name="description" maxlength="1200" placeholder="Расскажите о вещи, сроке носки, аромате и комплектации..." required minlength="20"></textarea></div>' +
            '<div class="field" style="margin-top:12px"><label>Теги (через запятую)</label><input class="input" name="tags" maxlength="120" placeholder="Кружево, Мягкий шёлк, Анонимная доставка"></div>' +
          '</div>' +
          '<div class="form-section">' +
            '<div class="form-section-title"><span class="step-num">3</span>Цена</div>' +
            '<div class="form-grid">' +
              '<div class="field"><label>Цена, USDT</label><input class="input" type="number" name="price" min="1" max="100000" step="0.01" placeholder="62.00" data-preview-price required></div>' +
              '<div class="field"><label>Комиссия платформы</label><input class="input" value="0% при Escrow" readonly style="color:#59dc98"></div>' +
            '</div>' +
            '<div class="modal-error" id="sellError"></div>' +
            '<div style="display:flex;gap:9px;margin-top:16px;flex-wrap:wrap"><button type="submit" class="btn btn-primary">' + icon('plus', 15) + 'Опубликовать объявление</button><a class="btn btn-secondary" href="#/catalog">Отмена</a></div>' +
          '</div>' +
        '</form>' +
        '<aside class="preview-panel panel">' +
          '<div class="preview-label">' + icon('eye', 13) + 'Предпросмотр карточки</div>' +
          '<div class="sell-preview-wrap"><div class="preview-card">' +
            '<div class="preview-media" id="previewMedia">' + (sellPhotos[0] ? '<img src="' + esc(sellPhotos[0]) + '" alt="">' : icon('image', 34)) + '</div>' +
            '<div class="preview-body"><div class="preview-title" id="previewTitle">Название товара</div><div class="preview-price" id="previewPrice">0.00 USDT</div><div class="preview-meta" id="previewMeta">Нижнее бельё · Новый лот</div></div>' +
          '</div></div>' +
          '<div class="preview-notes">' +
            '<div class="preview-note">' + icon('shieldCheck', 14) + '<span>Все сделки проходят через Escrow: вы получите оплату после подтверждения получения.</span></div>' +
            '<div class="preview-note">' + icon('lock', 14) + '<span>Покупатель не увидит ваши личные данные — доставка анонимна.</span></div>' +
            '<div class="preview-note">' + icon('clock', 14) + '<span>Публикация бесплатна. Комиссия платформы 0% при оплате через Escrow.</span></div>' +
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
    if (priceEl) priceEl.textContent = (priceInput && priceInput.value ? money(priceInput.value) : '0.00') + ' USDT';
    if (metaEl && catSelect) {
      var cat = CATEGORY_LABELS[catSelect.value] || 'Нижнее бельё';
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
    var tags = String(form.tags.value || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 5);
    var lot = {
      id: uid('lot'),
      title: title,
      category: cat,
      subcategory: sub || ((CATEGORIES.filter(function (c) { return c.id === cat; })[0] || {}).subs || ['Другое'])[0],
      scent: form.scent.value,
      wear: form.wear.value,
      price: price,
      sellerId: 'me',
      rating: 5,
      reviews: 0,
      status: 'active',
      images: sellPhotos.slice(0, 6),
      tags: tags,
      description: description,
      options: { perfume: true, video: true, vacuum: true },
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
     Escrow explainer
     ============================================================ */

  function renderEscrowPage() {
    var steps = [
      { n: '01', icon: 'wallet', title: 'Пополнение USDT', text: 'Пополните баланс через TRC-20 или TON. Без карт, паспорта и лишних следов.' },
      { n: '02', icon: 'lock', title: 'Блокировка в Escrow', text: 'Сумма заказа замораживается на защищённом счёте. Продавец получает уведомление об отправке.' },
      { n: '03', icon: 'truck', title: 'Анонимная доставка', text: 'Продавец отправляет вакуумную посылку в постамат и прикрепляет трек-код в заказ.' },
      { n: '04', icon: 'checkCircle', title: 'Подтверждение', text: 'Вы проверяете товар, подтверждаете получение — и только тогда продавец получает деньги.' }
    ].map(function (s) {
      return '<div class="escrow-step panel"><div class="escrow-step-top"><span class="step-num">' + s.n + '</span>' + icon(s.icon, 20) + '</div><h3>' + s.title + '</h3><p>' + s.text + '</p></div>';
    }).join('');

    var benefits = [
      { icon: 'shieldCheck', title: '100% защита средств', text: 'Деньги хранятся на счёте Escrow и не попадают к продавцу до подтверждения.' },
      { icon: 'user', title: 'Полная анонимность', text: 'Не нужны паспорт, телефон и реальный адрес. Выдача через анонимный постамат.' },
      { icon: 'lock', title: 'Anti-Leak фильтр', text: 'Контакты и внешние ссылки блокируются в чате, чтобы сделка оставалась внутри платформы.' },
      { icon: 'scale', title: 'Арбитраж за 24 часа', text: 'Если что-то пошло не так, арбитр вернёт средства или поможет решить спор.' }
    ].map(function (b) {
      return '<div class="escrow-benefit panel"><span class="escrow-benefit-icon">' + icon(b.icon, 19) + '</span><div><h3>' + b.title + '</h3><p>' + b.text + '</p></div></div>';
    }).join('');

    return '<div class="full-layout" style="padding-top:28px">' +
      '<div class="escrow-hero panel">' +
        '<div class="escrow-hero-glow"></div>' +
        '<span class="badge badge-pink">' + icon('shieldCheck', 12) + 'Zero-Trust безопасность</span>' +
        '<h1>Безопасные сделки с Escrow</h1>' +
        '<p>Каждая покупка на NOSHENO защищена смарт-контрактом. Продавец получает оплату только после того, как вы подтвердите получение товара.</p>' +
        '<div class="escrow-hero-actions"><a class="btn btn-primary" href="#/catalog">Перейти в каталог ' + icon('arrowRight', 14) + '</a><a class="btn btn-secondary" href="#/support">Задать вопрос</a></div>' +
        '<div class="escrow-hero-stats">' +
          '<div><strong>100%</strong><span>средств под защитой</span></div>' +
          '<div><strong>0%</strong><span>комиссия Escrow</span></div>' +
          '<div><strong>24 ч</strong><span>срок арбитража</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="escrow-steps">' + steps + '</div>' +
      '<div class="support-grid" style="margin-top:18px">' +
        '<div class="escrow-benefits">' + benefits + '</div>' +
        '<div class="section-panel panel">' +
          '<div class="section-title-row"><h2>Как работает защита</h2></div>' +
          '<div class="info-callout" style="margin-bottom:12px">' + icon('lock', 16) + '<span>Средства замораживаются в момент оплаты. Если продавец не отправит товар или посылка не придёт, деньги вернутся на ваш баланс.</span></div>' +
          '<div class="info-callout" style="margin-bottom:12px">' + icon('clock', 16) + '<span>После прибытия в постамат у вас есть 48 часов на подтверждение. Не подтверждайте получение, пока не проверите товар.</span></div>' +
          '<div class="info-callout">' + icon('scale', 16) + '<span>При проблеме откройте спор в заказе. Арбитр изучит переписку и вернёт 100% USDT или предложит решение.</span></div>' +
          '<a class="btn btn-secondary btn-block" href="#/orders" style="margin-top:14px">Мои заказы</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ============================================================
     Modals: premium, verification, share, video
     ============================================================ */

  function openPremiumModal() {
    if (state.user.premium) {
      var active = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Premium активен</div><div class="modal-sub">Спасибо, что поддерживаете NOSHENO</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
        '<div class="modal-body"><div class="verify-box" style="border-color:rgba(255,194,71,.25);background:rgba(255,194,71,.05)"><span class="verify-icon" style="color:#ffc247;border-color:rgba(255,194,71,.3);background:rgba(255,194,71,.1)">' + icon('crown', 19) + '</span><div><div class="verify-title">Premium-доступ</div><div class="verify-text">0% комиссии Escrow, скидка 50% на PPV, приоритетная поддержка и золотая корона в профиле.</div></div></div></div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button></div>';
      openModal(active);
      return;
    }
    var features = [
      ['diamond', '0% комиссии на Escrow'],
      ['image', 'Скидка 50% на скрытые PPV-фотосеты'],
      ['headset', 'Приоритетная поддержка 24/7'],
      ['crown', 'Золотая корона и бейдж в профиле'],
      ['sparkles', 'Ранний доступ к эксклюзивным лотам']
    ].map(function (f) {
      return '<div class="receipt-row"><span class="receipt-icon">' + icon(f[0], 16) + '</span><div class="receipt-text">' + f[1] + '</div>' + icon('check', 15) + '</div>';
    }).join('');
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Премиум-доступ</div><div class="modal-sub">Больше эксклюзивных лотов и привилегий</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' + features +
        '<div class="checkout-line total" style="margin-top:6px"><span>Подписка на 30 дней</span><strong>9.99 USDT</strong></div>' +
        '<div class="balance-line"><span>Доступный баланс</span><strong class="' + (state.balance >= 9.99 ? '' : 'low') + '">' + money(state.balance) + ' USDT</strong></div>' +
        (state.balance >= 9.99 ? '' : '<div class="insufficient-note show">Недостаточно средств. <a class="link-arrow" href="#/wallet" data-action="close-modal">Пополнить кошелёк ' + icon('arrowRight', 12) + '</a></div>') +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Позже</button>' +
        (state.balance >= 9.99
          ? '<button type="button" class="btn btn-primary" data-action="confirm-premium">' + icon('crown', 15) + 'Подключить за 9.99 USDT</button>'
          : '<a class="btn btn-primary" href="#/wallet" data-action="close-modal">' + icon('wallet', 15) + 'Пополнить кошелёк</a>') +
      '</div>';
    openModal(html);
  }

  function activatePremium() {
    if (state.user.premium) return;
    if (state.balance < 9.99) { toast('Недостаточно средств на балансе', 'error'); return; }
    state.balance = round2(state.balance - 9.99);
    state.user.premium = true;
    addTransaction({ type: 'premium', title: 'Premium-подписка', amount: -9.99, status: 'success' });
    saveState();
    closeModal();
    updateHeader();
    render();
    toast('Premium активирован на 30 дней', 'success');
  }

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
        '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="submit" class="btn btn-primary">' + icon('shieldCheck', 15) + 'Отправить на проверку</button></div>' +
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
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Поделиться товаром</div><div class="modal-sub">' + esc(lot.title) + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' +
        '<div class="address-row" style="margin-top:0"><code title="' + esc(url) + '">' + esc(url) + '</code><button type="button" class="copy-btn" data-action="copy-link" data-link="' + esc(url) + '">' + icon('copy', 11) + 'Копировать</button></div>' +
        '<div class="deposit-note" style="margin-top:12px">' + icon('shield', 12) + 'Ссылка ведёт на защищённую страницу товара NOSHENO · 18+</div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><a class="btn btn-primary" href="https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(lot.title) + '" target="_blank" rel="noopener noreferrer">' + icon('telegram', 14) + 'В Telegram</a></div>';
    openModal(html);
  }

  function productMenuModal(lotId) {
    var lot = getLotById(lotId);
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Ещё</div><div class="modal-sub">' + esc(lot ? lot.title : '') + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="settings-group" style="margin:0">' +
        '<button type="button" class="account-link" style="width:100%" data-action="share-product" data-id="' + esc(lotId) + '">' + icon('share', 17) + '<span>Поделиться товаром</span></button>' +
        '<button type="button" class="account-link" style="width:100%" data-action="report-product" data-id="' + esc(lotId) + '">' + icon('alert', 17) + '<span>Пожаловаться на объявление</span></button>' +
      '</div></div>';
    openModal(html);
  }

  function videoModal(lotId) {
    var lot = getLotById(lotId);
    if (!lot) return;
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Видео-превью</div><div class="modal-sub">' + esc(lot.title) + '</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body">' +
        '<div class="gallery-main" style="aspect-ratio:1.5"><img src="' + esc(lotImages(lot)[0]) + '" alt="" style="filter:brightness(.65)"><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:3"><span class="ppv-lock" style="width:58px;height:58px;border:1px solid rgba(255,255,255,.25);border-radius:50%;background:rgba(8,6,10,.45)">' + icon('play', 24) + '</span></div><span class="gallery-counter">0:12</span></div>' +
        '<div class="info-callout" style="margin-top:12px">' + icon('video', 16) + '<span>Видео-превью доступно в заказе. При заказе с опцией «Видео распаковки» продавец пришлёт полное видео упаковки в чат.</span></div>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><button type="button" class="btn btn-primary" data-action="close-modal">Понятно</button></div>';
    openModal(html);
  }

  function resetDataModal() {
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Сбросить данные?</div><div class="modal-sub">Это удалит заказы, чаты, объявления и историю кошелька.</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="warning-box" style="margin:0">' + icon('alert', 15) + 'Действие необратимо. Баланс вернётся к демо-значению 45 USDT, а витрина снова станет пустой.</div></div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Отмена</button><button type="button" class="btn btn-danger-outline" data-action="confirm-reset">Сбросить всё</button></div>';
    openModal(html);
  }

  function doReset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = defaultState();
    saveState();
    sellPhotos = [];
    verificationPhoto = null;
    supportReplyTo = null;
    if (verificationPendingTimer) { clearTimeout(verificationPendingTimer); verificationPendingTimer = null; }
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
      '<div class="modal-body"><div class="warning-box" style="margin:0">' + icon('alert', 15) + 'История диалога и PPV-пруфы будут удалены. Восстановить их нельзя.</div></div>' +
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
        category: 'lingerie',
        subcategory: 'Комплекты',
        sellerId: 'dark',
        images: ['assets/products/black2.jpg', 'assets/products/black2-zoom.jpg', 'assets/products/black1.jpg'],
        description: 'Чёрный комплект из плотного кружева, носился 3–6 часов. Ванильный аромат, идеальное состояние. В комплекте бюстгальтер и трусики, размер S/M. Отправка в анонимной вакуумной упаковке.',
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
        category: 'lingerie',
        subcategory: 'Комплекты',
        sellerId: 'sweet',
        images: ['assets/products/lilac1.jpg', 'assets/products/lilac1-zoom.jpg', 'assets/products/pink1.jpg'],
        description: 'Лимитированная лавандовая модель из цветочного кружева. Носилась 3–6 часов, нежный цветочный аромат. Размер 75B/S. Все бирки сохранены, отправка СДЭК или Ozon.',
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
        category: 'erotic',
        subcategory: 'Комплекты',
        sellerId: 'roses',
        images: ['assets/products/red1.jpg', 'assets/products/red1-zoom.jpg', 'assets/products/black1.jpg'],
        description: 'Эксклюзивный красный комплект «Heart» с акцентными вырезами. Носился более 12 часов, без парфюма. Для коллекционеров и ценителей деталей. Двойная вакуумная упаковка.',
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
      '<a class="market-tab ' + (active === 'auctions' ? 'active' : '') + '" href="#/auctions">' + icon('gavel', 14) + 'Аукционы<span class="live-dot"></span></a>' +
    '</div>';
  }

  function auctionCardHtml(a) {
    var st = auctionStatus(a);
    var top = auctionTopBid(a);
    var seller = sellerById(a.sellerId) || { name: 'NOSHENO' };
    var price = round2(a.currentBid || (top ? top.amount : a.startPrice));
    var isMine = !!(top && top.me);
    var isLive = st === 'live';
    var mediaOpen = '<a class="auction-media" href="#/auction/' + encodeURIComponent(a.id) + '">';
    var mediaClosed = '<div class="auction-media is-locked" aria-disabled="true">';
    var titleOpen = '<a class="auction-title" href="#/auction/' + encodeURIComponent(a.id) + '">';
    var titleClosed = '<div class="auction-title is-locked">';
    return '<article class="auction-card ' + (isLive ? '' : 'is-ended is-unclickable') + '">' +
      (isLive ? mediaOpen : mediaClosed) +
        '<img src="' + esc(safeImage((a.images || [])[0])) + '" alt="' + esc(a.title) + '" loading="lazy" decoding="async" draggable="false">' +
        '<span class="auction-media-top">' + auctionStatusPill(a) + '<span class="auction-bids-badge">' + icon('users', 11) + a.bids.length + '</span></span>' +
        '<span class="auction-media-gradient"></span>' +
        '<span class="auction-media-timer">' + (isLive ? countdownHtml(a.endsAt, false) : '<span class="auction-ended-lbl">' + icon('lock', 10) + 'Торги завершены</span>') + '</span>' +
      (isLive ? '</a>' : '</div>') +
      '<div class="auction-body">' +
        '<div class="auction-seller"><img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt=""><span>' + esc(seller.name) + '</span>' + (seller.verified ? '<span class="verified-mark">' + icon('check', 8, '', 3) + '</span>' : '') + '</div>' +
        (isLive ? titleOpen : titleClosed) + esc(a.title) + (isLive ? '</a>' : '</div>') +
        '<div class="auction-price-row"><div><span class="auction-price-label">' + (isMine ? 'Ваша ставка' : 'Текущая ставка') + '</span><strong>' + money(price) + ' <small>USDT</small></strong></div><div class="auction-step">шаг ' + money(a.minStep) + '</div></div>' +
        '<div class="auction-card-foot">' +
          '<span class="auction-buyout">Выкуп ' + money(a.buyout) + ' USDT</span>' +
          (isLive
            ? '<button type="button" class="btn btn-primary auction-bid-btn" data-action="auction-bid" data-id="' + esc(a.id) + '">' + icon('gavel', 13) + 'Ставка</button>'
            : (auctionIsWinner(a)
              ? '<button type="button" class="btn btn-primary auction-bid-btn" data-action="auction-checkout" data-id="' + esc(a.id) + '" data-mode="win">Оплатить</button>'
              : '<span class="btn btn-secondary auction-bid-btn is-disabled" aria-disabled="true">' + icon('lock', 12) + 'Торги закрыты</span>')) +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderAuctionsPage() {
    var live = state.auctions.filter(function (a) { return auctionStatus(a) === 'live'; });
    var ended = state.auctions.filter(function (a) { return auctionStatus(a) !== 'live'; });
    var totalBids = state.auctions.reduce(function (sum, a) { return sum + (a.bids || []).length; }, 0);
    var cardsLive = live.map(auctionCardHtml).join('');
    var cardsEnded = ended.map(auctionCardHtml).join('');
    var body = '<div class="auctions-hero">' +
      '<div class="auctions-hero-glow"></div>' +
      '<div class="auctions-hero-main">' +
        '<span class="badge badge-pink">' + icon('gavel', 12) + 'Живые торги</span>' +
        '<h1>Аукционы NOSHENO</h1>' +
        '<p>Редкие лоты, прозрачные ставки и Escrow-защита. Побеждает лучшая ставка — оплата только после подтверждения получения.</p>' +
        '<div class="market-switch" role="tablist" aria-label="Разделы маркетплейса"><a class="market-tab" href="#/catalog">' + icon('grid', 14) + 'Витрина</a><a class="market-tab active" href="#/auctions">' + icon('gavel', 14) + 'Аукционы<span class="live-dot"></span></a></div>' +
      '</div>' +
      '<div class="auctions-stats">' +
        '<div><strong>' + live.length + '</strong><span>активных лотов</span></div>' +
        '<div><strong>' + totalBids + '</strong><span>ставок сделано</span></div>' +
        '<div><strong>0%</strong><span>комиссия Escrow</span></div>' +
      '</div>' +
    '</div>' +
    (live.length ? '<div class="auctions-section-head"><h2>Сейчас на торгах</h2><span class="live-caption"><span class="live-dot"></span>Ставки обновляются в реальном времени</span></div><div class="auction-grid">' + cardsLive + '</div>' : '<div class="empty-state compact"><div class="empty-orbit">' + icon('gavel', 26) + '</div><h2 class="empty-title">Активных аукционов пока нет</h2><p class="empty-text">Загляните позже — продавцы выставляют новые лоты каждую неделю.</p><a class="btn btn-secondary" href="#/catalog">Перейти в каталог</a></div>') +
    (ended.length ? '<div class="auctions-section-head ended"><h2>Завершённые торги</h2></div><div class="auction-grid">' + cardsEnded + '</div>' : '') +
    '<div class="auction-rules">' +
      '<div class="auction-rule">' + icon('shieldCheck', 17) + '<div><strong>Оплата через Escrow</strong><span>Средства замораживаются и уходят продавцу только после подтверждения получения.</span></div></div>' +
      '<div class="auction-rule">' + icon('clock', 17) + '<div><strong>Ставка — обязательство</strong><span>Победитель оплачивает лот в течение 24 часов после окончания торгов.</span></div></div>' +
      '<div class="auction-rule">' + icon('lock', 17) + '<div><strong>Анонимность</strong><span>Имена участников скрыты, доставка идёт в анонимный постамат.</span></div></div>' +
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
      return '<div class="full-layout">' +
        '<a class="back-link" href="#/auctions">' + icon('arrowLeft', 14) + 'Все аукционы</a>' +
        '<div class="auction-closed-page panel">' +
          '<div class="auction-closed-icon">' + icon('lock', 26) + '</div>' +
          '<h1>Торги завершены</h1>' +
          '<p>Этот лот больше не принимает ставки и недоступен для просмотра. Итоги закрытых аукционов не открываются.</p>' +
          '<a class="btn btn-primary" href="#/auctions">' + icon('gavel', 14) + 'К аукционам</a>' +
        '</div>' +
      '</div>';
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
        '<strong>' + money(b.amount) + ' USDT</strong>' +
      '</div>';
    }).join('') || '<div class="empty-state compact" style="min-height:120px;padding:18px"><div class="empty-text" style="margin:0">Ставок пока нет — станьте первым.</div></div>';

    var actionHtml = '';
    if (st === 'live') {
      actionHtml = '<div class="auction-actions"><button type="button" class="btn btn-primary btn-lg" data-action="auction-bid" data-id="' + esc(a.id) + '">' + icon('gavel', 16) + 'Сделать ставку</button>' +
        '<button type="button" class="btn btn-secondary btn-lg" data-action="auction-checkout" data-id="' + esc(a.id) + '" data-mode="buyout">Выкупить за ' + money(a.buyout) + ' USDT</button></div>';
    } else if (isWinner) {
      actionHtml = '<div class="auction-winner-note">' + icon('crown', 18) + '<div><strong>Вы победили!</strong><span>Оплатите лот в течение 24 часов, чтобы оформить анонимную доставку.</span></div></div>' +
        '<div class="auction-actions"><button type="button" class="btn btn-primary btn-lg" data-action="auction-checkout" data-id="' + esc(a.id) + '" data-mode="win">' + icon('shieldCheck', 16) + 'Оплатить ' + money(price) + ' USDT через Escrow</button></div>';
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
              '<div class="auction-bid-main"><span>' + (top && top.me ? 'Ваша лучшая ставка' : 'Текущая ставка') + '</span><strong>' + money(price) + ' <small>USDT</small></strong><em>≈ ' + rub(price) + '</em></div>' +
              '<div class="auction-bid-sub"><span>' + (a.bids || []).length + ' ' + plural((a.bids || []).length, ['ставка', 'ставки', 'ставок']) + '</span><span>мин. шаг ' + money(a.minStep) + ' USDT</span></div>' +
            '</div>' +
            actionHtml +
            '<div class="auction-trust">' + icon('shieldCheck', 14) + 'Сделка защищена Escrow · анонимная доставка</div>' +
          '</div>' +
          '<div class="auction-side-panel panel">' +
            '<div class="section-title-row"><h2>История ставок</h2><span class="badge badge-muted">' + (a.bids || []).length + '</span></div>' +
            '<div class="bid-list">' + bidsHtml + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="auction-info-grid">' +
        '<div class="panel auction-desc"><div class="section-title-row"><h2>Описание лота</h2></div><p>' + esc(a.description) + '</p><div class="auction-tags"><span>18+</span><span>Анонимная доставка</span><span>Вакуумная упаковка</span><span>Escrow</span></div></div>' +
        '<div class="panel auction-rules-panel"><div class="section-title-row"><h2>Правила аукциона</h2></div>' +
          '<div class="auction-rule">' + icon('gavel', 16) + '<div><strong>Минимальный шаг</strong><span>' + money(a.minStep) + ' USDT. Ставка ниже шага не принимается.</span></div></div>' +
          '<div class="auction-rule">' + icon('clock', 16) + '<div><strong>Время торгов</strong><span>Ставки принимаются до 00:00:00 на таймере. В последнюю минуту таймер не продлевается.</span></div></div>' +
          '<div class="auction-rule">' + icon('shieldCheck', 16) + '<div><strong>Оплата</strong><span>Победитель оплачивает лот через Escrow в течение 24 часов.</span></div></div>' +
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
          '<div class="auction-bid-summary"><div><span>Текущая ставка</span><strong>' + money(a.currentBid || (top ? top.amount : a.startPrice)) + ' USDT</strong></div><div><span>Минимальная ставка</span><strong class="pink">' + money(next) + ' USDT</strong></div></div>' +
          '<div class="field"><label>Ваша ставка, USDT</label><input class="input" type="number" name="amount" min="' + next + '" step="0.01" value="' + next + '" required><div class="hint">Шаг аукциона — ' + money(a.minStep) + ' USDT. Ставка фиксируется в истории.</div></div>' +
          '<div class="auction-quick-bids">' +
            [next, round2(next + a.minStep), round2(next + a.minStep * 2)].map(function (v) { return '<button type="button" data-action="auction-quick" data-amount="' + v + '">' + money(v) + '</button>'; }).join('') +
          '</div>' +
          '<div class="balance-line" style="margin-top:12px"><span>Доступный баланс</span><strong class="' + (canPay ? '' : 'low') + '">' + money(state.balance) + ' USDT</strong></div>' +
          '<div class="auction-bid-note">' + icon('shield', 12) + 'Оплата не списывается сейчас. Победитель оплачивает лот через Escrow после окончания торгов.</div>' +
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
    if (state.balance < amount) return fail('Недостаточно средств: пополните баланс до ' + money(amount) + ' USDT');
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
      seller: { id: seller.id, name: seller.name, avatar: seller.avatar }
    };
    openCheckout({ source: 'auction', auctionId: a.id, auctionMode: mode, items: [item], total: price });
  }

  /* ============================================================
     Seller verification
     ============================================================ */

  var verificationPhoto = null;
  var verificationPendingTimer = null;

  function verificationStatus() {
    return (state.verification && state.verification.status) || 'none';
  }

  function isSellBlocked() { return verificationStatus() === 'blocked'; }

  function renderSellGate() {
    if (verificationStatus() === 'approved') return renderSellPage();
    return renderVerificationPage();
  }

  function renderSellBlockedPage() {
    var reapply = state.verification.reapplyAt ? formatDateShort(state.verification.reapplyAt) : '';
    return '<div class="full-layout verify-page">' +
      '<div class="blocked-hero panel">' +
        '<div class="blocked-icon">' + icon('shield', 30) + '</div>' +
        '<span class="badge badge-red">' + icon('lock', 11) + 'Размещение ограничено</span>' +
        '<h1>Размещение объявлений недоступно</h1>' +
        '<p>Проверка документов показала, что на момент подачи заявки вам не исполнилось 18 лет. По правилам NOSHENO публиковать лоты могут только совершеннолетние пользователи. Покупки, заказы и чаты остаются полностью доступны.</p>' +
        '<div class="blocked-meta"><span>' + icon('calendar', 13) + 'Повторная заявка: ' + (reapply ? 'после ' + reapply : 'через 6 месяцев') + '</span><span>' + icon('shieldCheck', 13) + 'Покупки не ограничены</span></div>' +
        '<div class="blocked-actions">' +
          '<button type="button" class="btn btn-secondary" data-action="open-support-chat">' + icon('headset', 15) + 'Написать в поддержку</button>' +
          '<button type="button" class="btn btn-secondary" data-action="retry-verification">' + icon('refresh', 15) + 'Подать заново</button>' +
        '</div>' +
      '</div>' +
      '<div class="blocked-help panel"><div class="section-title-row"><h2>Что можно делать сейчас</h2></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('cart', 16) + '</span><div class="receipt-text">Покупать лоты<span>Оплата через Escrow и анонимная доставка</span></div><a class="link-arrow" href="#/catalog">В каталог ' + icon('arrowRight', 12) + '</a></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('gavel', 16) + '</span><div class="receipt-text">Участвовать в аукционах<span>Ставки доступны всем пользователям</span></div><a class="link-arrow" href="#/auctions">К аукционам ' + icon('arrowRight', 12) + '</a></div>' +
        '<div class="receipt-row"><span class="receipt-icon">' + icon('message', 16) + '</span><div class="receipt-text">Общаться с продавцами<span>Anti-Leak Protection включён</span></div><a class="link-arrow" href="#/messages">Открыть чаты ' + icon('arrowRight', 12) + '</a></div>' +
      '</div>' +
    '</div>';
  }

  function renderVerificationPage() {
    var st = verificationStatus();
    if (st === 'approved') return renderSellPage();
    if (st === 'blocked') return renderSellBlockedPage();
    if (st === 'pending') {
      return '<div class="full-layout verify-page">' +
        '<div class="verify-pending panel">' +
          '<div class="verify-pending-ring"><span class="verify-spinner"></span>' + icon('idCard', 26) + '</div>' +
          '<span class="badge badge-gold">' + icon('clock', 11) + 'На рассмотрении</span>' +
          '<h1>Заявка на проверке</h1>' +
          '<p>Мы проверяем документы и адрес прописки. Обычно это занимает несколько минут, в пиковые часы — до 15 минут. Результат появится в этом разделе и в профиле.</p>' +
          '<div class="verify-timeline"><div class="verify-step done">' + icon('check', 11) + '<span>Документы загружены</span></div><div class="verify-step active"><span class="verify-spinner small"></span><span>Проверка модератором</span></div><div class="verify-step"><span>Доступ к публикации</span></div></div>' +
          '<div class="blocked-actions"><a class="btn btn-secondary" href="#/catalog">В каталог</a><button type="button" class="btn btn-secondary" data-action="open-support-chat">' + icon('headset', 15) + 'Поддержка</button></div>' +
        '</div>' +
      '</div>';
    }

    var preview = verificationPhoto
      ? '<img src="' + esc(verificationPhoto) + '" alt="Фото паспорта">'
      : '<span class="passport-icon">' + icon('idCard', 30) + '</span><span class="passport-title">Загрузить фото паспорта</span><span class="passport-hint">JPG или PNG · до 10 МБ</span>';
    return '<div class="full-layout verify-page">' +
      '<a class="back-link" href="#/catalog">' + icon('arrowLeft', 14) + 'На главную</a>' +
      '<div class="verify-layout">' +
        '<div class="verify-intro">' +
          '<span class="badge badge-pink">' + icon('shieldCheck', 12) + 'Безопасность NOSHENO</span>' +
          '<h1>Подтвердите возраст,<br>чтобы размещать лоты</h1>' +
          '<p>Публиковать объявления могут только совершеннолетние пользователи. Это защищает покупателей и продавцов, а также сохраняет высокое доверие к платформе.</p>' +
          '<div class="verify-benefits">' +
            '<div class="verify-benefit">' + icon('lock', 18) + '<div><strong>Данные защищены</strong><span>Фото паспорта видит только модератор. Оно не публикуется и не передаётся продавцам.</span></div></div>' +
            '<div class="verify-benefit">' + icon('idCard', 18) + '<div><strong>Один раз</strong><span>После одобрения вы сможете публиковать любое количество лотов.</span></div></div>' +
            '<div class="verify-benefit">' + icon('clock', 18) + '<div><strong>Быстрая проверка</strong><span>Обычно занимает несколько минут. Мы сообщим о результате в профиле.</span></div></div>' +
          '</div>' +
          '<div class="verify-legal">' + icon('info', 13) + 'Заявка рассматривается обычно в течение нескольких минут. Повторная подача при отказе возможна через 6 месяцев.</div>' +
        '</div>' +
        '<form class="verify-card panel" data-form="seller-verification">' +
          '<div class="verify-card-head"><span class="step-num">01</span><div><h2>Документы</h2><span>Фото главной страницы паспорта</span></div></div>' +
          '<label class="passport-upload ' + (verificationPhoto ? 'has-image' : '') + '" id="passportUpload">' +
            '<input type="file" id="passportFile" accept="image/jpeg,image/png,image/webp">' +
            (verificationPhoto ? '<img src="' + esc(verificationPhoto) + '" alt="Фото паспорта"><span class="passport-replace">Заменить фото</span>' : preview) +
          '</label>' +
          '<div class="passport-note">' + icon('lock', 11) + 'Фото передаётся по защищённому каналу и хранится 6 месяцев.</div>' +
          '<div class="verify-card-head second"><span class="step-num">02</span><div><h2>Адрес прописки</h2><span>Укажите адрес как в паспорте</span></div></div>' +
          '<div class="field"><label>Адрес регистрации</label><input class="input" name="address" autocomplete="street-address" placeholder="г. Пенза, ул. Московская, д. 12, кв. 45" minlength="6" value="' + esc(state.verification.address || '') + '" required></div>' +
          '<div class="form-grid" style="margin-top:12px"><div class="field"><label>Дата рождения</label><input class="input" type="date" name="birthDate" max="' + new Date().toISOString().slice(0, 10) + '" value="' + esc(state.verification.birthDate || '') + '" required></div>' +
            '<div class="field"><label>Гражданство</label><input class="input" value="РФ" readonly></div></div>' +
          '<label class="check-row verify-confirm"><input type="checkbox" name="adultConfirm" required><span class="check-box">' + icon('check', 10, '', 2.4) + '</span><span class="check-label">Мне исполнилось 18 лет, данные верны и я согласен с правилами платформы</span></label>' +
          '<div class="modal-error" id="verifyError"></div>' +
          '<button type="submit" class="btn btn-primary btn-lg btn-block verify-submit">' + icon('shieldCheck', 15) + 'Отправить заявку на рассмотрение</button>' +
          '<div class="verify-submit-note">' + icon('clock', 12) + 'Обычно проверка занимает несколько минут</div>' +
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

  function addMonths(ts, months) {
    var d = new Date(ts);
    var day = d.getDate();
    d.setMonth(d.getMonth() + months);
    if (d.getDate() < day) d.setDate(0);
    return d.getTime();
  }

  function submitSellerVerification(form) {
    var err = $('#verifyError');
    function fail(msg) { if (err) { err.textContent = msg; err.classList.add('show'); } toast(msg, 'error'); }
    if (!verificationPhoto && !state.verification.photo) return fail('Загрузите фото паспорта');
    var address = String(form.address.value || '').trim();
    var birthDate = String(form.birthDate.value || '');
    var age = ageFromDate(birthDate);
    if (address.length < 6) return fail('Укажите полный адрес регистрации');
    if (age === null) return fail('Укажите дату рождения');
    if (!form.adultConfirm.checked) return fail('Подтвердите, что вам исполнилось 18 лет');

    state.verification.photo = verificationPhoto || state.verification.photo;
    state.verification.address = address;
    state.verification.birthDate = birthDate;
    state.verification.submittedAt = Date.now();

    if (age < 18) {
      state.verification.status = 'blocked';
      state.verification.decidedAt = Date.now();
      state.verification.reapplyAt = addMonths(Date.now(), 6);
      state.user.verified = false;
      saveState();
      updateHeader();
      render();
      verificationSuccessModal('blocked');
      toast('Заявка отправлена на рассмотрение', 'success');
      return;
    }

    state.verification.status = 'pending';
    state.verification.reapplyAt = null;
    saveState();
    updateHeader();
    render();
    verificationSuccessModal('pending');
    toast('Заявка отправлена на рассмотрение', 'success');
    if (verificationPendingTimer) clearTimeout(verificationPendingTimer);
    verificationPendingTimer = setTimeout(function () {
      if (verificationStatus() !== 'pending') return;
      state.verification.status = 'approved';
      state.verification.decidedAt = Date.now();
      state.user.verified = true;
      saveState();
      updateHeader();
      if (currentRoute.name === 'verify' || currentRoute.name === 'sell') render();
      toast('Проверка завершена: размещение объявлений доступно', 'success');
    }, 3200);
  }

  function verificationSuccessModal(kind) {
    var blocked = kind === 'blocked';
    var html = '<div class="verify-success-modal">' +
      '<div class="success-burst"><span></span><span></span><span></span></div>' +
      '<div class="verify-success-icon">' + icon('check', 30, '', 2.6) + '</div>' +
      '<h2>Заявка отправлена на рассмотрение</h2>' +
      '<p>Спасибо! Документы приняты и переданы модератору на рассмотрение. ' + (blocked ? 'Результат появится в вашем профиле в течение нескольких минут.' : 'Обычно модерация занимает несколько минут — результат появится в этом разделе и в профиле.') + '</p>' +
      '<div class="verify-success-meta"><span>' + icon('shieldCheck', 13) + 'Данные защищены</span><span>' + icon('clock', 13) + 'Проверка 24/7</span></div>' +
      '<div class="verify-success-actions"><button type="button" class="btn btn-primary btn-block" data-action="close-modal">Понятно</button></div>' +
    '</div>';
    openModal(html, { narrow: true, noFocus: true });
  }

  function retryVerificationModal() {
    var until = state.verification.reapplyAt;
    var dateLabel = until ? formatDateShort(until) : '';
    var html = '<div class="modal-head"><div class="modal-head-text"><div class="modal-title">Повторная заявка</div><div class="modal-sub">Ограничение по возрасту</div></div><button type="button" class="modal-close" data-action="close-modal">' + icon('x', 18) + '</button></div>' +
      '<div class="modal-body"><div class="warning-box" style="margin:0 0 12px">' + icon('clock', 15) + 'Повторное рассмотрение станет доступно' + (dateLabel ? ' после ' + dateLabel : ' через 6 месяцев') + '.</div>' +
        '<p style="color:#a99db3;font-size:12px;line-height:1.65">Согласно правилам платформы, после отказа по возрастному ограничению повторная заявка принимается не ранее чем через 6 месяцев с момента предыдущего решения. Это обеспечивает прозрачность проверки и защищает несовершеннолетних пользователей. Если вы считаете, что решение было ошибочным, обратитесь в поддержку — мы рассмотрим обращение в индивидуальном порядке.</p>' +
      '</div>' +
      '<div class="modal-foot"><button type="button" class="btn btn-secondary" data-action="close-modal">Закрыть</button><button type="button" class="btn btn-primary" data-action="open-support-chat">' + icon('headset', 14) + 'Написать в поддержку</button></div>';
    openModal(html);
  }

  function profileVerificationBlock() {
    var st = verificationStatus();
    if (st === 'blocked') {
      var reapply = state.verification.reapplyAt ? formatDateShort(state.verification.reapplyAt) : '';
      return '<div class="profile-lock-card">' +
        '<span class="profile-lock-icon">' + icon('lock', 19) + '</span>' +
        '<div class="profile-lock-text"><strong>Публикация объявлений ограничена</strong><span>По правилам платформы размещать лоты могут только совершеннолетние пользователи. Покупки и чаты остаются доступны. Повторная заявка' + (reapply ? ' — после ' + reapply : ' — через 6 месяцев') + '.</span></div>' +
        '<div class="profile-lock-actions">' +
          '<button type="button" class="icon-circle" data-action="open-support-chat" title="Чат с поддержкой" aria-label="Чат с поддержкой">' + icon('headset', 17) + '</button>' +
          '<button type="button" class="icon-circle" data-action="retry-verification" title="Подать заявку заново" aria-label="Подать заявку заново">' + icon('refresh', 17) + '</button>' +
        '</div>' +
      '</div>';
    }
    if (st === 'pending') {
      return '<div class="profile-lock-card pending">' +
        '<span class="profile-lock-icon">' + icon('clock', 19) + '</span>' +
        '<div class="profile-lock-text"><strong>Заявка на проверке</strong><span>Документы проверяет модератор. Обычно это занимает несколько минут — результат появится здесь автоматически.</span></div>' +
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
  var supportReplyTimer = null;

  function ensureSupportGreeting() {
    if (state.supportChat.greeted && state.supportChat.messages.length) return;
    state.supportChat.messages.push({
      id: uid('sup'),
      from: 'agent',
      text: 'Здравствуйте! Меня зовут Аня, я на связи 24/7. В NOSHENO мы одинаково ценим покупателей и продавцов и готовы помочь с любым вопросом — от Escrow и доставки до верификации и споров. Опишите ситуацию, и я подключу нужного специалиста. В пиковые часы ответ может занять несколько часов — спасибо за понимание ♡',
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
        '<div class="support-head-meta"><span class="badge badge-green">' + icon('clock', 10) + '24/7</span><button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button></div>' +
      '</div>' +
      '<div class="support-chat-note">' + icon('info', 12) + 'Отвечаем круглосуточно. В пиковые часы задержка может достигать нескольких часов.' + '</div>' +
      '<div class="support-chat-stream" id="supportChatStream">' + msgs.map(supportMessageHtml).join('') + '</div>' +
      '<div class="support-reply-strip ' + (replyMsg ? '' : 'hidden') + '" id="supportReplyStrip">' + icon('reply', 12) + '<span class="support-reply-text">' + (replyMsg ? 'Ответ на: ' + esc(String(replyMsg.text).slice(0, 70)) : '') + '</span><button type="button" data-action="support-cancel-reply" aria-label="Отменить">' + icon('x', 13) + '</button></div>' +
      '<form class="support-composer" data-form="support-chat">' +
        '<textarea name="message" id="supportInput" rows="1" maxlength="1200" placeholder="Опишите вопрос — мы поможем..."></textarea>' +
        '<button type="submit" class="send-btn" aria-label="Отправить">' + icon('send', 17) + '</button>' +
      '</form>' +
      '<div class="support-chat-foot">' + icon('shieldCheck', 11) + 'Официальный чат NOSHENO · никогда не просим пароль или seed-фразу</div>' +
    '</div>';
  }

  function openSupportChat() {
    ensureSupportGreeting();
    supportReplyTo = null;
    openModal(supportChatHtml(), { drawer: true });
    document.body.classList.add('support-chat-open');
    setTimeout(function () {
      var box = $('#supportChatStream');
      if (box) box.scrollTop = box.scrollHeight;
      var input = $('#supportInput');
      if (input && window.innerWidth > 820) { try { input.focus({ preventScroll: true }); } catch (e) {} }
    }, 80);
  }

  function refreshSupportChat() {
    var panel = $('.support-chat-panel');
    if (!panel) return;
    var stream = $('#supportChatStream');
    if (stream) {
      stream.innerHTML = (state.supportChat.messages || []).map(supportMessageHtml).join('');
      stream.scrollTop = stream.scrollHeight;
    }
    var replyMsg = supportReplyTo ? (state.supportChat.messages || []).filter(function (m) { return m.id === supportReplyTo; })[0] : null;
    var strip = $('#supportReplyStrip');
    if (strip) {
      strip.classList.toggle('hidden', !replyMsg);
      var t = strip.querySelector('.support-reply-text');
      if (t && replyMsg) t.textContent = 'Ответ на: ' + String(replyMsg.text).slice(0, 70);
    }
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
      if ($('.support-chat-panel')) refreshSupportChat();
      else toast('Поддержка ответила в чате', 'info');
    }, 1600);
  }

  function toggleSupportReaction(msgId, emoji) {
    var msg = (state.supportChat.messages || []).filter(function (m) { return m.id === msgId; })[0];
    if (!msg || !emoji) return;
    if (!msg.reactions) msg.reactions = {};
    msg.reactions[emoji] = msg.reactions[emoji] ? 0 : 1;
    saveState();
    refreshSupportChat();
  }

  /* ============================================================
     Seller profile
     ============================================================ */

  function sellerReviewsFor(seller) {
    var base = [
      { author: 'n***7', rating: 5, text: 'Лот пришёл точно как на фото, упаковка полностью анонимная. Продавец на связи, отправка в день оплаты.', days: 2 },
      { author: 'm***4', rating: 5, text: 'Очень аккуратно всё сложено, аромат сохранился. Escrow сработал без задержек, рекомендую.', days: 9 },
      { author: 'k***2', rating: 4, text: 'Всё хорошо, доставка заняла на день дольше. Продавец предупредил заранее и держал в курсе.', days: 21 }
    ];
    var seeded = base.map(function (r) {
      return Object.assign({}, r, { seller: seller.name, ts: Date.now() - r.days * 86400000 });
    });
    var stored = (state.reviews || []).filter(function (r) { return r.sellerId === seller.id; }).map(function (r) {
      return { author: r.author, rating: r.rating, text: r.text, seller: seller.name, ts: r.ts, fresh: true };
    });
    return stored.concat(seeded).sort(function (a, b) { return b.ts - a.ts; });
  }

  function openSellerProfile(sellerId) {
    var seller = sellerId === 'me'
      ? { id: 'me', name: state.user.nickname, avatar: state.user.avatar, verified: state.user.verified, rating: state.user.rating, reviews: state.user.reviews, online: true }
      : (SELLERS[sellerId] || sellerById(sellerId));
    if (!seller) return;
    var lots = sellerId === 'me'
      ? state.lots
      : DEMO_LOTS.filter(function (l) { return l.sellerId === sellerId; });
    var reviews = sellerReviewsFor(seller);
    var deals = Number(seller.reviews || 0) + 14;
    var lotsHtml = lots.length ? '<div class="seller-lot-grid">' + lots.slice(0, 6).map(function (lot) {
      return '<button type="button" class="seller-lot" data-action="seller-open-lot" data-id="' + esc(lot.id) + '">' +
        '<span class="seller-lot-media"><img src="' + esc(lotImages(lot)[0]) + '" alt="" loading="lazy"><span class="seller-lot-price">' + money(lot.price) + ' USDT</span></span>' +
        '<span class="seller-lot-title">' + esc(lot.title) + '</span>' +
      '</button>';
    }).join('') + '</div>' : '<div class="empty-state compact" style="min-height:130px;padding:16px"><div class="empty-text" style="margin:0">У продавца пока нет активных объявлений.</div></div>';

    var reviewsHtml = reviews.map(function (r) {
      return '<div class="review-row"><div class="review-top"><span class="review-avatar">' + esc(r.author.charAt(0).toUpperCase()) + '</span><strong>' + esc(r.author) + '</strong><span class="review-stars">' + Array.apply(null, Array(r.rating)).map(function () { return icon('star', 10); }).join('') + '</span><span class="review-date">' + formatDateShort(r.ts) + '</span></div><p>' + esc(r.text) + '</p></div>';
    }).join('');

    var html = '<div class="seller-profile-modal">' +
      '<button type="button" class="modal-close seller-modal-close" data-action="close-modal" aria-label="Закрыть">' + icon('x', 18) + '</button>' +
      '<div class="seller-cover"><span class="seller-cover-glow"></span></div>' +
      '<div class="seller-profile-main">' +
        '<div class="seller-profile-avatar">' + (seller.avatar ? '<img src="' + esc(avatarUrl(seller.name, seller.avatar)) + '" alt="">' : '<span>' + esc(String(seller.name).charAt(0).toUpperCase()) + '</span>') + '<span class="seller-online-dot ' + (seller.online ? 'online' : 'offline') + '" title="' + (seller.online ? 'Онлайн' : 'Не в сети') + '"></span>' + (seller.verified ? '<span class="seller-verified-badge">' + icon('check', 11, '', 3) + '</span>' : '') + '</div>' +
        '<div class="seller-profile-info"><h2>' + esc(seller.name) + '</h2><div class="seller-profile-meta"><span class="status-dot ' + (seller.online ? '' : 'off') + '"></span>' + (seller.online ? 'Онлайн' : 'Был(а) недавно') + '<span>·</span><span>' + money(seller.rating) + ' ' + icon('star', 10) + '</span><span>·</span><span>' + seller.reviews + ' ' + plural(seller.reviews, ['отзыв', 'отзыва', 'отзывов']) + '</span></div><div class="seller-profile-badges"><span class="badge badge-green">' + icon('shieldCheck', 10) + 'Verified</span><span class="badge badge-muted">' + deals + ' сделок</span><span class="badge badge-muted">~ 12 мин ответ</span></div></div>' +
      '</div>' +
      '<div class="seller-stats"><div><strong>' + lots.length + '</strong><span>объявлений</span></div><div><strong>' + deals + '</strong><span>сделок Escrow</span></div><div><strong>' + money(seller.rating) + '</strong><span>рейтинг</span></div></div>' +
      '<div class="seller-profile-tabs" role="tablist" aria-label="Разделы профиля продавца">' +
        '<button type="button" class="seller-profile-tab active" data-action="seller-profile-tab" data-tab="listings">' + icon('grid', 13) + 'Объявления</button>' +
        '<button type="button" class="seller-profile-tab" data-action="seller-profile-tab" data-tab="reviews">' + icon('star', 13) + 'Отзывы<span>' + reviews.length + '</span></button>' +
      '</div>' +
      '<div class="seller-tab-pane listings active"><div class="seller-section"><div class="section-title-row"><h2>Объявления продавца</h2><button type="button" class="link-arrow" data-action="seller-all-lots" data-seller="' + esc(sellerId) + '">Все ' + icon('arrowRight', 12) + '</button></div>' + lotsHtml + '</div></div>' +
      '<div class="seller-tab-pane reviews"><div class="seller-section"><div class="section-title-row"><h2>Отзывы</h2><span class="badge badge-gold">' + icon('star', 10) + money(seller.rating) + '</span></div>' + reviewsHtml + '</div></div>' +
      '<div class="seller-profile-foot"><button type="button" class="btn btn-secondary" data-action="seller-all-lots" data-seller="' + esc(sellerId) + '">Все объявления</button><button type="button" class="btn btn-primary" data-action="start-chat" data-seller="' + esc(sellerId) + '">' + icon('message', 14) + 'Написать сообщение</button></div>' +
    '</div>';
    openModal(html, { wide: true });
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
      case 'close-modal':
        closeModal();
        break;
      case 'close-filters':
        document.body.classList.remove('filters-open');
        break;
      case 'toggle-filters':
        document.body.classList.toggle('filters-open');
        break;
      case 'open-profile-settings':
        openProfileEditModal();
        break;
      case 'profile-tab':
        state.ui.profileTab = el.getAttribute('data-tab') === 'reviews' ? 'reviews' : 'listings';
        bumpAnim();
        saveState();
        render();
        break;
      case 'lot-filter':
        state.ui.lotFilter = el.getAttribute('data-filter') || 'all';
        bumpAnim();
        saveState();
        render();
        break;
      case 'reset-filters':
        state.ui.filters = { wear: 'all', categories: [], scents: [] };
        bumpAnim();
        state.ui.query = '';
        state.ui.page = 1;
        saveState();
        updateHeader();
        render();
        toast('Фильтры сброшены', 'info');
        break;
      case 'filter-wear':
        state.ui.filters.wear = el.getAttribute('data-wear');
        bumpAnim();
        state.ui.page = 1;
        saveState();
        rerenderKeepingFilters();
        break;
      case 'sort':
        state.ui.sort = el.getAttribute('data-sort');
        bumpAnim();
        state.ui.page = 1;
        saveState();
        render();
        break;
      case 'view-mode':
        state.ui.view = el.getAttribute('data-view');
        bumpAnim();
        saveState();
        render();
        break;
      case 'catalog-page':
        state.ui.page = Number(el.getAttribute('data-page')) || 1;
        saveState();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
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
      case 'clear-wishlist':
        state.wishlist = [];
        saveState();
        render();
        toast('Избранное очищено', 'info');
        break;
      case 'toggle-wish': {
        var wid = id;
        var idx = state.wishlist.indexOf(wid);
        var added = idx === -1;
        if (added) state.wishlist.push(wid);
        else state.wishlist.splice(idx, 1);
        saveState();
        var favBtn = el;
        favBtn.classList.toggle('active', added);
        favBtn.classList.remove('heart-pop');
        void favBtn.offsetWidth;
        favBtn.classList.add('heart-pop');
        var favCard = favBtn.closest('.product-card');
        if (!added && currentRoute.name === 'favorites' && favCard) {
          favCard.classList.add('fav-leave');
          setTimeout(function () { render(); }, 300);
        } else {
          setTimeout(function () { favBtn.classList.remove('heart-pop'); }, 620);
        }
        break;
      }
      case 'add-to-cart':
        addToCart(id);
        break;
      case 'remove-cart':
        removeCartItem(id, el.getAttribute('data-source'));
        break;
      case 'checkout-cart':
        openCheckoutForCart();
        break;
      case 'order-lot':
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
      case 'wear-option':
        $$('#wearOptions .wear-option').forEach(function (b) { b.classList.remove('active'); });
        el.classList.add('active');
        break;
      case 'share-product':
        shareProductModal(id);
        break;
      case 'product-menu':
        productMenuModal(id);
        break;
      case 'report-product':
        closeModal();
        toast('Жалоба отправлена модератору', 'success');
        break;
      case 'open-video':
        videoModal(id);
        break;
      case 'chat-seller':
        if (el.tagName === 'A') e.preventDefault();
        openChatWithSeller(el.getAttribute('data-seller'));
        break;
      case 'start-chat':
        openChatWithSeller(el.getAttribute('data-seller'));
        break;
      case 'new-chat':
        newChatModal();
        break;
      case 'dismiss-anti-leak':
        dismissAntiLeak(id);
        break;
      case 'buy-ppv':
        buyPpvModal(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'confirm-ppv':
        unlockPpv(el.getAttribute('data-chat'), el.getAttribute('data-msg'));
        break;
      case 'chat-search':
        chatSearchModal(id);
        break;
      case 'chat-info':
        sellerInfoModal(id);
        break;
      case 'chat-menu':
        chatMenuModal(id);
        break;
      case 'clear-chat':
        clearChatModal(id);
        break;
      case 'confirm-clear-chat': {
        var chat = chatById(id);
        if (chat) {
          chat.messages = [];
          chat.clearedAt = Date.now();
          chat.updatedAt = Date.now();
          saveState();
        }
        closeModal();
        render();
        updateHeader();
        toast('Переписка очищена', 'info');
        break;
      }
      case 'open-review':
        openReviewModal(id);
        break;
      case 'review-star': {
        reviewDraft.rating = Number(el.getAttribute('data-value')) || 0;
        paintReviewStars(reviewDraft.rating);
        break;
      }
      case 'report-user':
        closeModal();
        toast('Жалоба на продавца отправлена в поддержку', 'success');
        break;
      case 'attach-chat': {
        var chatFileInput = $('#chatFile');
        if (chatFileInput) chatFileInput.click();
        break;
      }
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
      case 'copy-tx':
        copyText('#' + id, 'ID транзакции скопирован');
        break;
      case 'copy-link':
        copyText(el.getAttribute('data-link'), 'Ссылка скопирована');
        break;
      case 'copy-address': {
        var netKey = el.getAttribute('data-net') || state.ui.depositNetwork;
        copyText(WALLET_ADDRESSES[netKey].full, 'Адрес ' + WALLET_ADDRESSES[netKey].label + ' скопирован');
        break;
      }
      case 'deposit-network':
        state.ui.depositNetwork = el.getAttribute('data-net');
        saveState();
        render();
        break;
      case 'check-deposit': {
        if (el.disabled) break;
        el.disabled = true;
        el.innerHTML = '<span class="loader"></span> Проверяем сеть...';
        setTimeout(function () {
          checkDeposit();
        }, 1000);
        break;
      }
      case 'open-withdraw':
        withdrawModal();
        break;
      case 'withdraw-max': {
        var amountInput = document.querySelector('form[data-form="withdraw"] input[name="amount"]');
        if (amountInput) amountInput.value = money(state.balance);
        break;
      }
      case 'tx-detail':
        txDetailModal(id);
        break;
      case 'open-confirm-receipt':
        confirmReceiptModal(id);
        break;
      case 'advance-order':
        advanceOrderDemo(id);
        break;
      case 'open-dispute':
        openDisputeModal(id);
        break;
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
      case 'open-premium':
        openPremiumModal();
        break;
      case 'confirm-premium':
        activatePremium();
        break;
      case 'verify-seller':
        if (isSellBlocked()) retryVerificationModal();
        else navigateTo('#/sell');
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
        toast('Фото профиля удалено', 'info');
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
        state.lots = state.lots.filter(function (l) { return l.id !== id; });
        state.wishlist = state.wishlist.filter(function (w) { return w !== id; });
        state.cart = state.cart.filter(function (c) { return c.lotId !== id; });
        saveState();
        closeModal();
        updateHeader();
        render();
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
          d.messages.push({ from: 'system', text: 'Спор закрыт покупателем. Заказ возвращён в активные сделки.', ts: Date.now() });
          var order = orderById(d.orderId);
          if (order) {
            order.status = order.timeline.pickupAt ? 'pickup' : (order.timeline.shippedAt ? 'shipped' : 'escrow');
          }
          saveState();
        }
        closeModal();
        render();
        toast('Спор закрыт', 'info');
        break;
      }
      case 'open-cart':
        openCartDrawer();
        break;
      case 'auction-bid':
        openAuctionBidModal(id);
        break;
      case 'auction-quick': {
        var bidInput = document.querySelector('form[data-form="auction-bid"] input[name="amount"]');
        if (bidInput) { bidInput.value = el.getAttribute('data-amount'); bidInput.focus(); }
        break;
      }
      case 'auction-checkout':
        openAuctionCheckout(id, el.getAttribute('data-mode') || 'win');
        break;
      case 'seller-profile-tab': {
        var profileModal = el.closest('.seller-profile-modal');
        if (profileModal) {
          var tabName = el.getAttribute('data-tab') === 'reviews' ? 'reviews' : 'listings';
          Array.prototype.forEach.call(profileModal.querySelectorAll('.seller-profile-tab'), function (b) {
            b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
          });
          Array.prototype.forEach.call(profileModal.querySelectorAll('.seller-tab-pane'), function (pane) {
            pane.classList.toggle('active', pane.classList.contains(tabName));
          });
        }
        break;
      }
      case 'seller-profile':
        openSellerProfile(el.getAttribute('data-seller') || id);
        break;
      case 'seller-open-lot':
        openSellerLot(id);
        break;
      case 'seller-all-lots':
        showSellerLots(el.getAttribute('data-seller'));
        break;
      case 'retry-verification':
        retryVerificationModal();
        break;
      case 'open-support-chat':
        openSupportChat();
        break;
      case 'support-reply':
        setSupportReply(id);
        break;
      case 'support-cancel-reply':
        supportReplyTo = null;
        refreshSupportChat();
        break;
      case 'support-react':
        toggleSupportReaction(id, el.getAttribute('data-emoji'));
        break;
      case 'support-copy': {
        var supMsg = (state.supportChat.messages || []).filter(function (m) { return m.id === id; })[0];
        if (supMsg) copyText(supMsg.text, 'Сообщение скопировано');
        break;
      }
      default:
        handled = false;
    }

    if (handled && action === 'chat-seller') {
      e.preventDefault();
    }
  }

  document.addEventListener('click', function (e) {
    handleActionClick(e);
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-modal-backdrop')) {
      closeModal();
    }
  });

  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.closest && (t.closest('.chat-item') || t.closest('.ppv-card'))) e.preventDefault();
  });

  document.addEventListener('contextmenu', function (e) {
    if (e.target && e.target.closest && e.target.closest('.ppv-card')) {
      e.preventDefault();
      toast('Копирование и сохранение пруфа недоступны', 'info');
    }
  });

  document.addEventListener('copy', function (e) {
    var sel = window.getSelection && window.getSelection();
    var node = sel && sel.anchorNode;
    var el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (el && el.closest && el.closest('.ppv-card')) {
      e.preventDefault();
      toast('Копирование пруфа запрещено', 'info');
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    var type = form.getAttribute('data-form');
    var id = form.getAttribute('data-id');

    if (type === 'checkout') {
      createOrderFromCheckout();
    } else if (type === 'confirm-receipt') {
      completeOrder(id);
    } else if (type === 'open-dispute') {
      var reason = form.reason.value;
      var description = String(form.description.value || '').trim();
      var err = $('#disputeError');
      if (description.length < 15) {
        if (err) { err.textContent = 'Опишите проблему подробнее (минимум 15 символов)'; err.classList.add('show'); }
        return;
      }
      var order = orderById(id);
      if (!order) return;
      var now = Date.now();
      var dispute = {
        id: 'dsp-' + now.toString(36),
        orderId: order.id,
        reason: reason,
        description: description,
        status: 'open',
        createdAt: now,
        messages: [
          { from: 'me', text: description, ts: now },
          { from: 'arbiter', text: 'Здравствуйте! Принял обращение по заказу #' + order.id + '. Проверяю детали и связываюсь с продавцом. Пожалуйста, оставайтесь на связи.', ts: now + 60000 }
        ]
      };
      state.disputes.unshift(dispute);
      order.status = 'dispute';
      saveState();
      closeModal();
      updateHeader();
      navigateTo('#/disputes/' + dispute.id);
      render();
      toast('Спор открыт. Арбитр ответит в течение 24 часов', 'success');
    } else if (type === 'withdraw') {
      submitWithdraw(form);
    } else if (type === 'chat') {
      var input = form.querySelector('input[name="message"]');
      if (input && input.value.trim()) {
        sendChatMessage(id, input.value);
      }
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
        d.messages.push({ from: 'arbiter', text: 'Спасибо, передал информацию арбитру. Решение будет принято в течение 24 часов.', ts: Date.now() });
        saveState();
        if (currentRoute.name === 'dispute' && currentRoute.id === id) render();
      }, 1800);
    } else if (type === 'review') {
      submitReview(id, form);
    } else if (type === 'support') {
      var subject = form.subject.value;
      var text = String(form.message.value || '').trim();
      if (!text) return;
      state.tickets.unshift({ id: uid('ticket'), subject: subject, message: text, createdAt: Date.now(), status: 'open' });
      saveState();
      render();
      toast('Обращение №' + state.tickets[0].id.slice(-5).toUpperCase() + ' создано', 'success');
    } else if (type === 'profile-edit') {
      var editNickname = String(form.nickname.value || '').trim();
      if (!editNickname) { toast('Никнейм не может быть пустым', 'error'); return; }
      state.user.nickname = editNickname;
      state.user.bio = String(form.bio.value || '').trim();
      state.user.responseTime = form.responseTime.value || '1–2 часа';
      var editDelivery = { '5post': false, yandex: false, cdek: false, ozon: false };
      Array.prototype.forEach.call(form.querySelectorAll('input[name="delivery"]:checked'), function (cb) {
        editDelivery[cb.value] = true;
      });
      state.user.delivery = editDelivery;
      saveState();
      updateHeader();
      closeModal();
      render();
      toast('Профиль обновлён', 'success');
    } else if (type === 'settings') {
      var nickname = String(form.nickname.value || '').trim();
      if (!nickname) { toast('Никнейм не может быть пустым', 'error'); return; }
      state.user.nickname = nickname;
      state.settings.notifyMessages = form.notifyMessages.checked;
      state.settings.notifyOrders = form.notifyOrders.checked;
      state.settings.hideOnline = form.hideOnline.checked;
      state.settings.twoFactor = form.twoFactor.checked;
      state.settings.ageConfirmed = true;
      saveState();
      updateHeader();
      render();
      toast('Настройки сохранены', 'success');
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

  document.addEventListener('input', function (e) {
    var t = e.target;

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

    if (t.matches && (t.matches('[data-preview-title]') || t.matches('[data-preview-price]') || t.matches('select[name="category"]'))) {
      updateSellPreview();
      return;
    }

    if (t.id === 'supportInput') {
      t.style.height = 'auto';
      t.style.height = Math.min(t.scrollHeight, 120) + 'px';
      return;
    }

    if (t.id === 'chatSearch') {
      state.ui.chatQuery = t.value;
      var q = t.value.trim().toLowerCase();
      $$('.chat-item').forEach(function (item) {
        item.classList.toggle('hidden', !!q && item.textContent.toLowerCase().indexOf(q) === -1);
      });
      return;
    }

    if (t.id === 'inChatSearch' && chatSearchChatId) {
      var chat = chatById(chatSearchChatId);
      var results = $('#inChatResults');
      if (chat && results) results.innerHTML = chatSearchResultsHtml(chat, t.value);
      return;
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;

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

    if (t.matches('[data-option]')) {
      updateProductTotals();
      return;
    }

    if (t.getAttribute('data-field') === 'txFilter') {
      state.ui.txFilter = t.value;
      saveState();
      render();
      return;
    }

    if (t.id === 'settingsAvatarFile' && t.files && t.files[0]) {
      compressImage(t.files[0], 320, 320, 0.85, function (data) {
        if (!data) { toast('Не удалось загрузить изображение', 'error'); return; }
        state.user.avatar = data;
        saveState();
        updateHeader();
        var av = $('#settingsAvatar');
        if (av) av.innerHTML = '<img src="' + esc(data) + '" alt="">';
        toast('Фото профиля обновлено', 'success');
      });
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

    if (t.id === 'chatFile' && t.files && t.files[0] && currentRoute.name === 'messages') {
      var chatId = currentRoute.id;
      var chat = chatById(chatId);
      if (!chat) return;
      compressImage(t.files[0], 900, 900, 0.8, function (data) {
        if (!data) { toast('Не удалось загрузить фото', 'error'); return; }
        var imgTs = nextChatTs(chat);
        chat.messages.push({ type: 'image', from: 'me', image: data, ts: imgTs });
        chat.updatedAt = imgTs;
        saveState();
        render();
        scheduleSellerReply(chatId, 'фото');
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
          label.innerHTML = '<input type="file" id="passportFile" accept="image/jpeg,image/png,image/webp"><img src="' + esc(data) + '" alt="Фото паспорта"><span class="passport-replace">Заменить фото</span>';
        }
        var verr = $('#verifyError');
        if (verr) verr.classList.remove('show');
        toast('Фото паспорта загружено', 'success');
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

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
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
    var balanceBtn = $('#balanceButton');
    if (balanceBtn) balanceBtn.addEventListener('click', function () { navigateTo('#/wallet'); });
    var avatarBtn = $('#avatarButton');
    if (avatarBtn) avatarBtn.addEventListener('click', function () { navigateTo('#/profile'); });
    var cartBtn = $('#cartButton');
    if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);
    var supportFab = $('#supportFab');
    if (supportFab) supportFab.addEventListener('click', openSupportChat);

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
      function doRender() { render(); window.scrollTo(0, 0); }
      if (document.startViewTransition) {
        try { document.startViewTransition(doRender); } catch (e) { doRender(); }
      } else {
        doRender();
      }
    });
  }

  function init() {
    if (!location.hash) {
      try { history.replaceState(null, '', '#/catalog'); } catch (e) { location.hash = '#/catalog'; }
    }
    bindEvents();
    render();
    startCountdownTicker();
    maybeShowReviewPrompt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
