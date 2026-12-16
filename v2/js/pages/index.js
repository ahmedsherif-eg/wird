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
  /* الموك أب صورة للمنتج، مش حساب حقيقي — بنحط التاريخ بس */
  function fillMockup() {
    set('[data-phone-date]', I.date(new Date()));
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

    var box = form.querySelector('[data-send-error]');

    if (box) {
      box.hidden = true;
    }
  }

  function showError(name) {
    if (name === 'send') {
      var box = form.querySelector('[data-send-error]');

      if (box) {
        box.hidden = false;
      }

      return;
    }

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

    /* الطلب بيتبعت للسيرفر فعلاً — مش محفوظ على جهاز الزائر */
    var win = null;

    try {
      win = window.parent && window.parent !== window ? window.parent : window;
    } catch (e) {
      win = window;
    }

    var boot = win.WirdBoot ? win.WirdBoot.load() : Promise.resolve(win.WirdApp);
    var submitBtn = form.querySelector('[type="submit"]');

    if (submitBtn) {
      submitBtn.disabled = true;
    }

    boot.then(function (app) {
      if (!app || typeof app.bookTrial !== 'function') {
        throw new Error('no-app');
      }

      return app.bookTrial({ name: name, phone: cleanPhone(phone), level: level, note: form.elements.note ? form.elements.note.value.trim() : '' });
    }).then(function () {
      bookedName = name;
      successText.textContent = I.t('landing.form.success', { name: name });
      modal.classList.add('is-done');
      form.reset();
    }).catch(function () {
      showError('send');
    }).then(function () {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    });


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

  /* ---------- روابط الأقسام (المميزات / الحلقات / عن الشيخ) ----------
     الصفحة شغالة جوه إطار، ولو سيبنا الهاش بيتغيّر الراوتر بيبلعه،
     فبنعمل التمرير هنا على طول. */
  /* ---------- الفوتر: واتساب + الخصوصية والشروط ----------
     رقم الواتساب في مكان واحد. سايبه فاضي عن قصد لحد ما صاحب
     الموقع يحدده، والزرار بيختفي لوحده وهو فاضي. */
  var WHATSAPP = '';

  function wireFooter() {
    var wa = document.querySelector('[data-whatsapp]');

    if (wa && WHATSAPP) {
      var digits = WHATSAPP.replace(/[^0-9]/g, '');

      wa.href = 'https://wa.me/' + digits;
      wa.textContent = I.t('landing.footer.whatsapp');
      wa.hidden = false;
    }

    var modal = document.getElementById('legal-modal');
    var title = document.querySelector('[data-legal-title]');
    var body = document.querySelector('[data-legal-body]');

    function close() {
      if (modal) {
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
      }
    }

    document.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('[data-legal]') : null;

      if (link && modal && title && body) {
        event.preventDefault();

        var kind = link.getAttribute('data-legal');
        var key = kind === 'terms' ? 'terms' : 'privacy';

        title.textContent = I.t('landing.legal.' + key + 'Title');
        body.textContent = '';

        var lines = I.t('landing.legal.' + key + 'Body').split('\n');

        lines.forEach(function (line) {
          body.appendChild(UI.el('p', '', line));
        });

        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';

        return;
      }

      if (event.target.closest && event.target.closest('[data-close-legal]')) {
        close();
      }
    });

    if (modal) {
      modal.addEventListener('click', function (event) {
        if (event.target === modal) {
          close();
        }
      });
    }
  }

  /* ---------- قائمة الموبايل ---------- */
  function wireMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var menu = document.querySelector('[data-menu]');

    if (!toggle || !menu) {
      return;
    }

    toggle.addEventListener('click', function () {
      var open = menu.hidden;

      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    menu.addEventListener('click', function (event) {
      var link = event.target.closest('a');

      if (!link) {
        return;
      }

      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    });
  }

  function wireAnchors() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;

      if (!link) {
        return;
      }

      var href = link.getAttribute('href') || '';

      if (!href || href.indexOf('#/') === 0) {
        return;
      }

      var target = document.getElementById(href.slice(1));

      if (!target) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- التشغيل ---------- */
  wireAnchors();
  wireMenu();
  wireFooter();
  I.onChange(render);
  I.boot();
  wire();
  render();
}());
