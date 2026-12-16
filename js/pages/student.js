/* ============================================================
   وِرد — سكربت صفحة الطالب
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   بيرسم حاجة الطالب: الحلقة الجاية، ورد النهاردة (وعدّاد
   الآيات)، وحالة التسميع. أي زرار هنا بيعدّل في المخزن،
   والصفحة بتعيد رسم نفسها لما تسمع إن في تغيير.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var Store = window.WirdStore;
  var UI = window.WirdUI;

  var els = {
    initial: document.querySelector('[data-student-initial]'),
    greet: document.querySelector('[data-greet]'),
    date: document.querySelector('[data-date]'),
    classTime: document.querySelector('[data-class-time]'),
    classMeta: document.querySelector('[data-class-meta]'),
    avatars: document.querySelector('[data-avatars]'),
    ring: document.querySelector('[data-ring]'),
    ringValue: document.querySelector('[data-ring-value]'),
    wirdTitle: document.querySelector('[data-wird-title]'),
    wirdMeta: document.querySelector('[data-wird-meta]'),
    statusBadge: document.querySelector('[data-status-badge]'),
    newMem: document.querySelector('[data-newmem-value]'),
    newMemMeta: document.querySelector('[data-newmem-meta]'),
    review: document.querySelector('[data-review-value]'),
    reviewMeta: document.querySelector('[data-review-meta]'),
    streak: document.querySelector('[data-streak]'),
    kpis: document.querySelector('[data-kpis]')
  };

  /* ---------- صور الزمايل فوق بعض ---------- */
  function renderAvatars() {
    var list = window.WIRD_DATA.liveClass.classmates;
    var extra = window.WIRD_DATA.liveClass.extraClassmates;

    els.avatars.textContent = '';

    list.forEach(function (item) {
      els.avatars.appendChild(
        UI.el('span', 'avatar avatar-sm avatar-' + item.tone, I.pick(item.initial))
      );
    });

    els.avatars.appendChild(UI.el('span', 'avatar avatar-sm avatar-more', '+' + I.num(extra)));
  }

  /* ---------- أرقام التقدّم ---------- */
  function renderKpis(person) {
    var rows = [
      { value: I.num(person.parts), label: I.t('student.kpiParts') },
      { value: I.pct(person.accuracy), label: I.t('student.kpiAccuracy') },
      { value: I.num(person.attendance), label: I.t('student.kpiAttendance') }
    ];

    els.kpis.textContent = '';

    rows.forEach(function (row) {
      var cell = UI.el('div', 'kpi-cell');

      cell.appendChild(UI.el('div', 'kpi-value', row.value));
      cell.appendChild(UI.el('div', 'kpi-label', row.label));
      els.kpis.appendChild(cell);
    });
  }

  /* ---------- ورد النهاردة ---------- */
  function renderWird(person) {
    var wird = person.wird;
    var total = Store.wirdTotal(wird);
    var percent = Store.wirdPercent(wird);

    els.wirdTitle.textContent = I.pick(wird.surah) + ' ' + I.num(wird.from) + '–' + I.num(wird.to);
    els.wirdMeta.textContent = I.t('v2.wirdMetaFmt', {
      n: I.num(wird.done),
      m: I.num(total),
      r: I.num(Math.max(0, total - wird.done))
    });

    els.ring.style.setProperty('--value', percent);
    els.ringValue.textContent = I.pct(percent);
  }

  /* ---------- الرسم الكامل ---------- */
  function render() {
    var person = Store.me();
    var live = window.WIRD_DATA.liveClass;
    var newMem = window.WIRD_DATA.newMemorisation;
    var review = window.WIRD_DATA.review;
    var classIn = document.querySelector('[data-class-in]');

    els.initial.textContent = I.pick(person.initial);
    els.greet.textContent = I.t('student.greet', { name: I.pick(person.name) });
    els.date.textContent = I.date(new Date());
    els.classTime.textContent = I.time(live.time.h, live.time.m);
    els.classMeta.textContent = I.t('student.classMeta', { n: I.num(live.students) });
    els.streak.textContent = I.t('student.streak', { n: I.num(person.streak) });

    if (classIn) {
      classIn.textContent = I.t('student.classIn', { n: I.num(live.startsInHours) });
    }

    /* حالة التسميع اللي الشيخ سجّلها */
    els.statusBadge.textContent = '';
    els.statusBadge.appendChild(UI.statusBadge(person.status));

    els.newMem.textContent = I.pick(newMem.surah) + ' ' + I.num(newMem.from) + '–' + I.num(newMem.to);
    els.newMemMeta.textContent = I.pick(newMem.meta);
    els.review.textContent = I.num(review.pages) + ' ' + I.t('v2.faces');
    els.reviewMeta.textContent = I.pick(review.meta);

    renderWird(person);
    renderAvatars();
    renderKpis(person);
  }

  /* ---------- التشغيل ---------- */
  I.onChange(render);
  Store.onChange(render);
  I.boot();
  render();

  /* أزرار الشاشات اللي لسه مش موجودة */
  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-soon]')) {
      UI.toast(I.t('common.soon'));
    }
  });

  window.WirdPage = { refresh: render };
}());

