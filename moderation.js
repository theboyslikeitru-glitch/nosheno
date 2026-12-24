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

  var state = {
    tab: 'pending',
    query: '',
    resolved: {},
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
    return pending.filter(function (item) { return !state.resolved[item.id]; });
  }

  function allItems() {
    return pending.concat(reports);
  }

  function matchesQuery(item, query) {
    if (!query) return true;
    var haystack = [item.id, item.title, item.category, item.seller, item.reportReason || '', item.note || ''].join(' ').toLowerCase();
    return haystack.indexOf(query.toLowerCase()) !== -1;
  }

  function renderStats() {
    var pendingLeft = pending.filter(function (item) { return !state.resolved[item.id]; }).length;
    var reportsLeft = reports.filter(function (item) { return !state.resolved[item.id]; }).length;
    document.getElementById('statPending').textContent = pendingLeft;
    document.getElementById('statReports').textContent = reportsLeft;
    var blocks = window.NoshenoBlocks ? window.NoshenoBlocks.countActive() : 0;
    document.getElementById('statBlocks').textContent = blocks;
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
    headEl.className = 'mod-list-head' + (state.tab === 'reports' ? ' reports-mode' : '');
    headEl.innerHTML = state.tab === 'reports'
      ? '<span>Объявление</span><span>Категория</span><span>Продавец</span><span>Отправлено</span><span>Жалоба</span><span></span>'
      : '<span>Объявление</span><span>Категория</span><span>Продавец</span><span>Отправлено</span><span>Медиа</span><span></span>';

    if (!items.length) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      emptyTextEl.textContent = state.query
        ? 'По запросу ничего не найдено. Попробуйте название, ID или никнейм продавца.'
        : state.tab === 'pending'
          ? 'На проверке не осталось объявлений.'
          : 'Новых жалоб нет.';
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
    var resolved = state.resolved[item.id];
    var decision = resolved && resolved.decision;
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
          '<div><b>только что</b></div>' +
          '<div style="margin-top:6px">' + esc((resolved && resolved.note) || decisionNote(decision)) + '</div>' +
        '</div>' +
        '<p style="margin-top:14px">' + decisionNote(decision) + '</p>' +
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
        '</div>';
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

  /* ============================================================
     Account access blocks
     ============================================================ */

  var ACCOUNT_INDEX_KEY = 'nosheno_accounts_v1';
  var ACCOUNT_STATE_PREFIX = 'nosheno_account_state_v1_';
  var MAIN_STATE_KEY = 'nosheno_market_v1';

  var blockUi = {
    user: null,
    query: '',
    type: 'freeze',
    days: '7',
    reason: '',
    error: '',
    created: null,
    lookupCode: '',
    lookupBlock: null,
    lookupError: '',
    confirmLift: false
  };

  function readJsonKey(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || 'null');
      return value == null ? fallback : value;
    } catch (e) { return fallback; }
  }

  function formatDateTime(value) {
    var d = new Date(Number(value) || Date.now());
    if (isNaN(d.getTime())) return '—';
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear() +
      ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function userRecord(nickname, userId, accountId, createdAt) {
    return {
      nickname: String(nickname || 'Без никнейма'),
      userId: String(userId || ''),
      accountId: String(accountId || ''),
      createdAt: Number(createdAt) || 0
    };
  }

  function findAccountByUserId(value) {
    var q = String(value || '').trim().toLowerCase();
    if (!q) return null;
    var list = readJsonKey(ACCOUNT_INDEX_KEY, []);
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        var rec = list[i] || {};
        if (String(rec.userId || '').toLowerCase() === q) {
          return userRecord(rec.nickname, rec.userId, rec.id, rec.createdAt);
        }
      }
    }
    var main = readJsonKey(MAIN_STATE_KEY, null);
    if (main && main.user && String(main.user.userId || '').toLowerCase() === q) {
      return userRecord(main.user.nickname, main.user.userId, main.auth && main.auth.accountId, main.user.joinedAt);
    }
    try {
      for (var k = 0; k < localStorage.length; k++) {
        var key = localStorage.key(k);
        if (!key || key.indexOf(ACCOUNT_STATE_PREFIX) !== 0) continue;
        var snap = readJsonKey(key, null);
        if (snap && snap.user && String(snap.user.userId || '').toLowerCase() === q) {
          return userRecord(snap.user.nickname, snap.user.userId, snap.auth && snap.auth.accountId, snap.user.joinedAt);
        }
      }
    } catch (e) {}
    return null;
  }

  function blockTypeLabel(type) {
    return type === 'permanent' ? 'Ограничение доступа навсегда' : 'Заморозка доступа';
  }

  function blockStatusMeta(block) {
    var status = window.NoshenoBlocks ? window.NoshenoBlocks.statusOf(block) : 'missing';
    if (status === 'active') return { label: 'Активна', cls: 'active' };
    if (status === 'lifted') return { label: 'Снята', cls: 'lifted' };
    if (status === 'expired') return { label: 'Истекла', cls: 'expired' };
    return { label: 'Не найдена', cls: 'missing' };
  }

  function copyValue(text) {
    function done() { toast('Номер скопирован', 'is-success'); }
    function fallback() {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        done();
      } catch (e) { toast('Не удалось скопировать номер', 'is-danger'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function blockModalShell(kicker, title, body, extraClass) {
    return '<div class="mod-backdrop" data-backdrop-close="1">' +
      '<div class="mod-modal mod-block-modal ' + (extraClass || '') + '" role="dialog" aria-modal="true" aria-labelledby="modBlockTitle">' +
        '<div class="mod-modal-head"><div><div class="mod-modal-kicker">' + kicker + '</div><h2 id="modBlockTitle">' + title + '</h2></div>' +
          '<button type="button" class="mod-modal-close" data-close-modal="1" aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>' +
        '</div>' +
        '<div class="mod-block-body">' + body + '</div>' +
      '</div>' +
    '</div>';
  }

  function blockSearchHtml() {
    return '<div class="mod-block-search">' +
      '<label for="blockUserId">ID пользователя</label>' +
      '<div class="mod-block-search-row">' +
        '<input id="blockUserId" type="text" value="' + esc(blockUi.query) + '" placeholder="nsh-000000" autocomplete="off" spellcheck="false">' +
        '<button type="button" class="mod-block-search-btn" data-block-search>Найти</button>' +
      '</div>' +
      '<p>Введите ID из профиля пользователя, например <b>nsh-482731</b>.</p>' +
    '</div>';
  }

  function blockUserHtml(user) {
    return '<div class="mod-found-user">' +
      '<span class="mod-found-avatar">' + esc(String(user.nickname || '?').charAt(0).toUpperCase()) + '</span>' +
      '<span class="mod-found-copy"><b>' + esc(user.nickname) + '</b><small>ID: ' + esc(user.userId) + '</small></span>' +
      '<span class="mod-found-badge">Найден</span>' +
    '</div>';
  }

  function blockCreateFormHtml() {
    var user = blockUi.user;
    var out = blockSearchHtml();
    if (blockUi.error && !user) out += '<div class="mod-block-error" role="alert">' + esc(blockUi.error) + '</div>';
    if (!user) {
      out += '<p class="mod-block-empty-hint">После поиска появятся варианты блокировки и поле причины.</p>';
      return blockModalShell('Доступы аккаунтов', 'Блокировка аккаунта', out);
    }

    out += blockUserHtml(user);
    out += '<div class="mod-block-section-label">Вариант блокировки</div>' +
      '<div class="mod-block-types">' +
        '<button type="button" class="mod-block-type' + (blockUi.type === 'freeze' ? ' is-active' : '') + '" data-block-type="freeze" aria-pressed="' + (blockUi.type === 'freeze' ? 'true' : 'false') + '">' +
          '<span class="mod-block-type-icon">' + '<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.2" stroke="currentColor" stroke-width="1.5"/><path d="M10 6.2v4.2l2.7 1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' + '</span>' +
          '<span class="mod-block-type-copy"><b>Заморозить доступ</b><small>Временная блокировка на выбранный срок</small></span>' +
          '<span class="mod-block-radio"></span>' +
        '</button>' +
        '<button type="button" class="mod-block-type danger' + (blockUi.type === 'permanent' ? ' is-active' : '') + '" data-block-type="permanent" aria-pressed="' + (blockUi.type === 'permanent' ? 'true' : 'false') + '">' +
          '<span class="mod-block-type-icon">' + '<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><rect x="3.2" y="8.8" width="13.6" height="8.8" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M6.4 8.8V6a3.6 3.6 0 0 1 7.2 0v2.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' + '</span>' +
          '<span class="mod-block-type-copy"><b>Ограничить доступ (Навсегда)</b><small>Бессрочная блокировка аккаунта</small></span>' +
          '<span class="mod-block-radio"></span>' +
        '</button>' +
      '</div>';

    if (blockUi.type === 'freeze') {
      out += '<label class="mod-block-label" for="blockDays">Срок заморозки</label>' +
        '<select class="mod-block-select" id="blockDays">' +
          '<option value="1"' + (blockUi.days === '1' ? ' selected' : '') + '>1 день</option>' +
          '<option value="3"' + (blockUi.days === '3' ? ' selected' : '') + '>3 дня</option>' +
          '<option value="7"' + (blockUi.days === '7' ? ' selected' : '') + '>7 дней</option>' +
          '<option value="30"' + (blockUi.days === '30' ? ' selected' : '') + '>30 дней</option>' +
          '<option value="90"' + (blockUi.days === '90' ? ' selected' : '') + '>90 дней</option>' +
        '</select>';
    }

    out += '<label class="mod-block-label" for="blockReason">Причина блокировки <em>обязательно</em></label>' +
      '<textarea class="mod-block-textarea" id="blockReason" maxlength="600" placeholder="Что нарушил пользователь и почему доступ ограничивается">' + esc(blockUi.reason) + '</textarea>' +
      '<div class="mod-block-reason-meta"><span>Причина будет показана пользователю на экране блокировки.</span><span>' + blockUi.reason.length + ' / 600</span></div>';

    if (blockUi.error) out += '<div class="mod-block-error" role="alert">' + esc(blockUi.error) + '</div>';

    out += '<button type="button" class="mod-block-submit' + (blockUi.type === 'permanent' ? ' danger' : '') + '" data-block-submit>' +
      '<svg width="17" height="17" viewBox="0 0 20 20" fill="none"><rect x="3.2" y="8.8" width="13.6" height="8.8" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M6.4 8.8V6a3.6 3.6 0 0 1 7.2 0v2.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
      (blockUi.type === 'permanent' ? 'Ограничить доступ навсегда' : 'Заморозить доступ') +
    '</button>';

    return blockModalShell('Доступы аккаунтов', 'Блокировка аккаунта', out);
  }

  function blockCreatedHtml() {
    var block = blockUi.created;
    var body = '<div class="mod-block-success">' +
      '<span class="mod-block-success-mark"><svg width="26" height="26" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path d="m8 12.2 2.7 2.7 5.4-5.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      '<h3>Аккаунт заблокирован</h3>' +
      '<p>' + esc(block.nickname) + ' · ID: ' + esc(block.userId) + '</p>' +
      '<div class="mod-block-number"><span>Номер блокировки</span><b>' + esc(block.id) + '</b>' +
        '<button type="button" class="mod-block-copy" data-block-copy="' + esc(block.id) + '" aria-label="Скопировать номер блокировки" title="Скопировать номер">' +
          '<svg width="16" height="16" viewBox="0 0 20 20" fill="none"><rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 3h7A1.5 1.5 0 0 1 12.5 4.5V5" stroke="currentColor" stroke-width="1.5"/></svg>' +
        '</button></div>' +
      '<div class="mod-block-created-meta"><span>' + (block.type === 'permanent' ? 'Бессрочно' : 'До ' + esc(formatDateTime(block.until))) + '</span><span>' + esc(blockTypeLabel(block.type)) + '</span></div>' +
      '<p class="mod-block-created-note">Номер присвоен этой блокировке. По нему её можно найти и снять в разделе «Найти блокировку».</p>' +
      '<div class="mod-block-actions"><button type="button" class="mod-block-submit" data-close-modal="1">Готово</button>' +
      '<button type="button" class="mod-block-secondary" data-block-open>Заблокировать ещё</button></div>' +
    '</div>';
    return blockModalShell('Готово', 'Блокировка создана', body);
  }

  function renderBlockModal(focusSelector) {
    modalRoot.innerHTML = blockUi.created ? blockCreatedHtml() : blockCreateFormHtml();
    document.body.style.overflow = 'hidden';
    if (focusSelector) {
      var el = modalRoot.querySelector(focusSelector);
      if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
    }
  }

  function openBlockCreate() {
    blockUi = {
      user: null, query: '', type: 'freeze', days: '7', reason: '', error: '', created: null,
      lookupCode: '', lookupBlock: null, lookupError: '', confirmLift: false
    };
    renderBlockModal('#blockUserId');
  }

  function captureBlockForm() {
    var query = document.getElementById('blockUserId');
    if (query) blockUi.query = query.value.trim();
    var reason = document.getElementById('blockReason');
    if (reason) blockUi.reason = reason.value;
    var days = document.getElementById('blockDays');
    if (days) blockUi.days = days.value;
  }

  function searchBlockUser() {
    captureBlockForm();
    var user = findAccountByUserId(blockUi.query);
    if (!user) {
      blockUi.user = null;
      blockUi.error = 'Пользователь с таким ID не найден. Проверьте ID в профиле.';
      renderBlockModal('#blockUserId');
      return;
    }
    blockUi.user = user;
    blockUi.error = '';
    renderBlockModal(blockUi.type === 'permanent' ? '.mod-block-type.is-active' : '#blockReason');
  }

  function submitBlock() {
    captureBlockForm();
    if (!blockUi.user) {
      blockUi.error = 'Сначала найдите пользователя по ID.';
      renderBlockModal('#blockUserId');
      return;
    }
    if (!blockUi.reason.trim()) {
      blockUi.error = 'Укажите причину блокировки — без неё ограничение нельзя создать.';
      renderBlockModal('#blockReason');
      return;
    }
    if (!window.NoshenoBlocks) {
      blockUi.error = 'Не удалось создать блокировку. Обновите страницу.';
      renderBlockModal();
      return;
    }
    var existing = window.NoshenoBlocks.activeForIdentity(blockUi.user.userId, blockUi.user.accountId);
    if (existing) {
      blockUi.error = 'У аккаунта уже есть активная блокировка ' + existing.id + '. Сначала снимите её в разделе «Найти блокировку».';
      renderBlockModal();
      return;
    }
    var block = window.NoshenoBlocks.create({
      userId: blockUi.user.userId,
      accountId: blockUi.user.accountId,
      nickname: blockUi.user.nickname,
      type: blockUi.type,
      days: Number(blockUi.days) || 7,
      reason: blockUi.reason
    });
    blockUi.created = block;
    blockUi.error = '';
    renderBlockModal('.mod-block-copy');
    renderStats();
    toast('Блокировка ' + block.id + ' создана', 'is-success');
  }

  function blockLookupResultHtml(block) {
    var meta = blockStatusMeta(block);
    var out = '<div class="mod-block-record">' +
      '<div class="mod-block-record-head"><span class="mod-block-state ' + meta.cls + '">' + meta.label + '</span>' +
        '<span class="mod-block-record-code">' + esc(block.id) + '</span></div>' +
      '<div class="mod-block-record-user"><span class="mod-found-avatar">' + esc(String(block.nickname || '?').charAt(0).toUpperCase()) + '</span>' +
        '<span class="mod-found-copy"><b>' + esc(block.nickname || 'Без никнейма') + '</b><small>ID: ' + esc(block.userId) + '</small></span></div>' +
      '<dl class="mod-block-details">' +
        '<div><dt>Тип</dt><dd>' + esc(blockTypeLabel(block.type)) + '</dd></div>' +
        '<div><dt>Причина</dt><dd>' + esc(block.reason) + '</dd></div>' +
        '<div><dt>Создана</dt><dd>' + esc(formatDateTime(block.createdAt)) + '</dd></div>' +
        (block.type === 'freeze' ? '<div><dt>Действует до</dt><dd>' + esc(formatDateTime(block.until)) + '</dd></div>' : '') +
        (block.liftedAt ? '<div><dt>Снята</dt><dd>' + esc(formatDateTime(block.liftedAt)) + '</dd></div>' : '') +
      '</dl>' +
      '<button type="button" class="mod-block-copy-line" data-block-copy="' + esc(block.id) + '">' +
        '<svg width="15" height="15" viewBox="0 0 20 20" fill="none"><rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 3h7A1.5 1.5 0 0 1 12.5 4.5V5" stroke="currentColor" stroke-width="1.5"/></svg>' +
        'Скопировать номер' +
      '</button>';

    if (meta.cls === 'active') {
      if (blockUi.confirmLift) {
        out += '<div class="mod-block-confirm"><b>Снять блокировку?</b><p>Пользователь снова получит доступ к сайту. Номер блокировки останется в системе.</p>' +
          '<div class="mod-block-confirm-actions"><button type="button" class="mod-block-submit" data-block-lift-confirm>Да, снять блокировку</button>' +
          '<button type="button" class="mod-block-secondary" data-block-lift-cancel>Отмена</button></div></div>';
      } else {
        out += '<button type="button" class="mod-block-submit danger" data-block-lift>Снять блокировку</button>';
      }
    }
    return out + '</div>';
  }

  function blockLookupHtml() {
    var out = '<div class="mod-block-search">' +
      '<label for="blockLookupCode">Номер блокировки</label>' +
      '<div class="mod-block-search-row">' +
        '<input id="blockLookupCode" type="text" value="' + esc(blockUi.lookupCode) + '" placeholder="BLK-XXXXXXXX" autocomplete="off" spellcheck="false">' +
        '<button type="button" class="mod-block-search-btn" data-block-lookup>Найти</button>' +
      '</div>' +
      '<p>Номер выдаётся при блокировке и показывается пользователю на экране ограничения.</p>' +
    '</div>';
    if (blockUi.lookupError) out += '<div class="mod-block-error" role="alert">' + esc(blockUi.lookupError) + '</div>';
    if (blockUi.lookupBlock) out += blockLookupResultHtml(blockUi.lookupBlock);
    return blockModalShell('Доступы аккаунтов', 'Поиск блокировки', out);
  }

  function renderBlockLookup(focusSelector) {
    modalRoot.innerHTML = blockLookupHtml();
    document.body.style.overflow = 'hidden';
    if (focusSelector) {
      var el = modalRoot.querySelector(focusSelector);
      if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
    }
  }

  function openBlockLookup() {
    blockUi = {
      user: null, query: '', type: 'freeze', days: '7', reason: '', error: '', created: null,
      lookupCode: '', lookupBlock: null, lookupError: '', confirmLift: false
    };
    renderBlockLookup('#blockLookupCode');
  }

  function lookupBlock() {
    var input = document.getElementById('blockLookupCode');
    blockUi.lookupCode = input ? input.value.trim().toUpperCase() : '';
    var block = window.NoshenoBlocks ? window.NoshenoBlocks.find(blockUi.lookupCode) : null;
    if (!block) {
      blockUi.lookupBlock = null;
      blockUi.lookupError = 'Блокировка с таким номером не найдена. Проверьте номер и попробуйте снова.';
      renderBlockLookup('#blockLookupCode');
      return;
    }
    blockUi.lookupBlock = block;
    blockUi.lookupError = '';
    blockUi.confirmLift = false;
    renderBlockLookup('.mod-block-state');
  }

  function liftBlock() {
    if (!blockUi.lookupBlock || !window.NoshenoBlocks) return;
    var block = window.NoshenoBlocks.lift(blockUi.lookupBlock.id);
    if (!block) {
      blockUi.lookupError = 'Не удалось снять блокировку. Попробуйте ещё раз.';
      renderBlockLookup();
      return;
    }
    blockUi.lookupBlock = block;
    blockUi.confirmLift = false;
    renderBlockLookup('.mod-block-state');
    renderStats();
    toast('Блокировка ' + block.id + ' снята', 'is-success');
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
    closeModal();
    render();
    if (decision === 'approved') toast('Объявление одобрено. Статус обновлён.', 'is-success');
    else if (decision === 'changes') toast('Запрошены исправления. Продавец увидит комментарий.', 'is-warn');
    else toast('Объявление отклонено. Причина сохранена.', 'is-danger');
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

  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-block-open]')) {
      openBlockCreate();
      return;
    }
    if (event.target.closest('[data-block-find]')) {
      openBlockLookup();
      return;
    }
    var search = event.target.closest('[data-block-search]');
    if (search) {
      searchBlockUser();
      return;
    }
    var type = event.target.closest('[data-block-type]');
    if (type) {
      captureBlockForm();
      blockUi.type = type.getAttribute('data-block-type') === 'permanent' ? 'permanent' : 'freeze';
      blockUi.error = '';
      renderBlockModal(blockUi.type === 'freeze' ? '#blockReason' : '#blockReason');
      return;
    }
    if (event.target.closest('[data-block-submit]')) {
      submitBlock();
      return;
    }
    var copy = event.target.closest('[data-block-copy]');
    if (copy) {
      copyValue(copy.getAttribute('data-block-copy') || '');
      return;
    }
    if (event.target.closest('[data-block-lookup]')) {
      lookupBlock();
      return;
    }
    if (event.target.closest('[data-block-lift]')) {
      blockUi.confirmLift = true;
      renderBlockLookup('.mod-block-confirm');
      return;
    }
    if (event.target.closest('[data-block-lift-confirm]')) {
      liftBlock();
      return;
    }
    if (event.target.closest('[data-block-lift-cancel]')) {
      blockUi.confirmLift = false;
      renderBlockLookup();
    }
  });

  document.addEventListener('input', function (event) {
    if (event.target.id === 'blockReason') {
      blockUi.reason = event.target.value;
      var meta = modalRoot.querySelector('.mod-block-reason-meta span:last-child');
      if (meta) meta.textContent = event.target.value.length + ' / 600';
    }
  });

  document.addEventListener('change', function (event) {
    if (event.target.id === 'blockDays') blockUi.days = event.target.value;
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter') return;
    if (event.target.id === 'blockUserId') { event.preventDefault(); searchBlockUser(); }
    if (event.target.id === 'blockLookupCode') { event.preventDefault(); lookupBlock(); }
  });

  window.addEventListener('storage', function (event) {
    if (event.key === (window.NoshenoBlocks && window.NoshenoBlocks.key)) renderStats();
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
