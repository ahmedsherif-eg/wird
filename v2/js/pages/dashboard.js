/* ============================================================
   وِرد — سكربت لوحة الشيخ
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   أرقام اليوم، قايمة الطلبة بالبحث والفلاتر، إضافة طالب جديد،
   وتعليم الحضور. اللوحة بتقرا من نفس المخزن اللي صفحة الطالب
   بتقرا منه، فأي تعديل هنا بيبان هناك على طول.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var Store = window.WirdStore;
  var UI = window.WirdUI;

  var STATUSES = ['solid', 'good', 'redo', 'support'];

  var els = {
    greet: document.querySelector('[data-greet]'),
    sub: document.querySelector('[data-sub]'),
    avatar: document.querySelector('[data-avatar]'),
    kpis: document.querySelector('[data-kpis]'),
    studentsSub: document.querySelector('[data-students-sub]'),
    rows: document.querySelector('[data-rows]'),
    statusFilters: document.querySelector('[data-status-filters]'),
    search: document.querySelector('[data-search]'),
    classes: document.querySelector('[data-classes]'),
    classesCount: document.querySelector('[data-classes-count]'),
    chart: document.querySelector('[data-chart]'),
    chartDays: document.querySelector('[data-chart-days]'),
    avg: document.querySelector('[data-avg]'),
    addForm: document.querySelector('[data-add-form]'),
    addName: document.querySelector('[data-add-name]'),
    addCode: document.querySelector('[data-add-code]'),
    addLevel: document.querySelector('[data-add-level]'),
    addToggle: document.querySelector('[data-add-toggle]'),
    recForm: document.querySelector('[data-rec-form]'),
    recTitle: document.querySelector('[data-rec-title]'),
    recLink: document.querySelector('[data-rec-link]'),
    recClass: document.querySelector('[data-rec-class]'),
    offerForm: document.querySelector('[data-offer-form]'),
    offerTitle: document.querySelector('[data-offer-title]'),
    offerPrice: document.querySelector('[data-offer-price]'),
    offerList: document.querySelector('[data-offer-list]')
  };

  /* ---------- حالة الواجهة (مش بيانات) ---------- */
  var state = {
    query: '',
    status: 'all',
    adding: false
  };

  /* ---------- المستويات المتاحة للطالب الجديد ---------- */
  function levelOptions() {
    return [
      { value: 'tajweed1', label: I.t('v2.levelTajweed1') },
      { value: 'tajweed2', label: I.t('v2.levelTajweed2') },
      { value: 'hifz', label: I.t('v2.levelHifz') }
    ];
  }

  function levelText(value) {
    if (value === 'hifz') {
      return { ar: 'الحفظ · الجزء ٣٠', en: 'Memorisation · Juz 30' };
    }

    if (value === 'tajweed1') {
      return { ar: 'التجويد · المستوى ١', en: 'Tajweed · Level 1' };
    }

    return { ar: 'التجويد · المستوى ٢', en: 'Tajweed · Level 2' };
  }

  /* ---------- نص الورد / the portion as one line ---------- */
  function wirdText(wird) {
    return I.pick(wird.surah) + ' ' + I.num(wird.from) + '–' + I.num(wird.to);
  }

  /* ---------- الأرقام ---------- */
  function renderKpis() {
    var total = Store.students().length;
    var present = Store.presentCount();
    var attendance = Store.attendancePercent();
    var hifz = Store.averageHifz();
    var classes = Store.classes().length;
    var done = Store.classesDone();

    var cards = [
      {
        label: I.t('dash.kpiStudents'),
        value: I.num(total),
        unit: I.t('common.student'),
        sub: '',
        width: 86,
        featured: true
      },
      {
        label: I.t('dash.kpiAttendance'),
        value: I.num(present),
        unit: I.t('dash.kpiAttendanceSub', { n: '', m: I.num(total) }).replace(/\s+/g, ' ').trim(),
        sub: I.pct(attendance),
        width: attendance,
        mint: true
      },
      {
        label: I.t('dash.kpiHifz'),
        value: I.num(hifz),
        unit: '',
        sub: I.t('v2.needsWork', { n: I.num(Store.needsWork()) }),
        width: hifz
      },
      {
        label: I.t('dash.kpiClasses'),
        value: I.num(classes),
        unit: '',
        sub: I.t('dash.kpiClassesSub', { n: I.num(done) }),
        width: classes ? Math.round((done / classes) * 100) : 0
      }
    ];

    els.kpis.textContent = '';

    cards.forEach(function (card) {
      var node = UI.el('div', 'kpi-card' + (card.featured ? ' is-featured' : ''));
      var top = UI.el('div', 'kpi-card-top');

      top.appendChild(UI.el('span', 'kpi-card-label', card.label));

      if (card.mint) {
        top.appendChild(UI.el('span', 'pill pill-green', I.pct(attendance)));
      }

      node.appendChild(top);

      var value = UI.el('div', 'kpi-card-value', card.value);

      if (card.unit) {
        value.appendChild(UI.el('span', 'kpi-card-unit', card.unit));
      }

      node.appendChild(value);

      var bar = UI.el('div', 'bar' + (card.mint ? ' bar-mint' : ''));
      var fill = UI.el('span');

      fill.style.width = card.width + '%';
      bar.appendChild(fill);
      node.appendChild(bar);

      if (!card.mint && card.sub) {
        node.appendChild(UI.el('div', 'kpi-card-sub', card.sub));
      }

      els.kpis.appendChild(node);
    });
  }

  /* ---------- فلتر الحالة ---------- */
  function renderFilters() {
    var options = [{ key: 'all', label: I.t('common.all') }];

    STATUSES.forEach(function (status) {
      options.push({ key: status, label: I.t('status.' + status) });
    });

    els.statusFilters.textContent = '';

    options.forEach(function (option) {
      var chip = UI.el('button', 'chip' + (state.status === option.key ? ' is-active' : ''), option.label);

      chip.type = 'button';
      chip.setAttribute('data-status', option.key);
      els.statusFilters.appendChild(chip);
    });
  }

  /* ---------- اختيار حالة التسميع / the status picker ---------- */
  function statusPicker(student) {
    var select = UI.el('select', 'status-pick is-' + student.status);
    var label = I.t('v2.statusLabel') + ': ' + I.pick(student.name);

    select.setAttribute('data-status-for', student.id);
    select.setAttribute('aria-label', label);
    select.setAttribute('title', label);

    STATUSES.forEach(function (status) {
      var option = UI.el('option', '', I.t('v2.statusShort.' + status));

      option.value = status;
      select.appendChild(option);
    });

    select.value = student.status;

    return select;
  }

  /* ---------- صف طالب ---------- */
  function studentRow(student) {
    var row = UI.el('div', 'st-row');
    var isMe = student.id === 'me';

    /* الطالب */
    var who = UI.el('div', 'st-cell');
    var face = UI.el('span', 'avatar avatar-' + student.tone, I.pick(student.initial));
    var whoText = UI.el('span');

    whoText.appendChild(UI.el('span', 'st-name', I.pick(student.name)));

    if (isMe) {
      whoText.appendChild(UI.el('span', 'st-you', I.t('v2.you')));
    }

    whoText.appendChild(UI.el('br'));
    whoText.appendChild(UI.el('span', 'st-level', I.pick(student.tenure)));
    who.appendChild(face);
    who.appendChild(whoText);
    row.appendChild(who);

    /* الحلقة */
    var cls = UI.el('div', 'st-cell');

    cls.appendChild(UI.el('span', 'st-cell-label', I.t('dash.thClass')));
    cls.appendChild(UI.el('span', '', I.pick(student.level)));
    row.appendChild(cls);

    /* الحفظ */
    var hifz = UI.el('div', 'st-cell st-hifz');
    var bar = UI.el('span', 'bar bar-mint');
    var fill = UI.el('span');

    hifz.appendChild(UI.el('span', 'st-cell-label', I.t('dash.thHifz')));
    fill.style.width = student.memorised + '%';
    bar.appendChild(fill);
    hifz.appendChild(bar);
    hifz.appendChild(UI.el('span', 'st-hifz-pct', I.pct(student.memorised)));
    row.appendChild(hifz);

    /* الورد */
    var wird = UI.el('div', 'st-cell');

    wird.appendChild(UI.el('span', 'st-cell-label', I.t('dash.thWird')));
    wird.appendChild(UI.el('span', '', wirdText(student.wird)));
    row.appendChild(wird);

    /* آخر تسميع */
    var last = UI.el('div', 'st-cell');

    last.appendChild(UI.el('span', 'st-cell-label', I.t('dash.thLast')));
    last.appendChild(UI.el('span', '', I.pick(student.last)));
    row.appendChild(last);

    /* الحالة: بتتغيّر من هنا وبتظهر في صفحة الطالب */
    var status = UI.el('div', 'st-cell');

    status.appendChild(UI.el('span', 'st-cell-label', I.t('dash.thStatus')));
    status.appendChild(statusPicker(student));
    row.appendChild(status);

    /* الحضور */
    var attend = UI.el('div', 'st-cell');
    var isOn = !!student.present;
    var btn = UI.el('button', 'attend-btn' + (isOn ? ' is-on' : ''));

    btn.type = 'button';
    btn.setAttribute('data-attend', student.id);
    btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    btn.appendChild(UI.el('i', 'ico ' + (isOn ? 'ico-check' : 'ico-user')));
    btn.appendChild(UI.el('span', '', I.t(isOn ? 'dash.present' : 'dash.absent')));
    attend.appendChild(btn);
    row.appendChild(attend);

    return row;
  }

  /* ---------- جدول الطلبة ---------- */
  function renderRows() {
    var query = state.query.trim().toLowerCase();
    var shown = 0;

    els.rows.textContent = '';

    Store.students().forEach(function (student) {
      var matchesName =
        I.pick(student.name).toLowerCase().indexOf(query) !== -1 ||
        student.name.ar.toLowerCase().indexOf(query) !== -1 ||
        student.name.en.toLowerCase().indexOf(query) !== -1;

      var matchesStatus = state.status === 'all' || student.status === state.status;

      if (!matchesName || !matchesStatus) {
        return;
      }

      els.rows.appendChild(studentRow(student));
      shown += 1;
    });

    if (!shown) {
      els.rows.appendChild(UI.el('p', 'table-empty', I.t('dash.noResults')));
    }

    els.studentsSub.textContent = I.t('dash.studentsSub', {
      n: I.num(Store.students().length),
      m: I.num(Store.classes().length)
    });
  }

  /* ---------- حلقات النهاردة ---------- */
  function renderClasses() {
    els.classes.textContent = '';

    if (!Store.classes().length) {
      els.classes.appendChild(UI.el('p', 'table-empty', I.t('v3.dash.emptyClasses')));
    }

    Store.classes().forEach(function (item) {
      var row = UI.el('div', 'class-row');
      var text = UI.el('div', 'class-text');

      row.appendChild(UI.el('span', 'class-time', I.time(item.time.h, item.time.m)));

      text.appendChild(UI.el('div', 'class-name', I.pick(item.name)));
      text.appendChild(UI.el('div', 'class-meta',
        I.num(item.students) + ' ' + I.t('common.students') + ' · ' +
        I.t('session.details.duration', { n: I.num(item.durationMin) })));
      row.appendChild(text);

      if (item.done) {
        var done = UI.el('span', 'class-done');

        done.appendChild(UI.el('i', 'ico ico-check'));
        done.appendChild(UI.el('span', '', I.t('dash.done')));
        row.appendChild(done);
      } else {
        var btn = UI.el('button', 'btn btn-gold btn-sm', I.t('dash.start'));

        btn.type = 'button';
        btn.setAttribute('data-start', item.id);
        row.appendChild(btn);
      }

      els.classes.appendChild(row);
    });

    els.classesCount.textContent = I.num(Store.classes().length);
  }

  /* ---------- مخطط الحضور ---------- */
  function renderChart() {
    var week = Store.week();
    var max = 100;
    var total = 0;

    els.chart.textContent = '';
    els.chartDays.textContent = '';

    week.forEach(function (day) {
      var col = UI.el('div', 'chart-col');
      var isLow = day.value < 70;
      var bar = UI.el('span', 'chart-bar' + (isLow ? ' is-low' : ''));

      total += day.value;
      col.appendChild(UI.el('span', 'chart-value', I.num(day.value)));
      bar.style.height = Math.round((day.value / max) * 108) + 'px';
      col.appendChild(bar);

      els.chart.appendChild(col);
      els.chartDays.appendChild(UI.el('span', '', I.dayShort(day.day)));
    });

    els.avg.textContent = I.t('dash.avg') + ' ' + I.pct(Math.round(total / week.length));
  }

  /* ---------- نموذج إضافة طالب ---------- */
  function renderForm() {
    var current = els.addLevel.value;

    els.addForm.hidden = !state.adding;
    els.addLevel.textContent = '';

    levelOptions().forEach(function (option) {
      var node = UI.el('option', '', option.label);

      node.value = option.value;
      els.addLevel.appendChild(node);
    });

    els.addLevel.value = current || 'tajweed2';
  }

  /* ---------- لينك يوتيوب: بنقبل الشكلين ونطلّع اللينك النضيف ---------- */
  function youtubeLink(value) {
    var text = String(value || '').trim();

    if (!text) {
      return '';
    }

    var match = text.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|live\/|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);

    if (!match) {
      return '';
    }

    return 'https://www.youtube.com/watch?v=' + match[1];
  }

  /* ---------- قايمة الحلقات في فورم التسجيل ---------- */
  function renderRecForm() {
    if (!els.recClass) {
      return;
    }

    var current = els.recClass.value;

    els.recClass.textContent = '';

    levelOptions().forEach(function (option) {
      var node = UI.el('option', '', option.label);

      node.value = option.value;
      els.recClass.appendChild(node);
    });

    els.recClass.value = current || 'tajweed2';
  }

  /* ---------- العروض ---------- */
  function renderOffers() {
    if (!els.offerList) {
      return;
    }

    var list = Store.offers();

    els.offerList.textContent = '';

    if (!list.length) {
      els.offerList.appendChild(UI.el('p', 'table-foot', I.t('v3.offers.empty')));
      return;
    }

    list.forEach(function (offer) {
      var row = UI.el('div', 'class-row');
      var text = UI.el('div', 'class-text');

      text.appendChild(UI.el('div', 'class-name', I.pick(offer.title)));
      text.appendChild(UI.el('div', 'class-meta', I.num(offer.price) + ' ' + I.t('v3.offers.egp')));
      row.appendChild(text);
      els.offerList.appendChild(row);
    });
  }

  /* ---------- الرسم الكامل ---------- */
  function render() {
    var sheikh = window.WIRD_DATA.sheikh;
    var sideInitial = document.querySelector('[data-sheikh-initial]');

    els.greet.textContent = I.t('dash.greet', { name: I.pick(sheikh.firstName) });
    els.sub.textContent = I.t('dash.sub', {
      date: I.date(new Date()),
      n: I.num(Store.classes().length)
    });
    els.avatar.textContent = I.pick(sheikh.initial);

    if (sideInitial) {
      sideInitial.textContent = I.pick(sheikh.initial);
    }

    /* اسم الشيخ في السايدبار = اسم صاحب الحساب نفسه */
    var sideName = document.querySelector('.side-teacher-name');
    var sideRole = document.querySelector('.side-teacher-role');

    if (sideName) {
      sideName.textContent = I.pick(sheikh.name);
    }

    if (sideRole) {
      sideRole.textContent = I.t('v3.account.roleSheikh');
    }

    renderKpis();
    renderFilters();
    renderRows();
    renderClasses();
    renderChart();
    renderForm();
    renderRecForm();
    renderOffers();
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    document.addEventListener('click', function (event) {
      var attend = event.target.closest('[data-attend]');

      if (attend) {
        var id = attend.getAttribute('data-attend');
        var on = Store.toggleAttendance(id);
        var student = Store.studentById(id);

        UI.toast(I.t(on ? 'dash.attendToast' : 'dash.absentToast', {
          name: I.pick(student.name)
        }));
        return;
      }

      var start = event.target.closest('[data-start]');

      if (start) {
        var classId = start.getAttribute('data-start');
        var cls = Store.classes().filter(function (item) {
          return item.id === classId;
        })[0];

        Store.markClassDone(classId);
        UI.toast(I.t('dash.startedToast', { name: I.pick(cls.name) }));
        return;
      }

      var status = event.target.closest('[data-status]');

      if (status) {
        state.status = status.getAttribute('data-status');
        renderFilters();
        renderRows();
        return;
      }

      if (event.target.closest('[data-add-toggle]')) {
        state.adding = !state.adding;
        renderForm();

        if (state.adding) {
          els.addName.focus();
        }
        return;
      }

      if (event.target.closest('[data-add-cancel]')) {
        state.adding = false;
        renderForm();
        return;
      }

      if (event.target.closest('[data-reset]')) {
        if (window.confirm(I.t('v3.dash.reloadConfirm'))) {
          Store.reset();
          UI.toast(I.t('v3.dash.reloadToast'));
        }
        return;
      }

      if (event.target.closest('[data-soon]')) {
        UI.toast(I.t('common.soon'));
      }
    });

    /* تغيير حالة التسميع من القايمة */
    document.addEventListener('change', function (event) {
      var picker = event.target.closest('[data-status-for]');

      if (!picker) {
        return;
      }

      var id = picker.getAttribute('data-status-for');
      var student = Store.studentById(id);

      Store.setStatus(id, picker.value);
      UI.toast(I.t('v2.statusToast', {
        name: I.pick(student.name),
        status: I.t('status.' + picker.value)
      }));
    });

    /* إضافة طالب */
    els.addForm.addEventListener('submit', function (event) {
      var name = els.addName.value.trim();
      var record;

      event.preventDefault();

      if (!name) {
        UI.toast(I.t('v2.nameRequired'));
        els.addName.focus();
        return;
      }

      record = Store.addStudent(name, levelText(els.addLevel.value), els.addCode ? els.addCode.value : '');
      els.addName.value = '';

      if (els.addCode) {
        els.addCode.value = '';
      }
      state.adding = false;
      renderForm();
      UI.toast(I.t('v2.addedToast', { name: I.pick(record.name) }));
    });

    els.search.addEventListener('input', function () {
      state.query = els.search.value;
      renderRows();
    });

    /* إضافة عرض */
    if (els.offerForm) {
      els.offerForm.addEventListener('submit', function (event) {
        var title = els.offerTitle.value.trim();

        event.preventDefault();

        if (!title) {
          UI.toast(I.t('v3.offers.needTitle'));
          els.offerTitle.focus();
          return;
        }

        Store.addOffer({ title: title, price: Number(els.offerPrice.value) || 0 });
        els.offerTitle.value = '';
        els.offerPrice.value = '';
        UI.toast(I.t('v3.offers.added'));
      });
    }

    /* إضافة تسجيل حلقة من لينك يوتيوب */
    if (els.recForm) {
      els.recForm.addEventListener('submit', function (event) {
        var title = els.recTitle.value.trim();
        var link = youtubeLink(els.recLink.value);

        event.preventDefault();

        if (!title) {
          UI.toast(I.t('v3.rec.needTitle'));
          els.recTitle.focus();
          return;
        }

        if (!link) {
          UI.toast(I.t('v3.rec.needLink'));
          els.recLink.focus();
          return;
        }

        Store.addLesson({
          title: title,
          minutes: 0,
          track: els.recClass.value,
          mediaUrl: link,
          desc: {
            ar: 'تسجيل حلقة من الحلقة المباشرة.',
            en: 'A recording from the live class.'
          }
        });

        els.recTitle.value = '';
        els.recLink.value = '';
        UI.toast(I.t('v3.rec.added'));
      });
    }
  }

  /* ---------- التشغيل ---------- */
  I.onChange(render);
  Store.onChange(render);
  I.boot();
  render();
  wire();

  /* الصفحة بتعيد رسم نفسها لو رجعتلها من صفحة تانية */
  window.WirdPage = { refresh: render };
}());

