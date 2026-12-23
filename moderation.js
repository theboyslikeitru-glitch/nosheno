(function () {
  'use strict';

  var pending = [
    {
      id: 'MOD-1042', title: 'Кружевной комплект Aurora', category: 'Комплекты белья', seller: 'nsh-luna88',
      submitted: '19.12.2026, 14:20', photos: 4, video: true, price: 68, size: 'M', wear: '1–2 дня',
      desc: 'Комплект из мягкого кружева: бралетт и трусики. Носился один раз, следов носки нет. Отправка в непрозрачной упаковке.',
      reportReason: '', reportCount: 0, thumb: 'm1'
    },
    {
      id: 'MOD-1041', title: 'Атласное боди Midnight', category: 'Боди и корсеты', seller: 'nsh-velvet23',
      submitted: '19.12.2026, 12:05', photos: 3, video: false, price: 54, size: 'S', wear: 'до 24 часов',
      desc: 'Гладкое атласное боди с регулируемыми бретелями. Примерялось дома, на улице не носилось. Цвет — глубокий чёрный.',
      reportReason: '', reportCount: 0, thumb: 'm2'
    },
    {
      id: 'MOD-1039', title: 'Чулки с кружевной резинкой', category: 'Чулки и колготки', seller: 'nsh-mira_07',
      submitted: '18.12.2026, 21:40', photos: 2, video: true, price: 29, size: '36–38', wear: '1–2 дня',
      desc: 'Тонкие чулки с широкой кружевной резинкой. Без зацепок и затяжек, фото при дневном свете. Видео показывает посадку.',
      reportReason: '', reportCount: 0, thumb: 'm3'
    },
    {
      id: 'MOD-1037', title: 'Кроп-топ Soft Pink', category: 'Топы и майки', seller: 'nsh-peach',
      submitted: '18.12.2026, 17:12', photos: 2, video: false, price: 22, size: 'XS', wear: 'до 24 часов',
      desc: 'Мягкий хлопковый кроп-топ в пудрово-розовом оттенке. Носился пару часов, стиран при 30°. Без дефектов.',
      reportReason: '', reportCount: 0, thumb: 'm4'
    },
    {
      id: 'MOD-1035', title: 'Купальник Pearl', category: 'Купальники', seller: 'nsh-iris',
      submitted: '18.12.2026, 09:30', photos: 5, video: true, price: 47, size: 'M', wear: '2–3 дня',
      desc: 'Раздельный купальник с жемчужной фурнитурой. Чашки без поролона, завязки регулируются. Есть видео с примеркой.',
      reportReason: '', reportCount: 0, thumb: 'm5'
    }
  ];

  var reports = [
    {
      id: 'RPT-2214', title: 'Винтажный комплект Noir', category: 'Комплекты белья', seller: 'nsh-noir',
      submitted: '19.12.2026, 13:05', photos: 3, video: false, price: 61, size: 'S', wear: '5+ дней',
      desc: 'Комплект в винтажном стиле. В карточке заявлено состояние «как новое», но покупатель сообщает о затяжках на чашке.',
      reportReason: 'Фото не соответствует товару', reportCount: 4, reportFrom: 'nsh-peach', reportDate: '19.12.2026, 13:02', thumb: 'm2'
    },
    {
      id: 'RPT-2211', title: 'Боди Latex Doll', category: 'Боди и корсеты', seller: 'nsh-doll',
      submitted: '19.12.2026, 10:18', photos: 4, video: true, price: 79, size: 'XS', wear: 'не носилось',
      desc: 'Боди с эффектом латекса. В описании указан сторонний мессенджер для «быстрой связи» — это нарушает правила площадки.',
      reportReason: 'Контакты в описании', reportCount: 2, reportFrom: 'nsh-mira_07', reportDate: '19.12.2026, 10:11', thumb: 'm6'
    },
    {
      id: 'RPT-2207', title: 'Пояс для чулок Velvet', category: 'Аксессуары к белью', seller: 'nsh-ardor',
      submitted: '18.12.2026, 19:26', photos: 2, video: false, price: 18, size: 'M', wear: '1–2 дня',
      desc: 'Бархатный пояс для чулок с металлическими застёжками. Несколько жалоб на запах парфюма, хотя в описании указано «без аромата».',
      reportReason: 'Несоответствие описанию', reportCount: 3, reportFrom: 'nsh-luna88', reportDate: '18.12.2026, 19:20', thumb: 'm4'
    },
    {
      id: 'RPT-2203', title: 'Комплект Rose Garden', category: 'Комплекты белья', seller: 'nsh-roses',
      submitted: '18.12.2026, 16:44', photos: 1, video: false, price: 35, size: 'L', wear: '3–4 дня',
      desc: 'Комплект с вышивкой розами. В жалобе указано, что часть фотографий повторяет изображения из другого объявления.',
      reportReason: 'Повторяющиеся фото', reportCount: 2, reportFrom: 'nsh-peach', reportDate: '18.12.2026, 16:40', thumb: 'm1'
    }
  ];

  var initialHistory = [
    {
      id: 'MOD-1028', title: 'Атласный топ Pearl', category: 'Топы и майки', seller: 'nsh-mira_07',
      submitted: '17.12.2026, 11:05', decidedAt: '17.12.2026, 11:42', photos: 3, video: false,
      decision: 'approved', note: 'Фото и описание соответствуют правилам.', thumb: 'm4'
    },
    {
      id: 'MOD-1025', title: 'Кружевные трусики Blush', category: 'Трусики', seller: 'nsh-peach',
      submitted: '17.12.2026, 09:14', decidedAt: '17.12.2026, 10:03', photos: 4, video: false,
      decision: 'changes', note: 'Добавить фото бирки и общий план товара.', thumb: 'm1'
    },
    {
      id: 'MOD-1021', title: 'Колготки Sheer Black', category: 'Чулки и колготки', seller: 'nsh-noir',
      submitted: '16.12.2026, 22:30', decidedAt: '16.12.2026, 23:11', photos: 2, video: true,
      decision: 'rejected', note: 'В описании указан сторонний мессенджер.', thumb: 'm3'
    },
    {
      id: 'MOD-1018', title: 'Бюстгальтер Cloud', category: 'Бюстгальтеры и бралетты', seller: 'nsh-luna88',
      submitted: '16.12.2026, 17:24', decidedAt: '16.12.2026, 18:02', photos: 5, video: false,
      decision: 'approved', note: 'Проверка медиа пройдена.', thumb: 'm2'
    },
    {
      id: 'MOD-1013', title: 'Боди Satin Bow', category: 'Боди и корсеты', seller: 'nsh-velvet23',
      submitted: '16.12.2026, 12:08', decidedAt: '16.12.2026, 12:55', photos: 3, video: true,
      decision: 'changes', note: 'Уточнить состав ткани и срок носки.', thumb: 'm6'
    },
    {
      id: 'MOD-1009', title: 'Купальник Lagoon', category: 'Купальники', seller: 'nsh-iris',
      submitted: '15.12.2026, 20:11', decidedAt: '15.12.2026, 21:20', photos: 4, video: false,
      decision: 'approved', note: 'Категория и цена соответствуют карточке.', thumb: 'm5'
    }
  ];

  var state = {
    tab: 'pending',
    query: '',
    resolved: {},
    history: initialHistory.slice(),
    selected: null
  };

  var listEl = document.getElementById('modList');
  var emptyEl = document.getElementById('modEmpty');
  var emptyTextEl = document.getElementById('modEmptyText');
  var headEl = document.getElementById('modListHead');
  var modalRoot = document.getElementById('modModalRoot');
  var toastRoot = document.getElementById('modToastRoot');

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function mediaLabel(item, full) {
    var photoText = item.photos ? (full ? 'Фото ' + item.photos : item.photos + ' фото') : 'Без фото';
    return photoText + (item.video ? ' · видео' : '');
  }

  function mediaChips(item) {
    var out = '<span class="mod-media">';
    if (item.photos) {
      out += '<span class="mod-media-chip"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.7" y="3.2" width="14.6" height="13.6" rx="2.2" stroke="currentColor" stroke-width="1.5"/><circle cx="7.2" cy="7.6" r="1.3" fill="currentColor"/><path d="m4.2 14.6 3.9-3.7 2.4 2.2 2.7-2.6 2.8 2.7" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>Фото ' + item.photos + '</span>';
    }
    if (item.video) {
      out += '<span class="mod-media-chip video"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.6" y="4.2" width="10.2" height="11.6" rx="2.2" stroke="currentColor" stroke-width="1.5"/><path d="m13.2 8 4.2-2.5v9L13.2 12" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>Видео</span>';
    }
    if (!item.photos && !item.video) out += '<span class="mod-media-chip">Без медиа</span>';
    out += '</span>';
    return out;
  }

  function statusIcon(kind) {
    if (kind === 'approved') return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2.4 6.2 2.2 2.2 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (kind === 'changes') return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6 1.6 11 10.4H1L6 1.6Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M6 4.6v2.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="6" cy="8.8" r=".7" fill="currentColor"/></svg>';
    if (kind === 'rejected') return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m3 3 6 6M9 3 3 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><circle cx="6" cy="6" r="4.3" stroke="currentColor" stroke-width="1.3"/><path d="M6 3.6v2.9l1.7 1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  }

  function statusChip(kind) {
    if (kind === 'approved') return '<span class="mod-status approved">' + statusIcon(kind) + 'Опубликовано</span>';
    if (kind === 'changes') return '<span class="mod-status changes">' + statusIcon(kind) + 'Запрошены исправления</span>';
    if (kind === 'rejected') return '<span class="mod-status rejected">' + statusIcon(kind) + 'Отклонено</span>';
    return '<span class="mod-status pending">' + statusIcon(kind) + 'На проверке</span>';
  }

  function currentItems() {
    if (state.tab === 'reports') {
      return reports.filter(function (item) { return !state.resolved[item.id]; });
    }
    if (state.tab === 'history') return state.history.slice();
    return pending.filter(function (item) { return !state.resolved[item.id]; });
  }

  function allItems() {
    return pending.concat(reports).concat(state.history);
  }

  function matchesQuery(item, query) {
    if (!query) return true;
    var haystack = [item.id, item.title, item.category, item.seller, item.reportReason || '', item.note || ''].join(' ').toLowerCase();
    return haystack.indexOf(query.toLowerCase()) !== -1;
  }

  function renderStats() {
    var pendingLeft = pending.filter(function (item) { return !state.resolved[item.id]; }).length;
    var reportsLeft = reports.filter(function (item) { return !state.resolved[item.id]; }).length;
    var today = 3 + Math.max(0, state.history.length - initialHistory.length);
    document.getElementById('statPending').textContent = pendingLeft;
    document.getElementById('statReports').textContent = reportsLeft;
    document.getElementById('statToday').textContent = today;
    document.getElementById('tabPendingCount').textContent = pendingLeft;
    document.getElementById('tabReportsCount').textContent = reportsLeft;
  }

  function rowHtml(item, index, mode) {
    var thumbClass = item.thumb || ['m1', 'm2', 'm3', 'm4', 'm5'][index % 5];
    var lotCell = '<span class="mod-lot-cell">' +
      '<span class="mod-thumb ' + thumbClass + '"><span>Фото</span></span>' +
      '<span class="mod-lot-copy"><b>' + esc(item.title) + '</b>' +
        '<small>' + esc(item.id) + '<i></i>' + esc(mediaLabel(item, false)) + '</small>' +
      '</span></span>';

    var categoryCell = '<span class="mod-cell" data-label="Категория"><b>' + esc(item.category) + '</b></span>';
    var sellerCell = '<span class="mod-cell" data-label="Продавец"><b class="mod-id">' + esc(item.seller) + '</b></span>';

    if (mode === 'reports') {
      return '<button type="button" class="mod-row reports-mode" data-open="' + esc(item.id) + '">' +
        lotCell +
        categoryCell +
        sellerCell +
        '<span class="mod-cell" data-label="Отправлено"><b>' + esc(item.submitted) + '</b></span>' +
        '<span class="mod-cell mod-report-cell" data-label="Жалоба"><strong>' + esc(item.reportReason) + '</strong><small>' + item.reportCount + ' жалобы · ' + esc(item.reportFrom) + '</small></span>' +
        '<span class="mod-row-arrow" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M5.7 3.4 10.3 8l-4.6 4.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      '</button>';
    }

    if (mode === 'history') {
      return '<button type="button" class="mod-row history-mode" data-open="' + esc(item.id) + '">' +
        lotCell +
        categoryCell +
        sellerCell +
        '<span class="mod-cell" data-label="Решение"><b>' + esc(item.decidedAt) + '</b><small>' + esc(item.note) + '</small></span>' +
        '<span class="mod-cell" data-label="Статус">' + statusChip(item.decision) + '</span>' +
        '<span class="mod-row-arrow" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M5.7 3.4 10.3 8l-4.6 4.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      '</button>';
    }

    return '<button type="button" class="mod-row" data-open="' + esc(item.id) + '">' +
      lotCell +
      categoryCell +
      sellerCell +
      '<span class="mod-cell" data-label="Отправлено"><b>' + esc(item.submitted) + '</b></span>' +
      '<span data-label="Медиа">' + mediaChips(item) + '</span>' +
      '<span class="mod-row-arrow" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M5.7 3.4 10.3 8l-4.6 4.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
    '</button>';
  }

  function render() {
    renderStats();
    var items = currentItems().filter(function (item) { return matchesQuery(item, state.query); });
    headEl.className = 'mod-list-head' + (state.tab === 'reports' ? ' reports-mode' : state.tab === 'history' ? ' history-mode' : '');
    headEl.innerHTML = state.tab === 'reports'
      ? '<span>Объявление</span><span>Категория</span><span>Продавец</span><span>Отправлено</span><span>Жалоба</span><span></span>'
      : state.tab === 'history'
        ? '<span>Объявление</span><span>Категория</span><span>Продавец</span><span>Решение</span><span>Статус</span><span></span>'
        : '<span>Объявление</span><span>Категория</span><span>Продавец</span><span>Отправлено</span><span>Медиа</span><span></span>';

    if (!items.length) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      emptyTextEl.textContent = state.query
        ? 'По запросу ничего не найдено. Попробуйте название, ID или никнейм продавца.'
        : state.tab === 'pending'
          ? 'На проверке не осталось объявлений. Решения сохранены во вкладке «История решений».'
          : state.tab === 'reports'
            ? 'Новых жалоб нет. Решения по прежним жалобам доступны в истории.'
            : 'Здесь появятся решения по объявлениям.';
    } else {
      emptyEl.hidden = true;
      listEl.innerHTML = items.map(function (item, i) { return rowHtml(item, i, state.tab); }).join('');
    }

    document.querySelectorAll('.mod-tab').forEach(function (tab) {
      var active = tab.getAttribute('data-tab') === state.tab;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function findItem(id) {
    var all = allItems();
    for (var i = 0; i < all.length; i++) if (String(all[i].id) === String(id)) return all[i];
    return null;
  }

  function gallery(item) {
    var classes = item.video ? ['s1 big', 's2', 's3'] : ['s1 big', 's2', 's3'];
    var labels = ['Фото 1', 'Фото 2', item.video ? 'Видео' : 'Фото 3'];
    var out = '<div class="mod-gallery">';
    for (var i = 0; i < 3; i++) {
      out += '<div class="mod-shot ' + classes[i] + '" data-label="' + labels[i] + '">';
      if (i === 2 && item.video) {
        out += '<span class="mod-video-play"><span><svg width="17" height="17" viewBox="0 0 18 18" fill="none"><path d="M7 4.7v8.6L13.5 9 7 4.7Z" fill="currentColor"/></svg></span></span>';
      }
      out += '</div>';
    }
    return out + '</div>';
  }

  function decisionNote(decision) {
    if (decision === 'approved') return 'Объявление одобрено и готово к публикации.';
    if (decision === 'changes') return 'Продавец получит список исправлений и сможет отправить карточку снова.';
    return 'Объявление отклонено. Продавец увидит причину решения.';
  }

  function modalHtml(item) {
    var isHistory = state.tab === 'history';
    var resolved = state.resolved[item.id];
    var decision = isHistory ? item.decision : (resolved && resolved.decision);
    var reportBlock = item.reportReason
      ? '<div class="mod-report-note"><svg width="15" height="15" viewBox="0 0 18 18" fill="none"><path d="M9 3.3 15.8 15H2.2L9 3.3Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 7.3v3.4M9 13.1v.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><span><b>Жалоба:</b> ' + esc(item.reportReason) + '<br>' + item.reportCount + ' обращения · ' + esc(item.reportFrom) + ' · ' + esc(item.reportDate) + '</span></div>'
      : '';
    var facts = '<div class="mod-preview-facts">' +
      '<div class="mod-fact"><span>Продавец</span><b>' + esc(item.seller) + '</b></div>' +
      '<div class="mod-fact"><span>Отправлено</span><b>' + esc(item.submitted) + '</b></div>' +
      '<div class="mod-fact"><span>Медиа</span><b>' + esc(mediaLabel(item, true)) + '</b></div>' +
    '</div>';
    var preview = '<div class="mod-preview">' + gallery(item) +
      '<div class="mod-preview-meta"><span class="mod-pill pink">' + esc(item.category) + '</span><span class="mod-pill">' + esc(item.size || 'Размер не указан') + '</span>' + (item.wear ? '<span class="mod-pill">Носил: ' + esc(item.wear) + '</span>' : '') + '</div>' +
      '<h3 class="mod-preview-title">' + esc(item.title) + '</h3>' +
      '<div class="mod-preview-price">' + (item.price ? esc(item.price) + ' USDT <small>≈ ' + Math.round(Number(item.price) * 86.04) + ' ₽</small>' : 'Цена не указана') + '</div>' +
      '<p class="mod-preview-desc">' + esc(item.desc || item.note || 'Описание в карточке отсутствует.') + '</p>' +
      facts + reportBlock +
    '</div>';

    var side = '<aside class="mod-decision">';
    if (decision) {
      side += '<h3>Решение</h3>' +
        '<div class="mod-decided">' + statusChip(decision) +
          '<div><b>' + (isHistory ? esc(item.decidedAt) : 'только что') + '</b></div>' +
          '<div style="margin-top:6px">' + esc(isHistory ? item.note : (resolved && resolved.note) || decisionNote(decision)) + '</div>' +
        '</div>' +
        '<p style="margin-top:14px">' + decisionNote(decision) + '</p>' +
        '<div class="mod-decision-note"><svg width="14" height="14" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.8" stroke="currentColor" stroke-width="1.3"/><path d="M9 8v4.2M9 5.6v.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg><span>Это демонстрационный макет. Решение никуда не отправляется и не меняет данные площадки.</span></div>' +
        '<div class="mod-decision-actions"><button type="button" class="mod-decision-btn approve" data-close-modal="1">Вернуться к очереди</button></div>';
    } else {
      side += '<h3>Решение по объявлению</h3>' +
        '<p>Проверьте медиа, описание и категорию. Комментарий увидит продавец.</p>' +
        '<label class="mod-decision-label" for="modDecisionNote">Комментарий</label>' +
        '<textarea id="modDecisionNote" placeholder="Что проверить или что нужно исправить"></textarea>' +
        '<div class="mod-quick-reasons">' +
          '<button type="button" class="mod-reason" data-reason="Недостаточно фото товара">Недостаточно фото</button>' +
          '<button type="button" class="mod-reason" data-reason="Описание не соответствует фотографиям">Описание не совпадает</button>' +
          '<button type="button" class="mod-reason" data-reason="Нужен общий план и фото бирки">Нужен общий план</button>' +
          '<button type="button" class="mod-reason" data-reason="В описании есть контакты или ссылка">Контакты в описании</button>' +
        '</div>' +
        '<div class="mod-decision-actions">' +
          '<button type="button" class="mod-decision-btn approve" data-decision="approved">' + '<svg width="16" height="16" viewBox="0 0 18 18" fill="none"><path d="m3.7 9.3 3.3 3.2 7.3-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Одобрить</button>' +
          '<button type="button" class="mod-decision-btn changes" data-decision="changes">Запросить исправления</button>' +
          '<button type="button" class="mod-decision-btn reject" data-decision="rejected">Отклонить</button>' +
        '</div>' +
        '<div class="mod-decision-note"><svg width="14" height="14" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.8" stroke="currentColor" stroke-width="1.3"/><path d="M9 8v4.2M9 5.6v.1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg><span>Демо-режим: статус меняется только на этой странице. Настоящая публикация не происходит.</span></div>';
    }
    side += '</aside>';

    return '<div class="mod-backdrop" data-backdrop-close="1">' +
      '<div class="mod-modal" role="dialog" aria-modal="true" aria-labelledby="modModalTitle">' +
        '<div class="mod-modal-head"><div><div class="mod-modal-kicker">' + esc(item.id) + ' ' + (decision ? statusChip(decision) : statusChip('pending')) + '</div><h2 id="modModalTitle">' + (reportBlock ? 'Жалоба на объявление' : 'Проверка объявления') + '</h2></div>' +
          '<button type="button" class="mod-modal-close" data-close-modal="1" aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>' +
        '</div>' +
        '<div class="mod-modal-body">' + preview + side + '</div>' +
      '</div>' +
    '</div>';
  }

  function openItem(id) {
    var item = findItem(id);
    if (!item) return;
    state.selected = item;
    modalRoot.innerHTML = modalHtml(item);
    document.body.style.overflow = 'hidden';
    var close = modalRoot.querySelector('.mod-modal-close');
    if (close) close.focus();
  }

  function closeModal() {
    modalRoot.innerHTML = '';
    document.body.style.overflow = '';
    state.selected = null;
  }

  var TOAST_ICONS = {
    'is-success': '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.3"/><path d="m4.2 7.2 1.9 1.9 3.7-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'is-warn': '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 1.8 13 12.2H1L7 1.8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M7 5.2v3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="7" cy="10.1" r=".8" fill="currentColor"/></svg>',
    'is-danger': '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.3"/><path d="m4.6 4.6 4.8 4.8M9.4 4.6 4.6 9.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    'is-info': '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.3"/><path d="M7 6.2v3.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="7" cy="4.2" r=".8" fill="currentColor"/></svg>'
  };

  function toast(message, kind) {
    var el = document.createElement('div');
    var type = kind || 'is-info';
    el.className = 'mod-toast ' + type;
    el.setAttribute('role', type === 'is-danger' || type === 'is-warn' ? 'alert' : 'status');
    el.innerHTML = '<span class="mod-toast-icon">' + (TOAST_ICONS[type] || TOAST_ICONS['is-info']) + '</span><span>' + esc(message) + '</span>';
    toastRoot.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }

  function nowLabel() {
    var d = new Date();
    var date = String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
    return date + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function decide(decision) {
    var item = state.selected;
    if (!item) return;
    var note = document.getElementById('modDecisionNote');
    var text = note ? note.value.trim() : '';
    if (!text) {
      text = decision === 'approved' ? 'Фото и описание соответствуют правилам.' : decision === 'changes' ? 'Нужны дополнительные фото и уточнение описания.' : 'Объявление нарушает правила площадки.';
    }
    state.resolved[item.id] = { decision: decision, note: text, decidedAt: nowLabel() };
    state.history.unshift({
      id: item.id, title: item.title, category: item.category, seller: item.seller,
      submitted: item.submitted, decidedAt: nowLabel(), photos: item.photos, video: item.video,
      decision: decision, note: text, thumb: item.thumb, reportReason: item.reportReason || ''
    });
    closeModal();
    render();
    if (decision === 'approved') toast('Объявление одобрено. Демо-статус обновлён.', 'is-success');
    else if (decision === 'changes') toast('Запрошены исправления. Продавец увидит комментарий.', 'is-warn');
    else toast('Объявление отклонено. Причина сохранена в истории.', 'is-danger');
  }

  document.addEventListener('click', function (event) {
    var tab = event.target.closest('.mod-tab');
    if (tab) {
      state.tab = tab.getAttribute('data-tab') || 'pending';
      state.query = '';
      var search = document.getElementById('modSearch');
      if (search) search.value = '';
      render();
      return;
    }
    var row = event.target.closest('[data-open]');
    if (row) {
      openItem(row.getAttribute('data-open'));
      return;
    }
    if (event.target.closest('[data-close-modal]')) {
      closeModal();
      return;
    }
    if (event.target.matches('[data-backdrop-close]')) {
      closeModal();
      return;
    }
    var reason = event.target.closest('[data-reason]');
    if (reason) {
      var field = document.getElementById('modDecisionNote');
      if (field) { field.value = reason.getAttribute('data-reason'); field.focus(); }
      return;
    }
    var decision = event.target.closest('[data-decision]');
    if (decision) {
      decide(decision.getAttribute('data-decision'));
    }
  });

  document.getElementById('modSearch').addEventListener('input', function (event) {
    state.query = String(event.target.value || '').trim();
    render();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modalRoot.innerHTML) closeModal();
  });

  render();
})();
