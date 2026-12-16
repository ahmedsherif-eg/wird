/* ============================================================
   وِرد — سكربت مكتبة الدروس
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   المشغّل الوهمي، فلاتر الدروس، الحفظ وعلامات المراجعة،
   وفورم إضافة درس جديد. الدرس الجديد بيروح للمخزن على طول
   وبيظهر في أول القايمة.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var Store = window.WirdStore;
  var UI = window.WirdUI;

  var els = {
    sub: document.querySelector('[data-library-sub]'),
    title: document.querySelector('[data-lesson-title]'),
    meta: document.querySelector('[data-lesson-meta]'),
    desc: document.querySelector('[data-lesson-desc]'),
    elapsed: document.querySelector('[data-elapsed]'),
    total: document.querySelector('[data-total]'),
    fill: document.querySelector('[data-fill]'),
    play: document.querySelector('[data-play]'),
    playIcon: document.querySelector('[data-play-icon]'),
    seek: document.querySelector('[data-seek]'),
    saveBtn: document.querySelector('[data-save-lesson]'),
    saveLabel: document.querySelector('[data-save-label]'),
    notesPanel: document.querySelector('[data-notes-panel]'),
    note: document.querySelector('[data-lesson-note]'),
    nextList: document.querySelector('[data-next-list]'),
    allList: document.querySelector('[data-all-list]'),
    filters: document.querySelector('[data-filters]'),
    toggleAll: document.querySelector('[data-toggle-all]'),
    allLabel: document.querySelector('[data-all-label]'),
    addForm: document.querySelector('[data-lesson-form]'),
    addTitle: document.querySelector('[data-lesson-title-input]'),
    addMinutes: document.querySelector('[data-lesson-minutes]'),
    addTrack: document.querySelector('[data-lesson-track]'),
    offersHead: document.querySelector('[data-offers-head]'),
    offersList: document.querySelector('[data-offers-list]')
  };

  /* ---------- حالة الواجهة ---------- */
  var state = {
    lessonId: '',
    playing: true,
    elapsed: 425,
    filter: 'all',
    showAll: false,
    track: 'tajweed'
  };

  var timer = null;

  /* ---------- أدوات ---------- */
  function lessons() {
    return Store.lessons();
  }

  function currentLesson() {
    var list = lessons();
    var found = null;

    list.forEach(function (lesson) {
      if (lesson.id === state.lessonId) {
        found = lesson;
      }
    });

    return found || list[0] || {
      id: '',
      no: 0,
      total: 6,
      track: 'tajweed',
      title: { ar: 'مفيش دروس لسه', en: 'No lessons yet' },
      duration: 600,
      views: 0,
      tone: 'green',
      desc: {
        ar: 'أول ما الشيخ يضيف درس، هتلاقيه هنا.',
        en: 'As soon as your sheikh adds a lesson, it shows up here.'
      }
    };
  }

  /* الوصف الكامل في المشغّل، والمختصر في صفوف القوايم */
  function lessonMeta(lesson, short) {
    var parts = [];

    if (!short) {
      parts.push(I.pick(window.WIRD_DATA.sheikh.name));
    }

    if (lesson.no > 0) {
      parts.push(I.t('library.lessonOf', { n: I.num(lesson.no), m: I.num(lesson.total) }));
    } else {
      parts.push(I.t('library.standalone'));
    }

    parts.push(I.t('library.views', { n: I.num(lesson.views) }));

    return parts.join(' · ');
  }

  function isSaved(id) {
    return Store.savedLessons().indexOf(id) !== -1;
  }

  /* ---------- المشغّل ---------- */
  function paintPlayer() {
    var lesson = currentLesson();
    var ratio = Math.min(1, state.elapsed / Math.max(1, lesson.duration));

    els.title.textContent = I.pick(lesson.title);
    els.meta.textContent = lessonMeta(lesson);
    els.desc.textContent = I.pick(lesson.desc);
    els.elapsed.textContent = UI.duration(state.elapsed);
    els.total.textContent = UI.duration(lesson.duration);
    els.fill.style.width = (ratio * 100).toFixed(2) + '%';

    els.playIcon.className = 'ico ' + (state.playing ? 'ico-pause' : 'ico-play');
    els.play.setAttribute('aria-label', I.t(state.playing ? 'library.pause' : 'library.play'));

    els.saveBtn.classList.toggle('is-on', isSaved(lesson.id));
    els.saveLabel.textContent = I.t(isSaved(lesson.id) ? 'library.saved' : 'library.save');

    if (document.activeElement !== els.note) {
      els.note.value = Store.notes().lessons[lesson.id] || '';
    }
  }

  function tick() {
    var lesson = currentLesson();

    if (state.elapsed < lesson.duration) {
      state.elapsed += 1;
    } else {
      state.playing = false;
      stopTimer();
    }

    paintPlayer();
  }

  function startTimer() {
    stopTimer();
    timer = window.setInterval(tick, 1000);
  }

  function stopTimer() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  /* ---------- قوائم الدروس ---------- */
  function lessonRow(lesson, isCurrent) {
    var row = UI.el('button', 'lesson-row' + (isCurrent ? ' is-current' : ''));
    var thumb = UI.el('span', 'thumb thumb-' + lesson.tone);
    var text = UI.el('span', 'lesson-row-text');

    row.type = 'button';
    row.setAttribute('data-lesson-id', lesson.id);
    thumb.appendChild(UI.el('i', 'ico ' + (isCurrent && state.playing ? 'ico-pause' : 'ico-play')));
    thumb.appendChild(UI.el('span', 'thumb-time', UI.duration(lesson.duration)));
    text.appendChild(UI.el('span', 'lesson-row-title', I.pick(lesson.title)));
    text.appendChild(UI.el('span', 'lesson-row-meta', lessonMeta(lesson, true)));
    row.appendChild(thumb);
    row.appendChild(text);

    return row;
  }

  function renderNext() {
    var list = lessons();
    var index = list.indexOf(currentLesson());
    var next = [];
    var i;

    for (i = index + 1; i < list.length && next.length < 3; i += 1) {
      next.push(list[i]);
    }

    els.nextList.textContent = '';

    if (!next.length) {
      els.nextList.appendChild(UI.el('p', 'table-empty', I.t('library.empty')));
      return;
    }

    next.forEach(function (lesson) {
      els.nextList.appendChild(lessonRow(lesson, false));
    });
  }

  function renderFilters() {
    var options = [
      { key: 'all', label: I.t('library.filterAll') },
      { key: 'tajweed', label: I.t('library.filterTajweed') },
      { key: 'tafsir', label: I.t('library.filterTafsir') },
      { key: 'hifz', label: I.t('library.filterHifz') }
    ];

    els.filters.textContent = '';

    options.forEach(function (option) {
      var chip = UI.el('button', 'chip' + (state.filter === option.key ? ' is-active' : ''), option.label);

      chip.type = 'button';
      chip.setAttribute('data-filter', option.key);
      els.filters.appendChild(chip);
    });
  }

  function renderAll() {
    var shown = 0;

    els.allList.textContent = '';

    lessons().forEach(function (lesson) {
      if (state.filter !== 'all' && lesson.track !== state.filter) {
        return;
      }

      els.allList.appendChild(lessonRow(lesson, lesson.id === state.lessonId));
      shown += 1;
    });

    if (!shown) {
      els.allList.appendChild(UI.el('p', 'table-empty', I.t('library.empty')));
    }

    els.allList.hidden = !state.showAll;
    els.allLabel.textContent = I.t(state.showAll ? 'library.hideAll' : 'library.showAll');
  }

  /* ---------- نموذج إضافة درس ---------- */
  function renderTrackChips() {
    var options = [
      { key: 'tajweed', label: I.t('library.filterTajweed') },
      { key: 'tafsir', label: I.t('library.filterTafsir') },
      { key: 'hifz', label: I.t('library.filterHifz') }
    ];

    els.addTrack.textContent = '';

    options.forEach(function (option) {
      var chip = UI.el('button', 'chip' + (state.track === option.key ? ' is-active' : ''), option.label);

      chip.type = 'button';
      chip.setAttribute('data-track', option.key);
      els.addTrack.appendChild(chip);
    });
  }

  /* ---------- عروض الحلقة ---------- */
  function paintOffers() {
    if (!els.offersList) {
      return;
    }

    var list = (Store.offers ? Store.offers() : []).filter(function (offer) {
      return offer.active !== false;
    });

    els.offersHead.hidden = !list.length;
    els.offersList.hidden = !list.length;
    els.offersList.textContent = '';

    list.forEach(function (offer) {
      var row = UI.el('div', 'list-row');
      var icon = UI.el('span', 'list-icon');
      var text = UI.el('div', 'list-text');

      icon.appendChild(UI.el('i', 'ico ico-star'));
      row.appendChild(icon);
      text.appendChild(UI.el('div', 'list-row-title', I.pick(offer.title)));
      text.appendChild(UI.el('div', 'list-row-meta',
        I.num(offer.price) + ' ' + I.t('v3.offers.egp') + (I.pick(offer.body) ? ' · ' + I.pick(offer.body) : '')));
      row.appendChild(text);
      els.offersList.appendChild(row);
    });
  }

  /* ---------- الرسم الكامل ---------- */
  /* مفيش دروس؟ بنخبّي المشغّل وكل حاجة بتخص درس مش موجود،
     وبنعرض حالة فاضية واحدة واضحة. */
  function paintEmpty(total) {
    var empty = document.querySelector('[data-lib-empty]');
    var player = document.querySelector('[data-lib-player]');
    var about = document.querySelector('[data-lib-about]');
    var next = document.querySelector('[data-next-list]');
    var all = document.querySelector('[data-all-list]');
    var filters = document.querySelector('[data-filters]');
    var on = total === 0;

    if (empty) {
      empty.hidden = !on;
    }

    if (player) {
      player.hidden = on;
    }

    if (about) {
      about.hidden = on;
    }

    [next, all, filters].forEach(function (el) {
      var section = el ? el.closest('section') : null;

      if (section) {
        section.hidden = on;
      }
    });

    if (els.sub) {
      els.sub.hidden = on;
    }
  }

  function render() {
    var total = lessons().length;

    if (!state.lessonId && total) {
      state.lessonId = lessons()[0].id;
    }

    els.sub.textContent = I.t('library.sub', { n: I.num(total) });

    paintEmpty(total);

    if (total) {
      paintPlayer();
      renderNext();
      renderFilters();
      renderAll();
    }

    paintOffers();
    renderTrackChips();
  }

  /* ---------- تبديل الدرس ---------- */
  function openLesson(id) {
    state.lessonId = id;
    state.elapsed = 0;
    state.playing = true;
    startTimer();
    render();
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    document.addEventListener('click', function (event) {
      var row = event.target.closest('[data-lesson-id]');

      if (row) {
        openLesson(row.getAttribute('data-lesson-id'));
        return;
      }

      if (event.target.closest('[data-play]')) {
        var playing = currentLesson();

        /* الدرس اللي فيه لينك فيديو حقيقي بيفتح على يوتيوب */
        if (playing && playing.mediaUrl) {
          window.open(playing.mediaUrl, '_blank', 'noopener');
          return;
        }

        state.playing = !state.playing;

        if (state.playing) {
          startTimer();
        } else {
          stopTimer();
        }

        paintPlayer();
        return;
      }

      if (event.target.closest('[data-seek]')) {
        var box = els.seek.getBoundingClientRect();
        var lesson = currentLesson();
        var ratio;

        /* الشريط بيمشي مع اتجاه اللغة */
        if (I.isRtl()) {
          ratio = (box.right - event.clientX) / box.width;
        } else {
          ratio = (event.clientX - box.left) / box.width;
        }

        ratio = Math.max(0, Math.min(1, ratio));
        state.elapsed = Math.round(ratio * lesson.duration);
        paintPlayer();
        return;
      }

      if (event.target.closest('[data-save-lesson]')) {
        var saved = Store.toggleSavedLesson(state.lessonId);

        paintPlayer();
        UI.toast(I.t(saved ? 'library.savedToast' : 'library.unsavedToast'));
        return;
      }

      if (event.target.closest('[data-share-lesson]')) {
        UI.toast(I.t('library.shareToast'));
        return;
      }

      if (event.target.closest('[data-open-notes]')) {
        els.notesPanel.hidden = !els.notesPanel.hidden;

        if (!els.notesPanel.hidden) {
          els.notesPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
          els.note.focus();
        }
        return;
      }

      if (event.target.closest('[data-save-lesson-note]')) {
        var value = els.note.value.trim();

        if (!value) {
          UI.toast(I.t('library.noteEmpty'));
          return;
        }

        Store.setLessonNote(state.lessonId, value);
        UI.toast(I.t('library.noteSaved'));
        return;
      }

      var chip = event.target.closest('[data-filter]');

      if (chip) {
        state.filter = chip.getAttribute('data-filter');
        state.showAll = true;
        renderFilters();
        renderAll();
        return;
      }

      var track = event.target.closest('[data-track]');

      if (track) {
        state.track = track.getAttribute('data-track');
        renderTrackChips();
        return;
      }

      if (event.target.closest('[data-toggle-all]')) {
        state.showAll = !state.showAll;
        renderAll();
        return;
      }

      if (event.target.closest('[data-soon]')) {
        UI.toast(I.t('common.soon'));
      }
    });

    /* إضافة درس جديد للمكتبة */
    els.addForm.addEventListener('submit', function (event) {
      var title = els.addTitle.value.trim();
      var minutes = Number(els.addMinutes.value);
      var lesson;

      event.preventDefault();

      if (!title) {
        UI.toast(I.t('v2.lessonRequired'));
        els.addTitle.focus();
        return;
      }

      lesson = Store.addLesson({
        title: title,
        minutes: minutes,
        track: state.track
      });

      els.addTitle.value = '';
      els.addMinutes.value = '';
      state.lessonId = lesson.id;
      state.elapsed = 0;
      state.showAll = true;
      render();
      UI.toast(I.t('v2.lessonAdded'));
    });
  }

  /* ---------- التشغيل ---------- */
  I.onChange(render);
  Store.onChange(render);
  I.boot();
  render();
  wire();
  startTimer();

  window.WirdPage = { refresh: render };
}());
