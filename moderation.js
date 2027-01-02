/* NOSHENO moderation panel — demo build.
   The panel and the storefront share the same localStorage records on this
   static demo. A production build must move auth, documents and decisions to
   a server database with role checks and private file storage. */
(function () {
  'use strict';

  var STAFF_KEY = 'nosheno_moderation_staff_v1';
  var SESSION_KEY = 'nosheno_moderation_session_v1';
  var STORE_KEY = 'nosheno_moderation_store_v1';
  var THEME_KEY = 'nosheno_moderation_theme_v1';
  var MARKET_KEY = 'nosheno_market_v1';
  var ACCOUNT_PREFIX = 'nosheno_account_state_v1_';
  var ACCOUNT_INDEX_KEY = 'nosheno_accounts_v1';
  var DAY = 24 * 60 * 60 * 1000;

  var ROLE_LABELS = {
    admin: 'Администратор',
    lots: 'Модератор объявлений',
    apps: 'Модератор заявок продавцов',
    senior: 'Старший модератор',
    support: 'Поддержка'
  };

  var CATEGORY_LABELS = {
    panties: 'Трусики',
    bras: 'Бюстгальтеры и бралетты',
    sets: 'Комплекты белья',
    tops: 'Топы и майки',
    bodysuits: 'Боди и корсеты',
    stockings: 'Чулки и колготки',
    socks: 'Носки и гольфы',
    swim: 'Купальники',
    accessories: 'Аксессуары к белью',
    other: 'Другое'
  };

  var LOT_STATUS = {
    pending: { label: 'На проверке', tone: 'pending' },
    approved: { label: 'Опубликовано', tone: 'approved' },
    changes: { label: 'Нужны исправления', tone: 'changes' },
    rejected: { label: 'Отклонено', tone: 'rejected' },
    hidden: { label: 'Скрыто', tone: 'rejected' }
  };

  var REPORT_STATUS = {
    new: { label: 'Новая', tone: 'new' },
    review: { label: 'На рассмотрении', tone: 'review' },
    resolved: { label: 'Решена', tone: 'approved' },
    dismissed: { label: 'Нарушение не подтверждено', tone: 'muted' }
  };

  var APP_STATUS = {
    pending: { label: 'На проверке', tone: 'pending' },
    clarify: { label: 'Нужно уточнение', tone: 'changes' },
    review: { label: 'На дополнительной проверке', tone: 'review' },
    approved: { label: 'Одобрена', tone: 'approved' },
    rejected: { label: 'Отклонена', tone: 'rejected' }
  };

  var AREA_LABELS = {
    publications: 'Публикации',
    seller_status: 'Статус продавца',
    messages: 'Сообщения',
    account: 'Весь аккаунт'
  };

  var ui = {
    section: 'home',
    authMode: 'login',
    lots: { query: '', status: '', category: '', date: '' },
    reports: { status: '' },
    applications: { status: '' },
    users: { query: '', result: null, notFound: false },
    appChecks: {}
  };
  var staff = null;
  var store = null;
  var modalOpen = false;
  var refreshTimer = null;
  var searchTimer = null;

  var authEl = document.getElementById('mdrAuth');
  var appEl = document.getElementById('mdrApp');
  var pageEl = document.getElementById('mdrPage');
  var navEl = document.getElementById('mdrNav');
  var staffEl = document.getElementById('mdrStaff');
  var connectionEl = document.getElementById('mdrConnection');
  var modalRoot = document.getElementById('modModalRoot');
  var toastRoot = document.getElementById('modToastRoot');

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function ico(name, size) {
    var s = size || 16;
    var paths = {
      search: '<circle cx="9" cy="9" r="5.4" stroke="currentColor" stroke-width="1.5"/><path d="m13.2 13.2 3.2 3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      check: '<path d="m3.6 9.1 3.3 3.2 7-6.9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
      x: '<path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      clock: '<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M10 5.9v4.3l2.7 1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      alert: '<path d="M10 3 18 17H2L10 3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 7.3v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="14.3" r=".9" fill="currentColor"/>',
      user: '<circle cx="10" cy="6.8" r="3.2" stroke="currentColor" stroke-width="1.5"/><path d="M3.8 17c.7-3.1 3-4.7 6.2-4.7s5.5 1.6 6.2 4.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      users: '<circle cx="7.2" cy="7.6" r="2.6" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 16c.5-2.6 2.3-4 4.7-4s4.2 1.4 4.7 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="14" cy="6.3" r="2.1" stroke="currentColor" stroke-width="1.4"/><path d="M12.8 10.4c2.7-.5 4.4 1.2 4.7 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      file: '<path d="M5 2.8h6l4 4v10.4H5V2.8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 2.8v4h4M7.5 11h5M7.5 14h3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
      shield: '<path d="M10 2.6 16.4 5v4.5c0 3.7-2.4 6.4-6.4 8-4-1.6-6.4-4.3-6.4-8V5L10 2.6Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m7.3 9.8 1.8 1.8 3.6-3.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      lock: '<rect x="3.4" y="8.7" width="13.2" height="8.6" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M6.5 8.7V6a3.5 3.5 0 0 1 7 0v2.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
      arrow: '<path d="M4 10h11M11 5.5 15.5 10 11 14.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      refresh: '<path d="M16.3 7.2A6.8 6.8 0 1 0 17 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M16.8 3.2v4.3h-4.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      image: '<rect x="2.7" y="3.3" width="14.6" height="13.4" rx="2.2" stroke="currentColor" stroke-width="1.5"/><circle cx="7.1" cy="7.5" r="1.3" fill="currentColor"/><path d="m4.2 14.7 3.9-3.8 2.4 2.3 2.7-2.7 2.8 2.8" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
      video: '<rect x="2.8" y="4.4" width="10" height="11.2" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="m13 8.2 4.2-2.6v8.8L13 11.8" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      flag: '<path d="M4.3 3.2v13.6M4.3 4.2h10.4l-1.8 3.3 1.8 3.3H4.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
      id: '<rect x="2.5" y="4.2" width="15" height="11.6" rx="2.2" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="9.2" r="2" stroke="currentColor" stroke-width="1.4"/><path d="M4.3 13.7c.5-1.4 1.4-2.1 2.7-2.1s2.2.7 2.7 2.1M12 8h3.2M12 10.4h3.2M12 12.8h2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
      download: '<path d="M10 3v9M6.5 8.8 10 12.3l3.5-3.5M3.5 16.5h13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
      logout: '<path d="M8 3.5H4.5A1.5 1.5 0 0 0 3 5v10a1.5 1.5 0 0 0 1.5 1.5H8M13 6.5 16.5 10 13 13.5M7 10h9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
    };
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 20 20" fill="none" aria-hidden="true">' + (paths[name] || paths.file) + '</svg>';
  }

  function readJSON(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || 'null');
      return value == null ? fallback : value;
    } catch (e) { return fallback; }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { toast('Не удалось сохранить данные: хранилище заполнено', 'danger'); return false; }
  }

  function money(n) {
    var v = Math.round((Number(n) || 0) * 100) / 100;
    return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  }

  function formatDT(value) {
    var d = new Date(Number(value) || Date.now());
    if (isNaN(d.getTime())) return '—';
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear() + ', ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function formatDate(value) {
    var d = new Date(Number(value) || Date.now());
    if (isNaN(d.getTime())) return '—';
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
  }

  function waitingLabel(value) {
    var diff = Math.max(0, Date.now() - Number(value || Date.now()));
    var min = Math.round(diff / 60000);
    if (min < 60) return min + ' мин';
    var hours = Math.round(min / 60);
    if (hours < 24) return hours + ' ч';
    return Math.round(hours / 24) + ' д';
  }

  function plural(n, forms) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }

  function roleAllowed(role, permission) {
    if (role === 'admin') return true;
    if (role === 'senior') return permission !== 'staff';
    if (role === 'lots') return ['lots', 'reports'].indexOf(permission) !== -1;
    if (role === 'apps') return ['applications', 'documents'].indexOf(permission) !== -1;
    if (role === 'support') return ['reports'].indexOf(permission) !== -1;
    return false;
  }

  function can(permission) { return staff && roleAllowed(staff.role, permission); }

  function sectionAllowed(section) {
    if (!staff) return false;
    if (section === 'home') return true;
    if (section === 'lots') return can('lots');
    if (section === 'reports') return can('reports');
    if (section === 'applications') return can('applications');
    if (section === 'users') return can('restrictions') || can('blocks') || can('lots') || can('admin');
    if (section === 'journal') return can('journal');
    if (section === 'finance') return can('admin');
    return false;
  }

  async function hashPassword(value) {
    var text = String(value || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        var data = new TextEncoder().encode('nosheno-mod:' + text);
        var digest = await window.crypto.subtle.digest('SHA-256', data);
        return Array.prototype.map.call(new Uint8Array(digest), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      } catch (e) {}
    }
    var hash = 5381;
    for (var i = 0; i < text.length; i++) hash = ((hash << 5) + hash) ^ text.charCodeAt(i);
    return 'fallback-' + (hash >>> 0).toString(16);
  }

  function getStaff() {
    var list = readJSON(STAFF_KEY, []);
    return Array.isArray(list) ? list.filter(function (item) { return item && item.id && item.login; }) : [];
  }

  function saveStaff(list) { writeJSON(STAFF_KEY, list || []); }

  function getSession() {
    try {
      /* A moderation session survives closing the tab/browser until logout. */
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) {
        raw = sessionStorage.getItem(SESSION_KEY);
        if (raw) {
          localStorage.setItem(SESSION_KEY, raw);
          sessionStorage.removeItem(SESSION_KEY);
        }
      }
      var value = raw ? JSON.parse(raw) : null;
      return value && value.id ? value : null;
    } catch (e) { return null; }
  }

  function setSession(value) {
    try {
      if (value) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(value));
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (e) {}
  }

  function currentStaffFromSession() {
    var session = getSession();
    if (!session) return null;
    return getStaff().filter(function (item) { return String(item.id) === String(session.id); })[0] || null;
  }

  /* ============================================================
     Shared demo store
     ============================================================ */

  function seedStore() {
    var now = Date.now();
    return {
      v: 1,
      seededAt: now,
      lots: [
        {
          id: 'MOD-1042', title: 'Кружевной комплект Aurora', category: 'Комплекты белья', seller: 'nsh-luna88',
          submittedAt: now - 48 * 60000, photos: 4, video: true, videoUrl: 'assets/9.webm', price: 68, size: 'M', wear: '1–2 дня',
          desc: 'Комплект из мягкого кружева: бралетт и трусики. Носился один раз, следов носки нет. Отправка в непрозрачной упаковке.',
          images: ['assets/products/black2.jpg', 'assets/products/black2-zoom.jpg', 'assets/products/pink1.jpg', 'assets/products/white1.jpg'],
          status: 'pending'
        },
        {
          id: 'MOD-1041', title: 'Атласное боди Midnight', category: 'Боди и корсеты', seller: 'nsh-velvet23',
          submittedAt: now - 3 * 3600000, photos: 3, video: false, price: 54, size: 'S', wear: 'до 24 часов',
          desc: 'Гладкое атласное боди с регулируемыми бретелями. Примерялось дома, на улице не носилось. Цвет — глубокий чёрный.',
          images: ['assets/products/black1.jpg', 'assets/products/black1-zoom.jpg', 'assets/products/black2.jpg'],
          status: 'pending'
        },
        {
          id: 'MOD-1039', title: 'Чулки с кружевной резинкой', category: 'Чулки и колготки', seller: 'nsh-mira_07',
          submittedAt: now - 26 * 3600000, photos: 2, video: true, videoUrl: 'assets/11.webm', price: 29, size: 'M', wear: '1–2 дня',
          desc: 'Тонкие чулки с широкой кружевной резинкой. Без зацепок и затяжек, фото при дневном свете. Видео показывает посадку.',
          images: ['assets/products/lilac1.jpg', 'assets/products/lilac1-zoom.jpg'],
          status: 'pending'
        },
        {
          id: 'MOD-1037', title: 'Кроп-топ Soft Pink', category: 'Топы и майки', seller: 'nsh-peach',
          submittedAt: now - 31 * 3600000, photos: 2, video: false, price: 22, size: 'XS', wear: 'до 24 часов',
          desc: 'Мягкий хлопковый кроп-топ в пудрово-розовом оттенке. Носился пару часов, стиран при 30°. Без дефектов.',
          images: ['assets/products/pink2.jpg', 'assets/products/pink1.jpg'],
          status: 'pending'
        }
      ],
      reports: [
        {
          id: 'RPT-2214', createdAt: now - 2 * 3600000, applicant: 'nsh-peach', targetType: 'lot', targetId: 'MOD-1042',
          targetTitle: 'Кружевной комплект Aurora', seller: 'nsh-luna88', category: 'Фото не соответствует товару',
          text: 'В карточке заявлено состояние «как новое», но на фото видны затяжки на чашке. Прошу проверить описание и фотографии.',
          attachments: 1, status: 'new'
        },
        {
          id: 'RPT-2211', createdAt: now - 7 * 3600000, applicant: 'nsh-mira_07', targetType: 'lot', targetId: 'MOD-1041',
          targetTitle: 'Атласное боди Midnight', seller: 'nsh-velvet23', category: 'Контакты в описании',
          text: 'В описании указан сторонний мессенджер для «быстрой связи». Это нарушает правила площадки.',
          attachments: 0, status: 'review'
        },
        {
          id: 'RPT-2207', createdAt: now - 30 * 3600000, applicant: 'nsh-luna88', targetType: 'profile', targetId: 'nsh-ardor',
          targetTitle: 'Профиль nsh-ardor', seller: 'nsh-ardor', category: 'Поведение на площадке',
          text: 'В сообщениях продавец настаивает на оплате вне платформы и просит перейти в другой мессенджер.',
          attachments: 2, status: 'review'
        },
        {
          id: 'RPT-2203', createdAt: now - 52 * 3600000, applicant: 'nsh-peach', targetType: 'lot', targetId: 'MOD-1037',
          targetTitle: 'Кроп-топ Soft Pink', seller: 'nsh-peach', category: 'Повторяющиеся фото',
          text: 'Часть фотографий повторяет изображения из другого объявления.',
          attachments: 0, status: 'dismissed'
        }
      ],
      applications: [
        {
          id: 'SAP-1048', userId: 'nsh-482731', nickname: 'Peach', submittedAt: now - 42 * 60000,
          documentType: 'passport', photo: 'assets/moderation/demo-passport.svg',
          address: 'г. Пенза, ул. Московская, д. 12', birthDate: '2001-04-18', citizenship: 'РФ',
          ageChecked: true, citizenshipChecked: false, status: 'pending', reason: ''
        },
        {
          id: 'SAP-1046', userId: 'nsh-771904', nickname: 'Mira', submittedAt: now - 5 * 3600000,
          documentType: 'passport', photo: 'assets/moderation/demo-passport.svg',
          address: 'г. Казань, ул. Баумана, д. 7', birthDate: '2003-09-02', citizenship: 'РФ',
          ageChecked: false, citizenshipChecked: false, status: 'clarify', reason: 'Не удалось прочитать дату рождения: загрузите более чёткое фото страницы паспорта.'
        },
        {
          id: 'SAP-1042', userId: 'nsh-550213', nickname: 'Noir', submittedAt: now - 20 * 3600000,
          documentType: 'foreign', photo: 'assets/moderation/demo-passport.svg',
          address: 'г. Москва, ул. Тверская, д. 9', birthDate: '1998-01-27', citizenship: 'РФ',
          ageChecked: true, citizenshipChecked: true, status: 'review', reason: ''
        }
      ],
      restrictions: [
        {
          id: 'RES-2081', userId: 'nsh-ardor', nickname: 'Ardor', accountId: '', area: 'messages',
          reason: 'Просьбы об оплате вне платформы и переходе в сторонний мессенджер.', startAt: now - DAY,
          endAt: now + 6 * DAY, createdAt: now - DAY, status: 'active', staffId: 'demo', staffName: 'Система'
        }
      ]
    };
  }

  function loadStore() {
    var data = readJSON(STORE_KEY, null);
    if (!data || data.v !== 1) data = seedStore();
    ['lots', 'reports', 'applications', 'restrictions'].forEach(function (key) {
      if (!Array.isArray(data[key])) data[key] = [];
    });
    delete data.history;
    data.applications.forEach(function (item) { delete item.internalNote; delete item.history; });
    data.reports.forEach(function (item) {
      delete item.internalNote;
      if (item.status === 'needs_info') item.status = 'review';
    });
    data.restrictions.forEach(function (item) { delete item.internalNote; });
    data.v = 1;
    return data;
  }

  function saveStore() { writeJSON(STORE_KEY, store); }

  /* ============================================================
     Theme and staff auth
     ============================================================ */

  function currentTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; }
    catch (e) { return 'dark'; }
  }

  function applyTheme(theme) {
    var value = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', value);
    try { localStorage.setItem(THEME_KEY, value); } catch (e) {}
    var icon = document.querySelector('[data-theme-icon]');
    if (icon) {
      icon.innerHTML = value === 'light'
        ? '<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="3.6" stroke="currentColor" stroke-width="1.6"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M16.4 12.7A6.7 6.7 0 0 1 7.3 3.6 6.8 6.8 0 1 0 16.4 12.7Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    }
    var toggle = document.getElementById('mdrThemeToggle');
    if (toggle) toggle.setAttribute('aria-label', value === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему');
    var authTheme = document.getElementById('mdrAuthTheme');
    if (authTheme) authTheme.textContent = value === 'light' ? 'Тёмная тема' : 'Светлая тема';
  }

  function toggleTheme() {
    applyTheme(currentTheme() === 'light' ? 'dark' : 'light');
  }

  function setAuthMode(mode) {
    ui.authMode = mode === 'register' ? 'register' : 'login';
    var isRegister = ui.authMode === 'register';
    var title = document.getElementById('mdrAuthTitle');
    var submit = document.getElementById('mdrAuthSubmit');
    var hint = document.getElementById('mdrAuthHint');
    var staffList = getStaff();
    if (title) title.textContent = isRegister ? 'Регистрация сотрудника' : 'Вход в панель';
    if (submit) submit.textContent = isRegister ? 'Создать аккаунт' : 'Войти';
    if (hint) {
      hint.textContent = isRegister
        ? (staffList.length ? 'Новый сотрудник получит роль «Модератор объявлений». Роли выдаёт администратор.' : 'Первый аккаунт в демо-версии станет администратором панели.')
        : 'Вход по логину и паролю. Сессия сохраняется на этом устройстве до выхода.';
    }
    document.querySelectorAll('[data-auth-tab]').forEach(function (tab) {
      var active = tab.getAttribute('data-auth-tab') === ui.authMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    var registerOnly = document.querySelector('.mdr-auth-register-only');
    if (registerOnly) registerOnly.hidden = !isRegister;
    document.querySelectorAll('.mdr-auth-password-only').forEach(function (field) { field.hidden = false; });
    var password = document.getElementById('mdrPassword');
    if (password) password.setAttribute('autocomplete', isRegister ? 'new-password' : 'current-password');
    var error = document.getElementById('mdrAuthError');
    if (error) { error.textContent = ''; error.classList.remove('is-visible'); }
  }

  function showAuth(mode) {
    appEl.hidden = true;
    authEl.hidden = false;
    document.body.classList.remove('mdr-app-mode');
    ['mdrLogin', 'mdrPassword', 'mdrPasswordConfirm'].forEach(function (id) {
      var input = document.getElementById(id);
      if (input) input.value = '';
    });
    setAuthMode(mode || (getStaff().length ? 'login' : 'register'));
  }

  function showApp() {
    authEl.hidden = true;
    appEl.hidden = false;
    document.body.classList.add('mdr-app-mode');
    staffEl.textContent = staff.login + ' · ' + (ROLE_LABELS[staff.role] || 'Сотрудник');
    renderNav();
    renderPage();
    connectionEl.hidden = false;
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(function () {
      if (modalOpen) return;
      store = loadStore();
      renderNav();
      renderPage();
    }, 30000);
  }

  function authError(message) {
    var el = document.getElementById('mdrAuthError');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
  }

  async function submitAuthForm(event) {
    event.preventDefault();
    var login = String((document.getElementById('mdrLogin') || {}).value || '').trim();
    var password = String((document.getElementById('mdrPassword') || {}).value || '');
    var confirm = String((document.getElementById('mdrPasswordConfirm') || {}).value || '');
    var list = getStaff();
    if (login.length < 3) return authError('Логин должен быть не короче 3 символов.');
    if (!/^[A-Za-z0-9._-]+$/.test(login)) return authError('В логине допустимы латинские буквы, цифры, точка, дефис и подчёркивание.');
    if (password.length < 8) return authError('Пароль должен быть не короче 8 символов.');
    if (!/[A-Za-zА-Яа-я]/.test(password) || !/\d/.test(password)) return authError('Пароль должен содержать буквы и цифры.');
    var passwordHash = await hashPassword(password);
    if (ui.authMode === 'register') {
      if (password !== confirm) return authError('Пароли не совпадают.');
      if (list.some(function (item) { return String(item.login).toLowerCase() === login.toLowerCase(); })) {
        return authError('Такой логин уже занят.');
      }
      var record = {
        id: uid('staff'),
        login: login,
        passwordHash: passwordHash,
        role: list.length ? 'lots' : 'admin',
        createdAt: Date.now()
      };
      list.push(record);
      saveStaff(list);
      staff = record;
      setSession({ id: record.id });
      showApp();
      toast('Аккаунт создан. Роль: ' + (ROLE_LABELS[record.role] || 'Сотрудник'), 'success');
      return;
    }
    var found = list.filter(function (item) { return String(item.login).toLowerCase() === login.toLowerCase(); })[0];
    if (!found) return authError('Аккаунт с таким логином не найден.');
    if (String(found.passwordHash) !== String(passwordHash)) return authError('Неверный пароль.');
    staff = found;
    setSession({ id: found.id });
    showApp();
  }

  function logout() {
    setSession(null);
    staff = null;
    if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
    closeModal();
    showAuth('login');
    toast('Вы вышли из панели модерации', 'info');
  }

  /* ============================================================
     Live records from the storefront account state
     ============================================================ */

  function scanStates() {
    var entries = [];
    function add(key, state) {
      if (!state || !state.user) return;
      var accountId = state.auth && state.auth.accountId ? String(state.auth.accountId) : '';
      var userId = String(state.user.userId || '');
      if (!accountId && !userId) return;
      entries.push({ key: key, state: state, accountId: accountId, userId: userId });
    }
    add(MARKET_KEY, readJSON(MARKET_KEY, null));
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.indexOf(ACCOUNT_PREFIX) === 0 && key !== MARKET_KEY) add(key, readJSON(key, null));
      }
    } catch (e) {}
    return entries;
  }

  function categoryLabel(lot) {
    return CATEGORY_LABELS[lot.category] || lot.category || 'Без категории';
  }

  function normalizedLotStatus(status) {
    if (status === 'active') return 'approved';
    if (status === 'moderation') return 'pending';
    return status || 'pending';
  }

  function collectLiveLots(includeAllStatuses) {
    var map = {};
    scanStates().forEach(function (entry) {
      (entry.state.lots || []).forEach(function (lot) {
        if (!lot || !lot.id) return;
        if (!includeAllStatuses && lot.status !== 'moderation') return;
        var key = 'live-lot-' + String(lot.id);
        if (!map[key]) {
          map[key] = {
            key: key,
            source: 'live',
            id: String(lot.id),
            lotId: String(lot.id),
            title: lot.title || 'Без названия',
            category: categoryLabel(lot),
            categoryKey: lot.category || '',
            seller: entry.state.user.nickname || entry.state.user.userId || '—',
            userId: entry.userId,
            accountId: entry.accountId,
            submittedAt: lot.submittedAt || lot.createdAt || Date.now(),
            photos: (lot.images || []).length,
            video: !!(lot.video || lot.videoCover),
            videoUrl: typeof lot.video === 'string' ? lot.video : (typeof lot.videoCover === 'string' ? lot.videoCover : ''),
            price: Number(lot.price || 0),
            size: lot.size || '—',
            wear: lot.wear || '—',
            desc: lot.description || lot.desc || '',
            images: (lot.images || []).slice(),
            status: normalizedLotStatus(lot.status),
            targets: []
          };
        }
        if (!map[key].targets.some(function (t) { return t.key === entry.key; })) map[key].targets.push(entry);
      });
    });
    return Object.keys(map).map(function (key) { return map[key]; });
  }

  function collectLiveApplications() {
    var map = {};
    scanStates().forEach(function (entry) {
      (entry.state.sellerApplications || []).forEach(function (app) {
        if (!app || !app.id || ['pending', 'clarify', 'review'].indexOf(app.status) === -1) return;
        var key = 'live-app-' + String(app.id);
        if (!map[key]) {
          map[key] = {
            key: key,
            source: 'live',
            id: String(app.id),
            userId: entry.userId,
            accountId: entry.accountId,
            nickname: entry.state.user.nickname || entry.userId,
            submittedAt: app.submittedAt || Date.now(),
            documentType: app.documentType || 'passport',
            photo: app.photo || '',
            address: app.address || '—',
            birthDate: app.birthDate || '',
            citizenship: app.citizenship || '—',
            ageChecked: !!app.ageChecked,
            citizenshipChecked: !!app.citizenshipChecked,
            status: app.status,
            reason: app.reason || '',
            targets: []
          };
        }
        if (!map[key].targets.some(function (t) { return t.key === entry.key; })) map[key].targets.push(entry);
      });
    });
    return Object.keys(map).map(function (key) { return map[key]; });
  }

  function allLots() { return store.lots.concat(collectLiveLots()); }

  function findAnyLot(id) {
    return store.lots.concat(collectLiveLots(true)).filter(function (item) { return String(item.id) === String(id); })[0] || null;
  }

  function allApplications() { return store.applications.concat(collectLiveApplications()); }

  function activeRestrictions() {
    var now = Date.now();
    return store.restrictions.filter(function (item) {
      return item.status === 'active' && (!item.endAt || Number(item.endAt) > now);
    });
  }

  function counts() {
    var lots = allLots().filter(function (item) { return item.status === 'pending'; }).length;
    var reports = store.reports.filter(function (item) { return ['new', 'review'].indexOf(item.status) !== -1; }).length;
    var apps = allApplications().filter(function (item) { return ['pending', 'clarify', 'review'].indexOf(item.status) !== -1; }).length;
    var finance = financialRequests().filter(function (item) {
      return ['review', 'processing'].indexOf(item.request.status) !== -1;
    }).length;
    return { lots: lots, reports: reports, applications: apps, restrictions: activeRestrictions().length, finance: finance };
  }

  function findLot(id) {
    return allLots().filter(function (item) { return String(item.id) === String(id); })[0] || null;
  }

  function findReport(id) {
    return store.reports.filter(function (item) { return String(item.id) === String(id); })[0] || null;
  }

  function findApplication(id) {
    return allApplications().filter(function (item) { return String(item.id) === String(id); })[0] || null;
  }

  function statusChip(status, meta) {
    var info = meta[status] || { label: status || '—', tone: 'muted' };
    return '<span class="mdr-chip is-' + info.tone + '">' + esc(info.label) + '</span>';
  }

  function emptyState(title, text, iconName) {
    return '<div class="mdr-empty"><span class="mdr-empty-icon">' + ico(iconName || 'check', 26) + '</span><h3>' + esc(title) + '</h3><p>' + esc(text || '') + '</p></div>';
  }

  function sectionHead(title, subtitle, actions) {
    return '<div class="mdr-page-head"><div><span class="mdr-kicker">Панель модерации</span><h1>' + esc(title) + '</h1><p>' + esc(subtitle || '') + '</p></div>' +
      (actions ? '<div class="mdr-page-actions">' + actions + '</div>' : '') + '</div>';
  }

  function renderNav() {
    var c = counts();
    document.querySelectorAll('.mdr-nav-btn').forEach(function (button) {
      var section = button.getAttribute('data-section');
      var allowed = sectionAllowed(section);
      button.hidden = !allowed;
      button.classList.toggle('is-active', section === ui.section);
      var counter = button.querySelector('[data-count]');
      if (counter) {
        var value = section === 'home' ? 0 : (c[section] || 0);
        counter.textContent = value ? String(value) : '';
        counter.classList.toggle('has-count', value > 0);
      }
    });
    var active = navEl && navEl.querySelector('.mdr-nav-btn.is-active');
    if (active && navEl.scrollWidth > navEl.clientWidth && active.scrollIntoView) {
      active.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }

  function renderPage() {
    if (!staff) return;
    if (!sectionAllowed(ui.section)) ui.section = 'home';
    if (ui.section === 'home') pageEl.innerHTML = renderHome();
    else if (ui.section === 'lots') pageEl.innerHTML = renderLots();
    else if (ui.section === 'reports') pageEl.innerHTML = renderReports();
    else if (ui.section === 'applications') pageEl.innerHTML = renderApplications();
    else if (ui.section === 'users') pageEl.innerHTML = renderUsers();
    else if (ui.section === 'journal') pageEl.innerHTML = renderJournal();
    else if (ui.section === 'finance') pageEl.innerHTML = renderFinance();
    else pageEl.innerHTML = renderHome();
    pageEl.classList.remove('mdr-page-enter');
    void pageEl.offsetWidth;
    pageEl.classList.add('mdr-page-enter');
    renderNav();
    var focused = document.activeElement;
    if (focused && focused.getAttribute && focused.getAttribute('data-mdr-search') && document.body.contains(focused)) {
      var name = focused.getAttribute('data-mdr-search');
      var input = pageEl.querySelector('[data-mdr-search="' + name + '"]');
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    }
  }

  function renderHome() {
    var c = counts();
    var lots = allLots().filter(function (item) { return item.status === 'pending'; }).slice(0, 3);
    var apps = allApplications().filter(function (item) { return ['pending', 'clarify', 'review'].indexOf(item.status) !== -1; }).slice(0, 3);
    var stats = [
      { section: 'lots', label: 'Объявлений на проверке', value: c.lots, icon: 'image', note: 'Очередь публикаций' },
      { section: 'reports', label: 'Активных жалоб', value: c.reports, icon: 'flag', note: 'Включая ожидающие ответа' },
      { section: 'applications', label: 'Заявок продавцов', value: c.applications, icon: 'id', note: 'Нужно проверить документы' },
      { section: 'users', label: 'Активных ограничений', value: c.restrictions, icon: 'shield', note: 'Действуют сейчас' }
    ].filter(function (item) { return sectionAllowed(item.section); });
    var allowLots = sectionAllowed('lots');
    var allowApps = sectionAllowed('applications');
    var allowRestrict = can('restrictions') || can('blocks') || can('admin');
    var quickActions = '';
    if (allowApps) quickActions += '<button type="button" class="mdr-quick-btn" data-section-link="applications">' + ico('id', 18) + '<span><strong>Проверить заявку</strong><small>Возраст и гражданство</small></span></button>';
    if (allowRestrict) quickActions += '<button type="button" class="mdr-quick-btn" data-section-link="users">' + ico('shield', 18) + '<span><strong>Ограничить аккаунт</strong><small>С причиной и сроком</small></span></button>' + '<button type="button" class="mdr-quick-btn" data-block-lookup>' + ico('search', 18) + '<span><strong>Найти блокировку</strong><small>По номеру или user-id</small></span></button>';
    if (staff.role === 'admin') quickActions += '<button type="button" class="mdr-quick-btn" data-manage-staff>' + ico('users', 18) + '<span><strong>Сотрудники и роли</strong><small>Личные аккаунты и роли</small></span></button>';
    return sectionHead('Главная', 'Дела панели на ' + formatDT(Date.now()) + '. Демо-данные синхронизируются с сайтом через локальное хранилище.', '') +
      '<div class="mdr-stats">' + stats.map(function (item) {
        return '<button type="button" class="mdr-stat" data-section-link="' + item.section + '">' +
          '<span class="mdr-stat-icon">' + ico(item.icon, 19) + '</span>' +
          '<span class="mdr-stat-value">' + item.value + '</span>' +
          '<span class="mdr-stat-label">' + esc(item.label) + '</span>' +
          '<span class="mdr-stat-note">' + esc(item.note) + '</span>' +
        '</button>';
      }).join('') + '</div>' +
      '<div class="mdr-dash-grid">' +
        (allowLots ? '<section class="mdr-card"><div class="mdr-card-head"><h2>Очередь объявлений</h2><button type="button" class="mdr-text-link" data-section-link="lots">Все объявления ' + ico('arrow', 14) + '</button></div>' +
          (lots.length ? '<div class="mdr-mini-list">' + lots.map(function (item) {
            return '<button type="button" class="mdr-mini-row" data-open-lot="' + esc(item.id) + '"><span class="mdr-mini-thumb">' + (item.images && item.images[0] ? '<img src="' + esc(item.images[0]) + '" alt="">' : ico('image', 18)) + '</span><span class="mdr-mini-main"><strong>' + esc(item.title) + '</strong><small>' + esc(item.seller) + ' · ' + formatDT(item.submittedAt) + '</small></span><span class="mdr-mini-wait">' + waitingLabel(item.submittedAt) + '</span></button>';
          }).join('') + '</div>' : emptyState('Очередь пуста', 'Новых объявлений на проверке нет.', 'check')) +
        '</section>' : '') +
        (allowApps ? '<section class="mdr-card"><div class="mdr-card-head"><h2>Заявки продавцов</h2><button type="button" class="mdr-text-link" data-section-link="applications">Все заявки ' + ico('arrow', 14) + '</button></div>' +
          (apps.length ? '<div class="mdr-mini-list">' + apps.map(function (item) {
            return '<button type="button" class="mdr-mini-row" data-open-app="' + esc(item.id) + '"><span class="mdr-mini-avatar">' + esc(String(item.nickname || '?').slice(0, 1).toUpperCase()) + '</span><span class="mdr-mini-main"><strong>' + esc(item.nickname) + '</strong><small>' + esc(item.userId) + ' · ' + formatDT(item.submittedAt) + '</small></span>' + statusChip(item.status, APP_STATUS) + '</button>';
          }).join('') + '</div>' : emptyState('Новых заявок нет', 'Заявки на статус продавца появятся здесь.', 'id')) +
        '</section>' : '') +
        (quickActions ? '<section class="mdr-card mdr-card-full"><div class="mdr-card-head"><h2>Быстрые действия</h2></div><div class="mdr-quick-actions">' + quickActions + '</div></section>' : '') +
      '</div>';
  }

  function renderLots() {
    var f = ui.lots;
    var query = f.query.trim().toLowerCase();
    var now = Date.now();
    var dateCutoff = f.date === 'today' ? new Date().setHours(0, 0, 0, 0)
      : f.date === '3d' ? now - 3 * DAY
        : f.date === '7d' ? now - 7 * DAY
          : f.date === '30d' ? now - 30 * DAY : 0;
    var sourceLots = allLots();
    if (f.status === 'approved' || query) {
      var seenLots = {};
      sourceLots = sourceLots.concat(collectLiveLots(true)).filter(function (item) {
        if (seenLots[item.id]) return false;
        seenLots[item.id] = true;
        return true;
      });
    }
    var lots = sourceLots.filter(function (item) {
      if (f.status && item.status !== f.status) return false;
      if (f.category && item.categoryKey !== f.category && item.category !== f.category) return false;
      if (dateCutoff && Number(item.submittedAt) < dateCutoff) return false;
      if (!query) return true;
      return (item.title + ' ' + item.id + ' ' + item.seller + ' ' + (item.userId || '')).toLowerCase().indexOf(query) !== -1;
    }).sort(function (a, b) { return Number(b.submittedAt) - Number(a.submittedAt); });
    var queueCount = allLots().filter(function (item) { return item.status === 'pending'; }).length;
    var statusOptions = [['', 'Все статусы'], ['pending', 'На проверке'], ['approved', 'Опубликованные'], ['changes', 'Нужны исправления'], ['rejected', 'Отклонённые'], ['hidden', 'Скрытые']];
    var catOptions = [['', 'Все категории']].concat(Object.keys(CATEGORY_LABELS).map(function (key) { return [key, CATEGORY_LABELS[key]]; }));
    return sectionHead('Объявления', 'Проверка карточек, медиа и описаний. В очереди сейчас ' + queueCount + ' ' + plural(queueCount, ['объявление', 'объявления', 'объявлений']) + '.', '') +
      '<div class="mdr-toolbar">' +
        '<label class="mdr-search">' + ico('search', 17) + '<input type="search" data-mdr-search="lots" value="' + esc(f.query) + '" placeholder="Название, номер лота или nsh-…" autocomplete="off"></label>' +
        '<select class="mdr-select" data-lot-filter="status" aria-label="Статус объявления">' + statusOptions.map(function (opt) { return '<option value="' + opt[0] + '"' + (f.status === opt[0] ? ' selected' : '') + '>' + esc(opt[1]) + '</option>'; }).join('') + '</select>' +
        '<select class="mdr-select" data-lot-filter="category" aria-label="Категория">' + catOptions.map(function (opt) { return '<option value="' + opt[0] + '"' + (f.category === opt[0] ? ' selected' : '') + '>' + esc(opt[1]) + '</option>'; }).join('') + '</select>' +
        '<select class="mdr-select" data-lot-filter="date" aria-label="Дата отправки"><option value="">Любая дата</option><option value="today"' + (f.date === 'today' ? ' selected' : '') + '>Сегодня</option><option value="3d"' + (f.date === '3d' ? ' selected' : '') + '>За 3 дня</option><option value="7d"' + (f.date === '7d' ? ' selected' : '') + '>За 7 дней</option><option value="30d"' + (f.date === '30d' ? ' selected' : '') + '>За 30 дней</option></select>' +
        '<button type="button" class="mdr-btn mdr-btn-ghost" data-refresh="lots">' + ico('refresh', 15) + 'Обновить</button>' +
      '</div>' +
      (lots.length ? '<div class="mdr-table mdr-table-lots">' +
        '<div class="mdr-row-head"><span>Объявление</span><span>Категория</span><span>Продавец</span><span>Отправлено</span><span>Статус</span><span></span></div>' +
        lots.map(function (item) {
          return '<button type="button" class="mdr-row" data-open-lot="' + esc(item.id) + '">' +
            '<span class="mdr-cell-main"><span class="mdr-thumb">' + (item.images && item.images[0] ? '<img src="' + esc(item.images[0]) + '" alt="">' : ico('image', 18)) + '</span><span><strong>' + esc(item.title) + '</strong><small>' + esc(item.id) + ' · ' + item.photos + ' фото' + (item.video ? ' · видео' : '') + '</small></span></span>' +
            '<span class="mdr-cell-muted">' + esc(item.category) + '</span>' +
            '<span class="mdr-cell-muted">' + esc(item.seller) + '</span>' +
            '<span class="mdr-cell-date">' + formatDT(item.submittedAt) + '<small>ждёт ' + waitingLabel(item.submittedAt) + '</small></span>' +
            '<span>' + statusChip(item.status, LOT_STATUS) + '</span>' +
            '<span class="mdr-row-arrow">' + ico('arrow', 16) + '</span>' +
          '</button>';
        }).join('') + '</div>'
      : emptyState(query || f.status || f.category || f.date ? 'Ничего не найдено' : 'Новых объявлений нет', query || f.status || f.category || f.date ? 'Измените запрос или сбросьте фильтры.' : 'Все опубликованные объявления уже проверены.', 'image'));
  }

  function renderReports() {
    var f = ui.reports;
    var reports = store.reports.filter(function (item) { return !f.status || item.status === f.status; }).sort(function (a, b) { return Number(b.createdAt) - Number(a.createdAt); });
    var statusOptions = [['', 'Все статусы'], ['new', 'Новые'], ['review', 'На рассмотрении'], ['resolved', 'Решённые'], ['dismissed', 'Нарушение не подтверждено']];
    return sectionHead('Жалобы', 'Обращения пользователей по объявлениям и профилям. Заявитель видит только текст решения.', '') +
      '<div class="mdr-toolbar">' +
        '<select class="mdr-select" data-report-filter="status" aria-label="Статус жалобы">' + statusOptions.map(function (opt) { return '<option value="' + opt[0] + '"' + (f.status === opt[0] ? ' selected' : '') + '>' + esc(opt[1]) + '</option>'; }).join('') + '</select>' +
        '<button type="button" class="mdr-btn mdr-btn-ghost" data-refresh="reports">' + ico('refresh', 15) + 'Обновить</button>' +
        '<span class="mdr-toolbar-note">' + reports.length + ' ' + plural(reports.length, ['обращение', 'обращения', 'обращений']) + '</span>' +
      '</div>' +
      (reports.length ? '<div class="mdr-table mdr-table-reports">' +
        '<div class="mdr-row-head"><span>Жалоба</span><span>Заявитель</span><span>Объект</span><span>Причина</span><span>Дата</span><span>Статус</span></div>' +
        reports.map(function (item) {
          return '<button type="button" class="mdr-row" data-open-report="' + esc(item.id) + '">' +
            '<span class="mdr-cell-main"><span class="mdr-report-icon">' + ico('flag', 17) + '</span><span><strong>' + esc(item.id) + '</strong><small>' + (item.attachments ? item.attachments + ' ' + plural(item.attachments, ['вложение', 'вложения', 'вложений']) : 'без вложений') + '</small></span></span>' +
            '<span class="mdr-cell-muted">' + esc(item.applicant) + '</span>' +
            '<span class="mdr-cell-muted">' + esc(item.targetTitle || item.targetId) + '<small>' + (item.targetType === 'profile' ? 'профиль' : 'объявление') + '</small></span>' +
            '<span class="mdr-cell-muted">' + esc(item.category) + '</span>' +
            '<span class="mdr-cell-date">' + formatDT(item.createdAt) + '</span>' +
            '<span>' + statusChip(item.status, REPORT_STATUS) + '</span>' +
          '</button>';
        }).join('') + '</div>'
      : emptyState('Жалоб нет', 'Новые обращения появятся здесь.', 'flag'));
  }

  function checkFlag(ok) {
    return '<span class="mdr-check-flag' + (ok ? ' is-ok' : ' is-wait') + '">' + ico(ok ? 'check' : 'clock', 13) + (ok ? 'Проверено' : 'Не проверено') + '</span>';
  }

  function appChecks(item) {
    var custom = ui.appChecks[item.id] || {};
    return {
      age: custom.age != null ? !!custom.age : !!item.ageChecked,
      citizen: custom.citizen != null ? !!custom.citizen : !!item.citizenshipChecked
    };
  }

  function appAge(item) {
    if (!item.birthDate) return null;
    var d = new Date(item.birthDate);
    if (isNaN(d.getTime())) return null;
    var now = new Date();
    var age = now.getFullYear() - d.getFullYear();
    var m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age;
  }

  function renderApplications() {
    var f = ui.applications;
    var apps = allApplications().filter(function (item) { return !f.status || item.status === f.status; }).sort(function (a, b) { return Number(b.submittedAt) - Number(a.submittedAt); });
    var statusOptions = [['', 'Все статусы'], ['pending', 'На проверке'], ['clarify', 'Нужно уточнение'], ['review', 'На дополнительной проверке'], ['approved', 'Одобренные'], ['rejected', 'Отклонённые']];
    return sectionHead('Заявки продавцов', 'Проверка возраста и гражданства РФ. Документы доступны только модераторам заявок и не публикуются на сайте.', '') +
      '<div class="mdr-toolbar">' +
        '<select class="mdr-select" data-app-filter="status" aria-label="Статус заявки">' + statusOptions.map(function (opt) { return '<option value="' + opt[0] + '"' + (f.status === opt[0] ? ' selected' : '') + '>' + esc(opt[1]) + '</option>'; }).join('') + '</select>' +
        '<button type="button" class="mdr-btn mdr-btn-ghost" data-refresh="applications">' + ico('refresh', 15) + 'Обновить</button>' +
      '</div>' +
      (apps.length ? '<div class="mdr-table mdr-table-apps">' +
        '<div class="mdr-row-head"><span>Заявитель</span><span>Заявка</span><span>Возраст 18+</span><span>Гражданство РФ</span><span>Подана</span><span>Статус</span></div>' +
        apps.map(function (item) {
          var checks = appChecks(item);
          var age = appAge(item);
          return '<button type="button" class="mdr-row" data-open-app="' + esc(item.id) + '">' +
            '<span class="mdr-cell-main"><span class="mdr-mini-avatar">' + esc(String(item.nickname || '?').slice(0, 1).toUpperCase()) + '</span><span><strong>' + esc(item.nickname) + '</strong><small>' + esc(item.userId) + '</small></span></span>' +
            '<span class="mdr-cell-muted">' + esc(item.id) + '<small>' + (age != null ? age + ' лет' : 'дата не указана') + '</small></span>' +
            '<span>' + checkFlag(checks.age) + '</span>' +
            '<span>' + checkFlag(checks.citizen) + '</span>' +
            '<span class="mdr-cell-date">' + formatDT(item.submittedAt) + '<small>ждёт ' + waitingLabel(item.submittedAt) + '</small></span>' +
            '<span>' + statusChip(item.status, APP_STATUS) + '</span>' +
          '</button>';
        }).join('') + '</div>'
      : emptyState('Новых заявок нет', 'Заявки на статус продавца появятся здесь автоматически.', 'id'));
  }

  function findUserRecord(query) {
    var needle = String(query || '').trim().toLowerCase();
    if (!needle) return null;
    var found = null;
    scanStates().forEach(function (entry) {
      if (found) return;
      var user = entry.state.user || {};
      var haystack = [user.userId, user.nickname, user.login, user.publicId, entry.accountId].join(' ').toLowerCase();
      if (haystack.indexOf(needle) === -1) return;
      var apps = entry.state.sellerApplications || [];
      var lots = entry.state.lots || [];
      found = {
        userId: user.userId || entry.accountId,
        nickname: user.nickname || user.userId || 'Без имени',
        accountId: entry.accountId,
        verified: !!user.verified,
        joinedAt: user.createdAt || entry.state.createdAt || null,
        app: apps.length ? apps[apps.length - 1] : null,
        lots: lots.length,
        activeLots: lots.filter(function (lot) { return lot.status === 'active'; }).length,
        entries: scanStates().filter(function (x) { return (x.state.user && String(x.state.user.userId) === String(user.userId)); })
      };
    });
    if (!found) {
      try {
        var index = readJSON(ACCOUNT_INDEX_KEY, []);
        var match = (Array.isArray(index) ? index : []).filter(function (item) {
          return (String(item.login || '') + ' ' + String(item.id || '') + ' ' + String(item.userId || '')).toLowerCase().indexOf(needle) !== -1;
        })[0];
        if (match) found = { userId: match.userId || match.id, nickname: match.nickname || match.login, accountId: match.id, verified: false, lots: 0, activeLots: 0, app: null, entries: [], indexOnly: true };
      } catch (e) {}
    }
    return found;
  }

  function recentUsers() {
    var map = {};
    scanStates().forEach(function (entry) {
      var user = entry.state.user || {};
      var id = String(user.userId || entry.accountId);
      if (!id || map[id]) return;
      map[id] = { userId: id, nickname: user.nickname || id, accountId: entry.accountId, verified: !!user.verified, lots: (entry.state.lots || []).length };
    });
    return Object.keys(map).map(function (key) { return map[key]; }).slice(0, 6);
  }

  function userRestrictions(userId) {
    return store.restrictions.filter(function (item) { return String(item.userId) === String(userId); }).sort(function (a, b) { return Number(b.createdAt) - Number(a.createdAt); });
  }

  /* ============================================================
     Journal issue controls
     ============================================================ */

  var JOURNAL_SETTINGS_KEY = 'nosheno_journal_settings_v1';
  var JOURNAL_DEFAULT_SETTINGS = { featuredSlug: 'personal-preferences', issueLabel: 'Декабрь 2026 · Выпуск 01' };
  /* Short labels keep the native select readable; slugs match app.js exactly. */
  var JOURNAL_ARTICLES = [
    ['personal-preferences', 'Личные предпочтения: это нормально'],
    ['how-price-works', 'Из чего складывается цена'],
    ['delivery-without-surprises', 'Доставка без сюрпризов'],
    ['care-lace-silk', 'Уход за кружевом и шёлком'],
    ['texture-and-story', 'Фактура и личная история'],
    ['consent-and-boundaries', 'Согласие начинается с разговора'],
    ['culture-honest-frame', 'Культура честного кадра'],
    ['privacy-as-respect', 'Приватность — часть уважения'],
    ['community-anonymity-not-loneliness', 'Анонимность — не одиночество']
  ];

  function journalSettings() {
    var data = readJSON(JOURNAL_SETTINGS_KEY, null);
    return data && typeof data === 'object' ? data : {};
  }

  /* ============================================================
     Финансы: пополнения и выводы, требующие проверки
     ============================================================ */

  var FIN_STATUS = {
    awaiting: { label: 'Ожидает перевода', tone: 'muted' },
    found: { label: 'Перевод найден', tone: 'muted' },
    confirming: { label: 'Ожидает подтверждений', tone: 'muted' },
    credited: { label: 'Зачислено', tone: 'ok' },
    review: { label: 'Нужна проверка', tone: 'warn' },
    expired: { label: 'Просрочено', tone: 'muted' },
    failed: { label: 'Не удалось обработать', tone: 'bad' },
    pending: { label: 'Ожидает подтверждения', tone: 'muted' },
    processing: { label: 'В обработке', tone: 'warn' },
    sent: { label: 'Отправлено в сеть', tone: 'ok' },
    done: { label: 'Выполнено', tone: 'ok' },
    rejected: { label: 'Отклонено', tone: 'bad' },
    cancelled: { label: 'Отменено', tone: 'muted' }
  };

  function financialRequests() {
    var out = [];
    var seen = {};
    scanStates().forEach(function (entry) {
      var wallet = entry.state && entry.state.wallet;
      if (!wallet || !Array.isArray(wallet.requests)) return;
      wallet.requests.forEach(function (request) {
        /* Одна и та же заявка лежит и в активном состоянии, и в снимке
           аккаунта — показываем её один раз, приоритет у основного ключа. */
        if (!request || !request.id || seen[request.id]) return;
        seen[request.id] = true;
        out.push({ entry: entry, request: request });
      });
    });
    out.sort(function (a, b) { return Number(b.request.createdAt || 0) - Number(a.request.createdAt || 0); });
    return out;
  }

  function finWallet(entry) {
    var state = entry.state;
    if (!state.wallet || typeof state.wallet !== 'object') state.wallet = { version: 1, ops: [], requests: [], log: [] };
    if (!Array.isArray(state.wallet.ops)) state.wallet.ops = [];
    if (!Array.isArray(state.wallet.requests)) state.wallet.requests = [];
    if (!Array.isArray(state.wallet.log)) state.wallet.log = [];
    return state.wallet;
  }

  function finBalances(entry) {
    var wallet = finWallet(entry);
    var available = 0;
    var reserved = 0;
    wallet.ops.forEach(function (op) {
      if (op.status !== 'done') return;
      available += op.direction === 'credit' ? Number(op.amount) || 0 : -(Number(op.amount) || 0);
    });
    wallet.requests.forEach(function (r) {
      if (r.kind === 'withdraw' && ['review', 'processing'].indexOf(r.status) !== -1) {
        reserved += (Number(r.amount) || 0) + (Number(r.fee) || 0);
      }
    });
    return { available: Math.round((available - reserved) * 100) / 100, reserved: Math.round(reserved * 100) / 100 };
  }

  function finSave(entry) {
    var balances = finBalances(entry);
    entry.state.balance = Math.max(0, balances.available);
    var ok = writeJSON(entry.key, entry.state);
    var accountId = String((entry.state.auth && entry.state.auth.accountId) || '');
    var accountKey = accountId ? ACCOUNT_PREFIX + accountId : '';
    if (ok && entry.key === MARKET_KEY) {
      if (accountKey && localStorage.getItem(accountKey)) writeJSON(accountKey, entry.state);
    } else if (ok) {
      writeJSON(MARKET_KEY, entry.state);
      if (accountKey) writeJSON(accountKey, entry.state);
    }
    return ok;
  }

  function finAppendOp(entry, op) {
    var wallet = finWallet(entry);
    if (op.idem && wallet.ops.some(function (o) { return o.idem === op.idem; })) return false;
    wallet.ops.unshift(Object.assign({
      id: uid('wo'),
      type: 'adjustment',
      coin: 'USDT',
      network: 'TRON',
      networkCode: 'TRC20',
      direction: 'credit',
      amount: 0,
      fee: 0,
      status: 'done',
      txid: '',
      orderId: '',
      note: '',
      author: staff ? staff.login : 'moderator',
      idem: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }, op || {}));
    return true;
  }

  function finLog(entry, text) {
    var wallet = finWallet(entry);
    wallet.log.unshift({ id: uid('wl'), text: String(text || ''), at: Date.now(), author: staff ? staff.login : 'moderator' });
    wallet.log = wallet.log.slice(0, 300);
  }

  function finSetStatus(request, status, note) {
    request.history = Array.isArray(request.history) ? request.history : [];
    request.history.push({ status: status, at: Date.now(), note: note || '', author: staff ? staff.login : 'moderator' });
    request.status = status;
    request.updatedAt = Date.now();
  }

  function finFind(id) {
    return financialRequests().filter(function (item) { return String(item.request.id) === String(id); })[0] || null;
  }

  function finRowHtml(item) {
    var r = item.request;
    var isDeposit = r.kind === 'deposit';
    var tone = (FIN_STATUS[r.status] || { tone: 'muted' }).tone;
    var actions = '';
    if (isDeposit && ['review', 'found', 'confirming'].indexOf(r.status) !== -1) {
      actions = '<div class="mdr-action-stack">' +
        '<button type="button" class="mdr-btn mdr-btn-primary" data-fin-action="deposit-approve" data-fin-id="' + esc(r.id) + '">Зачислить</button>' +
        '<button type="button" class="mdr-btn mdr-btn-ghost" data-fin-action="deposit-reject" data-fin-id="' + esc(r.id) + '">Не зачислять</button>' +
      '</div>';
    } else if (!isDeposit && r.status === 'review') {
      actions = '<div class="mdr-action-stack">' +
        '<button type="button" class="mdr-btn mdr-btn-primary" data-fin-action="withdraw-send" data-fin-id="' + esc(r.id) + '">Отправить в сеть</button>' +
        '<button type="button" class="mdr-btn mdr-btn-ghost" data-fin-action="withdraw-reject" data-fin-id="' + esc(r.id) + '">Отклонить</button>' +
      '</div>';
    } else if (!isDeposit && r.status === 'processing') {
      actions = '<div class="mdr-action-stack"><button type="button" class="mdr-btn mdr-btn-primary" data-fin-action="withdraw-send" data-fin-id="' + esc(r.id) + '">Отправить в сеть</button></div>';
    } else if (!isDeposit && r.status === 'sent') {
      actions = '<div class="mdr-action-stack"><button type="button" class="mdr-btn mdr-btn-primary" data-fin-action="withdraw-done" data-fin-id="' + esc(r.id) + '">Отметить выполненным</button></div>';
    }
    return '<div class="mdr-fin-card" data-tone="' + tone + '">' +
      '<div class="mdr-fin-main">' +
        '<div class="mdr-fin-top"><strong>' + (isDeposit ? 'Пополнение' : 'Вывод') + ' · ' + esc(r.id) + '</strong>' + statusChip(r.status, FIN_STATUS) + '</div>' +
        '<div class="mdr-fin-amount">' + (isDeposit ? '+' : '−') + money(r.amount) + ' ' + esc(r.coin) + ' <span>' + esc(r.network) + ' · ' + esc(r.networkCode || '') + '</span></div>' +
        '<div class="mdr-fin-meta">' +
          '<span>Пользователь: <b>' + esc(String((item.entry.state.user && item.entry.state.user.nickname) || item.entry.userId || '—')) + '</b></span>' +
          '<span>Создано: ' + formatDT(r.createdAt) + '</span>' +
          (r.txid ? '<span>TXID: <b class="mdr-mono">' + esc(r.txid) + '</b></span>' : '') +
          (!isDeposit && r.address ? '<span>Адрес: <b class="mdr-mono">' + esc(r.address) + '</b></span>' : '') +
          (!isDeposit && r.fee ? '<span>Комиссия: ' + money(r.fee) + ' USDT</span>' : '') +
        '</div>' +
        (r.history && r.history.length ? '<div class="mdr-fin-history">' + r.history.slice(-3).map(function (h) {
          return '<span>' + esc((FIN_STATUS[h.status] || {}).label || h.status) + ' · ' + formatDT(h.at) + (h.note ? ' · ' + esc(h.note) : '') + '</span>';
        }).join('') + '</div>' : '') +
      '</div>' + actions +
    '</div>';
  }

  function renderFinance() {
    var items = financialRequests();
    var reviewDeposits = items.filter(function (i) { return i.request.kind === 'deposit' && ['review', 'found', 'confirming'].indexOf(i.request.status) !== -1; });
    var withdraws = items.filter(function (i) { return i.request.kind === 'withdraw' && ['review', 'processing', 'sent'].indexOf(i.request.status) !== -1; });
    var recent = items.filter(function (i) { return ['credited', 'done', 'rejected', 'failed', 'cancelled'].indexOf(i.request.status) !== -1; }).slice(0, 8);
    return sectionHead('Финансы', 'Пополнения и выводы, которые нужно проверить вручную. Каждое решение фиксируется в журнале операций.', '<button type="button" class="mdr-btn mdr-btn-ghost" data-refresh="finance">' + ico('refresh', 15) + 'Обновить</button>') +
      '<div class="mdr-fin-note">' + ico('alert', 15) + '<span>Зачисление по одному TXID без подтверждения провайдера не выполняется. Перед зачислением сверьте сумму, монету и сеть. Для вывода обязательно сохраните TXID отправленного перевода.</span></div>' +
      '<section class="mdr-fin-section"><h2>Пополнения на проверке <span class="mdr-fin-count">' + reviewDeposits.length + '</span></h2>' +
        (reviewDeposits.length ? reviewDeposits.map(finRowHtml).join('') : emptyState('Нет пополнений на проверке', 'Заявки появятся, когда пользователь сообщит об отправке перевода.', 'wallet')) +
      '</section>' +
      '<section class="mdr-fin-section"><h2>Выводы в работе <span class="mdr-fin-count">' + withdraws.length + '</span></h2>' +
        (withdraws.length ? withdraws.map(finRowHtml).join('') : emptyState('Нет выводов в работе', 'Новые заявки на вывод появятся здесь.', 'wallet')) +
      '</section>' +
      '<section class="mdr-fin-section"><h2>Завершённые операции</h2>' +
        (recent.length ? recent.map(finRowHtml).join('') : emptyState('История пуста', 'Здесь появятся обработанные заявки.', 'clock')) +
      '</section>';
  }

  /* Любое решение по заявке требует комментария оператора:
     он попадает в историю заявки и в журнал операций. */
  function finAskComment(title, subtitle, hint, onSubmit) {
    openModal('<div class="mod-modal-head mdr-modal-head"><div><span class="mdr-kicker">Финансы</span><h2>' + esc(title) + '</h2><p>' + esc(subtitle) + '</p></div><button type="button" class="mdr-modal-close" data-modal-close aria-label="Закрыть">' + ico('x', 18) + '</button></div>' +
      '<div class="mdr-modal-body">' +
        '<label class="mdr-field"><span>Комментарий оператора</span><textarea id="mdrFinComment" rows="3" placeholder="Что проверили и почему приняли такое решение"></textarea></label>' +
        '<p class="mdr-hint">' + esc(hint) + '</p>' +
      '</div>' +
      '<div class="mdr-modal-foot"><button type="button" class="mdr-btn mdr-btn-ghost" data-modal-close>Отмена</button><button type="button" class="mdr-btn mdr-btn-primary" id="mdrFinCommentOk">Подтвердить решение</button></div>');
    var ok = document.getElementById('mdrFinCommentOk');
    if (!ok) return;
    ok.addEventListener('click', function () {
      var area = document.getElementById('mdrFinComment');
      var text = area ? String(area.value || '').trim() : '';
      if (text.length < 3) { toast('Комментарий обязателен: минимум 3 символа', 'error'); return; }
      closeModal();
      onSubmit(text);
    });
  }

  function finApproveDeposit(id, comment) {
    var item = finFind(id);
    if (!item) return;
    var r = item.request;
    if (['review', 'found', 'confirming'].indexOf(r.status) === -1) { toast('Заявка уже обработана', 'info'); return; }
    var credited = finAppendOp(item.entry, {
      type: 'deposit',
      coin: r.coin,
      network: r.network,
      networkCode: r.networkCode,
      direction: 'credit',
      amount: Number(r.amount) || 0,
      status: 'done',
      txid: r.txid || '',
      note: 'Пополнение по заявке ' + r.id + ' подтверждено оператором' + (comment ? ': ' + comment : ''),
      idem: 'dep-' + r.id + '-credit'
    });
    if (credited === false) {
      /* Дубль события: тот же перевод уже зачислялся — второй операции в журнале нет. */
      finSetStatus(r, 'credited', 'Перевод уже зачислен ранее, повторного начисления нет');
      finLog(item.entry, 'Пополнение ' + r.id + ': повторное событие, начисление не продублировано');
      if (finSave(item.entry)) { toast('Перевод уже зачислен — повторного начисления нет', 'info'); renderPage(); }
      return;
    }
    finSetStatus(r, 'credited', 'Зачислено · ' + (comment || 'перевод подтверждён'));
    finLog(item.entry, 'Пополнение ' + r.id + ': зачислено ' + money(r.amount) + ' ' + r.coin);
    if (finSave(item.entry)) {
      toast('Зачислено ' + money(r.amount) + ' ' + r.coin, 'success');
      renderPage();
    }
  }

  function finRejectDeposit(id, comment) {
    var item = finFind(id);
    if (!item) return;
    var r = item.request;
    finSetStatus(r, 'failed', 'Не зачислено · ' + (comment || 'перевод не подтверждён'));
    finLog(item.entry, 'Пополнение ' + r.id + ': отказано в зачислении' + (comment ? ' · ' + comment : ''));
    if (finSave(item.entry)) { toast('Заявка отклонена', 'info'); renderPage(); }
  }

  function finOpenWithdrawSend(id) {
    var item = finFind(id);
    if (!item) return;
    openModal('<div class="mod-modal-head mdr-modal-head"><div><span class="mdr-kicker">Финансы</span><h2>Отправка вывода</h2><p>Заявка ' + esc(id) + ' · ' + money(item.request.amount) + ' USDT</p></div><button type="button" class="mdr-modal-close" data-modal-close aria-label="Закрыть">' + ico('x', 18) + '</button></div>' +
      '<div class="mdr-modal-body">' +
        '<label class="mdr-field"><span>TXID отправленного перевода</span><input type="text" id="mdrFinTxid" placeholder="0x…" autocomplete="off"></label>' +
        '<label class="mdr-field"><span>Комментарий оператора</span><textarea id="mdrFinSendNote" rows="2" placeholder="Куда и чем отправлено"></textarea></label>' +
        '<p class="mdr-hint">Без TXID вывод нельзя перевести в статус «Отправлено в сеть». Сумма спишется с баланса пользователя в момент отправки.</p>' +
      '</div>' +
      '<div class="mdr-modal-foot"><button type="button" class="mdr-btn mdr-btn-ghost" data-modal-close>Отмена</button><button type="button" class="mdr-btn mdr-btn-primary" data-fin-action="withdraw-send-confirm" data-fin-id="' + esc(id) + '">Подтвердить отправку</button></div>');
  }

  function finSendWithdraw(id) {
    var item = finFind(id);
    if (!item) return;
    var input = document.getElementById('mdrFinTxid');
    var txid = input ? String(input.value || '').trim() : '';
    if (!txid) { toast('Укажите TXID перевода', 'error'); return; }
    var noteField = document.getElementById('mdrFinSendNote');
    var sendNote = noteField ? String(noteField.value || '').trim() : '';
    var r = item.request;
    var debited = finAppendOp(item.entry, {
      type: 'withdraw',
      coin: r.coin,
      network: r.network,
      networkCode: r.networkCode,
      direction: 'debit',
      amount: (Number(r.amount) || 0) + (Number(r.fee) || 0),
      fee: Number(r.fee) || 0,
      status: 'done',
      txid: txid,
      note: 'Вывод по заявке ' + r.id + ', TXID ' + txid,
      idem: 'wd-' + r.id + '-debit'
    });
    r.txid = txid;
    if (debited === false) {
      finSetStatus(r, 'sent', 'Вывод уже был отправлен ранее, повторного списания нет');
      finLog(item.entry, 'Вывод ' + r.id + ': повторная отправка, списание не продублировано');
      if (finSave(item.entry)) { closeModal(); toast('Вывод уже отправлен — повторного списания нет', 'info'); renderPage(); }
      return;
    }
    finSetStatus(r, 'sent', 'Отправлено в сеть · TXID ' + txid + (sendNote ? ' · ' + sendNote : ''));
    finLog(item.entry, 'Вывод ' + r.id + ': отправлено ' + money(r.amount) + ' ' + r.coin + ', TXID ' + txid + (sendNote ? ' · ' + sendNote : ''));
    if (finSave(item.entry)) {
      closeModal();
      toast('Вывод отправлен, TXID сохранён', 'success');
      renderPage();
    }
  }

  function finDoneWithdraw(id) {
    var item = finFind(id);
    if (!item) return;
    finSetStatus(item.request, 'done', 'Перевод подтверждён сетью');
    finLog(item.entry, 'Вывод ' + item.request.id + ': подтверждено получение');
    if (finSave(item.entry)) { toast('Вывод завершён', 'success'); renderPage(); }
  }

  function finRejectWithdraw(id, comment) {
    var item = finFind(id);
    if (!item) return;
    finSetStatus(item.request, 'rejected', 'Отклонено · ' + (comment || 'резерв возвращён в доступный баланс'));
    finLog(item.entry, 'Вывод ' + item.request.id + ': отклонён, резерв возвращён' + (comment ? ' · ' + comment : ''));
    if (finSave(item.entry)) { toast('Заявка отклонена, резерв возвращён', 'info'); renderPage(); }
  }

  function renderJournal() {
    var settings = journalSettings();
    var featured = settings.featuredSlug || JOURNAL_DEFAULT_SETTINGS.featuredSlug;
    var issue = settings.issueLabel || JOURNAL_DEFAULT_SETTINGS.issueLabel;
    if (!JOURNAL_ARTICLES.some(function (item) { return item[0] === featured; })) featured = JOURNAL_DEFAULT_SETTINGS.featuredSlug;
    var options = JOURNAL_ARTICLES.map(function (item) {
      return '<option value="' + esc(item[0]) + '"' + (item[0] === featured ? ' selected' : '') + '>' + esc(item[1]) + '</option>';
    }).join('');
    return sectionHead('Журнал', 'Обложка выпуска и подпись на странице «Журнал НОШЕНО». Изменения появятся на витрине после обновления страницы.', can('journal') ? '<button type="button" class="mdr-btn mdr-btn-ghost" data-journal-reset>' + ico('refresh', 15) + 'Сбросить' : '') +
      '<section class="mdr-card mdr-journal-card">' +
        '<div class="mdr-card-head"><h2>Главный материал выпуска</h2><span class="mdr-card-counter">' + JOURNAL_ARTICLES.length + '</span></div>' +
        '<p class="mdr-desc">Выбранная статья становится обложкой: она показывается первой и не дублируется в ленте «Последние публикации» и в блоке похожих материалов.</p>' +
        '<div class="mdr-journal-form">' +
          '<label class="mdr-field"><span>Статья на обложке</span><select data-journal-featured>' + options + '</select><small>В ленте останутся остальные материалы выпуска.</small></label>' +
          '<label class="mdr-field"><span>Подпись выпуска</span><input type="text" data-journal-issue value="' + esc(issue) + '" maxlength="64" placeholder="Декабрь 2026 · Выпуск 01"><small>Показывается в правом верхнем углу обложки журнала.</small></label>' +
        '</div>' +
        '<div class="mdr-journal-note">' + ico('info', 15) + '<span>Редакционные тексты остаются в приложении и не редактируются из панели. Здесь меняется только обложка выпуска.</span></div>' +
        '<div class="mdr-form-actions"><button type="button" class="mdr-btn mdr-btn-primary" data-journal-save>' + ico('check', 15) + 'Сохранить обложку</button></div>' +
      '</section>';
  }

  function saveJournalSettings() {
    var select = document.querySelector('[data-journal-featured]');
    var issue = document.querySelector('[data-journal-issue]');
    if (!select) return;
    var slug = select.value;
    if (!JOURNAL_ARTICLES.some(function (item) { return item[0] === slug; })) return;
    var label = issue ? String(issue.value || '').trim() : '';
    writeJSON(JOURNAL_SETTINGS_KEY, { featuredSlug: slug, issueLabel: label || JOURNAL_DEFAULT_SETTINGS.issueLabel });
    renderPage();
    toast('Обложка журнала обновлена', 'success');
  }

  function resetJournalSettings() {
    try { localStorage.removeItem(JOURNAL_SETTINGS_KEY); } catch (e) {}
    renderPage();
    toast('Настройки журнала возвращены к выпуску по умолчанию', 'info');
  }

  function renderUsers() {
    var user = ui.users.result;
    var restrictions = activeRestrictions();
    var known = recentUsers();
    var currentRestrictions = user ? userRestrictions(user.userId) : [];
    var canRestrict = can('restrictions') || can('blocks') || can('admin');
    return sectionHead('Пользователи и ограничения', 'Поиск по публичному ID или user-id. Ограничение всегда требует тип, причину, срок и подтверждение.', canRestrict ? '<button type="button" class="mdr-btn mdr-btn-ghost" data-block-lookup>' + ico('search', 15) + 'Найти блокировку</button>' : '') +
      '<section class="mdr-search-card"><form class="mdr-user-search" data-user-search-form><label class="mdr-search">' + ico('search', 17) + '<input type="search" data-mdr-search="users" value="' + esc(ui.users.query) + '" placeholder="nsh-482731 или никнейм" autocomplete="off"></label><button type="submit" class="mdr-btn mdr-btn-primary">Найти</button></form>' +
        (ui.users.notFound ? '<p class="mdr-inline-error">Пользователь не найден. Проверьте публичный ID или user-id.</p>' : '') +
        (!user ? '<div class="mdr-known-users"><span>Недавние аккаунты:</span>' + (known.length ? known.map(function (item) { return '<button type="button" data-find-user="' + esc(item.userId) + '">' + esc(item.nickname) + ' <small>' + esc(item.userId) + '</small></button>'; }).join('') : '<em>Пока нет аккаунтов в локальном демо-хранилище.</em>') + '</div>' : '') +
        (user ? '<div class="mdr-user-card">' +
          '<div class="mdr-user-card-head"><span class="mdr-user-avatar">' + esc(String(user.nickname || '?').slice(0, 1).toUpperCase()) + '</span><div><h2>' + esc(user.nickname) + '</h2><p>' + esc(user.userId) + (user.accountId ? ' · аккаунт ' + esc(user.accountId) : '') + '</p></div><span class="mdr-chip ' + (user.verified ? 'is-approved' : 'is-muted') + '">' + (user.verified ? 'Продавец' : 'Покупатель') + '</span></div>' +
          '<div class="mdr-user-stats"><div><strong>' + user.lots + '</strong><span>объявлений</span></div><div><strong>' + (user.activeLots || 0) + '</strong><span>в публикации</span></div><div><strong>' + currentRestrictions.filter(function (r) { return r.status === 'active'; }).length + '</strong><span>ограничений</span></div></div>' +
          '<div class="mdr-user-actions">' + (canRestrict ? '<button type="button" class="mdr-btn mdr-btn-danger" data-restrict-user="' + esc(user.userId) + '" data-nickname="' + esc(user.nickname) + '">Ограничить</button><button type="button" class="mdr-btn mdr-btn-ghost" data-block-user="' + esc(user.userId) + '">Заблокировать аккаунт</button>' : '') + (user.app && can('applications') ? '<button type="button" class="mdr-btn mdr-btn-ghost" data-open-app="' + esc(user.app.id) + '">Заявка ' + esc(user.app.id) + '</button>' : '') + '</div>' +
          (currentRestrictions.length ? '<div class="mdr-user-restrictions"><h3>История ограничений</h3>' + currentRestrictions.map(restrictionRow).join('') + '</div>' : '') +
        '</div>' : '') +
      '</section>' +
      '<section class="mdr-card mdr-restrictions-card"><div class="mdr-card-head"><h2>Активные ограничения</h2><span class="mdr-card-counter">' + restrictions.length + '</span></div>' +
        (restrictions.length ? '<div class="mdr-restriction-list">' + restrictions.map(restrictionRow).join('') + '</div>' : emptyState('Ограничений нет', 'Сейчас ни один аккаунт не ограничен.', 'shield')) +
      '</section>';
  }

  function restrictionRow(item) {
    var area = AREA_LABELS[item.area] || item.area || '—';
    var until = item.endAt ? 'до ' + formatDT(item.endAt) : 'бессрочно';
    return '<div class="mdr-restriction-row is-' + esc(item.status) + '">' +
      '<span class="mdr-restriction-icon">' + ico(item.area === 'account' ? 'lock' : 'shield', 16) + '</span>' +
      '<span class="mdr-restriction-main"><strong>' + esc(item.userId) + ' · ' + esc(area) + '</strong><small>' + esc(item.reason) + ' · ' + until + '</small></span>' +
      '<span class="mdr-chip ' + (item.status === 'active' ? 'is-rejected' : 'is-muted') + '">' + (item.status === 'active' ? 'Активно' : 'Снято') + '</span>' +
      (item.status === 'active' && (can('restrictions') || can('blocks') || can('admin')) ? '<button type="button" class="mdr-text-link" data-lift-restriction="' + esc(item.id) + '">Снять</button>' : '') +
    '</div>';
  }

  /* ============================================================
     Modals and record details
     ============================================================ */

  function openModal(html, className) {
    modalRoot.innerHTML = '<div class="mod-backdrop mdr-backdrop" data-modal-backdrop>' +
      '<div class="mod-modal mdr-modal ' + (className || '') + '" role="dialog" aria-modal="true">' + html + '</div>' +
    '</div>';
    modalOpen = true;
    document.body.classList.add('modal-open');
    var close = modalRoot.querySelector('[data-modal-close]');
    if (close) close.focus();
  }

  function closeModal() {
    modalRoot.innerHTML = '';
    modalOpen = false;
    document.body.classList.remove('modal-open');
  }

  function modalHead(kicker, title, subtitle) {
    return '<div class="mod-modal-head mdr-modal-head"><div><span class="mdr-kicker">' + esc(kicker) + '</span><h2>' + esc(title) + '</h2>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div><button type="button" class="mdr-modal-close" data-modal-close aria-label="Закрыть">' + ico('x', 18) + '</button></div>';
  }

  function setFieldInvalid(fieldId, errorId, message) {
    var field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.add('is-invalid');
    var input = field.querySelector('textarea, input, select');
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      try { input.focus({ preventScroll: false }); } catch (e) { input.focus(); }
    }
    var error = document.getElementById(errorId);
    if (error) {
      error.textContent = message || 'Заполните это поле';
      error.hidden = false;
    }
  }

  function clearFieldInvalid(fieldId, errorId) {
    var field = document.getElementById(fieldId);
    if (field) field.classList.remove('is-invalid');
    var input = field ? field.querySelector('textarea, input, select') : null;
    if (input) input.removeAttribute('aria-invalid');
    var error = document.getElementById(errorId);
    if (error) error.hidden = true;
  }

  function bindDocumentZoom() {
    var view = modalRoot.querySelector('[data-document-view]');
    if (!view) return;
    var img = view.querySelector('img');
    if (!img) return;
    var zoomed = false;
    var touchOnly = window.matchMedia ? window.matchMedia('(hover: none)').matches : false;
    function setOrigin(clientX, clientY) {
      var box = view.getBoundingClientRect();
      var x = box.width ? ((clientX - box.left) / box.width) * 100 : 50;
      var y = box.height ? ((clientY - box.top) / box.height) * 100 : 50;
      view.style.setProperty('--mdr-zoom-x', Math.max(0, Math.min(100, x)).toFixed(2) + '%');
      view.style.setProperty('--mdr-zoom-y', Math.max(0, Math.min(100, y)).toFixed(2) + '%');
    }
    function zoomOn(event) {
      if (event && event.clientX != null) setOrigin(event.clientX, event.clientY);
      zoomed = true;
      view.classList.add('is-zoomed');
    }
    function zoomOff() {
      zoomed = false;
      view.classList.remove('is-zoomed');
    }
    view.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'touch') return;
      zoomOn(event);
    });
    view.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch') return;
      if (!zoomed) return;
      setOrigin(event.clientX, event.clientY);
    });
    view.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'touch') return;
      zoomOff();
    });
    view.addEventListener('click', function (event) {
      if (!touchOnly) return;
      if (zoomed) zoomOff();
      else zoomOn(event);
    });
    view.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (zoomed) {
        zoomOff();
      } else {
        view.style.setProperty('--mdr-zoom-x', '50%');
        view.style.setProperty('--mdr-zoom-y', '50%');
        zoomOn(null);
      }
    });
  }

  function lotMediaGalleryHtml(lot) {
    var images = (lot.images || []).filter(Boolean);
    var media = images.map(function (src) { return { type: 'image', src: src }; });
    var videoSrc = typeof lot.videoUrl === 'string' && lot.videoUrl
      ? lot.videoUrl
      : (typeof lot.video === 'string' && lot.video ? lot.video : '');
    if (videoSrc) media.push({ type: 'video', src: videoSrc });
    if (!media.length) {
      return '<div class="mdr-gallery"><div class="mdr-gallery-main"><span class="mdr-media-placeholder">' + ico('image', 32) + 'Нет фотографий</span></div></div>';
    }
    var panels = media.map(function (item, index) {
      if (item.type === 'video') {
        return '<video data-lot-media-panel="' + index + '" src="' + esc(item.src) + '" controls playsinline preload="metadata"' + (index === 0 ? '' : ' hidden') + '></video>';
      }
      return '<img data-lot-media-panel="' + index + '" src="' + esc(item.src) + '" alt="' + esc(lot.title) + ' — фото ' + (index + 1) + '"' + (index === 0 ? '' : ' hidden') + '>';
    }).join('');
    var thumbs = media.map(function (item, index) {
      var body = item.type === 'video'
        ? '<span class="mdr-gallery-thumb-type">' + ico('video', 22) + '</span><span class="mdr-gallery-thumb-video">' + ico('video', 9) + 'Видео</span>'
        : '<img src="' + esc(item.src) + '" alt="">';
      return '<button type="button" class="mdr-gallery-thumb' + (index === 0 ? ' is-active' : '') + '" data-lot-media-index="' + index + '" aria-label="' + (item.type === 'video' ? 'Видео' : 'Фото ' + (index + 1)) + '" aria-pressed="' + (index === 0 ? 'true' : 'false') + '">' + body + '</button>';
    }).join('');
    var nav = media.length > 1
      ? '<button type="button" class="mdr-gallery-nav is-prev" data-lot-media-prev aria-label="Предыдущее медиа">' + ico('arrow', 17) + '</button>' +
        '<button type="button" class="mdr-gallery-nav is-next" data-lot-media-next aria-label="Следующее медиа">' + ico('arrow', 17) + '</button>'
      : '';
    return '<div class="mdr-gallery" data-lot-gallery>' +
      '<div class="mdr-gallery-main">' + panels +
        '<span class="mdr-gallery-counter" data-lot-media-counter>1 / ' + media.length + '</span>' + nav +
      '</div>' +
      (media.length > 1 ? '<div class="mdr-gallery-thumbs">' + thumbs + '</div>' : '') +
    '</div>';
  }

  function bindLotGallery() {
    var root = modalRoot.querySelector('[data-lot-gallery]');
    if (!root) return;
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-lot-media-panel]'));
    var thumbs = Array.prototype.slice.call(root.querySelectorAll('[data-lot-media-index]'));
    var counter = root.querySelector('[data-lot-media-counter]');
    if (!panels.length) return;
    var current = 0;
    function show(index) {
      current = (index + panels.length) % panels.length;
      panels.forEach(function (panel, i) {
        panel.hidden = i !== current;
        if (panel.tagName === 'VIDEO' && i !== current) {
          try { panel.pause(); } catch (e) {}
        }
      });
      thumbs.forEach(function (thumb, i) {
        thumb.classList.toggle('is-active', i === current);
        thumb.setAttribute('aria-pressed', i === current ? 'true' : 'false');
      });
      if (counter) counter.textContent = (current + 1) + ' / ' + panels.length;
      var activeThumb = thumbs[current];
      if (activeThumb && activeThumb.scrollIntoView) {
        try { activeThumb.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } catch (e) {}
      }
    }
    thumbs.forEach(function (thumb, index) {
      thumb.addEventListener('click', function () { show(index); });
    });
    var prev = root.querySelector('[data-lot-media-prev]');
    var next = root.querySelector('[data-lot-media-next]');
    if (prev) prev.addEventListener('click', function () { show(current - 1); });
    if (next) next.addEventListener('click', function () { show(current + 1); });
    var stage = root.querySelector('.mdr-gallery-main');
    var touchStartX = null;
    if (stage) {
      stage.addEventListener('touchstart', function (event) {
        if (!event.touches || !event.touches.length) return;
        touchStartX = event.target && event.target.tagName === 'VIDEO' ? null : event.touches[0].clientX;
      }, { passive: true });
      stage.addEventListener('touchend', function (event) {
        if (touchStartX === null || !event.changedTouches || !event.changedTouches.length) return;
        var delta = event.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(delta) < 38) return;
        show(current + (delta < 0 ? 1 : -1));
      }, { passive: true });
      stage.addEventListener('touchcancel', function () { touchStartX = null; }, { passive: true });
    }
    root.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
    });
  }

  function openLot(id) {
    var lot = findAnyLot(id);
    if (!lot) return toast('Объявление не найдено', 'danger');
    ui.selected = { type: 'lot', id: id, initialStatus: lot.status };
    var canDecide = can('lots');
    var images = lot.images && lot.images.length ? lot.images : [];
    var body = '<div class="mdr-detail-grid">' +
      '<div class="mdr-detail-main">' +
        lotMediaGalleryHtml(lot) +
        '<div class="mdr-detail-facts">' +
          '<div><span>Категория</span><strong>' + esc(lot.category) + '</strong></div>' +
          '<div><span>Размер</span><strong>' + esc(lot.size) + '</strong></div>' +
          '<div><span>Носка</span><strong>' + esc(lot.wear) + '</strong></div>' +
          '<div><span>Цена</span><strong>' + Number(lot.price || 0) + ' USDT</strong></div>' +
          '<div><span>Продавец</span><strong>' + esc(lot.seller) + '</strong></div>' +
          '<div><span>Номер лота</span><strong>' + esc(lot.id) + '</strong></div>' +
          '<div><span>Отправлено</span><strong>' + formatDT(lot.submittedAt) + '</strong></div>' +
          '<div><span>Медиа</span><strong>' + (lot.photos || images.length) + ' фото' + (lot.video ? ' · видео' : '') + '</strong></div>' +
        '</div>' +
        '<div class="mdr-detail-section"><h3>Описание продавца</h3><p class="mdr-desc">' + esc(lot.desc) + '</p></div>' +
        (lot.moderationNote ? '<div class="mdr-detail-section"><h3>Комментарий модератора</h3><p class="mdr-desc">' + esc(lot.moderationNote) + '</p></div>' : '') +
      '</div>' +
      '<aside class="mdr-decision">' +
        '<div class="mdr-decision-head"><span class="mdr-kicker">Решение</span>' + statusChip(lot.status, LOT_STATUS) + '</div>' +
        (canDecide ? '<label class="mdr-field" id="mdrLotUserField"><span>Текст для продавца</span><textarea id="mdrLotUserText" rows="4" placeholder="Что увидит продавец в уведомлении" aria-describedby="mdrLotUserError"></textarea><small class="mdr-field-error" id="mdrLotUserError" hidden></small></label>' +
          '<div class="mdr-action-stack">' +
            (lot.status !== 'approved' ? '<button type="button" class="mdr-btn mdr-btn-success" data-lot-action="approve" data-id="' + esc(lot.id) + '">' + ico('check', 16) + 'Одобрить и опубликовать</button>' : '') +
            '<button type="button" class="mdr-btn mdr-btn-warning" data-lot-action="changes" data-id="' + esc(lot.id) + '">' + ico('alert', 16) + 'Запросить исправления</button>' +
            '<button type="button" class="mdr-btn mdr-btn-danger" data-lot-action="reject" data-id="' + esc(lot.id) + '">' + ico('x', 16) + 'Отклонить</button>' +
            (lot.status === 'approved' ? '<button type="button" class="mdr-btn mdr-btn-ghost" data-lot-action="hide" data-id="' + esc(lot.id) + '">' + ico('lock', 16) + 'Скрыть опубликованный лот</button>' : '') +
          '</div>' +
          '<p class="mdr-decision-note">Для исправлений, отклонения и скрытия обязательно заполните текст для продавца.</p>'
        : '<p class="mdr-muted-note">У вашей роли нет доступа к решениям по объявлениям.</p>') +
      '</aside>' +
    '</div>';
    openModal(modalHead('Объявление ' + lot.id, lot.title, lot.source === 'live' ? 'Запись из общего хранилища сайта' : 'Демо-очередь панели') + body, 'mdr-modal-detail');
    bindLotGallery();
  }

  function documentTypeLabel(value) {
    return value === 'foreign' ? 'Иностранный документ' : 'Паспорт РФ';
  }

  function openApplication(id) {
    var app = findApplication(id);
    if (!app) return toast('Заявка не найдена', 'danger');
    ui.selected = { type: 'application', id: id, initialStatus: app.status };
    var checks = appChecks(app);
    var canDecide = can('applications');
    var touchOnly = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
    var doc = app.photo
      ? '<div class="mdr-document-view" data-document-view tabindex="0" role="button" aria-label="Увеличить фото документа"><img src="' + esc(app.photo) + '" alt="Документ заявителя"><span class="mdr-document-lock">' + ico('lock', 13) + 'Закрытый просмотр</span><span class="mdr-document-zoom-hint">' + ico('search', 10) + (touchOnly ? 'Коснитесь для увеличения' : 'Наведите курсор для увеличения') + '</span></div>'
      : '<div class="mdr-document-empty">' + ico('lock', 24) + '<strong>Документ не приложен</strong><span>Запросите уточнение у заявителя.</span></div>';
    var body = '<div class="mdr-detail-grid mdr-app-grid">' +
      '<div class="mdr-detail-main">' +
        '<div class="mdr-document-panel">' + doc + '<div class="mdr-document-meta"><h3>' + documentTypeLabel(app.documentType) + '</h3><p>Документ доступен только сотрудникам с правом проверки заявок. Не пересылайте его в почте, мессенджерах и публичных ссылках.</p><span class="mdr-document-purpose">' + ico('shield', 13) + 'Цель: подтверждение возраста и гражданства РФ</span></div></div>' +
        '<div class="mdr-detail-facts">' +
          '<div><span>Заявитель</span><strong>' + esc(app.nickname) + '</strong></div>' +
          '<div><span>Публичный ID</span><strong>' + esc(app.userId) + '</strong></div>' +
          '<div><span>Заявка</span><strong>' + esc(app.id) + '</strong></div>' +
          '<div><span>Подана</span><strong>' + formatDT(app.submittedAt) + '</strong></div>' +
          '<div><span>Ожидает</span><strong>' + waitingLabel(app.submittedAt) + '</strong></div>' +
        '</div>' +
        (app.reason ? '<div class="mdr-detail-section"><h3>Комментарий по уточнению</h3><p class="mdr-desc">' + esc(app.reason) + '</p></div>' : '') +
      '</div>' +
      '<aside class="mdr-decision">' +
        '<div class="mdr-decision-head"><span class="mdr-kicker">Проверка</span>' + statusChip(app.status, APP_STATUS) + '</div>' +
        (canDecide ? '<div class="mdr-app-checks">' +
          '<label class="mdr-check-card"><input type="checkbox" data-app-check="age" data-id="' + esc(app.id) + '"' + (checks.age ? ' checked' : '') + '><span class="mdr-check-box">' + ico('check', 13) + '</span><span><strong>Возраст 18+</strong><small>Сверено с фото документа</small></span></label>' +
          '<label class="mdr-check-card"><input type="checkbox" data-app-check="citizen" data-id="' + esc(app.id) + '"' + (checks.citizen ? ' checked' : '') + '><span class="mdr-check-box">' + ico('check', 13) + '</span><span><strong>Гражданство РФ</strong><small>Сверено с документом заявителя</small></span></label>' +
        '</div>' +
        '<p class="mdr-checks-hint" id="mdrChecksHint">' + (checks.age && checks.citizen ? 'Оба условия подтверждены — можно одобрить заявку.' : 'Одобрить можно только после подтверждения обоих условий.') + '</p>' +
        '<label class="mdr-field"><span>Причина отклонения <small>из списка</small></span><select id="mdrAppReasonSelect"><option value="">Выберите причину</option><option value="age">Не подтверждён возраст 18+</option><option value="citizenship">Не подтверждено гражданство РФ</option><option value="document">Документ не читается или недействителен</option><option value="other">Другая причина</option></select></label>' +
        '<label class="mdr-field" id="mdrAppUserField"><span>Текст для заявителя</span><textarea id="mdrAppUserText" rows="3" placeholder="Уточнение или комментарий к причине" aria-describedby="mdrAppUserError"></textarea><small class="mdr-field-error" id="mdrAppUserError" hidden></small></label>' +
        '<div class="mdr-action-stack">' +
          '<button type="button" class="mdr-btn mdr-btn-success" data-app-action="approve" data-id="' + esc(app.id) + '"' + (checks.age && checks.citizen ? '' : ' disabled') + '>' + ico('check', 16) + 'Одобрить</button>' +
          '<button type="button" class="mdr-btn mdr-btn-warning" data-app-action="clarify" data-id="' + esc(app.id) + '">Запросить уточнение</button>' +
          '<button type="button" class="mdr-btn mdr-btn-ghost" data-app-action="review" data-id="' + esc(app.id) + '">На дополнительную проверку</button>' +
          '<button type="button" class="mdr-btn mdr-btn-danger" data-app-action="reject" data-id="' + esc(app.id) + '">Отклонить</button>' +
        '</div>' +
        '<p class="mdr-decision-note">Отклонение не блокирует аккаунт. Повторная заявка доступна в любое время без периода ожидания.</p>'
        : '<p class="mdr-muted-note">У вашей роли нет доступа к проверке документов.</p>') +
      '</aside>' +
    '</div>';
    openModal(modalHead('Заявка продавца ' + app.id, 'Проверка возраста и гражданства', 'Требования: 18+ и гражданство РФ') + body, 'mdr-modal-detail');
    bindDocumentZoom();
  }

  function openReport(id) {
    var report = findReport(id);
    if (!report) return toast('Жалоба не найдена', 'danger');
    ui.selected = { type: 'report', id: id, initialStatus: report.status };
    var target = report.targetType === 'lot' ? findAnyLot(report.targetId) : null;
    var canDecide = can('reports');
    var body = '<div class="mdr-detail-grid mdr-report-grid">' +
      '<div class="mdr-detail-main">' +
        '<div class="mdr-report-summary"><span class="mdr-report-big-icon">' + ico('flag', 22) + '</span><div><span class="mdr-kicker">' + esc(report.category) + '</span><h3>' + esc(report.targetTitle || report.targetId) + '</h3><p>' + esc(report.targetType === 'profile' ? 'Профиль продавца' : 'Объявление') + ' · ' + esc(report.targetId) + ' · заявитель ' + esc(report.applicant) + '</p></div></div>' +
        '<div class="mdr-detail-section"><h3>Текст обращения</h3><p class="mdr-desc">' + esc(report.text) + '</p><span class="mdr-muted-note">' + (report.attachments ? report.attachments + ' ' + plural(report.attachments, ['вложение', 'вложения', 'вложений']) + ' · ' : '') + 'получено ' + formatDT(report.createdAt) + '</span></div>' +
        (target ? '<div class="mdr-report-target"><div class="mdr-report-target-main"><span class="mdr-thumb">' + (target.images && target.images[0] ? '<img src="' + esc(target.images[0]) + '" alt="">' : ico('image', 18)) + '</span><div><strong>' + esc(target.title) + '</strong><small>' + esc(target.id) + ' · ' + esc(target.seller) + '</small></div></div><button type="button" class="mdr-btn mdr-btn-ghost" data-open-lot="' + esc(target.id) + '">Открыть лот</button></div>' : '') +
      '</div>' +
      '<aside class="mdr-decision">' +
        '<div class="mdr-decision-head"><span class="mdr-kicker">Статус</span>' + statusChip(report.status, REPORT_STATUS) + '</div>' +
        (canDecide ? '<label class="mdr-field"><span>Текст для заявителя</span><textarea id="mdrReportUserText" rows="3" placeholder="Что увидит заявитель"></textarea></label>' +
          '<div class="mdr-action-stack">' +
            (report.status === 'new' ? '<button type="button" class="mdr-btn mdr-btn-ghost" data-report-action="review" data-id="' + esc(report.id) + '">Взять в работу</button>' : '') +
            (target && target.status === 'approved' ? '<button type="button" class="mdr-btn mdr-btn-danger" data-report-action="hide" data-id="' + esc(report.id) + '">Скрыть объявление</button>' : '') +
            '<button type="button" class="mdr-btn mdr-btn-success" data-report-action="resolved" data-id="' + esc(report.id) + '">Решена</button>' +
            '<button type="button" class="mdr-btn mdr-btn-ghost" data-report-action="dismissed" data-id="' + esc(report.id) + '">Нарушение не подтверждено</button>' +
            '<button type="button" class="mdr-btn mdr-btn-ghost" data-restrict-user="' + esc(report.seller) + '" data-nickname="' + esc(report.seller) + '">' + ico('shield', 15) + 'Ограничение продавца</button>' +
          '</div>' +
          '<p class="mdr-decision-note">Жалоба — это обращение о нарушении правил, а не финансовый спор. Панель не обещает возврат средств.</p>'
        : '<p class="mdr-muted-note">У вашей роли нет доступа к решениям по жалобам.</p>') +
      '</aside>' +
    '</div>';
    openModal(modalHead('Жалоба ' + report.id, 'Рассмотрение обращения', 'Заявителю показывается только текст для пользователя') + body, 'mdr-modal-detail');
  }

  /* ============================================================
     Decisions
     ============================================================ */

  function notificationFor(title, text, link) {
    return {
      id: uid('ntf'),
      type: 'moderation',
      title: title,
      text: text,
      link: link || '#/profile',
      ts: Date.now(),
      read: false,
      ownerId: 'me'
    };
  }

  function addNotification(state, notification) {
    if (!state || !notification) return;
    if (!Array.isArray(state.notifications)) state.notifications = [];
    if (!state.notifications.some(function (item) { return item && item.id === notification.id; })) {
      state.notifications.unshift(notification);
    }
  }

  function notifyUserById(userId, notification) {
    var matched = 0;
    scanStates().forEach(function (entry) {
      if (String(entry.userId) !== String(userId)) return;
      addNotification(entry.state, notification);
      if (writeJSON(entry.key, entry.state)) matched++;
    });
    return matched;
  }

  function setLiveLotStatus(item, status, note, notification) {
    if (!item || !item.targets) return;
    item.targets.forEach(function (entry) {
      var lots = entry.state.lots || [];
      var lot = lots.filter(function (l) { return String(l.id) === String(item.id); })[0];
      if (!lot) return;
      lot.status = status;
      lot.moderationNote = note || '';
      lot.moderatedAt = Date.now();
      lot.moderatedBy = staff ? staff.login : '';
      if (lot.auctionId) {
        (entry.state.auctions || []).forEach(function (auction) {
          if (String(auction.id) !== String(lot.auctionId)) return;
          auction.status = status === 'active' ? 'live' : status;
          auction.moderationNote = note || '';
          if (status === 'active' && Number(auction.endsAt) <= Date.now()) auction.endsAt = Date.now() + 24 * 60 * 60 * 1000;
        });
      }
      if (notification) addNotification(entry.state, notification);
      writeJSON(entry.key, entry.state);
    });
  }

  function setStoreLotStatus(item, status, note) {
    var lot = store.lots.filter(function (x) { return String(x.id) === String(item.id); })[0];
    if (!lot) return;
    lot.status = status;
    lot.moderationNote = note || '';
    lot.moderatedAt = Date.now();
    lot.moderatedBy = staff ? staff.login : '';
    saveStore();
  }

  function decideLot(action) {
    var item = ui.selected && ui.selected.type === 'lot' ? findLot(ui.selected.id) : null;
    if (!item || !can('lots')) return;
    if (ui.selected.initialStatus && item.status !== ui.selected.initialStatus) {
      closeModal(); renderPage();
      return toast('Объявление уже изменилось в другой сессии. Откройте его заново и проверьте статус.', 'danger');
    }
    var userText = String((document.getElementById('mdrLotUserText') || {}).value || '').trim();
    if (action !== 'approve' && !userText) {
      setFieldInvalid('mdrLotUserField', 'mdrLotUserError', 'Заполните текст для продавца — без него решение не отправить.');
      toast('Заполните текст для продавца — без него решение не отправить', 'danger');
      return;
    }
    var map = {
      approve: { status: 'active', title: 'Объявление одобрено', text: 'Объявление «' + item.title + '» одобрено и опубликовано.' },
      changes: { status: 'changes', title: 'Нужны исправления', text: userText },
      reject: { status: 'rejected', title: 'Объявление отклонено', text: userText },
      hide: { status: 'hidden', title: 'Объявление скрыто', text: userText }
    };
    var choice = map[action];
    if (!choice) return;
    var finalText = action === 'approve' ? (userText || choice.text) : userText;
    var notification = notificationFor(choice.title, finalText, '#/profile');
    if (item.source === 'live') setLiveLotStatus(item, choice.status, finalText, notification);
    else setStoreLotStatus(item, choice.status, finalText);
    closeModal();
    renderPage();
    toast(action === 'approve' ? 'Объявление опубликовано' : 'Решение сохранено, продавец получит уведомление', 'success');
  }

  function decideApplication(action) {
    var item = ui.selected && ui.selected.type === 'application' ? findApplication(ui.selected.id) : null;
    if (!item || !can('applications')) return;
    if (ui.selected.initialStatus && item.status !== ui.selected.initialStatus) {
      closeModal(); renderPage();
      return toast('Заявка уже изменилась в другой сессии. Откройте её заново и проверьте статус.', 'danger');
    }
    var userText = String((document.getElementById('mdrAppUserText') || {}).value || '').trim();
    var ageBox = document.querySelector('[data-app-check="age"]');
    var citizenBox = document.querySelector('[data-app-check="citizen"]');
    var ageChecked = ageBox ? ageBox.checked : !!(ui.appChecks[item.id] || {}).age;
    var citizenChecked = citizenBox ? citizenBox.checked : !!(ui.appChecks[item.id] || {}).citizen;
    var reasonSelect = document.getElementById('mdrAppReasonSelect');
    var reasonKey = reasonSelect ? reasonSelect.value : '';
    if (action === 'reject' && !reasonKey && !userText) {
      setFieldInvalid('mdrAppUserField', 'mdrAppUserError', 'Выберите причину отклонения или заполните текст для заявителя.');
      toast('Выберите причину отклонения из списка', 'danger');
      return;
    }
    if (action === 'reject' && reasonKey) {
      var reasonLabels = {
        age: 'Не подтверждён возраст 18+.',
        citizenship: 'Не подтверждено гражданство РФ.',
        document: 'Документ не читается или недействителен.',
        other: 'Условия получения статуса продавца не подтверждены.'
      };
      userText = reasonLabels[reasonKey] + (userText ? ' ' + userText : '');
    }
    if (action === 'approve' && (!ageChecked || !citizenChecked)) {
      toast('Одобрить можно только после подтверждения возраста 18+ и гражданства РФ', 'danger');
      return;
    }
    if ((action === 'clarify' || action === 'reject') && !userText) {
      setFieldInvalid('mdrAppUserField', 'mdrAppUserError', action === 'clarify' ? 'Опишите, что нужно уточнить.' : 'Укажите причину отклонения.');
      toast(action === 'clarify' ? 'Опишите, что нужно уточнить' : 'Укажите причину отклонения', 'danger');
      return;
    }
    var status = action === 'approve' ? 'approved' : action === 'clarify' ? 'clarify' : action === 'review' ? 'review' : 'rejected';
    var titles = {
      approved: 'Заявка проверена',
      clarify: 'Нужно уточнение',
      review: 'Заявка на дополнительной проверке',
      rejected: 'Заявка отклонена'
    };
    var texts = {
      approved: 'Заявка одобрена. Статус «Продавец» активен, функции продавца открыты.',
      clarify: userText,
      review: 'Заявка передана на дополнительную проверку. Мы сообщим о решении.',
      rejected: userText || 'Заявка отклонена. Вы можете подать новую заявку в любое время.'
    };
    var notification = notificationFor(titles[status], texts[status], '#/profile');

    var reasonUnmet = reasonKey === 'age' ? ['age'] : reasonKey === 'citizenship' ? ['citizenship'] : [];
    function applyRecord(app, state) {
      app.status = status;
      app.ageChecked = !!ageChecked;
      app.citizenshipChecked = !!citizenChecked;
      app.reason = status === 'rejected' || status === 'clarify' ? userText : '';
      app.updatedAt = Date.now();
      app.decidedAt = Date.now();
      app.decidedBy = staff ? staff.login : '';
      if (state) {
        state.verification = Object.assign({}, state.verification || {}, {
          status: status,
          applicationId: app.id,
          decisionReason: status === 'rejected' || status === 'clarify' ? userText : '',
          decidedAt: Date.now(),
          reapplyAt: null
        });
        state.user.verified = status === 'approved';
        if (status === 'approved') {
          state.user.sellerStatus = 'seller';
          state.sellerNotice = {
            id: notification.id, type: 'approved', applicationId: app.id,
            title: 'Поздравляем! Заявка одобрена',
            text: 'Статус «Продавец» активен. Теперь вы можете публиковать объявления.',
            createdAt: Date.now(), seen: false
          };
        } else if (status === 'clarify' || status === 'review') {
          state.sellerNotice = null;
        } else if (status === 'rejected') {
          var unmet = reasonUnmet.slice();
          if (!unmet.length) {
            if (!ageChecked) unmet.push('age');
            if (!citizenChecked) unmet.push('citizenship');
          }
          state.sellerNotice = {
            id: notification.id, type: 'rejected', applicationId: app.id,
            title: 'Заявка отклонена',
            text: userText,
            reason: userText,
            unmet: unmet,
            createdAt: Date.now(), seen: false
          };
        }
        addNotification(state, notification);
      }
    }

    if (item.source === 'live') {
      (item.targets || []).forEach(function (entry) {
        var app = (entry.state.sellerApplications || []).filter(function (x) { return String(x.id) === String(item.id); })[0];
        if (!app) return;
        applyRecord(app, entry.state);
        writeJSON(entry.key, entry.state);
      });
    } else {
      var stored = store.applications.filter(function (x) { return String(x.id) === String(item.id); })[0];
      if (stored) applyRecord(stored, null);
      saveStore();
    }
    closeModal();
    renderPage();
    var toasts = {
      approved: 'Заявка одобрена. Пользователь получит статус «Продавец»',
      clarify: 'Запрошено уточнение у заявителя',
      review: 'Заявка передана на дополнительную проверку',
      rejected: 'Заявка отклонена. Аккаунт не заблокирован'
    };
    toast(toasts[status], status === 'rejected' ? 'info' : 'success');
  }

  function decideReport(action) {
    var report = ui.selected && ui.selected.type === 'report' ? findReport(ui.selected.id) : null;
    if (!report || !can('reports')) return;
    if (ui.selected.initialStatus && report.status !== ui.selected.initialStatus) {
      closeModal(); renderPage();
      return toast('Жалоба уже изменилась в другой сессии. Откройте её заново и проверьте статус.', 'danger');
    }
    var userText = String((document.getElementById('mdrReportUserText') || {}).value || '').trim();
    var statusMap = { review: 'review', resolved: 'resolved', dismissed: 'dismissed', hide: 'resolved' };
    var status = statusMap[action];
    if (!status) return;
    var texts = {
      review: 'Жалоба принята в работу.',
      resolved: userText || 'Жалоба рассмотрена, меры приняты.',
      dismissed: userText || 'Нарушение правил не подтверждено.',
      hide: userText || 'Объявление скрыто до устранения нарушений.'
    };
    if (action === 'hide' && report.targetType === 'lot') {
      var target = findAnyLot(report.targetId);
      if (target) {
        var hideNote = texts.hide;
        var hideNotification = notificationFor('Объявление скрыто', hideNote, '#/profile');
        if (target.source === 'live') setLiveLotStatus(target, 'hidden', hideNote, hideNotification);
        else setStoreLotStatus(target, 'hidden', hideNote);
      }
    }
    report.status = status;
    report.updatedAt = Date.now();
    report.decidedBy = staff ? staff.login : '';
    report.userText = texts[action];
    saveStore();
    notifyUserById(report.applicant, notificationFor('Жалоба ' + report.id, texts[action], '#/profile'));
    closeModal();
    renderPage();
    toast('Статус жалобы обновлён. Заявитель получит только текст для пользователя', 'success');
  }

  /* ============================================================
     Restrictions and block lookup
     ============================================================ */

  function openStaffModal() {
    if (!staff || staff.role !== 'admin') return toast('Управление сотрудниками доступно администратору', 'danger');
    var list = getStaff();
    var body = '<div class="mdr-staff-modal"><div class="mdr-staff-intro">' + ico('shield', 18) + '<div><strong>Личные аккаунты сотрудников</strong><span>Каждое действие в истории привязано к логину. Роли и доступы настраивает администратор.</span></div></div>' +
      '<div class="mdr-staff-list">' + list.map(function (item) {
        return '<div class="mdr-staff-row"><span class="mdr-mini-avatar">' + esc(String(item.login).slice(0, 1).toUpperCase()) + '</span><div class="mdr-staff-row-main"><strong>' + esc(item.login) + '</strong><small>создан ' + formatDate(item.createdAt) + '</small></div>' +
          '<select class="mdr-select" data-staff-role="' + esc(item.id) + '" aria-label="Роль сотрудника ' + esc(item.login) + '">' +
            Object.keys(ROLE_LABELS).map(function (role) { return '<option value="' + role + '"' + (item.role === role ? ' selected' : '') + '>' + esc(ROLE_LABELS[role]) + '</option>'; }).join('') +
          '</select>' + (String(item.id) === String(staff.id) ? '<span class="mdr-chip is-approved">Это вы</span>' : '') + '</div>';
      }).join('') + '</div>' +
      '<p class="mdr-muted-note">Роль меняется сразу и действует при следующем действии. Нельзя снять последнего администратора. Новые сотрудники регистрируются на этой же странице и получают роль «Модератор объявлений».</p></div>';
    openModal(modalHead('Доступы', 'Сотрудники и роли', 'Администратор управляет ролями') + body);
  }

  function openRestriction(userId, nickname, presetArea) {
    if (!can('restrictions') && !can('blocks') && !can('admin')) {
      toast('У вашей роли нет права выдавать ограничения', 'danger');
      return;
    }
    if (!userId) return;
    var permanentAllowed = staff.role === 'admin' || staff.role === 'senior';
    var areas = ['publications', 'seller_status', 'messages', 'account'];
    var body = '<form class="mdr-form" data-restriction-form data-user-id="' + esc(userId) + '" data-nickname="' + esc(nickname || '') + '">' +
      '<div class="mdr-form-intro"><span class="mdr-user-avatar">' + esc(String(nickname || userId).slice(0, 1).toUpperCase()) + '</span><div><strong>' + esc(nickname || userId) + '</strong><span>' + esc(userId) + '</span></div></div>' +
      '<label class="mdr-field"><span>Тип ограничения</span><select id="mdrRestrictionArea">' + areas.map(function (area) {
        return '<option value="' + area + '"' + ((presetArea || 'publications') === area ? ' selected' : '') + '>' + esc(AREA_LABELS[area]) + '</option>';
      }).join('') + '</select></label>' +
      '<label class="mdr-field"><span>Причина <small>увидит пользователь</small></span><textarea id="mdrRestrictionReason" rows="3" placeholder="Что именно нарушено и что нужно исправить"></textarea></label>' +
      '<label class="mdr-field"><span>Срок</span><select id="mdrRestrictionDays"><option value="1">1 день</option><option value="3">3 дня</option><option value="7" selected>7 дней</option><option value="30">30 дней</option><option value="90">90 дней</option><option value="permanent"' + (permanentAllowed ? '' : ' disabled') + '>Бессрочно' + (permanentAllowed ? '' : ' — только старший модератор') + '</option></select></label>' +
      '<label class="mdr-confirm"><input type="checkbox" id="mdrRestrictionConfirm"><span class="mdr-check-box">' + ico('check', 12) + '</span><span>Подтверждаю ограничение и понимаю, что оно затрагивает пользователя</span></label>' +
      '<div class="mdr-form-error" id="mdrRestrictionError"></div>' +
      '<div class="mdr-form-actions"><button type="button" class="mdr-btn mdr-btn-ghost" data-modal-close>Отмена</button><button type="submit" class="mdr-btn mdr-btn-danger">Выдать ограничение</button></div>' +
    '</form>';
    openModal(modalHead('Ограничение пользователя', 'Новое ограничение', 'Причина, тип и срок обязательны') + body);
  }

  function submitRestriction(form) {
    var userId = form.getAttribute('data-user-id');
    var nickname = form.getAttribute('data-nickname') || userId;
    var area = (document.getElementById('mdrRestrictionArea') || {}).value || 'publications';
    var reason = String((document.getElementById('mdrRestrictionReason') || {}).value || '').trim();
    var daysValue = (document.getElementById('mdrRestrictionDays') || {}).value || '7';
    var confirmed = !!(document.getElementById('mdrRestrictionConfirm') || {}).checked;
    var errorEl = document.getElementById('mdrRestrictionError');
    function fail(message) { if (errorEl) errorEl.textContent = message; }
    if (!reason) return fail('Укажите причину ограничения.');
    if (!confirmed) return fail('Подтвердите ограничение.');
    if (daysValue === 'permanent' && !(staff.role === 'admin' || staff.role === 'senior')) {
      return fail('Бессрочное ограничение может выдать только старший модератор или администратор.');
    }
    var permanent = daysValue === 'permanent';
    var days = permanent ? 0 : Number(daysValue) || 7;
    var existing = store.restrictions.filter(function (item) {
      return item.status === 'active' && String(item.userId) === String(userId) && item.area === area;
    })[0];
    if (existing) return fail('У пользователя уже есть активное ограничение этого типа. Снимите его перед новым.');
    var startAt = Date.now();
    var blockId = '';
    if (area === 'account' && window.NoshenoBlocks) {
      try {
        var block = window.NoshenoBlocks.create({
          type: permanent ? 'permanent' : 'freeze',
          days: days,
          userId: userId,
          nickname: nickname,
          reason: reason
        });
        if (block) blockId = block.id;
      } catch (e) {}
    }
    var record = {
      id: uid('RES'), userId: userId, nickname: nickname, area: area, reason: reason,
      startAt: startAt, endAt: permanent ? null : startAt + days * DAY, createdAt: startAt,
      status: 'active', staffId: staff.id, staffName: staff.login, staffRole: staff.role,
      blockId: blockId
    };
    store.restrictions.unshift(record);
    saveStore();
    notifyUserById(userId, notificationFor(
      'Ограничение по аккаунту',
      'Действует ограничение: ' + (AREA_LABELS[area] || area) + '. Причина: ' + reason,
      '#/profile'
    ));
    closeModal();
    renderPage();
    toast('Ограничение выдано. Пользователь получил уведомление', 'success');
  }

  function liftRestriction(id) {
    var item = store.restrictions.filter(function (x) { return String(x.id) === String(id); })[0];
    if (!item || item.status !== 'active') return;
    if (!can('restrictions') && !can('blocks') && !can('admin')) return toast('Недостаточно прав', 'danger');
    item.status = 'lifted';
    item.liftedAt = Date.now();
    item.liftedBy = staff ? staff.login : '';
    if (item.blockId && window.NoshenoBlocks) window.NoshenoBlocks.lift(item.blockId);
    saveStore();
    notifyUserById(item.userId, notificationFor('Ограничение снято', 'Ограничение «' + (AREA_LABELS[item.area] || item.area) + '» снято.', '#/profile'));
    renderPage();
    toast('Ограничение снято', 'success');
  }

  function blockLookupResult(code) {
    if (!window.NoshenoBlocks) return '<p class="mdr-inline-error">Модуль блокировок недоступен.</p>';
    var block = window.NoshenoBlocks.find(code);
    if (!block && code) {
      var needle = String(code).trim().toLowerCase();
      block = window.NoshenoBlocks.read().filter(function (item) {
        return String(item.userId || '').toLowerCase() === needle || String(item.id || '').toLowerCase() === needle;
      }).sort(function (a, b) {
        return (window.NoshenoBlocks.statusOf(b) === 'active' ? 1 : 0) - (window.NoshenoBlocks.statusOf(a) === 'active' ? 1 : 0);
      })[0] || null;
    }
    var result = document.getElementById('mdrBlockResult');
    if (!result) return;
    if (!block) {
      result.innerHTML = '<div class="mdr-block-empty">' + ico('search', 22) + '<strong>Блокировка не найдена</strong><span>Проверьте номер вида BLK-XXXXXXXX.</span></div>';
      return;
    }
    var status = window.NoshenoBlocks.statusOf(block);
    var labels = { active: 'Активна', lifted: 'Снята', expired: 'Истекла', missing: 'Нет' };
    result.innerHTML = '<div class="mdr-block-result"><div class="mdr-block-result-head"><span class="mdr-block-code">' + esc(block.id) + '</span><span class="mdr-chip ' + (status === 'active' ? 'is-rejected' : 'is-muted') + '">' + esc(labels[status] || status) + '</span></div>' +
      '<div class="mdr-detail-facts"><div><span>Пользователь</span><strong>' + esc(block.userId) + '</strong></div><div><span>Тип</span><strong>' + (block.type === 'permanent' ? 'Бессрочная' : 'Заморозка на ' + block.days + ' дн.') + '</strong></div><div><span>Выдана</span><strong>' + formatDT(block.createdAt) + '</strong></div><div><span>Действует до</span><strong>' + (block.until ? formatDT(block.until) : 'бессрочно') + '</strong></div><div class="is-wide"><span>Причина</span><strong>' + esc(block.reason || '—') + '</strong></div></div>' +
      (status === 'active' ? '<button type="button" class="mdr-btn mdr-btn-ghost" data-lift-block="' + esc(block.id) + '">Снять блокировку</button>' : '') +
    '</div>';
  }

  function openBlockLookup() {
    if (!can('restrictions') && !can('admin') && !can('blocks')) return toast('Недостаточно прав', 'danger');
    var body = '<div class="mdr-block-lookup"><label class="mdr-field"><span>Номер блокировки или user-id</span><div class="mdr-block-search"><input id="mdrBlockCode" type="text" placeholder="BLK-XXXXXXXX или nsh-482731" autocomplete="off"><button type="button" class="mdr-btn mdr-btn-primary" data-block-search>Найти</button></div></label><div id="mdrBlockResult" class="mdr-block-result-wrap"></div><p class="mdr-muted-note">Блокировка аккаунта — крайняя мера. Для точечных нарушений используйте ограничение публикаций, статуса продавца или сообщений.</p></div>';
    openModal(modalHead('Пользователи и ограничения', 'Найти блокировку', 'Поиск по номеру BLK-… или user-id') + body);
  }

  /* ============================================================
     Events
     ============================================================ */

  function toast(message, type) {
    var el = document.createElement('div');
    el.className = 'mdr-toast is-' + (type || 'info');
    el.innerHTML = '<span class="mdr-toast-icon">' + ico(type === 'danger' ? 'alert' : type === 'success' ? 'check' : 'clock', 16) + '</span><span>' + esc(message) + '</span>';
    toastRoot.appendChild(el);
    setTimeout(function () { el.classList.add('is-out'); }, 3200);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3700);
  }

  function persistApplicationChecks(id, ageChecked, citizenshipChecked) {
    var item = findApplication(id);
    if (!item) return;
    if (item.source === 'live') {
      (item.targets || []).forEach(function (entry) {
        var app = (entry.state.sellerApplications || []).filter(function (x) { return String(x.id) === String(id); })[0];
        if (!app) return;
        app.ageChecked = !!ageChecked;
        app.citizenshipChecked = !!citizenshipChecked;
        writeJSON(entry.key, entry.state);
      });
    } else {
      var stored = store.applications.filter(function (x) { return String(x.id) === String(id); })[0];
      if (stored) { stored.ageChecked = !!ageChecked; stored.citizenshipChecked = !!citizenshipChecked; saveStore(); }
    }
  }

  function updateAppCheckUI(box) {
    var id = box.getAttribute('data-id');
    var kind = box.getAttribute('data-app-check');
    if (!ui.appChecks[id]) ui.appChecks[id] = {};
    ui.appChecks[id][kind === 'age' ? 'age' : 'citizen'] = box.checked;
    var ageBox = document.querySelector('[data-app-check="age"]');
    var citizenBox = document.querySelector('[data-app-check="citizen"]');
    var ok = !!(ageBox && ageBox.checked) && !!(citizenBox && citizenBox.checked);
    persistApplicationChecks(id, !!(ageBox && ageBox.checked), !!(citizenBox && citizenBox.checked));
    var approve = document.querySelector('[data-app-action="approve"]');
    if (approve) approve.disabled = !ok;
    var hint = document.getElementById('mdrChecksHint');
    if (hint) hint.textContent = ok ? 'Оба условия подтверждены — можно одобрить заявку.' : 'Одобрить можно только после подтверждения обоих условий.';
  }

  function handleClick(event) {
    var node = event.target.closest ? event.target.closest('button, a, [data-modal-backdrop]') : null;
    if (!node) return;

    if (node.hasAttribute('data-modal-backdrop') && event.target === node) { closeModal(); return; }
    if (node.hasAttribute('data-modal-close')) { event.preventDefault(); closeModal(); return; }

    if (node.id === 'mdrThemeToggle' || node.id === 'mdrAuthTheme') { toggleTheme(); return; }
    if (node.id === 'mdrLogout') { logout(); return; }
    if (node.hasAttribute('data-auth-tab')) { setAuthMode(node.getAttribute('data-auth-tab')); return; }

    if (node.hasAttribute('data-journal-save')) { saveJournalSettings(); return; }
    if (node.hasAttribute('data-journal-reset')) { resetJournalSettings(); return; }

    var section = node.getAttribute('data-section') || node.getAttribute('data-section-link');
    if (section) {
      ui.section = section;
      ui.users.result = null; ui.users.notFound = false;
      renderPage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (node.hasAttribute('data-open-lot')) { openLot(node.getAttribute('data-open-lot')); return; }
    if (node.hasAttribute('data-open-report')) { openReport(node.getAttribute('data-open-report')); return; }
    if (node.hasAttribute('data-open-app')) { openApplication(node.getAttribute('data-open-app')); return; }

    if (node.hasAttribute('data-fin-action')) {
      var finAction = node.getAttribute('data-fin-action');
      var finId = node.getAttribute('data-fin-id');
      if (finAction === 'deposit-approve') {
        event.preventDefault();
        finAskComment('Зачислить пополнение', 'Заявка ' + finId, 'Зачисление выполняется только после подтверждения перевода провайдером. Сверьте сумму, монету и сеть.', function (comment) { finApproveDeposit(finId, comment); });
        return;
      }
      if (finAction === 'deposit-reject') {
        event.preventDefault();
        finAskComment('Не зачислять пополнение', 'Заявка ' + finId, 'Сумма не попадёт на баланс пользователя. Причина сохранится в истории заявки.', function (comment) { finRejectDeposit(finId, comment); });
        return;
      }
      if (finAction === 'withdraw-send') { event.preventDefault(); finOpenWithdrawSend(finId); return; }
      if (finAction === 'withdraw-send-confirm') { event.preventDefault(); finSendWithdraw(finId); return; }
      if (finAction === 'withdraw-done') { event.preventDefault(); finDoneWithdraw(finId); return; }
      if (finAction === 'withdraw-reject') {
        event.preventDefault();
        finAskComment('Отклонить вывод', 'Заявка ' + finId, 'Резерв вернётся в «Доступно» пользователя. Причина сохранится в истории заявки.', function (comment) { finRejectWithdraw(finId, comment); });
        return;
      }
    }

    if (node.hasAttribute('data-lot-action')) {
      event.preventDefault();
      decideLot(node.getAttribute('data-lot-action'));
      return;
    }
    if (node.hasAttribute('data-app-action')) {
      event.preventDefault();
      decideApplication(node.getAttribute('data-app-action'));
      return;
    }
    if (node.hasAttribute('data-report-action')) {
      event.preventDefault();
      decideReport(node.getAttribute('data-report-action'));
      return;
    }
    if (node.hasAttribute('data-restrict-user')) {
      event.preventDefault();
      openRestriction(node.getAttribute('data-restrict-user'), node.getAttribute('data-nickname'), 'publications');
      return;
    }
    if (node.hasAttribute('data-block-user')) {
      event.preventDefault();
      openRestriction(node.getAttribute('data-block-user'), node.getAttribute('data-block-user'), 'account');
      return;
    }
    if (node.hasAttribute('data-manage-staff')) { openStaffModal(); return; }
    if (node.hasAttribute('data-block-lookup')) { openBlockLookup(); return; }
    if (node.hasAttribute('data-block-search')) {
      var code = String((document.getElementById('mdrBlockCode') || {}).value || '').trim();
      blockLookupResult(code);
      return;
    }
    if (node.hasAttribute('data-lift-restriction')) { liftRestriction(node.getAttribute('data-lift-restriction')); return; }
    if (node.hasAttribute('data-lift-block')) {
      var blockId = node.getAttribute('data-lift-block');
      if (!window.confirm('Снять блокировку ' + blockId + '?')) return;
      window.NoshenoBlocks.lift(blockId);
      store.restrictions.forEach(function (item) {
        if (item.blockId === blockId && item.status === 'active') {
          item.status = 'lifted'; item.liftedAt = Date.now(); item.liftedBy = staff.login;
        }
      });
      saveStore();
      blockLookupResult(blockId);
      renderPage();
      toast('Блокировка снята', 'success');
      return;
    }
    if (node.hasAttribute('data-find-user')) {
      ui.users.query = node.getAttribute('data-find-user');
      ui.users.result = findUserRecord(ui.users.query);
      ui.users.notFound = !ui.users.result;
      renderPage();
      return;
    }
    if (node.hasAttribute('data-refresh')) {
      renderPage();
      toast('Данные обновлены', 'info');
      return;
    }
  }

  function handleChange(event) {
    var node = event.target;
    if (!node || !node.getAttribute) return;
    if (node.getAttribute('data-lot-filter')) {
      var lotKey = node.getAttribute('data-lot-filter');
      ui.lots[lotKey] = node.type === 'checkbox' ? node.checked : node.value;
      renderPage();
      return;
    }
    if (node.getAttribute('data-report-filter')) { ui.reports.status = node.value; renderPage(); return; }
    if (node.getAttribute('data-app-filter')) { ui.applications.status = node.value; renderPage(); return; }
    if (node.getAttribute('data-app-check')) { updateAppCheckUI(node); return; }
    if (node.getAttribute('data-staff-role')) {
      var staffId = node.getAttribute('data-staff-role');
      var nextRole = node.value;
      if (!ROLE_LABELS[nextRole]) return;
      var list = getStaff();
      var target = list.filter(function (item) { return String(item.id) === String(staffId); })[0];
      if (!target) return;
      if (target.role === 'admin' && nextRole !== 'admin' && list.filter(function (item) { return item.role === 'admin'; }).length <= 1) {
        node.value = target.role;
        return toast('Нельзя снять последнего администратора', 'danger');
      }
      target.role = nextRole;
      saveStaff(list);
      if (String(target.id) === String(staff.id)) staff.role = nextRole;
      renderNav();
      renderPage();
      toast('Роль обновлена: ' + (ROLE_LABELS[nextRole] || nextRole), 'success');
      return;
    }
  }

  function handleInput(event) {
    var node = event.target;
    if (!node || !node.getAttribute) return;
    if (node.id === 'mdrLotUserText') clearFieldInvalid('mdrLotUserField', 'mdrLotUserError');
    if (node.id === 'mdrAppUserText') clearFieldInvalid('mdrAppUserField', 'mdrAppUserError');
    var name = node.getAttribute('data-mdr-search');
    if (!name) return;
    var value = node.value;
    if (name === 'lots') ui.lots.query = value;
    else if (name === 'users') ui.users.query = value;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      if (name === 'users') {
        ui.users.notFound = false;
        ui.users.result = null;
      }
      renderPage();
    }, 220);
  }

  function handleSubmit(event) {
    var form = event.target;
    if (!form || !form.matches) return;
    if (form.id === 'mdrAuthForm') { event.preventDefault(); submitAuthForm(event); return; }
    if (form.matches('[data-user-search-form]')) {
      event.preventDefault();
      var input = form.querySelector('[data-mdr-search="users"]');
      ui.users.query = input ? input.value.trim() : '';
      ui.users.result = findUserRecord(ui.users.query);
      ui.users.notFound = !ui.users.result;
      renderPage();
      return;
    }
    if (form.matches('[data-restriction-form]')) {
      event.preventDefault();
      submitRestriction(form);
      return;
    }
  }

  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  document.addEventListener('submit', handleSubmit);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modalOpen) closeModal();
  });

  /* ============================================================
     Boot
     ============================================================ */

  applyTheme(currentTheme());
  staff = currentStaffFromSession();
  store = loadStore();
  window.addEventListener('storage', function (event) {
    if (event.key === STORE_KEY) store = loadStore();
    if (event.key === STORE_KEY || event.key === MARKET_KEY || (event.key && event.key.indexOf(ACCOUNT_PREFIX) === 0)) {
      if (staff && !modalOpen) { renderNav(); renderPage(); }
    }
  });
  if (staff) showApp();
  else showAuth(getStaff().length ? 'login' : 'register');

  window.NoshenoModerationDemo = {
    getStore: function () { return loadStore(); },
    getStaff: getStaff
  };
})();
