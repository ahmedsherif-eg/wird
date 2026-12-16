/* ============================================================
   وِرد — أدوات الواجهة المشتركة
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   حاجات صغيرة بتتكرر في كل الصفحات: تحويل الأرقام لعربي،
   تنسيق الوقت، وتقصير النصوص الطويلة. عشان ما نكتبهاش ست
   مرات وكل مرة بشكل مختلف.
   ============================================================ */

(function (global) {
  'use strict';

  /* ---------- تخزين محلي مع بديل في الذاكرة ---------- */
  var memory = {};

  function readStore(key, fallback) {
    var raw;

    try {
      raw = global.localStorage.getItem(key);
    } catch (e) {
      raw = memory[key] || null;
    }

    if (raw === null || raw === undefined) {
      return fallback;
    }

    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeStore(key, value) {
    var raw = JSON.stringify(value);

    try {
      global.localStorage.setItem(key, raw);
    } catch (e) {
      memory[key] = raw;
    }
  }

  /* ---------- إشعار عائم / toast ---------- */
  var toastEl = null;
  var toastTimer = null;

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }

    toastEl.textContent = message;
    toastEl.classList.add('is-visible');

    if (toastTimer) {
      global.clearTimeout(toastTimer);
    }

    toastTimer = global.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  /* ---------- مدة بالدقايق والثواني / mm:ss ---------- */
  function duration(totalSeconds) {
    var safe = Math.max(0, Math.floor(totalSeconds));
    var minutes = Math.floor(safe / 60);
    var seconds = safe % 60;
    var shown = seconds < 10 ? '0' + seconds : String(seconds);

    return global.WirdI18n.num(minutes) + ':' + global.WirdI18n.num(shown);
  }

  /* ---------- إنشاء عنصر بسرعة / create an element ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);

    if (className) {
      node.className = className;
    }

    if (text !== undefined && text !== null) {
      node.textContent = text;
    }

    return node;
  }

  /* ---------- شارة حالة / status badge ---------- */
  function statusBadge(status) {
    return el('span', 'badge badge-' + status, global.WirdI18n.t('status.' + status));
  }

  /* ---------- قراءة نص من البيانات بلغة الصفحة ---------- */
  function pick(value) {
    return global.WirdI18n.pick(value);
  }

  global.WirdUI = {
    readStore: readStore,
    writeStore: writeStore,
    toast: toast,
    duration: duration,
    el: el,
    statusBadge: statusBadge,
    pick: pick
  };
}(window));

