/* ============================================================
   وِرد — سكربت الصفحة التعريفية
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   بيشغّل فورم الحجز، بيحرّك الأرقام في الغلاف، وبيقرا بيانات
   الحلقة الجاية عشان يعرضها جوه صورة الموبايل. الصفحة دي
   بتشتغل من غير تسجيل دخول، فكل حاجة فيها عرض بس.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var D = window.WIRD_DATA;
  var Store = window.WirdStore;
  var UI = window.WirdUI;

  var STORAGE_KEY = 'wird.bookings.v1';
  var modal = document.getElementById('book-modal');
  var form = document.getElementById('book-form');
  var successText = document.querySelector('[data-success-text]');
  var lastFocused = null;
  var bookedName = '';

  /* ---------- أدوات صغيرة ---------- */
  function set(selector, text) {
    var node = document.querySelector(selector);
    if (node) {
      node.textContent = text;
    }
  }

  /* ---------- أرقام الصفحة (بتتغيّر مع اللغة) ---------- */
  function fillNumbers() {
    var stats = {
      students: '+' + I.num(120),
      rating: I.num('4.9'),
      weekly: I.num(6),
      years: I.num(12)
    };

    Object.keys(stats).forEach(function (key) {
      var node = document.querySelector('[data-stat="' + key + '"]');
      if (node) {
        node.textContent = stats[key];
      }
    });

    var accuracy = document.querySelector('[data-chip="accuracy"]');
    if (accuracy) {
      accuracy.textContent = I.pct(92);
    }

    var streak = document.querySelector('[data-chip="streak"]');
    if (streak) {
      streak.textContent = I.num(14);
    }

    /* أرقام الخطوات والمميزات (٠١ / 1) */
    document.querySelectorAll('[data-num]').forEach(function (node) {
      var value = String(node.getAttribute('data-num'));
      var pad = Number(node.getAttribute('data-pad') || 0);

      while (value.length < pad) {
        value = '0' + value;
      }

      node.textContent = I.num(value);
    });
  }

  /* ---------- تعبئة موك أب الموبايل ---------- */
  function fillMockup() {
    var me = Store.me() || { name: { ar: '', en: '' }, initial: { ar: 'أ', en: 'A' } };
    var live = D.liveClass;

    set('[data-phone-greet]', I.t('student.greet', { name: I.pick(me.name) }));
    set('[data-phone-date]', I.date(new Date()));
    set('[data-phone-initial]', I.pick(me.initial));
    set('[data-sheikh-initial]', I.pick(D.sheikh.initial));

    var classIn = document.querySelector('[data-class-in]');
    if (classIn && live) {
      classIn.textContent = I.t('student.classIn', { n: I.num(live.startsInHours) });
    }
  }

  /* ---------- المودال ---------- */
  function openModal() {
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    var first = form.querySelector('input');
    if (first && !modal.classList.contains('is-done')) {
      first.focus();
    }
  }

  function closeModal() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';

    if (lastFocused && lastFocused.focus) {
      lastFocused.focus();
    }
  }

  function clearErrors() {
    var fields = form.querySelectorAll('.form-field');
    var i;

    for (i = 0; i < fields.length; i += 1) {
      fields[i].classList.remove('has-error');
    }
  }

  function showError(name) {
    var field = form.querySelector('[data-field="' + name + '"]');
    if (field) {
      field.classList.add('has-error');
    }
  }

  /* ---------- التحقق من رقم الواتساب ---------- */
  function cleanPhone(value) {
    return value.replace(/[\s\-()]/g, '');
  }

  function isValidPhone(value) {
    /* نشيل كود الدولة 20 وأي صفر في الأول */
    var phone = cleanPhone(value).replace(/^\+?20/, '').replace(/^0/, '');

    /* ‎01xxxxxxxxx أو ‎+201xxxxxxxxx — الاتنين بيوصلوا لنفس الشكل */
    return /^1[0-9]{9}$/.test(phone);
  }

  /* ---------- إرسال النموذج ---------- */
  function submitForm(event) {
    event.preventDefault();
    clearErrors();

    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.trim();
    var level = form.elements.level.value;
    var ok = true;

    if (name.length < 2) {
      showError('name');
      ok = false;
    }

    if (!isValidPhone(phone)) {
      showError('phone');
      ok = false;
    }

    if (!ok) {
      return;
    }

    /* نحفظ الطلب محليًا (مفيش سيرفر في النسخة دي) */
    var saved = UI.readStore(STORAGE_KEY, []);
    saved.push({
      name: name,
      phone: cleanPhone(phone),
      level: level,
      at: new Date().toISOString()
    });
    UI.writeStore(STORAGE_KEY, saved);

    bookedName = name;
    successText.textContent = I.t('landing.form.success', { name: name });
    modal.classList.add('is-done');
    form.reset();
  }

  /* ---------- ربط الأحداث ---------- */
  function wire() {
    document.addEventListener('click', function (event) {
      if (event.target.closest('[data-book]')) {
        event.preventDefault();
        openModal();
        return;
      }

      if (event.target.closest('[data-close-modal]')) {
        closeModal();
        return;
      }

      /* الضغط برة الكارت بيقفل */
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });

    form.addEventListener('submit', submitForm);
  }

  /* ---------- إعادة الرسم مع تغيير اللغة ---------- */
  function render() {
    fillNumbers();
    fillMockup();

    /* نص النجاح بيتغيّر مع اللغة، ومعاه اسم اللي حجز لو حجز */
    if (successText) {
      successText.textContent = bookedName
        ? I.t('landing.form.success', { name: bookedName })
        : I.t('landing.form.successIdle');
    }
  }

  /* ---------- التشغيل ---------- */
  I.onChange(render);
  I.boot();
  wire();
  render();
}());
