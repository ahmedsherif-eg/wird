/* ============================================================
   وِرد — سكربت متابعة الحفظ
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   بيرسم رسمة الأسبوع، قايمة السور اللي اتحفظت، آخر التسميعات،
   والمراجعات المستحقة. التابات الثلاثة (اللي اتحفظ، المراجعة،
   السجل) كلها بتقرا من نفس المخزن.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var Store = window.WirdStore;
  var UI = window.WirdUI;

  var els = {
    initial: document.querySelector('[data-student-initial]'),
    name: document.querySelector('[data-student-name]'),
    meta: document.querySelector('[data-student-meta]'),
    streak: document.querySelector('[data-streak]'),
    memorisedValue: document.querySelector('[data-memorised-value]'),
    memorisedLast: document.querySelector('[data-memorised-last]'),
    ring: document.querySelector('[data-ring]'),
    ringValue: document.querySelector('[data-ring-value]'),
    weekBars: document.querySelector('[data-week-bars]'),
    weekDays: document.querySelector('[data-week-days]'),
    weekTotal: document.querySelector('[data-week-total]'),
    savedList: document.querySelector('[data-saved-list]'),
    savedCount: document.querySelector('[data-saved-count]'),
    reviewList: document.querySelector('[data-review-list]'),
    reviewCount: document.querySelector('[data-review-count]'),
    logList: document.querySelector('[data-log-list]'),
    recitations: document.querySelector('[data-recitations]'),
    dueList: document.querySelector('[data-due-list]'),
    dueCount: document.querySelector('[data-due-count]'),
    sheikhShort: document.querySelector('[data-sheikh-short]')
  };

  /* ---------- أحدث تسميع بياخد حالة الطالب ---------- */
  function statusAt(list, index, person) {
    if (index === 0) {
      return person.status;
    }

    return list[index].status;
  }

  /* ---------- سلسلة الأيام ---------- */
  function paintWeek() {
    var week = Store.tracker().week;
    var max = 1;
    var total = 0;

    week.forEach(function (item) {
      if (item.verses > max) {
        max = item.verses;
      }

      total += item.verses;
    });

    els.weekBars.textContent = '';
    els.weekDays.textContent = '';

    week.forEach(function (item) {
      var height = Math.max(8, Math.round((item.verses / max) * 46));
      var bar = UI.el('div', 'week-bar' + (item.verses < 8 ? ' is-low' : ''));

      bar.style.height = height + 'px';
      bar.setAttribute('title', I.num(item.verses));
      els.weekBars.appendChild(bar);
      els.weekDays.appendChild(UI.el('span', '', I.dayShort(item.day)));
    });

    els.weekTotal.textContent = I.num(total);
  }

  /* ---------- قايمة السور المحفوظة ---------- */
  function paintSaved(person) {
    var list = Store.tracker().surahs;

    els.savedList.textContent = '';
    els.savedCount.textContent = I.num(list.length) + ' ' + I.t('common.surahs');

    list.forEach(function (item, index) {
      var row = UI.el('div', 'list-row');
      var icon = UI.el('span', 'list-icon');
      var text = UI.el('div', 'list-text');
      var end = UI.el('div', 'list-end');

      icon.appendChild(UI.el('i', 'ico ico-book'));
      row.appendChild(icon);
      text.appendChild(UI.el('div', 'list-row-title', I.pick(item.name) + ' ' + I.pick(item.range)));
      text.appendChild(UI.el('div', 'list-row-meta',
        I.t('common.part') + ' ' + I.num(item.part) + ' · ' + I.pick(item.date)));
      row.appendChild(text);
      end.appendChild(UI.statusBadge(statusAt(list, index, person)));
      row.appendChild(end);
      els.savedList.appendChild(row);
    });
  }

  /* ---------- قايمة المراجعة ---------- */
  function paintReviewList() {
    var list = Store.tracker().reviews;

    els.reviewList.textContent = '';
    els.reviewCount.textContent = I.t('tracker.dueCount', { n: I.num(list.length) });

    list.forEach(function (item) {
      var row = UI.el('div', 'list-row');
      var icon = UI.el('span', 'list-icon');
      var text = UI.el('div', 'list-text');

      icon.appendChild(UI.el('i', 'ico ico-clock'));
      row.appendChild(icon);
      text.appendChild(UI.el('div', 'list-row-title', I.pick(item.name) + ' ' + I.pick(item.range)));
      text.appendChild(UI.el('div', 'list-row-meta', I.t('tracker.lastReview', { n: I.num(item.days) })));
      row.appendChild(text);
      els.reviewList.appendChild(row);
    });
  }

  /* ---------- السجل ---------- */
  function paintLog() {
    var list = Store.tracker().log;

    els.logList.textContent = '';

    list.forEach(function (item, index) {
      var row = UI.el('div', 'list-row');
      var icon = UI.el('span', 'list-icon');
      var text = UI.el('div', 'list-text');
      var end = UI.el('div', 'list-end');

      icon.appendChild(UI.el('i', 'ico ' + (index % 2 === 0 ? 'ico-video' : 'ico-mic')));
      row.appendChild(icon);
      text.appendChild(UI.el('div', 'list-row-title', I.pick(item.title)));
      text.appendChild(UI.el('div', 'list-row-meta', I.pick(item.meta)));
      row.appendChild(text);
      end.appendChild(UI.statusBadge(item.status));
      row.appendChild(end);
      els.logList.appendChild(row);
    });
  }

  /* ---------- آخر ٣ تسميعات ---------- */
  function paintRecitations(person) {
    var list = Store.tracker().recitations;

    els.recitations.textContent = '';

    list.forEach(function (item, index) {
      var row = UI.el('div', 'list-row');
      var icon = UI.el('span', 'list-icon');
      var text = UI.el('div', 'list-text');
      var end = UI.el('div', 'list-end');

      icon.appendChild(UI.el('i', 'ico ico-book'));
      row.appendChild(icon);
      text.appendChild(UI.el('div', 'list-row-title', I.pick(item.name) + ' ' + I.pick(item.range)));
      text.appendChild(UI.el('div', 'list-row-meta', I.pick(item.date) + ' · ' + I.t('kind.' + item.kind)));
      row.appendChild(text);
      end.appendChild(UI.statusBadge(statusAt(list, index, person)));
      row.appendChild(end);
      els.recitations.appendChild(row);
    });
  }

  /* ---------- المراجعة المستحقة ---------- */
  function paintDue() {
    var list = Store.tracker().reviews;
    var marks = Store.reviewMarks();
    var pending = 0;

    els.dueList.textContent = '';

    list.forEach(function (item) {
      var mark = marks[item.id];
      var row = UI.el('div', 'review-row' + (mark === 'done' ? ' is-done' : ''));

      row.appendChild(UI.el('span', 'review-dot'));
      row.appendChild(UI.el('span', 'review-name', I.pick(item.name) + ' ' + I.pick(item.range)));
      row.appendChild(UI.el('span', 'review-meta', I.t('tracker.lastReview', { n: I.num(item.days) })));

      if (mark !== 'done') {
        pending += 1;

        var actions = UI.el('span', 'review-actions');
        var doneBtn = UI.el('button', 'btn btn-gold btn-sm', I.t('tracker.markDone'));
        var laterBtn = UI.el('button', 'btn btn-ghost btn-sm', I.t('tracker.postpone'));

        doneBtn.type = 'button';
        doneBtn.setAttribute('data-mark', item.id);
        laterBtn.type = 'button';
        laterBtn.setAttribute('data-later', item.id);
        actions.appendChild(doneBtn);
        actions.appendChild(laterBtn);
        row.appendChild(actions);
      }

      els.dueList.appendChild(row);
    });

    els.dueCount.textContent = I.t('tracker.dueCount', { n: I.num(pending) });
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

  /* ---------- الرسم الكامل ---------- */
  function render() {
    var person = Store.me();

    if (!person) {
      return;
    }

    var tracker = Store.tracker();

    els.initial.textContent = I.pick(person.initial);
    els.name.textContent = I.pick(person.name);
    els.meta.textContent = I.pick(person.level);
    els.streak.textContent = I.t('student.streak', { n: I.num(person.streak) });

    els.memorisedValue.textContent = I.pick(tracker.memorisedValue);
    els.memorisedLast.textContent = I.pick(tracker.lastLine);
    els.ring.style.setProperty('--value', tracker.percent);
    els.ringValue.textContent = I.pct(tracker.percent);

    els.sheikhShort.textContent = I.pick(window.WIRD_DATA.sheikh.name);

    paintWeek();
    paintSaved(person);
    paintReviewList();
    paintLog();
    paintRecitations(person);
    paintDue();
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    document.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-tab]');

      if (tab) {
        selectTab(tab.getAttribute('data-tab'));
        return;
      }

      var mark = event.target.closest('[data-mark]');

      if (mark) {
        Store.setReviewMark(mark.getAttribute('data-mark'), 'done');
        UI.toast(I.t('tracker.markedToast'));
        return;
      }

      var later = event.target.closest('[data-later]');

      if (later) {
        Store.setReviewMark(later.getAttribute('data-later'), 'tomorrow');
        UI.toast(I.t('tracker.postponedToast'));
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

