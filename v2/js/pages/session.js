/* ============================================================
   وِرد — سكربت صفحة الحلقة
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   لوح التسميع: بيورّي حالة كل طالب في الحلقة، بيخلي الشيخ
   يعلّم حضور وغياب ويغيّر حالة التسميع، وبيحفظ ملاحظة
   الحلقة أول ما تتكتب.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var Store = window.WirdStore;
  var UI = window.WirdUI;

  var els = {
    zoomStudents: document.querySelector('[data-zoom-students]'),
    zoomCode: document.querySelector('[data-zoom-code]'),
    timeRange: document.querySelector('[data-time-range]'),
    duration: document.querySelector('[data-duration]'),
    present: document.querySelector('[data-present]'),
    recite: document.querySelector('[data-recite]'),
    newMem: document.querySelector('[data-newmem-title]'),
    newMemMeta: document.querySelector('[data-newmem-meta]'),
    review: document.querySelector('[data-review-title]'),
    reviewMeta: document.querySelector('[data-review-meta]'),
    wirdTitle: document.querySelector('[data-wird-title]'),
    wirdMeta: document.querySelector('[data-wird-meta]'),
    note: document.querySelector('[data-note-input]'),
    copy: document.querySelector('[data-copy-code]')
  };

  /* ---------- حالة الواجهة ---------- */
  var state = {
    reciting: false
  };

  /* ---------- كود الحلقة بأرقام اللغة الحالية ---------- */
  function codeForDisplay() {
    return ((window.WIRD_DATA.liveClass && window.WIRD_DATA.liveClass.zoomCode) || '')
      .split(' ')
      .map(function (part) {
        return I.num(part);
      })
      .join(' ');
  }

  /* ---------- تسجيل الحضور ---------- */
  function paintPresent(person) {
    els.present.classList.toggle('is-on', !!person.present);
    els.present.setAttribute('aria-pressed', person.present ? 'true' : 'false');
  }

  /* ---------- زرار التسميع ---------- */
  function paintRecite() {
    els.recite.classList.toggle('is-on', state.reciting);
    els.recite.textContent = state.reciting ? I.t('session.reciting') : I.t('session.reciteBtn');
  }

  /* ---------- التابات ---------- */
  function selectTab(name) {
    var tabs = document.querySelectorAll('[data-tab]');
    var panels = document.querySelectorAll('[data-panel]');
    var i;

    for (i = 0; i < tabs.length; i += 1) {
      var active = tabs[i].getAttribute('data-tab') === name;

      tabs[i].classList.toggle('is-active', active);
      tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }

    for (i = 0; i < panels.length; i += 1) {
      panels[i].hidden = panels[i].getAttribute('data-panel') !== name;
    }
  }

  /* ---------- نسخ الكود ---------- */
  function copyCode() {
    var raw = window.WIRD_DATA.liveClass.zoomCode.replace(/\s/g, '');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(raw).then(function () {
        UI.toast(I.t('session.codeCopied'));
      }, function () {
        UI.toast(I.t('session.codeCopied'));
      });
      return;
    }

    /* بديل لو الكليبورد مش متاح (ملفات محلية) */
    var area = document.createElement('textarea');

    area.value = raw;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();

    try {
      document.execCommand('copy');
    } catch (e) {
      /* مفيش كليبورد، بنعرض الكود على الأقل */
    }

    document.body.removeChild(area);
    UI.toast(I.t('session.codeCopied'));
  }

  /* ---------- الرسم ---------- */
  function render() {
    var person = Store.me();

    if (!person) {
      return;
    }

    var live = window.WIRD_DATA.liveClass || null;
    var zoomCard = document.querySelector('[data-session-zoom]');
    var details = document.querySelector('[data-session-details]');
    var emptyCard = document.querySelector('[data-session-empty]');

    /* مفيش حلقة؟ بنخبّي كارت الزوم والتفاصيل ونقولها بصراحة */
    if (!live) {
      if (zoomCard) {
        zoomCard.hidden = true;
      }

      if (details) {
        details.hidden = true;
      }

      if (emptyCard) {
        emptyCard.hidden = false;
      }

      live = {
        students: 0,
        time: { h: 0, m: 0 },
        endTime: { h: 0, m: 0 },
        durationMin: 0,
        zoomCode: ''
      };
    }
    var newMem = window.WIRD_DATA.newMemorisation;
    var review = window.WIRD_DATA.review;
    var wird = person.wird;
    var total = Store.wirdTotal(wird);

    els.zoomStudents.textContent = I.t('session.withYou', { n: I.num(live.students) });
    els.zoomCode.textContent = codeForDisplay();
    els.timeRange.textContent = I.time(live.time.h, live.time.m) + ' – ' + I.time(live.endTime.h, live.endTime.m);
    els.duration.textContent = I.t('session.details.duration', { n: I.num(live.durationMin) });

    /* الحفظ الجديد */
    if (newMem && newMem.exists === false) {
      els.newMem.textContent = I.t('v3.student.noRecTitle');
      els.newMemMeta.textContent = I.t('v3.student.noRecMeta');
    } else {
      els.newMem.textContent = I.pick(newMem.surah) + ' ' + I.num(newMem.from) + '–' + I.num(newMem.to);
      els.newMemMeta.textContent = I.pick(newMem.meta);
    }

    /* المراجعة */
    els.review.textContent = I.pick(review.surah) + ' ' + I.num(review.from) + '–' + I.num(review.to);
    els.reviewMeta.textContent = I.t('v2.lastRecite', { when: I.pick(review.lastSeen) });

    /* ورد النهاردة */
    els.wirdTitle.textContent = I.pick(wird.surah) + ' ' + I.num(wird.from) + '–' + I.num(wird.to);
    els.wirdMeta.textContent = I.t('v2.wirdToday', { n: I.num(wird.done), m: I.num(total) });

    paintPresent(person);
    paintRecite();

    /* الملاحظة المحفوظة — مش بنلمسها لو الطالب بيكتب */
    if (document.activeElement !== els.note) {
      els.note.value = Store.notes().session;
    }
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    document.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-tab]');

      if (tab) {
        selectTab(tab.getAttribute('data-tab'));
        return;
      }

      if (event.target.closest('[data-open-zoom]')) {
        UI.toast(I.t('session.zoomToast'));
        return;
      }

      if (event.target.closest('[data-copy-code]')) {
        copyCode();
        return;
      }

      if (event.target.closest('[data-present]')) {
        var person = Store.me();
        var on = !person.present;

        Store.setPresent('me', on);
        UI.toast(I.t(on ? 'session.presentToast' : 'session.absentToast'));
        return;
      }

      if (event.target.closest('[data-recite]')) {
        state.reciting = !state.reciting;
        paintRecite();
        return;
      }

      if (event.target.closest('[data-wird-plus]')) {
        var wird = Store.me().wird;
        var total = Store.wirdTotal(wird);

        if (wird.done >= total) {
          return;
        }

        Store.stepWird(1);
        UI.toast(I.t('v2.wirdDoneToast', {
          n: I.num(Store.me().wird.done),
          m: I.num(total)
        }));
        return;
      }

      if (event.target.closest('[data-wird-minus]')) {
        Store.stepWird(-1);
        return;
      }

      if (event.target.closest('[data-save-note]')) {
        var value = els.note.value.trim();

        if (!value) {
          UI.toast(I.t('session.noteEmpty'));
          return;
        }

        Store.setNote(value);
        UI.toast(I.t('session.noteSaved'));
        return;
      }

      if (event.target.closest('[data-soon]')) {
        UI.toast(I.t('common.soon'));
      }
    });
  }

  /* ---------- التشغيل ---------- */
  I.onChange(render);
  Store.onChange(render);
  I.boot();
  render();
  wire();

  window.WirdPage = { refresh: render };
}());
