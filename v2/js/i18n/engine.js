/* ============================================================
   وِرد — محرك الترجمة
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   كل نص في الموقع بييجي من قاموس، مفيش نص مكتوب على طول جوه
   الصفحات. الملف ده هو اللي بيحط النصوص في مكانها، بيحفظ
   اللغة اللي المستخدم اختارها، وبيقلب اتجاه الصفحة من يمين
   لشمال لوحده. عشان تزوّد لغة جديدة: اعمل ملف فيه
   WirdI18n.register('fr', {...}) وضيفه في الصفحات، مفيش أي
   كود تاني بيتغيّر.
   ============================================================ */

(function (global) {
  'use strict';

  /* ---------- الحالة الداخلية / internal state ---------- */
  var STORAGE_KEY = 'wird.lang.v1';
  var ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var dicts = {};
  var order = [];
  var current = null;
  var listeners = [];

  /* ---------- تخزين آمن / safe storage (file:// friendly) ---------- */
  var memory = {};

  function readStore(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (e) {
      return memory[key] || null;
    }
  }

  function writeStore(key, value) {
    try {
      global.localStorage.setItem(key, value);
    } catch (e) {
      memory[key] = value;
    }
  }

  /* ---------- تسجيل لغة / register a language ---------- */
  function register(code, dict) {
    if (!dict || !dict.meta) {
      return;
    }
    if (!dicts[code]) {
      order.push(code);
    }
    dicts[code] = dict;
    if (!current) {
      current = code;
    }
  }

  /* ---------- قراءة قيمة من قاموس متداخل / read a nested key ---------- */
  function lookup(dict, key) {
    var parts = key.split('.');
    var node = dict;
    var i;

    for (i = 0; i < parts.length; i += 1) {
      if (node === undefined || node === null) {
        return undefined;
      }
      node = node[parts[i]];
    }

    return node;
  }

  /* ---------- ترجمة مفتاح / translate a key ---------- */
  function t(key, vars) {
    var value = lookup(dicts[current], key);

    /* لو المفتاح ناقص، نرجع للعربية قبل ما نعرض المفتاح نفسه */
    if (value === undefined && dicts.ar) {
      value = lookup(dicts.ar, key);
    }

    if (value === undefined) {
      return key;
    }

    if (typeof value !== 'string') {
      return value;
    }

    if (vars) {
      value = value.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] === undefined ? match : vars[name];
      });
    }

    return value;
  }

  /* ---------- نص من البيانات ثنائية اللغة / pick from {ar,en} data ---------- */
  function pick(value) {
    if (value === null || value === undefined) {
      return '';
    }
    if (typeof value === 'string') {
      return value;
    }
    if (value[current] !== undefined) {
      return value[current];
    }
    if (value.ar !== undefined) {
      return value.ar;
    }
    return '';
  }

  /* ---------- اتجاه اللغة / current direction ---------- */
  function dir() {
    return dicts[current].meta.dir || 'rtl';
  }

  function isRtl() {
    return dir() === 'rtl';
  }

  /* ---------- الأرقام / numerals ---------- */
  function num(value) {
    var text = String(value);

    if (!isRtl()) {
      return text;
    }

    return text.replace(/[0-9]/g, function (digit) {
      return ARABIC_DIGITS.charAt(Number(digit));
    });
  }

  /* ---------- النسبة المئوية / percentage ---------- */
  function pct(value) {
    return num(value) + (isRtl() ? '٪' : '%');
  }

  /* ---------- الوقت / time of day ---------- */
  function time(hours, minutes) {
    var h = Number(hours);
    var m = Number(minutes);
    var suffix = h < 12 ? 'am' : 'pm';
    var shown = h % 12;

    if (shown === 0) {
      shown = 12;
    }

    return num(shown) + ':' + num(m < 10 ? '0' + m : m) + ' ' + t(suffix);
  }

  /* ---------- التاريخ / a date in the current language ---------- */
  function date(value) {
    var d = value || new Date();
    var weekday = t('days.' + d.getDay());
    var month = t('months.' + d.getMonth());
    var joiner = isRtl() ? ' ' : ', ';

    return weekday + joiner + num(d.getDate()) + ' ' + month;
  }

  /* ---------- حروف أيام الأسبوع / short weekday letters ---------- */
  function dayShort(index) {
    var list = t('daysShort');
    return Array.isArray(list) ? list[index] : '';
  }

  /* ---------- تطبيق الترجمة على الصفحة / translate the DOM ---------- */
  function apply(root) {
    var scope = root || document;
    var dict = dicts[current];
    var nodes;
    var i;

    /* اللغة والاتجاه على عنصر html */
    document.documentElement.lang = current;
    document.documentElement.dir = dict.meta.dir;

    /* عنوان الصفحة حسب نوعها */
    var page = document.body ? document.body.getAttribute('data-page') : null;
    if (page && dict.meta.titles && dict.meta.titles[page]) {
      document.title = dict.meta.titles[page];
    }

    /* النصوص */
    nodes = scope.querySelectorAll('[data-i18n]');
    for (i = 0; i < nodes.length; i += 1) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }

    /* النصوص اللي فيها HTML جاهز */
    nodes = scope.querySelectorAll('[data-i18n-html]');
    for (i = 0; i < nodes.length; i += 1) {
      nodes[i].innerHTML = t(nodes[i].getAttribute('data-i18n-html'));
    }

    /* خصائص العناصر: placeholder / aria-label / title */
    nodes = scope.querySelectorAll('[data-i18n-placeholder]');
    for (i = 0; i < nodes.length; i += 1) {
      nodes[i].setAttribute('placeholder', t(nodes[i].getAttribute('data-i18n-placeholder')));
    }

    nodes = scope.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < nodes.length; i += 1) {
      nodes[i].setAttribute('aria-label', t(nodes[i].getAttribute('data-i18n-aria')));
    }

    nodes = scope.querySelectorAll('[data-i18n-title]');
    for (i = 0; i < nodes.length; i += 1) {
      nodes[i].setAttribute('title', t(nodes[i].getAttribute('data-i18n-title')));
    }

    /* زرار اللغة بيعرض اللغة التانية */
    updateLangButtons();

    /* علامة على الصفحة عشان الـ CSS يغيّر التفاصيل */
    document.documentElement.setAttribute('data-lang', current);
  }

  /* ---------- زرار تبديل اللغة / language switch buttons ---------- */
  function nextLang() {
    var index = order.indexOf(current);
    return order[(index + 1) % order.length];
  }

  function updateLangButtons() {
    var buttons = document.querySelectorAll('[data-lang-toggle]');
    var target = dicts[nextLang()];
    var i;

    for (i = 0; i < buttons.length; i += 1) {
      var label = buttons[i].querySelector('[data-lang-label]');
      if (label) {
        label.textContent = target.meta.short;
      }
      buttons[i].setAttribute('aria-label', target.meta.label);
      buttons[i].setAttribute('title', target.meta.label);
    }
  }

  /* ---------- تغيير اللغة / change language ---------- */
  function setLang(code) {
    if (!dicts[code] || code === current) {
      return;
    }

    current = code;
    writeStore(STORAGE_KEY, code);
    apply();

    /* الصفحات بتسجّل دالة إعادة رسم للقوائم اللي جاية من البيانات */
    for (var i = 0; i < listeners.length; i += 1) {
      listeners[i](code);
    }
  }

  function toggleLang() {
    setLang(nextLang());
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  /* ---------- تشغيل أول مرة / boot ---------- */
  function boot() {
    var stored = readStore(STORAGE_KEY);

    if (stored && dicts[stored]) {
      current = stored;
    }

    if (!current) {
      current = order[0];
    }

    apply();

    /* كل زرار لغة في الصفحة بيبدّل */
    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-lang-toggle]');
      if (trigger) {
        event.preventDefault();
        toggleLang();
      }
    });

    for (var i = 0; i < listeners.length; i += 1) {
      listeners[i](current);
    }

    /* صفحة تانية بدّلت اللغة؟ بنبدّلها هنا كمان على طول */
    global.addEventListener('storage', function (event) {
      if (event.key !== STORAGE_KEY || !event.newValue) {
        return;
      }

      if (!dicts[event.newValue] || event.newValue === current) {
        return;
      }

      current = event.newValue;
      apply();

      for (var j = 0; j < listeners.length; j += 1) {
        listeners[j](current);
      }
    });
  }

  /* ---------- إضافة نصوص لقاموس موجود / extend a language ---------- */
  function mergeInto(target, patch) {
    var key;

    for (key in patch) {
      if (!Object.prototype.hasOwnProperty.call(patch, key)) {
        continue;
      }

      if (target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) {
        mergeInto(target[key], patch[key]);
      } else {
        target[key] = patch[key];
      }
    }
  }

  function extend(code, patch) {
    if (!dicts[code]) {
      return;
    }

    mergeInto(dicts[code], patch);
  }

  /* ---------- الواجهة العامة / public API ---------- */
  global.WirdI18n = {
    register: register,
    extend: extend,
    t: t,
    pick: pick,
    num: num,
    pct: pct,
    time: time,
    date: date,
    dayShort: dayShort,
    dir: dir,
    isRtl: isRtl,
    lang: function () { return current; },
    languages: function () { return order.slice(); },
    setLang: setLang,
    toggleLang: toggleLang,
    apply: apply,
    onChange: onChange,
    boot: boot
  };
}(window));
