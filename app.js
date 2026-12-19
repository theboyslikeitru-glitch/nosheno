(function () {
  'use strict';

  var STORAGE_KEY = 'nosheno_market_state_v5';
  var AVATAR_COLORS = [
    '#FF3985', '#9333EA', '#2563EB', '#059669',
    '#D97706', '#DB2777', '#7C3AED', '#0D9488',
    '#EA580C', '#E11D48', '#4F46E5', '#0284C7'
  ];

  var CATEGORY_LABELS = {
    lingerie: 'Нижнее бельё',
    socks: 'Носки и чулки',
    shoes: 'Обувь и стельки',
    sport: 'Спорт и фитнес',
    custom: 'Кастомные заказы'
  };

  var SCENT_LABELS = {
    natural: 'Натуральный',
    sport: 'После тренировки',
    perfume: 'С парфюмом',
    intense: 'Интенсивная носка'
  };

  var WEAR_LABELS = {
    '1-2': '1–2 дня',
    '3-4': '3–4 дня',
    '5+': '5+ дней'
  };

  var WALLET_ADDRESSES = {
    TON: 'UQDr8xK4mN9pL2vW7qZ1xY5cB3nM8kP4rT6sV9wX2yJ7hQ1aE',
    TRC20: 'TR9xK4mN9pL2vW7qZ1xY5cB3nM8kP4rT6sV'
  };

  var DLP_REGEX = /(?:\+7|8)[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}|@[\w\d_]{4,}|(?:t\.me|telegram|телеграм|телега|тг|whatsapp|ватсап|vk\.com|инста)|https?:\/\/[^\s]+/i;

  var ICON_CART = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
  var ICON_HEART = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  var ICON_SHIELD = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>';
  var ICON_STAR = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  var ICON_LOCK = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  var ICON_CLOCK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  var ICON_TRASH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
  var ICON_SEARCH = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
  var ICON_PACKAGE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>';
  var ICON_MSG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

  function makeLotSvg(category, accent, bg1, bg2, isPpv) {
    var motif = '';
    if (isPpv) {
      motif =
        '<circle cx="200" cy="135" r="56" fill="' + accent + '" fill-opacity="0.18" stroke="' + accent + '" stroke-width="2.5"/>' +
        '<path d="M168 152 C175 118, 225 118, 232 152" fill="none" stroke="#F5F3F6" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="200" cy="112" r="16" fill="none" stroke="#F5F3F6" stroke-width="2.5"/>' +
        '<rect x="130" y="205" width="140" height="28" rx="14" fill="' + accent + '" fill-opacity="0.25" stroke="' + accent + '" stroke-width="1.5"/>' +
        '<line x1="154" y1="219" x2="246" y2="219" stroke="#F5F3F6" stroke-width="2" stroke-linecap="round"/>';
    } else if (category === 'lingerie') {
      motif =
        '<path d="M120 96 C135 128, 172 136, 200 118 C228 136, 265 128, 280 96 L262 84 C244 104, 218 106, 200 94 C182 106, 156 104, 138 84 Z" fill="' + accent + '" fill-opacity="0.24" stroke="' + accent + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M148 88 L148 64 M252 88 L252 64" stroke="#F1A2C0" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M132 162 L268 162 C254 196, 224 222, 200 236 C176 222, 146 196, 132 162 Z" fill="' + accent + '" fill-opacity="0.2" stroke="#F5F3F6" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M156 172 C176 184, 224 184, 244 172" fill="none" stroke="' + accent + '" stroke-width="2" stroke-dasharray="4 4"/>';
    } else if (category === 'socks') {
      motif =
        '<path d="M155 68 L185 68 L185 168 L224 194 C234 202, 232 218, 218 222 L166 206 C158 202, 155 194, 155 184 Z" fill="' + accent + '" fill-opacity="0.24" stroke="' + accent + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<line x1="157" y1="86" x2="183" y2="86" stroke="#F5F3F6" stroke-width="2.4"/>' +
        '<line x1="157" y1="96" x2="183" y2="96" stroke="' + accent + '" stroke-width="2.4"/>' +
        '<path d="M210 80 L238 80 L238 164 L268 186 C276 194, 274 208, 262 212 L218 198 C212 194, 210 186, 210 178 Z" fill="#F5F3F6" fill-opacity="0.1" stroke="#F5F3F6" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<line x1="212" y1="98" x2="236" y2="98" stroke="' + accent + '" stroke-width="2.2"/>';
    } else if (category === 'shoes') {
      motif =
        '<path d="M106 192 L134 114 L158 122 C176 158, 206 176, 272 182 C288 184, 294 198, 286 206 L178 206 L154 166 L142 206 L128 206 L134 152 L116 198 Z" fill="' + accent + '" fill-opacity="0.24" stroke="' + accent + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M142 130 C166 164, 204 184, 272 190" fill="none" stroke="#F5F3F6" stroke-width="2" stroke-linecap="round"/>' +
        '<ellipse cx="200" cy="222" rx="95" ry="10" fill="' + accent + '" fill-opacity="0.18"/>';
    } else if (category === 'sport') {
      motif =
        '<path d="M144 76 L168 76 L178 102 L222 102 L232 76 L256 76 L248 148 L152 148 Z" fill="' + accent + '" fill-opacity="0.25" stroke="' + accent + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="152" y="134" width="96" height="14" fill="#F5F3F6" fill-opacity="0.18" stroke="#F5F3F6" stroke-width="1.8"/>' +
        '<path d="M152 162 L248 162 L258 232 L214 232 L200 188 L186 232 L142 232 Z" fill="' + accent + '" fill-opacity="0.16" stroke="#F5F3F6" stroke-width="2.2" stroke-linejoin="round"/>';
    } else {
      motif =
        '<rect x="136" y="106" width="128" height="106" rx="14" fill="' + accent + '" fill-opacity="0.2" stroke="' + accent + '" stroke-width="2.5"/>' +
        '<path d="M126 106 L274 106 L274 130 L126 130 Z" fill="' + accent + '" fill-opacity="0.34" stroke="#F5F3F6" stroke-width="2"/>' +
        '<line x1="200" y1="106" x2="200" y2="212" stroke="#F5F3F6" stroke-width="2.2"/>' +
        '<path d="M200 106 C182 82, 156 84, 166 104 C174 108, 192 108, 200 106 Z" fill="none" stroke="#F5F3F6" stroke-width="2.2"/>' +
        '<path d="M200 106 C218 82, 244 84, 234 104 C226 108, 208 108, 200 106 Z" fill="none" stroke="#F5F3F6" stroke-width="2.2"/>';
    }

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">' +
        '<defs>' +
          '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="' + bg1 + '"/>' +
            '<stop offset="100%" stop-color="' + bg2 + '"/>' +
          '</linearGradient>' +
          '<radialGradient id="glow" cx="50%" cy="48%" r="52%">' +
            '<stop offset="0%" stop-color="' + accent + '" stop-opacity="0.36"/>' +
            '<stop offset="100%" stop-color="' + accent + '" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="400" height="300" fill="url(#g)"/>' +
        '<circle cx="200" cy="145" r="135" fill="url(#glow)"/>' +
        '<g opacity="0.16" stroke="#F5F3F6" stroke-width="1">' +
          '<line x1="0" y1="60" x2="400" y2="60"/>' +
          '<line x1="0" y1="120" x2="400" y2="120"/>' +
          '<line x1="0" y1="180" x2="400" y2="180"/>' +
          '<line x1="0" y1="240" x2="400" y2="240"/>' +
          '<line x1="100" y1="0" x2="100" y2="300"/>' +
          '<line x1="200" y1="0" x2="200" y2="300"/>' +
          '<line x1="300" y1="0" x2="300" y2="300"/>' +
        '</g>' +
        motif +
      '</svg>';

    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function makeQrSvg(text) {
    var seed = 0;
    for (var i = 0; i < text.length; i++) {
      seed = (seed * 31 + text.charCodeAt(i)) % 999983;
    }
    var size = 21;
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
          if (lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4)) {
            draw = true;
          }
        } else {
          seed = (seed * 1103515245 + 12345) % 2147483647;
          draw = (seed % 100) < 48;
        }
        if (draw) {
          rects += '<rect x="' + (x * 6 + 6) + '" y="' + (y * 6 + 6) + '" width="5.5" height="5.5" fill="#0A0A0F"/>';
        }
      }
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 138 138" width="138" height="138"><rect width="138" height="138" fill="#FFFFFF"/>' + rects + '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function createDefaultLots() {
    var now = Date.now();
    return [
      {
        id: 'lot-101',
        title: 'Кружевной комплект чёрного шёлка (3 дня носки)',
        category: 'lingerie',
        wear: '3-4',
        scent: 'perfume',
        price: 45,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Mila_Velvet',
        sellerColor: '#DB2777',
        rating: 4.9,
        dealsCount: 38,
        verified: true,
        ppvPrice: 12,
        ppvUnlocked: false,
        views: 420,
        createdAt: now - 3600000 * 5,
        image: makeLotSvg('lingerie', '#FF3985', '#1B1122', '#2E1128', false),
        ppvImage: makeLotSvg('lingerie', '#FF3985', '#2A1024', '#160B18', true),
        desc: 'Плотный шёлк с кружевной отделкой, 3 дня повседневной носки в офисе и вечером. Финальный шлейф парфюма Tom Ford Lost Cherry. Двойной вакуумный пакет сразу после снятия.',
        isOwner: false
      },
      {
        id: 'lot-102',
        title: 'Хлопковые белые носочки Nike после 4 тренировок в зале',
        category: 'sport',
        wear: '3-4',
        scent: 'sport',
        price: 28,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Kira_Fit',
        sellerColor: '#9333EA',
        rating: 5.0,
        dealsCount: 64,
        verified: true,
        ppvPrice: 9,
        ppvUnlocked: false,
        views: 615,
        createdAt: now - 3600000 * 9,
        image: makeLotSvg('sport', '#A855F7', '#141226', '#211538', false),
        ppvImage: makeLotSvg('sport', '#A855F7', '#23133A', '#130D21', true),
        desc: 'Интенсивное кардио и силовые в кроссовках на протяжении 4 дней. Чёткие следы носки, очень насыщенный спортивный аромат. Отправка в день оплаты.',
        isOwner: false
      },
      {
        id: 'lot-103',
        title: 'Сетчатые чулки под пояс + фотосет на себе',
        category: 'socks',
        wear: '1-2',
        scent: 'natural',
        price: 36,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Alisa_Nuit',
        sellerColor: '#2563EB',
        rating: 4.8,
        dealsCount: 27,
        verified: true,
        ppvPrice: 14,
        ppvUnlocked: false,
        views: 280,
        createdAt: now - 3600000 * 14,
        image: makeLotSvg('socks', '#3B82F6', '#0F172A', '#1E1B3A', false),
        ppvImage: makeLotSvg('socks', '#3B82F6', '#162040', '#0D1124', true),
        desc: 'Тонкие чулки с силиконовой резинкой, носила 2 вечера на свидание и дома. Натуральный аромат без посторонней химии.',
        isOwner: false
      },
      {
        id: 'lot-104',
        title: 'Лаковые туфли-лодочки на шпильке 11 см (сезон в офисе)',
        category: 'shoes',
        wear: '5+',
        scent: 'intense',
        price: 85,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Eva_Dominique',
        sellerColor: '#E11D48',
        rating: 4.95,
        dealsCount: 51,
        verified: true,
        ppvPrice: 15,
        ppvUnlocked: false,
        views: 740,
        createdAt: now - 3600000 * 20,
        image: makeLotSvg('shoes', '#F43F5E', '#230F1B', '#331222', false),
        ppvImage: makeLotSvg('shoes', '#F43F5E', '#2B101E', '#170B13', true),
        desc: '37 размер, натуральная кожа внутри. Носила на босую ногу и тонкие колготки весь сезон. Явный отпечаток пальцев на стельке.',
        isOwner: false
      },
      {
        id: 'lot-105',
        title: 'Атласные стринги цвета шампань (5 дней носки)',
        category: 'lingerie',
        wear: '5+',
        scent: 'intense',
        price: 58,
        isAuction: true,
        blitzPrice: 95,
        auctionEndsAt: now + 3600000 * 4 + 1420000,
        currentBid: 58,
        highestBidder: 'Anon_774',
        seller: 'Diana_Silk',
        sellerColor: '#D97706',
        rating: 4.9,
        dealsCount: 44,
        verified: true,
        ppvPrice: 10,
        ppvUnlocked: false,
        views: 890,
        createdAt: now - 3600000 * 2,
        image: makeLotSvg('lingerie', '#F59E0B', '#231A10', '#2E1E12', false),
        ppvImage: makeLotSvg('lingerie', '#F59E0B', '#2B1E10', '#18110B', true),
        desc: 'Редкий лот с максимальной интенсивностью. Пять суток носки с лёгкими пробежками. Герметичная упаковка сразу после торгов.',
        isOwner: false
      },
      {
        id: 'lot-106',
        title: 'Спортивный топ и легинсы после стретчинга (2 дня)',
        category: 'sport',
        wear: '1-2',
        scent: 'sport',
        price: 62,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Kira_Fit',
        sellerColor: '#9333EA',
        rating: 5.0,
        dealsCount: 64,
        verified: true,
        ppvPrice: 11,
        ppvUnlocked: false,
        views: 310,
        createdAt: now - 3600000 * 28,
        image: makeLotSvg('sport', '#10B981', '#0E1F1D', '#122926', false),
        ppvImage: makeLotSvg('sport', '#10B981', '#102925', '#0B1715', true),
        desc: 'Бесшовный комплект, носила без белья на занятия пилатесом и растяжкой. Запакован в двойной зип-лок.',
        isOwner: false
      },
      {
        id: 'lot-107',
        title: 'Аукцион: кастомные гольфы с запиской от руки (3 дня)',
        category: 'socks',
        wear: '3-4',
        scent: 'natural',
        price: 34,
        isAuction: true,
        blitzPrice: 60,
        auctionEndsAt: now + 3600000 * 1 + 900000,
        currentBid: 34,
        highestBidder: 'CryptoSub',
        seller: 'Mila_Velvet',
        sellerColor: '#DB2777',
        rating: 4.9,
        dealsCount: 38,
        verified: true,
        ppvPrice: 8,
        ppvUnlocked: false,
        views: 530,
        createdAt: now - 3600000 * 6,
        image: makeLotSvg('socks', '#EC4899', '#241122', '#1B1026', false),
        ppvImage: makeLotSvg('socks', '#EC4899', '#291326', '#160B18', true),
        desc: 'Мягкие гольфы выше колена. Вложу рукописную записку с твоим ником и поцелуем помадой.',
        isOwner: false
      },
      {
        id: 'lot-108',
        title: 'Кожаные стельки из повседневных кед (7 дней носки)',
        category: 'shoes',
        wear: '5+',
        scent: 'intense',
        price: 40,
        isAuction: true,
        blitzPrice: 70,
        auctionEndsAt: now + 3600000 * 11,
        currentBid: 40,
        highestBidder: '',
        seller: 'Sonia_Red',
        sellerColor: '#0D9488',
        rating: 4.75,
        dealsCount: 19,
        verified: false,
        ppvPrice: 0,
        ppvUnlocked: false,
        views: 260,
        createdAt: now - 3600000 * 34,
        image: makeLotSvg('shoes', '#14B8A6', '#0E1F24', '#132B2E', false),
        ppvImage: '',
        desc: 'Вынуты из любимых кед после недели активных прогулок по городу на босую ногу. Сильный выраженный аромат.',
        isOwner: false
      },
      {
        id: 'lot-109',
        title: 'Индивидуальный пошив и носка белья по твоим условиям',
        category: 'custom',
        wear: '3-4',
        scent: 'natural',
        price: 75,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Eva_Dominique',
        sellerColor: '#E11D48',
        rating: 4.95,
        dealsCount: 51,
        verified: true,
        ppvPrice: 15,
        ppvUnlocked: false,
        views: 495,
        createdAt: now - 3600000 * 18,
        image: makeLotSvg('custom', '#C084FC', '#1E142D', '#2A1638', false),
        ppvImage: makeLotSvg('custom', '#C084FC', '#261838', '#140D21', true),
        desc: 'Выбираешь цвет, фасон, количество дней носки и дополнительные активности. Фотоотчёт в момент упаковки.',
        isOwner: false
      },
      {
        id: 'lot-110',
        title: 'Ажурные трусики-танга красного цвета + духи',
        category: 'lingerie',
        wear: '1-2',
        scent: 'perfume',
        price: 39,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Alisa_Nuit',
        sellerColor: '#2563EB',
        rating: 4.8,
        dealsCount: 27,
        verified: true,
        ppvPrice: 10,
        ppvUnlocked: false,
        views: 340,
        createdAt: now - 3600000 * 25,
        image: makeLotSvg('lingerie', '#EF4444', '#261116', '#33121B', false),
        ppvImage: makeLotSvg('lingerie', '#EF4444', '#2E1319', '#190B0E', true),
        desc: 'Идеальное состояние, 2 дня деликатной носки. Капля нишевого парфюма Baccarat Rouge на бирке.',
        isOwner: false
      },
      {
        id: 'lot-111',
        title: 'Беговые кроссовки женские 38 размер (после марафона)',
        category: 'shoes',
        wear: '5+',
        scent: 'sport',
        price: 92,
        isAuction: true,
        blitzPrice: 140,
        auctionEndsAt: now + 3600000 * 2 + 2400000,
        currentBid: 92,
        highestBidder: 'RunnerVIP',
        seller: 'Kira_Fit',
        sellerColor: '#9333EA',
        rating: 5.0,
        dealsCount: 64,
        verified: true,
        ppvPrice: 12,
        ppvUnlocked: false,
        views: 670,
        createdAt: now - 3600000 * 4,
        image: makeLotSvg('shoes', '#FB923C', '#241710', '#301C12', false),
        ppvImage: makeLotSvg('shoes', '#FB923C', '#2C1B12', '#170E0A', true),
        desc: 'Более 120 км пробега. В комплекте идут оригинальные носки с финальной тренировки.',
        isOwner: false
      },
      {
        id: 'lot-112',
        title: 'Шёлковая ночная сорочка после 4 ночей сна',
        category: 'lingerie',
        wear: '3-4',
        scent: 'natural',
        price: 68,
        isAuction: false,
        blitzPrice: 0,
        auctionEndsAt: 0,
        currentBid: 0,
        highestBidder: '',
        seller: 'Diana_Silk',
        sellerColor: '#D97706',
        rating: 4.9,
        dealsCount: 44,
        verified: true,
        ppvPrice: 14,
        ppvUnlocked: false,
        views: 380,
        createdAt: now - 3600000 * 30,
        image: makeLotSvg('lingerie', '#8B5CF6', '#19142B', '#241B3E', false),
        ppvImage: makeLotSvg('lingerie', '#8B5CF6', '#211938', '#120E21', true),
        desc: 'Нежный натуральный шёлк, впитал тепло и естественный аромат кожи за 4 ночи.',
        isOwner: false
      }
    ];
  }

  function createDefaultDeals() {
    var now = Date.now();
    return [
      {
        id: 'ESC-9042',
        lotId: 'lot-102',
        title: 'Хлопковые белые носочки Nike после 4 тренировок',
        seller: 'Kira_Fit',
        amount: 28,
        delivery: '5Post (Постамат Пятёрочка)',
        tracking: '5P-88412093-RU',
        status: 'shipped',
        createdAt: now - 86400000 * 2,
        image: makeLotSvg('sport', '#A855F7', '#141226', '#211538', false),
        disputeReason: ''
      },
      {
        id: 'ESC-8915',
        lotId: 'lot-101',
        title: 'Кружевной комплект чёрного шёлка (3 дня носки)',
        seller: 'Mila_Velvet',
        amount: 45,
        delivery: 'Яндекс Маркет (ПВЗ аноним)',
        tracking: 'YM-33910421',
        status: 'completed',
        createdAt: now - 86400000 * 7,
        image: makeLotSvg('lingerie', '#FF3985', '#1B1122', '#2E1128', false),
        disputeReason: ''
      }
    ];
  }

  function createDefaultMessages() {
    return [
      {
        id: 'm-1',
        sender: 'Mila_Velvet',
        text: 'Привет! Посылку запаковала в двойной вакуум, могу сегодня отнести в постамат 5Post.',
        outgoing: false,
        time: '14:18'
      },
      {
        id: 'm-2',
        sender: 'Вы',
        text: 'Отлично, спасибо! Буду ждать трек-номер в сделке.',
        outgoing: true,
        time: '14:22'
      }
    ];
  }

  function createDefaultState() {
    var randomColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    return {
      user: {
        nickname: 'Velvet_Buyer',
        avatarImage: '',
        avatarColor: randomColor,
        balance: 250,
        isVip: false,
        isSellerVerified: false
      },
      lots: createDefaultLots(),
      wishlist: ['lot-101', 'lot-105'],
      cart: [],
      deals: createDefaultDeals(),
      transactions: [
        {
          id: 'tx-1',
          title: 'Пополнение USDT (TON)',
          amount: 323,
          date: '02.12.2026'
        },
        {
          id: 'tx-2',
          title: 'Escrow заморозка: ESC-8915',
          amount: -45,
          date: '04.12.2026'
        },
        {
          id: 'tx-3',
          title: 'Escrow заморозка: ESC-9042',
          amount: -28,
          date: '09.12.2026'
        }
      ],
      messages: createDefaultMessages(),
      myBids: ['lot-105']
    };
  }

  function sanitizeImageUrl(url, category, isPpv) {
    if (!url || url.indexOf('unsplash.com') !== -1) {
      return makeLotSvg(category || 'lingerie', '#FF3985', '#1B1122', '#2E1128', !!isPpv);
    }
    return url;
  }

  function loadState() {
    var fallback = createDefaultState();
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return fallback;
      }
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return fallback;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') {
        return fallback;
      }
      if (!parsed.user || typeof parsed.user !== 'object') {
        parsed.user = fallback.user;
      }
      if (!parsed.user.nickname) {
        parsed.user.nickname = fallback.user.nickname;
      }
      if (!parsed.user.avatarColor) {
        parsed.user.avatarColor = fallback.user.avatarColor;
      }
      if (typeof parsed.user.balance !== 'number' || isNaN(parsed.user.balance)) {
        parsed.user.balance = fallback.user.balance;
      }
      if (!Array.isArray(parsed.lots) || parsed.lots.length === 0) {
        parsed.lots = fallback.lots;
      } else {
        for (var i = 0; i < parsed.lots.length; i++) {
          var l = parsed.lots[i];
          l.image = sanitizeImageUrl(l.image, l.category, false);
          if (l.ppvImage) {
            l.ppvImage = sanitizeImageUrl(l.ppvImage, l.category, true);
          }
        }
      }
      if (!Array.isArray(parsed.wishlist)) {
        parsed.wishlist = [];
      }
      if (!Array.isArray(parsed.cart)) {
        parsed.cart = [];
      }
      if (!Array.isArray(parsed.deals)) {
        parsed.deals = fallback.deals;
      } else {
        for (var d = 0; d < parsed.deals.length; d++) {
          parsed.deals[d].image = sanitizeImageUrl(parsed.deals[d].image, 'custom', false);
        }
      }
      if (!Array.isArray(parsed.transactions)) {
        parsed.transactions = fallback.transactions;
      }
      if (!Array.isArray(parsed.messages)) {
        parsed.messages = fallback.messages;
      }
      if (!Array.isArray(parsed.myBids)) {
        parsed.myBids = [];
      }
      return parsed;
    } catch (e) {
      return fallback;
    }
  }

  var state = loadState();
  var ui = {
    activeSection: 'catalog',
    searchQuery: '',
    wearFilter: 'all',
    catFilters: [],
    scentFilters: [],
    sortBy: 'popular',
    viewMode: 'grid',
    page: 1,
    perPage: 12,
    auctionFilter: 'all',
    dealFilter: 'all',
    walletNetwork: 'TON',
    activeLotId: null,
    activeAuctionId: null,
    activeDealId: null,
    customOrderSeller: '',
    createLotFormat: 'fixed',
    createLotPhotoData: '',
    unreadMessages: 1
  };

  function saveState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (e) {
      showToast('Память браузера заполнена, изменения действуют в текущей сессии', 'error');
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatUsdt(num) {
    var val = Number(num) || 0;
    return val.toFixed(val % 1 === 0 ? 0 : 2) + ' USDT';
  }

  function formatTimeLeft(endsAt) {
    var diff = endsAt - Date.now();
    if (diff <= 0) {
      return 'Завершён';
    }
    var totalSec = Math.floor(diff / 1000);
    var hours = Math.floor(totalSec / 3600);
    var mins = Math.floor((totalSec % 3600) / 60);
    var secs = totalSec % 60;
    var hh = hours < 10 ? '0' + hours : String(hours);
    var mm = mins < 10 ? '0' + mins : String(mins);
    var ss = secs < 10 ? '0' + secs : String(secs);
    return hh + ':' + mm + ':' + ss;
  }

  function formatDateShort(ts) {
    var d = new Date(ts);
    var day = d.getDate() < 10 ? '0' + d.getDate() : String(d.getDate());
    var month = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : String(d.getMonth() + 1);
    var year = d.getFullYear();
    return day + '.' + month + '.' + year;
  }

  function showToast(message, type) {
    var container = $('toastContainer');
    if (!container) return;
    var toast = document.createElement('div');
    var cls = type === 'error' ? 'toast-error' : (type === 'success' ? 'toast-success' : 'toast-info');
    toast.className = 'toast ' + cls;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      if (toast && toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3400);
  }

  function openModal(id) {
    var el = $(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    var el = $(id);
    if (!el) return;
    el.classList.remove('open');
    var anyOpen = document.querySelector('.modal-backdrop.open');
    if (!anyOpen) {
      document.body.style.overflow = '';
    }
  }

  function closeAllModals() {
    var modals = document.querySelectorAll('.modal-backdrop.open');
    for (var i = 0; i < modals.length; i++) {
      modals[i].classList.remove('open');
    }
    document.body.style.overflow = '';
  }

  function compressImageFile(file, maxWidth, maxHeight, quality, callback) {
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var w = img.width;
        var h = img.height;
        if (w > maxWidth || h > maxHeight) {
          var ratio = Math.min(maxWidth / w, maxHeight / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        var dataUrl = canvas.toDataURL('image/jpeg', quality);
        callback(dataUrl);
      };
      img.onerror = function () {
        showToast('Не удалось прочитать изображение', 'error');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderHeaderAndUser() {
    var user = state.user;
    var balanceEl = $('headerBalance');
    if (balanceEl) {
      balanceEl.textContent = formatUsdt(user.balance);
    }

    var letter = (user.nickname && user.nickname.trim().length > 0)
      ? user.nickname.trim().charAt(0).toUpperCase()
      : 'N';

    var hImg = $('headerAvatarImg');
    var hFallback = $('headerAvatarFallback');
    var hLetter = $('headerAvatarLetter');
    var hCrown = $('headerVipCrown');

    if (user.avatarImage) {
      if (hImg) {
        hImg.src = user.avatarImage;
        hImg.classList.remove('hidden');
      }
      if (hFallback) {
        hFallback.classList.add('hidden');
      }
    } else {
      if (hImg) {
        hImg.classList.add('hidden');
      }
      if (hFallback) {
        hFallback.classList.remove('hidden');
        hFallback.style.backgroundColor = user.avatarColor || '#FF3985';
      }
      if (hLetter) {
        hLetter.textContent = letter;
      }
    }

    if (hCrown) {
      if (user.isVip) {
        hCrown.classList.remove('hidden');
      } else {
        hCrown.classList.add('hidden');
      }
    }

    var cartBadge = $('cartBadge');
    if (cartBadge) {
      cartBadge.textContent = String(state.cart.length);
      if (state.cart.length > 0) {
        cartBadge.classList.remove('hidden');
      } else {
        cartBadge.classList.add('hidden');
      }
    }

    var activeDealsCount = 0;
    for (var i = 0; i < state.deals.length; i++) {
      if (state.deals[i].status !== 'completed') {
        activeDealsCount++;
      }
    }
    var dealsBadge = $('dealsBadge');
    if (dealsBadge) {
      dealsBadge.textContent = String(activeDealsCount);
      if (activeDealsCount > 0) {
        dealsBadge.classList.remove('hidden');
      } else {
        dealsBadge.classList.add('hidden');
      }
    }

    var msgBadge = $('messagesBadge');
    if (msgBadge) {
      msgBadge.textContent = String(ui.unreadMessages);
      if (ui.unreadMessages > 0) {
        msgBadge.classList.remove('hidden');
      } else {
        msgBadge.classList.add('hidden');
      }
    }

    var auctionCount = 0;
    var now = Date.now();
    for (var j = 0; j < state.lots.length; j++) {
      if (state.lots[j].isAuction && state.lots[j].auctionEndsAt > now) {
        auctionCount++;
      }
    }
    var navAuctionBadge = $('navAuctionCount');
    if (navAuctionBadge) {
      navAuctionBadge.textContent = String(auctionCount);
      if (auctionCount > 0) {
        navAuctionBadge.classList.remove('hidden');
      } else {
        navAuctionBadge.classList.add('hidden');
      }
    }

    var navWishBadge = $('navWishlistCount');
    if (navWishBadge) {
      navWishBadge.textContent = String(state.wishlist.length);
      if (state.wishlist.length > 0) {
        navWishBadge.classList.remove('hidden');
      } else {
        navWishBadge.classList.add('hidden');
      }
    }
  }

  function renderSidebarFilters() {
    var catListEl = $('catCheckList');
    var scentListEl = $('scentCheckList');

    var catCounts = {};
    var scentCounts = {};
    for (var i = 0; i < state.lots.length; i++) {
      var l = state.lots[i];
      catCounts[l.category] = (catCounts[l.category] || 0) + 1;
      scentCounts[l.scent] = (scentCounts[l.scent] || 0) + 1;
    }

    if (catListEl) {
      var catHtml = '';
      var catKeys = Object.keys(CATEGORY_LABELS);
      for (var c = 0; c < catKeys.length; c++) {
        var cKey = catKeys[c];
        var checked = ui.catFilters.indexOf(cKey) !== -1 ? 'checked' : '';
        catHtml += '<label class="check-item">' +
          '<input type="checkbox" class="check-input" data-filter-cat="' + cKey + '" ' + checked + '>' +
          '<span class="check-label">' + escapeHtml(CATEGORY_LABELS[cKey]) + '</span>' +
          '<span class="check-count">' + (catCounts[cKey] || 0) + '</span>' +
          '</label>';
      }
      catListEl.innerHTML = catHtml;
    }

    if (scentListEl) {
      var scentHtml = '';
      var scentKeys = Object.keys(SCENT_LABELS);
      for (var s = 0; s < scentKeys.length; s++) {
        var sKey = scentKeys[s];
        var sChecked = ui.scentFilters.indexOf(sKey) !== -1 ? 'checked' : '';
        scentHtml += '<label class="check-item">' +
          '<input type="checkbox" class="check-input" data-filter-scent="' + sKey + '" ' + sChecked + '>' +
          '<span class="check-label">' + escapeHtml(SCENT_LABELS[sKey]) + '</span>' +
          '<span class="check-count">' + (scentCounts[sKey] || 0) + '</span>' +
          '</label>';
      }
      scentListEl.innerHTML = scentHtml;
    }

    var wearButtons = document.querySelectorAll('#wearPillsGroup .wear-pill');
    for (var w = 0; w < wearButtons.length; w++) {
      var btn = wearButtons[w];
      if (btn.getAttribute('data-wear') === ui.wearFilter) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    }
  }

  function getFilteredCatalogLots() {
    var q = ui.searchQuery.trim().toLowerCase();
    var filtered = [];
    for (var i = 0; i < state.lots.length; i++) {
      var lot = state.lots[i];
      if (ui.wearFilter !== 'all' && lot.wear !== ui.wearFilter) {
        continue;
      }
      if (ui.catFilters.length > 0 && ui.catFilters.indexOf(lot.category) === -1) {
        continue;
      }
      if (ui.scentFilters.length > 0 && ui.scentFilters.indexOf(lot.scent) === -1) {
        continue;
      }
      if (q) {
        var haystack = (lot.title + ' ' + lot.seller + ' ' + lot.desc + ' ' + (CATEGORY_LABELS[lot.category] || '')).toLowerCase();
        if (haystack.indexOf(q) === -1) {
          continue;
        }
      }
      filtered.push(lot);
    }

    filtered.sort(function (a, b) {
      if (ui.sortBy === 'newest') {
        return b.createdAt - a.createdAt;
      }
      if (ui.sortBy === 'price_asc') {
        var pa = a.isAuction ? a.currentBid : a.price;
        var pb = b.isAuction ? b.currentBid : b.price;
        return pa - pb;
      }
      if (ui.sortBy === 'price_desc') {
        var pda = a.isAuction ? a.currentBid : a.price;
        var pdb = b.isAuction ? b.currentBid : b.price;
        return pdb - pda;
      }
      return (b.views + b.rating * 40) - (a.views + a.rating * 40);
    });

    return filtered;
  }

  function buildLotCardHtml(lot, isAuctionView) {
    var isWished = state.wishlist.indexOf(lot.id) !== -1;
    var sellerInitial = lot.seller ? lot.seller.charAt(0).toUpperCase() : 'S';
    var activePrice = lot.isAuction ? lot.currentBid : lot.price;

    var badgesHtml = '';
    if (lot.verified) {
      badgesHtml += '<span class="lot-badge badge-verified">' + ICON_SHIELD + ' Verified</span>';
    }
    if (lot.ppvPrice > 0) {
      badgesHtml += '<span class="lot-badge badge-ppv">' + ICON_LOCK + ' PPV</span>';
    }
    if (lot.isAuction) {
      badgesHtml += '<span class="lot-badge badge-auction">Аукцион</span>';
    }

    var timerBarHtml = '';
    if (lot.isAuction) {
      timerBarHtml = '<div class="auction-timer-bar">' +
        '<span>' + ICON_CLOCK + ' Осталось</span>' +
        '<span data-auction-timer="' + lot.id + '">' + formatTimeLeft(lot.auctionEndsAt) + '</span>' +
        '</div>';
    }

    var bidBlockHtml = '';
    if (lot.isAuction && isAuctionView) {
      bidBlockHtml = '<div class="auction-bid-info">' +
        '<div><div class="auction-bid-label">Текущая ставка</div><div class="auction-current-bid">' + formatUsdt(lot.currentBid) + '</div></div>' +
        (lot.blitzPrice > 0 ? '<div class="auction-blitz-tag">Блиц: ' + formatUsdt(lot.blitzPrice) + '</div>' : '') +
        '</div>';
    }

    var footerActions = '';
    if (lot.isAuction) {
      footerActions = '<button type="button" class="btn-buy" data-action="open-bid" data-lot-id="' + lot.id + '">Ставка</button>' +
        '<button type="button" class="btn-details" data-action="open-lot" data-lot-id="' + lot.id + '">Лот</button>';
    } else {
      footerActions = '<button type="button" class="btn-buy" data-action="add-cart" data-lot-id="' + lot.id + '">' + ICON_CART + ' В корзину</button>' +
        '<button type="button" class="btn-details" data-action="open-lot" data-lot-id="' + lot.id + '">Инфо</button>';
    }

    return '<article class="lot-card" data-lot-card="' + lot.id + '">' +
      '<div class="lot-media-wrap" data-action="open-lot" data-lot-id="' + lot.id + '">' +
        '<img class="lot-img" src="' + lot.image + '" alt="">' +
        '<div class="lot-badges-top">' + badgesHtml + '</div>' +
        '<button type="button" class="lot-wishlist-btn ' + (isWished ? 'active' : '') + '" data-action="toggle-wish" data-lot-id="' + lot.id + '" title="В избранное">' + ICON_HEART + '</button>' +
        timerBarHtml +
      '</div>' +
      '<div class="lot-body">' +
        '<h3 class="lot-title" data-action="open-lot" data-lot-id="' + lot.id + '">' + escapeHtml(lot.title) + '</h3>' +
        '<div class="lot-seller-row">' +
          '<div class="lot-seller-info">' +
            '<span class="seller-mini-fallback" style="background:' + escapeHtml(lot.sellerColor || '#FF3985') + '">' + escapeHtml(sellerInitial) + '</span>' +
            '<span class="seller-name">' + escapeHtml(lot.seller) + '</span>' +
          '</div>' +
          '<span class="seller-rating">' + ICON_STAR + ' ' + Number(lot.rating || 5).toFixed(1) + '</span>' +
        '</div>' +
        '<div class="lot-meta-pills">' +
          '<span class="meta-tag">' + escapeHtml(WEAR_LABELS[lot.wear] || lot.wear) + '</span>' +
          '<span class="meta-tag">' + escapeHtml(SCENT_LABELS[lot.scent] || lot.scent) + '</span>' +
        '</div>' +
        bidBlockHtml +
        '<div class="lot-footer">' +
          '<div class="lot-price-block">' +
            '<span class="lot-price">' + formatUsdt(activePrice) + '</span>' +
            '<span class="lot-currency">' + (lot.isAuction ? 'Текущая цена' : 'Escrow защита') + '</span>' +
          '</div>' +
          '<div class="lot-actions">' + footerActions + '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderCatalog() {
    var grid = $('catalogGrid');
    var totalLabel = $('totalFoundLabel');
    var paginationEl = $('paginationGroup');
    if (!grid) return;

    if (ui.viewMode === 'list') {
      grid.classList.add('list-view');
    } else {
      grid.classList.remove('list-view');
    }

    var filtered = getFilteredCatalogLots();
    if (totalLabel) {
      totalLabel.textContent = 'Найдено: ' + filtered.length;
    }

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state">' +
        '<div class="empty-state-icon">' + ICON_SEARCH + '</div>' +
        '<div class="empty-state-title">По этим параметрам лоты не найдены</div>' +
        '<div class="empty-state-desc">Попробуй сбросить часть фильтров или изменить поисковый запрос.</div>' +
        '<button type="button" class="btn-secondary" data-action="reset-all-filters">Сбросить фильтры</button>' +
        '</div>';
      if (paginationEl) paginationEl.innerHTML = '';
      return;
    }

    var totalPages = Math.ceil(filtered.length / ui.perPage);
    if (ui.page > totalPages) ui.page = totalPages;
    if (ui.page < 1) ui.page = 1;

    var start = (ui.page - 1) * ui.perPage;
    var slice = filtered.slice(start, start + ui.perPage);

    var html = '';
    for (var i = 0; i < slice.length; i++) {
      html += buildLotCardHtml(slice[i], false);
    }
    grid.innerHTML = html;

    if (paginationEl) {
      if (totalPages <= 1) {
        paginationEl.innerHTML = '';
      } else {
        var pagHtml = '';
        for (var p = 1; p <= totalPages; p++) {
          pagHtml += '<button type="button" class="page-btn ' + (p === ui.page ? 'active' : '') + '" data-page="' + p + '">' + p + '</button>';
        }
        paginationEl.innerHTML = pagHtml;
      }
    }
  }

  function renderAuctions() {
    var grid = $('auctionsGrid');
    if (!grid) return;
    var now = Date.now();
    var items = [];

    for (var i = 0; i < state.lots.length; i++) {
      var lot = state.lots[i];
      if (!lot.isAuction) continue;
      if (ui.auctionFilter === 'ending' && (lot.auctionEndsAt - now) > 3600000 * 3) {
        continue;
      }
      if (ui.auctionFilter === 'my_bids' && state.myBids.indexOf(lot.id) === -1) {
        continue;
      }
      items.push(lot);
    }

    if (items.length === 0) {
      grid.innerHTML = '<div class="empty-state">' +
        '<div class="empty-state-icon">' + ICON_CLOCK + '</div>' +
        '<div class="empty-state-title">Активных аукционов в этом фильтре нет</div>' +
        '<div class="empty-state-desc">Создай собственный аукцион или выбери вкладку «Все активные».</div>' +
        '</div>';
      return;
    }

    var html = '';
    for (var j = 0; j < items.length; j++) {
      html += buildLotCardHtml(items[j], true);
    }
    grid.innerHTML = html;
  }

  function renderWishlist() {
    var grid = $('wishlistGrid');
    if (!grid) return;
    var items = [];
    for (var i = 0; i < state.lots.length; i++) {
      if (state.wishlist.indexOf(state.lots[i].id) !== -1) {
        items.push(state.lots[i]);
      }
    }

    if (items.length === 0) {
      grid.innerHTML = '<div class="empty-state">' +
        '<div class="empty-state-icon">' + ICON_HEART + '</div>' +
        '<div class="empty-state-title">Список избранного пока пуст</div>' +
        '<div class="empty-state-desc">Нажимай на сердечко на карточках в каталоге, чтобы сохранять понравившиеся лоты.</div>' +
        '<button type="button" class="btn-primary" data-nav-section="catalog">Перейти в каталог</button>' +
        '</div>';
      return;
    }

    var html = '';
    for (var j = 0; j < items.length; j++) {
      html += buildLotCardHtml(items[j], items[j].isAuction);
    }
    grid.innerHTML = html;
  }

  function renderDeals() {
    var statsBar = $('dealsStatsBar');
    var listEl = $('dealsListContainer');
    if (!listEl) return;

    var frozenSum = 0;
    var activeCnt = 0;
    var completedCnt = 0;

    for (var i = 0; i < state.deals.length; i++) {
      var d = state.deals[i];
      if (d.status === 'escrow' || d.status === 'shipped') {
        frozenSum += d.amount;
        activeCnt++;
      } else if (d.status === 'completed') {
        completedCnt++;
      } else if (d.status === 'dispute') {
        frozenSum += d.amount;
      }
    }

    if (statsBar) {
      statsBar.innerHTML =
        '<div class="deal-stat-card"><div class="deal-stat-label">Всего сделок</div><div class="deal-stat-value">' + state.deals.length + '</div></div>' +
        '<div class="deal-stat-card"><div class="deal-stat-label">В работе</div><div class="deal-stat-value">' + activeCnt + '</div></div>' +
        '<div class="deal-stat-card"><div class="deal-stat-label">Заморожено в Escrow</div><div class="deal-stat-value" style="color:var(--status-gold)">' + formatUsdt(frozenSum) + '</div></div>' +
        '<div class="deal-stat-card"><div class="deal-stat-label">Завершено успешно</div><div class="deal-stat-value" style="color:var(--status-green)">' + completedCnt + '</div></div>';
    }

    var filtered = [];
    for (var j = 0; j < state.deals.length; j++) {
      var deal = state.deals[j];
      if (ui.dealFilter === 'active' && deal.status !== 'escrow' && deal.status !== 'shipped') continue;
      if (ui.dealFilter === 'completed' && deal.status !== 'completed') continue;
      if (ui.dealFilter === 'dispute' && deal.status !== 'dispute') continue;
      filtered.push(deal);
    }

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="empty-state">' +
        '<div class="empty-state-icon">' + ICON_PACKAGE + '</div>' +
        '<div class="empty-state-title">В этой категории сделок нет</div>' +
        '<div class="empty-state-desc">Все покупки из корзины и выигрыши на аукционах автоматически защищены Escrow-гарантом и появляются здесь.</div>' +
        '</div>';
      return;
    }

    var html = '';
    for (var k = 0; k < filtered.length; k++) {
      var item = filtered[k];
      var statusCls = 'status-escrow';
      var statusText = 'Средства в Escrow';
      if (item.status === 'shipped') {
        statusCls = 'status-shipped';
        statusText = 'В пути: ' + escapeHtml(item.tracking);
      } else if (item.status === 'completed') {
        statusCls = 'status-completed';
        statusText = 'Завершена (выплата продавцу)';
      } else if (item.status === 'dispute') {
        statusCls = 'status-dispute';
        statusText = 'Открыт арбитраж';
      }

      var actionsHtml = '<button type="button" class="btn-secondary" data-action="open-chat">' + ICON_MSG + ' Чат</button>';
      if (item.status === 'escrow' || item.status === 'shipped') {
        actionsHtml += '<button type="button" class="btn-danger-outline" data-action="open-dispute" data-deal-id="' + item.id + '">Спор</button>';
        actionsHtml += '<button type="button" class="btn-primary" data-action="open-deal-modal" data-deal-id="' + item.id + '">Управление / Подтвердить</button>';
      } else {
        actionsHtml += '<button type="button" class="btn-details" data-action="open-deal-modal" data-deal-id="' + item.id + '">Детали</button>';
      }

      html += '<div class="deal-card">' +
        '<div class="deal-card-header">' +
          '<div class="deal-id-block">' +
            '<span class="deal-id-text">Сделка #' + escapeHtml(item.id) + '</span>' +
            '<span class="deal-date-text">' + formatDateShort(item.createdAt) + '</span>' +
          '</div>' +
          '<span class="deal-status-pill ' + statusCls + '">' + statusText + '</span>' +
        '</div>' +
        '<div class="deal-card-body">' +
          '<div class="deal-item-preview">' +
            '<img class="deal-thumb" src="' + item.image + '" alt="">' +
            '<div class="deal-meta-col">' +
              '<div class="deal-item-title">' + escapeHtml(item.title) + '</div>' +
              '<div class="deal-sub-info">Продавец: ' + escapeHtml(item.seller) + ' · ' + escapeHtml(item.delivery) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="deal-amount-col">' +
            '<div class="deal-amount">' + formatUsdt(item.amount) + '</div>' +
            '<div class="deal-escrow-note">' + (item.status === 'completed' ? 'Escrow закрыт' : 'Заморожено гарантом') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="deal-card-actions">' + actionsHtml + '</div>' +
      '</div>';
    }
    listEl.innerHTML = html;
  }

  function switchSection(sectionName) {
    ui.activeSection = sectionName;
    var sections = document.querySelectorAll('.page-section');
    for (var i = 0; i < sections.length; i++) {
      sections[i].classList.remove('active');
    }

    var map = {
      catalog: 'sectionCatalog',
      auctions: 'sectionAuctions',
      wishlist: 'sectionWishlist',
      deals: 'sectionDeals',
      guarantees: 'sectionGuarantees'
    };
    var targetId = map[sectionName] || 'sectionCatalog';
    var targetEl = $(targetId);
    if (targetEl) {
      targetEl.classList.add('active');
    }

    var navBtns = document.querySelectorAll('[data-nav-section]');
    for (var j = 0; j < navBtns.length; j++) {
      if (navBtns[j].getAttribute('data-nav-section') === sectionName) {
        navBtns[j].classList.add('active');
      } else {
        navBtns[j].classList.remove('active');
      }
    }

    var sidebar = $('appSidebar');
    if (sidebar) {
      sidebar.classList.remove('open');
    }

    if (sectionName === 'catalog') {
      renderCatalog();
    } else if (sectionName === 'auctions') {
      renderAuctions();
    } else if (sectionName === 'wishlist') {
      renderWishlist();
    } else if (sectionName === 'deals') {
      renderDeals();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderProfileModal() {
    var user = state.user;
    var img = $('profileModalAvatarImg');
    var fb = $('profileModalAvatarFallback');
    var letterEl = $('profileModalAvatarLetter');
    var nickInput = $('profileNicknameInput');
    var letter = (user.nickname && user.nickname.trim().length > 0)
      ? user.nickname.trim().charAt(0).toUpperCase()
      : 'N';

    if (nickInput) nickInput.value = user.nickname;

    if (user.avatarImage) {
      if (img) {
        img.src = user.avatarImage;
        img.classList.remove('hidden');
      }
      if (fb) fb.classList.add('hidden');
    } else {
      if (img) img.classList.add('hidden');
      if (fb) {
        fb.classList.remove('hidden');
        fb.style.backgroundColor = user.avatarColor || '#FF3985';
      }
      if (letterEl) letterEl.textContent = letter;
    }

    var sTitle = $('sellerStatusTitle');
    var sDesc = $('sellerStatusDesc');
    var sBtn = $('btnBecomeSeller');
    if (user.isSellerVerified) {
      if (sTitle) sTitle.textContent = 'Статус продавца: Верифицирован';
      if (sDesc) sDesc.textContent = 'Ты можешь публиковать лоты с бейджем Verified и принимать индивидуальные заказы.';
      if (sBtn) sBtn.textContent = 'Обновить фото';
    } else {
      if (sTitle) sTitle.textContent = 'Статус продавца: Не подтверждён';
      if (sDesc) sDesc.textContent = 'Загрузи фото вещи с листком бумаги (твой ник и дата) для получения бейджа Verified.';
      if (sBtn) sBtn.textContent = 'Стать продавцом';
    }

    var myLotsEl = $('myLotsList');
    if (myLotsEl) {
      var myLots = [];
      for (var i = 0; i < state.lots.length; i++) {
        if (state.lots[i].isOwner) {
          myLots.push(state.lots[i]);
        }
      }
      if (myLots.length === 0) {
        myLotsEl.innerHTML = '<div style="font-size:13px;color:var(--text-muted)">У тебя пока нет опубликованных лотов.</div>';
      } else {
        var html = '';
        for (var j = 0; j < myLots.length; j++) {
          var l = myLots[j];
          html += '<div class="my-lot-row">' +
            '<div class="my-lot-info">' +
              '<img class="my-lot-thumb" src="' + l.image + '" alt="">' +
              '<div>' +
                '<div class="my-lot-name">' + escapeHtml(l.title) + '</div>' +
                '<div class="my-lot-price">' + formatUsdt(l.isAuction ? l.currentBid : l.price) + (l.isAuction ? ' (Аукцион)' : '') + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn-danger-outline" data-action="delete-my-lot" data-lot-id="' + l.id + '">' + ICON_TRASH + '</button>' +
          '</div>';
        }
        myLotsEl.innerHTML = html;
      }
    }
  }

  function renderCartModal() {
    var listEl = $('cartItemsList');
    var totalEl = $('cartTotalPriceDisplay');
    if (!listEl || !totalEl) return;

    if (state.cart.length === 0) {
      listEl.innerHTML = '<div style="text-align:center;padding:24px 0;color:var(--text-muted)">Корзина пуста. Добавь лоты из каталога!</div>';
      totalEl.textContent = '0 USDT';
      return;
    }

    var sum = 0;
    var html = '';
    for (var i = 0; i < state.cart.length; i++) {
      var lotId = state.cart[i];
      var lot = findLotById(lotId);
      if (!lot) continue;
      sum += lot.price;
      html += '<div class="cart-item-row">' +
        '<div class="cart-item-left">' +
          '<img class="cart-item-img" src="' + lot.image + '" alt="">' +
          '<div>' +
            '<div class="cart-item-title">' + escapeHtml(lot.title) + '</div>' +
            '<div class="cart-item-seller">Продавец: ' + escapeHtml(lot.seller) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="cart-item-right">' +
          '<span class="cart-item-price">' + formatUsdt(lot.price) + '</span>' +
          '<button type="button" class="btn-danger-outline" data-action="remove-cart" data-lot-id="' + lot.id + '">' + ICON_TRASH + '</button>' +
        '</div>' +
      '</div>';
    }
    listEl.innerHTML = html;

    var fee = state.user.isVip ? 0 : Math.round(sum * 0.03 * 100) / 100;
    var finalTotal = sum + fee;
    totalEl.textContent = formatUsdt(finalTotal) + (state.user.isVip ? ' (0% VIP)' : ' (вкл. 3% Escrow)');
  }

  function renderWalletModal() {
    var balEl = $('walletBalanceDisplay');
    if (balEl) balEl.textContent = formatUsdt(state.user.balance);

    var net = ui.walletNetwork;
    var addr = WALLET_ADDRESSES[net] || WALLET_ADDRESSES.TON;
    var qrEl = $('walletQrImg');
    var netLabelEl = $('walletNetLabel');
    var addrEl = $('walletDepositAddr');
    var memoBox = $('walletMemoBox');

    if (netLabelEl) {
      netLabelEl.textContent = net === 'TON' ? 'TON (The Open Network)' : 'TRON (TRC-20)';
    }
    if (addrEl) {
      addrEl.textContent = addr;
    }
    if (qrEl) {
      qrEl.src = makeQrSvg(addr);
    }
    if (memoBox) {
      if (net === 'TON') {
        memoBox.classList.remove('hidden');
      } else {
        memoBox.classList.add('hidden');
      }
    }

    var netBtns = document.querySelectorAll('#depositNetworkGroup .net-btn');
    for (var i = 0; i < netBtns.length; i++) {
      if (netBtns[i].getAttribute('data-net') === net) {
        netBtns[i].classList.add('active');
      } else {
        netBtns[i].classList.remove('active');
      }
    }

    var txEl = $('walletTxHistory');
    if (txEl) {
      if (state.transactions.length === 0) {
        txEl.innerHTML = '<div style="color:var(--text-muted);font-size:13px">Транзакций пока нет.</div>';
      } else {
        var txHtml = '';
        for (var t = state.transactions.length - 1; t >= 0; t--) {
          var tx = state.transactions[t];
          var isPos = tx.amount >= 0;
          txHtml += '<div class="tx-row">' +
            '<div><div class="tx-title">' + escapeHtml(tx.title) + '</div><div class="tx-date">' + escapeHtml(tx.date) + '</div></div>' +
            '<span class="' + (isPos ? 'tx-amount-pos' : 'tx-amount-neg') + '">' + (isPos ? '+' : '') + formatUsdt(tx.amount) + '</span>' +
          '</div>';
        }
        txEl.innerHTML = txHtml;
      }
    }
  }

  function renderLotDetailsModal(lotId) {
    var lot = findLotById(lotId);
    var container = $('lotDetailsContent');
    if (!lot || !container) return;
    ui.activeLotId = lotId;

    var ppvCost = state.user.isVip ? Math.ceil(lot.ppvPrice * 0.5) : lot.ppvPrice;
    var ppvBlockHtml = '';
    if (lot.ppvPrice > 0) {
      if (lot.ppvUnlocked) {
        ppvBlockHtml = '<div class="ppv-locked-box" style="height:auto">' +
          '<img src="' + (lot.ppvImage || lot.image) + '" style="width:100%;max-height:200px;object-fit:cover;display:block">' +
          '<div style="padding:8px 12px;font-size:12px;color:var(--status-green);background:var(--bg-card-input)">PPV фотосет разблокирован</div>' +
          '</div>';
      } else {
        ppvBlockHtml = '<div class="ppv-locked-box">' +
          '<img class="ppv-blur-img" src="' + (lot.ppvImage || lot.image) + '" alt="">' +
          '<div class="ppv-overlay">' +
            '<div class="ppv-overlay-text">Скрытый фотосет на продавце (' + (state.user.isVip ? 'VIP скидка 50%' : 'PPV контент') + ')</div>' +
            '<button type="button" class="btn-primary" style="height:34px;font-size:12.5px" data-action="unlock-ppv" data-lot-id="' + lot.id + '">Открыть за ' + formatUsdt(ppvCost) + '</button>' +
          '</div>' +
        '</div>';
      }
    }

    var primaryAction = lot.isAuction
      ? '<button type="button" class="btn-primary full-width" data-action="open-bid" data-lot-id="' + lot.id + '">Сделать ставку (' + formatUsdt(lot.currentBid) + ')</button>'
      : '<button type="button" class="btn-buy full-width" data-action="add-cart" data-lot-id="' + lot.id + '">' + ICON_CART + ' В корзину за ' + formatUsdt(lot.price) + '</button>';

    container.innerHTML =
      '<div class="lot-details-layout">' +
        '<div class="lot-details-gallery">' +
          '<img class="lot-details-main-img" src="' + lot.image + '" alt="">' +
          ppvBlockHtml +
        '</div>' +
        '<div class="lot-details-info">' +
          '<h3 class="lot-details-title">' + escapeHtml(lot.title) + '</h3>' +
          '<div style="display:flex;align-items:center;gap:10px;font-size:13.5px;color:var(--text-secondary)">' +
            '<span>Продавец: <strong>' + escapeHtml(lot.seller) + '</strong></span>' +
            '<span class="seller-rating">' + ICON_STAR + ' ' + Number(lot.rating || 5).toFixed(1) + ' (' + (lot.dealsCount || 1) + ' сделок)</span>' +
          '</div>' +
          '<p class="lot-details-desc">' + escapeHtml(lot.desc) + '</p>' +
          '<div class="lot-details-specs">' +
            '<div><div class="spec-item-label">Категория</div><div class="spec-item-val">' + escapeHtml(CATEGORY_LABELS[lot.category] || lot.category) + '</div></div>' +
            '<div><div class="spec-item-label">Срок носки</div><div class="spec-item-val">' + escapeHtml(WEAR_LABELS[lot.wear] || lot.wear) + '</div></div>' +
            '<div><div class="spec-item-label">Аромат</div><div class="spec-item-val">' + escapeHtml(SCENT_LABELS[lot.scent] || lot.scent) + '</div></div>' +
            '<div><div class="spec-item-label">Упаковка</div><div class="spec-item-val">Двойной вакуум</div></div>' +
          '</div>' +
          primaryAction +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
            '<button type="button" class="btn-secondary" data-action="open-custom-order" data-seller="' + escapeHtml(lot.seller) + '">Кастом-заказ</button>' +
            '<button type="button" class="btn-secondary" data-action="open-chat">' + ICON_MSG + ' Написать</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    openModal('modalLotDetails');
  }

  function renderAuctionBidModal(lotId) {
    var lot = findLotById(lotId);
    var container = $('auctionBidContent');
    if (!lot || !container) return;
    ui.activeAuctionId = lotId;

    var minNext = lot.currentBid + 2;
    var blitzHtml = lot.blitzPrice > 0
      ? '<button type="button" class="btn-secondary full-width" data-action="blitz-buy" data-lot-id="' + lot.id + '">Выкупить мгновенно (Блиц ' + formatUsdt(lot.blitzPrice) + ')</button>'
      : '';

    container.innerHTML =
      '<div style="display:flex;gap:12px;align-items:center">' +
        '<img src="' + lot.image + '" style="width:64px;height:64px;border-radius:8px;object-fit:cover">' +
        '<div>' +
          '<div style="font-weight:700;font-size:15px">' + escapeHtml(lot.title) + '</div>' +
          '<div style="font-size:12.5px;color:var(--text-muted)">Продавец: ' + escapeHtml(lot.seller) + ' · Осталось: <span data-auction-timer="' + lot.id + '">' + formatTimeLeft(lot.auctionEndsAt) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="auction-bid-info">' +
        '<div><div class="auction-bid-label">Текущая ставка</div><div class="auction-current-bid">' + formatUsdt(lot.currentBid) + '</div></div>' +
        '<div style="text-align:right"><div class="auction-bid-label">Лидер</div><div style="font-size:13px;font-weight:600">' + escapeHtml(lot.highestBidder || 'Пока нет ставок') + '</div></div>' +
      '</div>' +
      '<div class="form-group">' +
        '<label class="form-label" for="bidAmountInput">Твоя ставка (минимум ' + formatUsdt(minNext) + ')</label>' +
        '<input type="number" id="bidAmountInput" class="form-input" min="' + minNext + '" value="' + minNext + '" step="1">' +
      '</div>' +
      '<button type="button" class="btn-primary full-width" data-action="submit-bid" data-lot-id="' + lot.id + '">Подтвердить ставку</button>' +
      blitzHtml;

    openModal('modalAuctionBid');
  }

  function renderEscrowDealModal(dealId) {
    var deal = findDealById(dealId);
    var container = $('escrowDealContent');
    if (!deal || !container) return;
    ui.activeDealId = dealId;

    var stepEscrow = 'Заморозка средств в смарт-контракте выполнена';
    var stepShipped = deal.status === 'shipped' || deal.status === 'completed'
      ? 'Отправлено (' + escapeHtml(deal.tracking) + ')'
      : 'Ожидает упаковки и передачи в постамат';
    var stepDone = deal.status === 'completed'
      ? 'Получение подтверждено, USDT переведены продавцу'
      : (deal.status === 'dispute' ? 'На рассмотрении арбитража: ' + escapeHtml(deal.disputeReason) : 'Ожидает подтверждения получения покупателем');

    var actionButtons = '';
    if (deal.status === 'escrow') {
      actionButtons = '<button type="button" class="btn-secondary full-width" data-action="simulate-tracking" data-deal-id="' + deal.id + '">Симулировать отправку продавцом (трек-код)</button>' +
        '<button type="button" class="btn-primary full-width" data-action="confirm-deal-receipt" data-deal-id="' + deal.id + '">Подтвердить получение и отпустить Escrow</button>';
    } else if (deal.status === 'shipped') {
      actionButtons = '<button type="button" class="btn-primary full-width" data-action="confirm-deal-receipt" data-deal-id="' + deal.id + '">Посылка получена — выплатить продавцу</button>';
    }

    container.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center">' +
        '<div><strong>Сделка #' + escapeHtml(deal.id) + '</strong><div style="font-size:12.5px;color:var(--text-muted)">' + escapeHtml(deal.delivery) + '</div></div>' +
        '<div style="font-size:18px;font-weight:700;color:var(--status-gold)">' + formatUsdt(deal.amount) + '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;background:var(--bg-card-input);padding:14px;border-radius:10px;border:1px solid var(--border-subtle);font-size:13px">' +
        '<div style="color:var(--status-green)">1. ' + stepEscrow + '</div>' +
        '<div style="color:' + (deal.status === 'shipped' || deal.status === 'completed' ? 'var(--status-green)' : 'var(--text-secondary)') + '">2. ' + stepShipped + '</div>' +
        '<div style="color:' + (deal.status === 'completed' ? 'var(--status-green)' : (deal.status === 'dispute' ? 'var(--status-red)' : 'var(--text-secondary)')) + '">3. ' + stepDone + '</div>' +
      '</div>' +
      actionButtons +
      (deal.status === 'escrow' || deal.status === 'shipped'
        ? '<button type="button" class="btn-danger-outline full-width" data-action="open-dispute" data-deal-id="' + deal.id + '">Открыть спор / Арбитраж</button>'
        : '');

    openModal('modalEscrowDeal');
  }

  function renderChatMessages() {
    var box = $('chatMessages');
    if (!box) return;
    var html = '';
    for (var i = 0; i < state.messages.length; i++) {
      var m = state.messages[i];
      html += '<div class="chat-msg ' + (m.outgoing ? 'outgoing' : 'incoming') + '">' +
        '<div>' + escapeHtml(m.text) + '</div>' +
        '<div class="chat-msg-meta">' + escapeHtml(m.sender) + ' · ' + escapeHtml(m.time) + '</div>' +
      '</div>';
    }
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
  }

  function findLotById(id) {
    for (var i = 0; i < state.lots.length; i++) {
      if (state.lots[i].id === id) return state.lots[i];
    }
    return null;
  }

  function findDealById(id) {
    for (var i = 0; i < state.deals.length; i++) {
      if (state.deals[i].id === id) return state.deals[i];
    }
    return null;
  }

  function addTransaction(title, amount) {
    state.transactions.push({
      id: 'tx-' + Date.now(),
      title: title,
      amount: amount,
      date: formatDateShort(Date.now())
    });
  }

  function toggleWishlist(lotId) {
    var idx = state.wishlist.indexOf(lotId);
    if (idx === -1) {
      state.wishlist.push(lotId);
      showToast('Лот добавлен в избранное', 'info');
    } else {
      state.wishlist.splice(idx, 1);
      showToast('Лот удалён из избранного', 'info');
    }
    saveState();
    renderHeaderAndUser();
    if (ui.activeSection === 'catalog') renderCatalog();
    if (ui.activeSection === 'auctions') renderAuctions();
    if (ui.activeSection === 'wishlist') renderWishlist();
  }

  function addToCart(lotId) {
    var lot = findLotById(lotId);
    if (!lot) return;
    if (state.cart.indexOf(lotId) !== -1) {
      showToast('Этот лот уже в корзине', 'info');
      return;
    }
    state.cart.push(lotId);
    saveState();
    renderHeaderAndUser();
    showToast('Добавлено в корзину: ' + lot.title, 'success');
  }

  function handleCheckoutCart() {
    if (state.cart.length === 0) {
      showToast('Корзина пуста', 'error');
      return;
    }
    var sum = 0;
    var boughtLots = [];
    for (var i = 0; i < state.cart.length; i++) {
      var l = findLotById(state.cart[i]);
      if (l) {
        sum += l.price;
        boughtLots.push(l);
      }
    }
    var fee = state.user.isVip ? 0 : Math.round(sum * 0.03 * 100) / 100;
    var total = sum + fee;

    if (state.user.balance < total) {
      showToast('Недостаточно USDT. Пополни кошелёк на ' + formatUsdt(total - state.user.balance), 'error');
      closeModal('modalCart');
      renderWalletModal();
      openModal('modalWallet');
      return;
    }

    var deliverySelect = $('cartDeliverySelect');
    var deliveryLabel = deliverySelect ? deliverySelect.options[deliverySelect.selectedIndex].text : '5Post';

    state.user.balance = Math.round((state.user.balance - total) * 100) / 100;

    for (var j = 0; j < boughtLots.length; j++) {
      var item = boughtLots[j];
      var dealId = 'ESC-' + Math.floor(1000 + Math.random() * 9000);
      state.deals.unshift({
        id: dealId,
        lotId: item.id,
        title: item.title,
        seller: item.seller,
        amount: item.price,
        delivery: deliveryLabel,
        tracking: 'Ожидается',
        status: 'escrow',
        createdAt: Date.now(),
        image: item.image,
        disputeReason: ''
      });
      addTransaction('Escrow покупка #' + dealId, -item.price);
    }

    if (fee > 0) {
      addTransaction('Комиссия платформы (3%)', -fee);
    }

    state.cart = [];
    saveState();
    renderHeaderAndUser();
    closeModal('modalCart');
    showToast('Заказ оформлен! Средства заморожены в Escrow-гаранте', 'success');
    switchSection('deals');
  }

  function resetAllFilters() {
    ui.searchQuery = '';
    ui.wearFilter = 'all';
    ui.catFilters = [];
    ui.scentFilters = [];
    ui.sortBy = 'popular';
    ui.page = 1;

    var searchInput = $('searchInput');
    var searchClear = $('searchClear');
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.add('hidden');

    var sortPills = document.querySelectorAll('#sortPillsGroup .sort-pill');
    for (var i = 0; i < sortPills.length; i++) {
      if (sortPills[i].getAttribute('data-sort') === 'popular') {
        sortPills[i].classList.add('active');
      } else {
        sortPills[i].classList.remove('active');
      }
    }

    renderSidebarFilters();
    renderCatalog();
  }

  function sendChatMessage() {
    var input = $('chatInput');
    var warn = $('dlpWarning');
    if (!input) return;
    var text = input.value.trim();
    if (!text) return;

    if (DLP_REGEX.test(text)) {
      if (warn) warn.classList.remove('hidden');
      showToast('Сообщение заблокировано защитой DLP', 'error');
      return;
    }

    if (warn) warn.classList.add('hidden');
    var now = new Date();
    var hh = now.getHours() < 10 ? '0' + now.getHours() : String(now.getHours());
    var mm = now.getMinutes() < 10 ? '0' + now.getMinutes() : String(now.getMinutes());

    state.messages.push({
      id: 'm-' + Date.now(),
      sender: state.user.nickname || 'Вы',
      text: text,
      outgoing: true,
      time: hh + ':' + mm
    });

    input.value = '';
    saveState();
    renderChatMessages();

    setTimeout(function () {
      state.messages.push({
        id: 'm-' + (Date.now() + 1),
        sender: 'Продавец',
        text: 'Принято! Все детали зафиксированы внутри Escrow-чата. Готова к отправке после подтверждения.',
        outgoing: false,
        time: hh + ':' + mm
      });
      saveState();
      renderChatMessages();
    }, 850);
  }

  function handleGlobalClicks(e) {
    var target = e.target;

    var closeModalBtn = target.closest('[data-close-modal]');
    if (closeModalBtn) {
      closeModal(closeModalBtn.getAttribute('data-close-modal'));
      return;
    }

    if (target.classList && target.classList.contains('modal-backdrop')) {
      closeModal(target.id);
      return;
    }

    var navTrigger = target.closest('[data-nav-section]');
    if (navTrigger) {
      e.preventDefault();
      switchSection(navTrigger.getAttribute('data-nav-section'));
      return;
    }

    var faqBtn = target.closest('.faq-question');
    if (faqBtn) {
      var faqItem = faqBtn.closest('.faq-item');
      if (faqItem) faqItem.classList.toggle('open');
      return;
    }

    var pageBtn = target.closest('[data-page]');
    if (pageBtn) {
      ui.page = Number(pageBtn.getAttribute('data-page')) || 1;
      renderCatalog();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    var actionEl = target.closest('[data-action]');
    if (!actionEl) return;

    var action = actionEl.getAttribute('data-action');
    var lotId = actionEl.getAttribute('data-lot-id');
    var dealId = actionEl.getAttribute('data-deal-id');

    if (action === 'toggle-wish') {
      e.stopPropagation();
      toggleWishlist(lotId);
      return;
    }

    if (action === 'add-cart') {
      e.stopPropagation();
      addToCart(lotId);
      return;
    }

    if (action === 'open-lot') {
      renderLotDetailsModal(lotId);
      return;
    }

    if (action === 'open-bid') {
      e.stopPropagation();
      renderAuctionBidModal(lotId);
      return;
    }

    if (action === 'remove-cart') {
      var cIdx = state.cart.indexOf(lotId);
      if (cIdx !== -1) {
        state.cart.splice(cIdx, 1);
        saveState();
        renderHeaderAndUser();
        renderCartModal();
      }
      return;
    }

    if (action === 'reset-all-filters') {
      resetAllFilters();
      return;
    }

    if (action === 'delete-my-lot') {
      for (var i = 0; i < state.lots.length; i++) {
        if (state.lots[i].id === lotId && state.lots[i].isOwner) {
          state.lots.splice(i, 1);
          break;
        }
      }
      saveState();
      renderProfileModal();
      renderSidebarFilters();
      renderCatalog();
      renderAuctions();
      showToast('Твой лот удалён', 'info');
      return;
    }

    if (action === 'unlock-ppv') {
      var lot = findLotById(lotId);
      if (!lot) return;
      var cost = state.user.isVip ? Math.ceil(lot.ppvPrice * 0.5) : lot.ppvPrice;
      if (state.user.balance < cost) {
        showToast('Недостаточно USDT для открытия PPV', 'error');
        return;
      }
      state.user.balance = Math.round((state.user.balance - cost) * 100) / 100;
      lot.ppvUnlocked = true;
      addTransaction('PPV доступ: ' + lot.title, -cost);
      saveState();
      renderHeaderAndUser();
      renderLotDetailsModal(lotId);
      showToast('Скрытый фотосет разблокирован', 'success');
      return;
    }

    if (action === 'open-custom-order') {
      ui.customOrderSeller = actionEl.getAttribute('data-seller') || 'Выбранный продавец';
      var banner = $('customOrderSellerName');
      if (banner) banner.textContent = 'Продавец: ' + ui.customOrderSeller;
      closeModal('modalLotDetails');
      openModal('modalCustomOrder');
      return;
    }

    if (action === 'open-chat') {
      closeModal('modalLotDetails');
      closeModal('modalEscrowDeal');
      ui.unreadMessages = 0;
      renderHeaderAndUser();
      renderChatMessages();
      openModal('modalChat');
      return;
    }

    if (action === 'submit-bid') {
      var aLot = findLotById(lotId);
      var input = $('bidAmountInput');
      if (!aLot || !input) return;
      var bidVal = Number(input.value);
      var minValid = aLot.currentBid + 2;
      if (isNaN(bidVal) || bidVal < minValid) {
        showToast('Минимальная ставка: ' + formatUsdt(minValid), 'error');
        return;
      }
      if (state.user.balance < bidVal) {
        showToast('На балансе недостаточно USDT для обеспечения ставки', 'error');
        return;
      }
      aLot.currentBid = bidVal;
      aLot.highestBidder = state.user.nickname;
      if (state.myBids.indexOf(aLot.id) === -1) {
        state.myBids.push(aLot.id);
      }
      saveState();
      closeModal('modalAuctionBid');
      renderCatalog();
      renderAuctions();
      showToast('Ставка ' + formatUsdt(bidVal) + ' принята!', 'success');
      return;
    }

    if (action === 'blitz-buy') {
      var bLot = findLotById(lotId);
      if (!bLot || !bLot.blitzPrice) return;
      if (state.user.balance < bLot.blitzPrice) {
        showToast('Недостаточно USDT для блиц-выкупа', 'error');
        return;
      }
      state.user.balance = Math.round((state.user.balance - bLot.blitzPrice) * 100) / 100;
      var newDealId = 'ESC-' + Math.floor(1000 + Math.random() * 9000);
      state.deals.unshift({
        id: newDealId,
        lotId: bLot.id,
        title: bLot.title + ' (Блиц-выкуп)',
        seller: bLot.seller,
        amount: bLot.blitzPrice,
        delivery: '5Post (Постамат Пятёрочка)',
        tracking: 'Ожидается',
        status: 'escrow',
        createdAt: Date.now(),
        image: bLot.image,
        disputeReason: ''
      });
      bLot.isAuction = false;
      bLot.price = bLot.blitzPrice;
      addTransaction('Блиц-выкуп #' + newDealId, -bLot.blitzPrice);
      saveState();
      renderHeaderAndUser();
      closeModal('modalAuctionBid');
      showToast('Лот выкуплен по блиц-цене и перенесён в Escrow-сделки', 'success');
      switchSection('deals');
      return;
    }

    if (action === 'open-deal-modal') {
      renderEscrowDealModal(dealId);
      return;
    }

    if (action === 'simulate-tracking') {
      var sDeal = findDealById(dealId);
      if (!sDeal) return;
      sDeal.status = 'shipped';
      sDeal.tracking = '5P-' + Math.floor(10000000 + Math.random() * 89999999) + '-RU';
      saveState();
      renderEscrowDealModal(dealId);
      renderDeals();
      showToast('Продавец передал посылку, трек-код добавлен', 'info');
      return;
    }

    if (action === 'confirm-deal-receipt') {
      var cDeal = findDealById(dealId);
      if (!cDeal) return;
      cDeal.status = 'completed';
      saveState();
      renderHeaderAndUser();
      closeModal('modalEscrowDeal');
      renderDeals();
      showToast('Получение подтверждено! Escrow перевёл USDT продавцу', 'success');
      return;
    }

    if (action === 'open-dispute') {
      ui.activeDealId = dealId;
      closeModal('modalEscrowDeal');
      openModal('modalDispute');
      return;
    }
  }

  function bindEvents() {
    document.addEventListener('click', handleGlobalClicks);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllModals();
      }
    });

    var searchInput = $('searchInput');
    var searchClear = $('searchClear');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        ui.searchQuery = searchInput.value;
        ui.page = 1;
        if (searchClear) {
          if (ui.searchQuery.length > 0) {
            searchClear.classList.remove('hidden');
          } else {
            searchClear.classList.add('hidden');
          }
        }
        if (ui.activeSection !== 'catalog') {
          switchSection('catalog');
        } else {
          renderCatalog();
        }
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', function () {
        ui.searchQuery = '';
        if (searchInput) searchInput.value = '';
        searchClear.classList.add('hidden');
        ui.page = 1;
        renderCatalog();
      });
    }

    var wearGroup = $('wearPillsGroup');
    if (wearGroup) {
      wearGroup.addEventListener('click', function (e) {
        var btn = e.target.closest('.wear-pill');
        if (!btn) return;
        ui.wearFilter = btn.getAttribute('data-wear');
        ui.page = 1;
        renderSidebarFilters();
        if (ui.activeSection !== 'catalog') switchSection('catalog');
        else renderCatalog();
      });
    }

    var catList = $('catCheckList');
    if (catList) {
      catList.addEventListener('change', function (e) {
        var cb = e.target;
        if (!cb || !cb.hasAttribute('data-filter-cat')) return;
        var val = cb.getAttribute('data-filter-cat');
        var idx = ui.catFilters.indexOf(val);
        if (cb.checked && idx === -1) ui.catFilters.push(val);
        if (!cb.checked && idx !== -1) ui.catFilters.splice(idx, 1);
        ui.page = 1;
        if (ui.activeSection !== 'catalog') switchSection('catalog');
        else renderCatalog();
      });
    }

    var scentList = $('scentCheckList');
    if (scentList) {
      scentList.addEventListener('change', function (e) {
        var cb = e.target;
        if (!cb || !cb.hasAttribute('data-filter-scent')) return;
        var val = cb.getAttribute('data-filter-scent');
        var idx = ui.scentFilters.indexOf(val);
        if (cb.checked && idx === -1) ui.scentFilters.push(val);
        if (!cb.checked && idx !== -1) ui.scentFilters.splice(idx, 1);
        ui.page = 1;
        if (ui.activeSection !== 'catalog') switchSection('catalog');
        else renderCatalog();
      });
    }

    var btnReset = $('btnResetFilters');
    if (btnReset) {
      btnReset.addEventListener('click', resetAllFilters);
    }

    var sortGroup = $('sortPillsGroup');
    if (sortGroup) {
      sortGroup.addEventListener('click', function (e) {
        var btn = e.target.closest('.sort-pill');
        if (!btn) return;
        ui.sortBy = btn.getAttribute('data-sort');
        var pills = sortGroup.querySelectorAll('.sort-pill');
        for (var i = 0; i < pills.length; i++) {
          pills[i].classList.remove('active');
        }
        btn.classList.add('active');
        ui.page = 1;
        renderCatalog();
      });
    }

    var viewGridBtn = $('viewGridBtn');
    var viewListBtn = $('viewListBtn');
    if (viewGridBtn && viewListBtn) {
      viewGridBtn.addEventListener('click', function () {
        ui.viewMode = 'grid';
        viewGridBtn.classList.add('active');
        viewListBtn.classList.remove('active');
        renderCatalog();
      });
      viewListBtn.addEventListener('click', function () {
        ui.viewMode = 'list';
        viewListBtn.classList.add('active');
        viewGridBtn.classList.remove('active');
        renderCatalog();
      });
    }

    var mobileFilterBtn = $('btnToggleMobileFilters');
    if (mobileFilterBtn) {
      mobileFilterBtn.addEventListener('click', function () {
        var sb = $('appSidebar');
        if (sb) sb.classList.toggle('open');
      });
    }

    var auctGroup = $('auctionFilterGroup');
    if (auctGroup) {
      auctGroup.addEventListener('click', function (e) {
        var btn = e.target.closest('.sort-pill');
        if (!btn) return;
        ui.auctionFilter = btn.getAttribute('data-auct-filter');
        var all = auctGroup.querySelectorAll('.sort-pill');
        for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
        btn.classList.add('active');
        renderAuctions();
      });
    }

    var dealGroup = $('dealsFilterGroup');
    if (dealGroup) {
      dealGroup.addEventListener('click', function (e) {
        var btn = e.target.closest('.sort-pill');
        if (!btn) return;
        ui.dealFilter = btn.getAttribute('data-deal-filter');
        var all = dealGroup.querySelectorAll('.sort-pill');
        for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
        btn.classList.add('active');
        renderDeals();
      });
    }

    var btnClearWish = $('btnClearWishlist');
    if (btnClearWish) {
      btnClearWish.addEventListener('click', function () {
        state.wishlist = [];
        saveState();
        renderHeaderAndUser();
        renderWishlist();
        showToast('Избранное очищено', 'info');
      });
    }

    var avatarBtn = $('headerAvatarBtn');
    if (avatarBtn) {
      avatarBtn.addEventListener('click', function () {
        renderProfileModal();
        openModal('modalProfile');
      });
    }

    var chooseAvBtn = $('btnChooseAvatarFile');
    var avFileInput = $('avatarFileInput');
    if (chooseAvBtn && avFileInput) {
      chooseAvBtn.addEventListener('click', function () {
        avFileInput.click();
      });
      avFileInput.addEventListener('change', function () {
        var file = avFileInput.files && avFileInput.files[0];
        if (!file) return;
        compressImageFile(file, 320, 320, 0.85, function (dataUrl) {
          state.user.avatarImage = dataUrl;
          saveState();
          renderHeaderAndUser();
          renderProfileModal();
          showToast('Фото профиля обновлено', 'success');
        });
      });
    }

    var resetAvBtn = $('btnResetAvatarToLetter');
    if (resetAvBtn) {
      resetAvBtn.addEventListener('click', function () {
        state.user.avatarImage = '';
        state.user.avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
        saveState();
        renderHeaderAndUser();
        renderProfileModal();
        showToast('Аватар сброшен на цветную букву ника', 'info');
      });
    }

    var becomeSellerBtn = $('btnBecomeSeller');
    var verifyInput = $('sellerVerifyFileInput');
    if (becomeSellerBtn && verifyInput) {
      becomeSellerBtn.addEventListener('click', function () {
        verifyInput.click();
      });
      verifyInput.addEventListener('change', function () {
        var file = verifyInput.files && verifyInput.files[0];
        if (!file) return;
        compressImageFile(file, 480, 480, 0.75, function () {
          state.user.isSellerVerified = true;
          saveState();
          renderProfileModal();
          showToast('Верификация продавца пройдена! Бейдж Verified активен', 'success');
        });
      });
    }

    var saveProfileBtn = $('btnSaveProfile');
    if (saveProfileBtn) {
      saveProfileBtn.addEventListener('click', function () {
        var nickInput = $('profileNicknameInput');
        if (nickInput && nickInput.value.trim().length > 0) {
          state.user.nickname = nickInput.value.trim();
        }
        saveState();
        renderHeaderAndUser();
        closeModal('modalProfile');
        showToast('Профиль сохранён', 'success');
      });
    }

    var cartBtn = $('btnCart');
    if (cartBtn) {
      cartBtn.addEventListener('click', function () {
        renderCartModal();
        openModal('modalCart');
      });
    }

    var checkoutBtn = $('btnCheckoutCart');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', handleCheckoutCart);
    }

    var balanceBtn = $('balanceBtn');
    if (balanceBtn) {
      balanceBtn.addEventListener('click', function () {
        renderWalletModal();
        openModal('modalWallet');
      });
    }

    var walletTabs = $('walletTabs');
    if (walletTabs) {
      walletTabs.addEventListener('click', function (e) {
        var tab = e.target.closest('.wallet-tab');
        if (!tab) return;
        var targetName = tab.getAttribute('data-wallet-tab');
        var tabs = walletTabs.querySelectorAll('.wallet-tab');
        for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('active');
        tab.classList.add('active');

        var panes = document.querySelectorAll('.wallet-tab-pane');
        for (var j = 0; j < panes.length; j++) panes[j].classList.remove('active');

        if (targetName === 'deposit') $('walletTabDeposit').classList.add('active');
        if (targetName === 'withdraw') $('walletTabWithdraw').classList.add('active');
        if (targetName === 'history') $('walletTabHistory').classList.add('active');
      });
    }

    var depNetGroup = $('depositNetworkGroup');
    if (depNetGroup) {
      depNetGroup.addEventListener('click', function (e) {
        var btn = e.target.closest('.net-btn');
        if (!btn) return;
        ui.walletNetwork = btn.getAttribute('data-net');
        renderWalletModal();
      });
    }

    var testDepBtn = $('btnDepositTestUsdt');
    if (testDepBtn) {
      testDepBtn.addEventListener('click', function () {
        state.user.balance = Math.round((state.user.balance + 100) * 100) / 100;
        addTransaction('Тестовое пополнение USDT (' + ui.walletNetwork + ')', 100);
        saveState();
        renderHeaderAndUser();
        renderWalletModal();
        showToast('+100 USDT успешно зачислены на баланс', 'success');
      });
    }

    var copyAddrBtn = $('btnCopyWalletAddr');
    if (copyAddrBtn) {
      copyAddrBtn.addEventListener('click', function () {
        var addr = WALLET_ADDRESSES[ui.walletNetwork] || WALLET_ADDRESSES.TON;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(addr).then(function () {
            showToast('Адрес кошелька скопирован', 'success');
          }).catch(function () {
            showToast('Скопируй адрес вручную: ' + addr, 'info');
          });
        } else {
          showToast('Адрес: ' + addr, 'info');
        }
      });
    }

    var withdrawBtn = $('btnWithdrawSubmit');
    if (withdrawBtn) {
      withdrawBtn.addEventListener('click', function () {
        var addrEl = $('withdrawAddressInput');
        var amtEl = $('withdrawAmountInput');
        var addrVal = addrEl ? addrEl.value.trim() : '';
        var amtVal = amtEl ? Number(amtEl.value) : 0;
        if (!addrVal || addrVal.length < 10) {
          showToast('Введи корректный адрес кошелька', 'error');
          return;
        }
        if (isNaN(amtVal) || amtVal < 10) {
          showToast('Минимальная сумма вывода 10 USDT', 'error');
          return;
        }
        if (amtVal > state.user.balance) {
          showToast('Недостаточно средств на балансе', 'error');
          return;
        }
        state.user.balance = Math.round((state.user.balance - amtVal) * 100) / 100;
        addTransaction('Вывод USDT (' + $('withdrawNetworkSelect').value + ')', -amtVal);
        if (addrEl) addrEl.value = '';
        if (amtEl) amtEl.value = '';
        saveState();
        renderHeaderAndUser();
        renderWalletModal();
        showToast('Заявка на вывод ' + formatUsdt(amtVal) + ' отправлена', 'success');
      });
    }

    var vipOpenBtn = $('btnOpenVipModal');
    if (vipOpenBtn) {
      vipOpenBtn.addEventListener('click', function () {
        openModal('modalVip');
      });
    }

    var vipActBtn = $('btnActivateVip');
    if (vipActBtn) {
      vipActBtn.addEventListener('click', function () {
        if (state.user.isVip) {
          showToast('VIP статус уже активен на твоём аккаунте', 'info');
          closeModal('modalVip');
          return;
        }
        if (state.user.balance < 19) {
          showToast('Недостаточно USDT (нужно 19 USDT)', 'error');
          return;
        }
        state.user.balance = Math.round((state.user.balance - 19) * 100) / 100;
        state.user.isVip = true;
        addTransaction('Активация VIP Club (30 дней)', -19);
        saveState();
        renderHeaderAndUser();
        closeModal('modalVip');
        showToast('VIP Club активирован! Корона добавлена на твой профиль', 'success');
      });
    }

    function openCreateLotWithFormat(fmt) {
      ui.createLotFormat = fmt;
      ui.createLotPhotoData = '';
      var preview = $('lotPhotoPreview');
      if (preview) {
        preview.src = '';
        preview.classList.add('hidden');
      }
      var formatBtns = document.querySelectorAll('#lotFormatSwitch .format-btn');
      for (var i = 0; i < formatBtns.length; i++) {
        if (formatBtns[i].getAttribute('data-format') === fmt) {
          formatBtns[i].classList.add('active');
        } else {
          formatBtns[i].classList.remove('active');
        }
      }
      var extra = $('auctionExtraFields');
      var priceLbl = $('lotPriceLabel');
      if (fmt === 'auction') {
        if (extra) extra.classList.remove('hidden');
        if (priceLbl) priceLbl.textContent = 'Стартовая ставка (USDT)';
      } else {
        if (extra) extra.classList.add('hidden');
        if (priceLbl) priceLbl.textContent = 'Цена (USDT)';
      }
      openModal('modalCreateLot');
    }

    var btnCreateTop = $('btnCreateLotTop');
    var btnCreateMob = $('mobNavCreate');
    var btnCreateAuct = $('btnCreateAuctionLot');
    if (btnCreateTop) {
      btnCreateTop.addEventListener('click', function () { openCreateLotWithFormat('fixed'); });
    }
    if (btnCreateMob) {
      btnCreateMob.addEventListener('click', function () { openCreateLotWithFormat('fixed'); });
    }
    if (btnCreateAuct) {
      btnCreateAuct.addEventListener('click', function () { openCreateLotWithFormat('auction'); });
    }

    var formatSwitch = $('lotFormatSwitch');
    if (formatSwitch) {
      formatSwitch.addEventListener('click', function (e) {
        var btn = e.target.closest('.format-btn');
        if (!btn) return;
        var fmt = btn.getAttribute('data-format');
        ui.createLotFormat = fmt;
        var all = formatSwitch.querySelectorAll('.format-btn');
        for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
        btn.classList.add('active');
        var extra = $('auctionExtraFields');
        var priceLbl = $('lotPriceLabel');
        if (fmt === 'auction') {
          if (extra) extra.classList.remove('hidden');
          if (priceLbl) priceLbl.textContent = 'Стартовая ставка (USDT)';
        } else {
          if (extra) extra.classList.add('hidden');
          if (priceLbl) priceLbl.textContent = 'Цена (USDT)';
        }
      });
    }

    var dropzone = $('lotPhotoDropzone');
    var photoInput = $('lotPhotoInput');
    if (dropzone && photoInput) {
      dropzone.addEventListener('click', function () {
        photoInput.click();
      });
      photoInput.addEventListener('change', function () {
        var file = photoInput.files && photoInput.files[0];
        if (!file) return;
        compressImageFile(file, 720, 720, 0.8, function (dataUrl) {
          ui.createLotPhotoData = dataUrl;
          var preview = $('lotPhotoPreview');
          if (preview) {
            preview.src = dataUrl;
            preview.classList.remove('hidden');
          }
        });
      });
    }

    var createForm = $('createLotForm');
    if (createForm) {
      createForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var title = $('lotTitleInput').value.trim();
        var category = $('lotCategorySelect').value;
        var wear = $('lotWearSelect').value;
        var scent = $('lotScentSelect').value;
        var priceVal = Number($('lotPriceInput').value);
        var blitzVal = Number($('lotBlitzPriceInput').value) || 0;
        var hoursVal = Number($('lotAuctionHoursSelect').value) || 24;
        var desc = $('lotDescInput').value.trim();

        if (!title || isNaN(priceVal) || priceVal < 5) {
          showToast('Укажи название и цену от 5 USDT', 'error');
          return;
        }

        var isAuct = ui.createLotFormat === 'auction';
        var newLot = {
          id: 'lot-' + Date.now(),
          title: title,
          category: category,
          wear: wear,
          scent: scent,
          price: priceVal,
          isAuction: isAuct,
          blitzPrice: isAuct ? blitzVal : 0,
          auctionEndsAt: isAuct ? Date.now() + hoursVal * 3600000 : 0,
          currentBid: isAuct ? priceVal : 0,
          highestBidder: '',
          seller: state.user.nickname || 'Seller',
          sellerColor: state.user.avatarColor || '#FF3985',
          rating: 5.0,
          dealsCount: 1,
          verified: state.user.isSellerVerified,
          ppvPrice: 0,
          ppvUnlocked: false,
          views: 1,
          createdAt: Date.now(),
          image: ui.createLotPhotoData || makeLotSvg(category, '#FF3985', '#1B1122', '#2E1128', false),
          ppvImage: '',
          desc: desc || 'Лот добавлен напрямую пользователем. Анонимная доставка в двойном вакууме.',
          isOwner: true
        };

        state.lots.unshift(newLot);
        saveState();
        createForm.reset();
        closeModal('modalCreateLot');
        renderSidebarFilters();
        renderHeaderAndUser();
        if (isAuct) {
          switchSection('auctions');
        } else {
          switchSection('catalog');
        }
        showToast('Лот успешно опубликован!', 'success');
      });
    }

    var customForm = $('customOrderForm');
    if (customForm) {
      customForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var item = $('customOrderItemSelect').value;
        var wear = $('customOrderWearSelect').value;
        var price = Number($('customOrderPriceInput').value);
        var note = $('customOrderNoteInput').value.trim();

        if (isNaN(price) || price < 15) {
          showToast('Минимальный бюджет кастом-заказа 15 USDT', 'error');
          return;
        }
        if (state.user.balance < price) {
          showToast('Недостаточно USDT для заморозки в Escrow', 'error');
          return;
        }

        state.user.balance = Math.round((state.user.balance - price) * 100) / 100;
        var newDealId = 'ESC-' + Math.floor(1000 + Math.random() * 9000);
        state.deals.unshift({
          id: newDealId,
          lotId: 'custom-' + Date.now(),
          title: 'Кастом: ' + item + ' (' + wear + ')' + (note ? ' — ' + note : ''),
          seller: ui.customOrderSeller || 'Eva_Dominique',
          amount: price,
          delivery: '5Post (Постамат Пятёрочка)',
          tracking: 'В работе',
          status: 'escrow',
          createdAt: Date.now(),
          image: makeLotSvg('custom', '#C084FC', '#1E142D', '#2A1638', false),
          disputeReason: ''
        });
        addTransaction('Кастом-заказ #' + newDealId, -price);
        saveState();
        customForm.reset();
        closeModal('modalCustomOrder');
        renderHeaderAndUser();
        showToast('Индивидуальный заказ создан и защищён Escrow!', 'success');
        switchSection('deals');
      });
    }

    var disputeForm = $('disputeForm');
    if (disputeForm) {
      disputeForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var deal = findDealById(ui.activeDealId);
        if (!deal) return;
        deal.status = 'dispute';
        deal.disputeReason = $('disputeReasonSelect').value;
        saveState();
        disputeForm.reset();
        closeModal('modalDispute');
        renderHeaderAndUser();
        renderDeals();
        showToast('Спор открыт. Средства заморожены до решения арбитража', 'info');
      });
    }

    var msgBtn = $('btnMessages');
    if (msgBtn) {
      msgBtn.addEventListener('click', function () {
        ui.unreadMessages = 0;
        renderHeaderAndUser();
        renderChatMessages();
        openModal('modalChat');
      });
    }

    var sendChatBtn = $('btnSendChatMsg');
    var chatInput = $('chatInput');
    if (sendChatBtn) {
      sendChatBtn.addEventListener('click', sendChatMessage);
    }
    if (chatInput) {
      chatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendChatMessage();
        }
      });
    }
  }

  function startAuctionTimers() {
    setInterval(function () {
      var timerEls = document.querySelectorAll('[data-auction-timer]');
      for (var i = 0; i < timerEls.length; i++) {
        var el = timerEls[i];
        var lotId = el.getAttribute('data-auction-timer');
        var lot = findLotById(lotId);
        if (lot && lot.isAuction) {
          el.textContent = formatTimeLeft(lot.auctionEndsAt);
        }
      }
    }, 1000);
  }

  function init() {
    renderHeaderAndUser();
    renderSidebarFilters();
    renderCatalog();
    bindEvents();
    startAuctionTimers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
