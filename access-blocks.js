/* Shared storage for account access blocks.
   The storefront and the moderation page are served from the same origin,
   so both read and write the same key in localStorage. */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'nosheno_access_blocks_v1';
  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var DAY = 24 * 60 * 60 * 1000;

  function normalize(value) {
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  function isBlock(value) {
    return !!(value && value.id && value.userId && (value.type === 'freeze' || value.type === 'permanent'));
  }

  function read() {
    try {
      var list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(list)) return [];
      return list.filter(isBlock);
    } catch (e) {
      return [];
    }
  }

  function write(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list || [])); } catch (e) {}
  }

  function isActive(block, now) {
    if (!block || block.status !== 'active') return false;
    if (block.type !== 'freeze') return true;
    return !block.until || Number(block.until) > (now || Date.now());
  }

  function makeCode(list) {
    for (var attempt = 0; attempt < 40; attempt++) {
      var code = 'BLK-';
      for (var i = 0; i < 8; i++) code += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
      var taken = list.some(function (block) { return block.id === code; });
      if (!taken) return code;
    }
    return 'BLK-' + String(Date.now()).slice(-8);
  }

  function create(data) {
    data = data || {};
    var list = read();
    var now = Date.now();
    var type = data.type === 'permanent' ? 'permanent' : 'freeze';
    var days = type === 'freeze' ? Math.max(1, Math.min(365, Number(data.days) || 7)) : 0;
    var block = {
      id: makeCode(list),
      userId: normalize(data.userId),
      accountId: String(data.accountId || ''),
      nickname: String(data.nickname || ''),
      type: type,
      days: days,
      reason: String(data.reason || '').trim(),
      createdAt: now,
      until: type === 'freeze' ? now + days * DAY : null,
      status: 'active',
      liftedAt: null
    };
    list.unshift(block);
    write(list);
    return block;
  }

  function find(code) {
    var wanted = String(code || '').trim().toUpperCase();
    if (!wanted) return null;
    var list = read();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id).toUpperCase() === wanted) return list[i];
    }
    return null;
  }

  function lift(code) {
    var list = read();
    var wanted = String(code || '').trim().toUpperCase();
    var found = null;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id).toUpperCase() === wanted) {
        list[i].status = 'lifted';
        list[i].liftedAt = Date.now();
        found = list[i];
        break;
      }
    }
    if (found) write(list);
    return found;
  }

  function activeForIdentity(userId, accountId) {
    var uid = normalize(userId);
    var acc = String(accountId || '');
    var now = Date.now();
    var list = read().filter(function (block) { return isActive(block, now); });
    for (var i = 0; i < list.length; i++) {
      if (uid && blockMatches(list[i], uid, acc)) return list[i];
    }
    return null;
  }

  function blockMatches(block, uid, accountId) {
    if (uid && normalize(block.userId) === uid) return true;
    return !!(accountId && block.accountId && String(block.accountId) === String(accountId));
  }

  function countActive() {
    var now = Date.now();
    return read().filter(function (block) { return isActive(block, now); }).length;
  }

  function statusOf(block) {
    if (!block) return 'missing';
    if (block.status === 'lifted') return 'lifted';
    if (isActive(block)) return 'active';
    return 'expired';
  }

  global.NoshenoBlocks = {
    key: STORAGE_KEY,
    read: read,
    create: create,
    find: find,
    lift: lift,
    isActive: isActive,
    activeForIdentity: activeForIdentity,
    countActive: countActive,
    statusOf: statusOf,
    normalize: normalize
  };
})(window);
