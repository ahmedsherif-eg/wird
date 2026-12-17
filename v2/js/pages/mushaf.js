/* ============================================================
   وِرد — سكربت صفحة المصحف والأذكار
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   أربع تبويبات في صفحة واحدة:
   - المصحف: صفحات مصحف المدينة النبوية نفسها (صور)، بتترسم من
     ملف الـPDF اللي في assets/mushaf بـ pdf.js. صفحة واحدة على
     الشاشة، تقليب بالسحب أو بالأسهم، خانة رقم صفحة، اختيار سورة،
     وتكبير. الرسم كسول: الصفحة اللي على الشاشة واللي جنبها بس.
   - قراءة: نفس الصفحات كنص عثماني (للبحث والنسخ).
   - بحث: تكتب كلمة من آية، تطلعلك السورة والآية، وتضغط تروحلها.
   - أذكار: صباح ومساء ونوم وبعد الصلاة (حصن المسلم).

   نص القرآن والأذكار ملفات جاهزة في assets/ — مفيش أي نص بيتكتب
   من الذاكرة هنا. الملفات متولّدة من مصادرها ومتحقّق منها
   (التفاصيل في docs/QA-V3.md).
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var UI = window.WirdUI;

  /* ---------- ثوابت / constants ---------- */
  /* ---------- مصدر صفحات المصحف ----------
     سطر واحد بيتحكم في المصدر:
       'pdf'    = ملف واحد كبير (اللي في المستودع دلوقتي) — بيتحمّل مرة
                  واحدة، وأول ما تفتح تاب مصحفي بس.
       'chunks' = ١٦ ملف صغير (كل واحد ٤٠ صفحة) — أول صفحة أسرع بكتير.
     لما نجهّز الأجزاء: غيّر MUSHAF_MODE لـ'chunks' وبس. */
  var MUSHAF_MODE = 'pdf';
  var MUSHAF_PDF = '../assets/mushaf/mushaf-madinah.pdf';   /* من /wird/v2/ بيروح لـ/wird/assets/ */
  var CHUNK_DIR = 'assets/mushaf/chunks/';
  var CHUNK_PAGES = 40;
  var CHUNK_TOTAL = 16;            /* ٦٤٠ صفحة ÷ ٤٠ */
  var CHUNK_KEEP = 3;              /* أقصى عدد ملفات مفتوحة مع بعض */

  var PAGE_OFFSET = 3;                                  /* صفحة المصحف ١ = صفحة ٤ في الملف */
  var MUSHAF_PAGES = 604;
  var SURAH_KEY = 'wird.mushaf.surah';
  var PAGE_KEY = 'wird.mushaf.page';

  var els = {
    tabs: document.querySelectorAll('[data-m-tab]'),
    panels: document.querySelectorAll('[data-m-panel]'),
    /* عارض الصفحات */
    stage: document.querySelector('[data-stage]'),
    canvas: document.querySelector('[data-page-canvas]'),
    loading: document.querySelector('[data-loading]'),
    loadingText: document.querySelector('[data-loading-text]'),
    pageInput: document.querySelector('[data-page-input]'),
    pageTotal: document.querySelector('[data-page-total]'),
    prev: document.querySelector('[data-page-prev]'),
    next: document.querySelector('[data-page-next]'),
    zoomIn: document.querySelector('[data-zoom-in]'),
    zoomOut: document.querySelector('[data-zoom-out]'),
    surahSelect: document.querySelector('[data-surah-jump]'),
    /* النص */
    surah: document.querySelector('[data-surah-select]'),
    surahPrev: document.querySelector('[data-surah-prev]'),
    surahNext: document.querySelector('[data-surah-next]'),
    title: document.querySelector('[data-surah-title]'),
    meta: document.querySelector('[data-surah-meta]'),
    basmala: document.querySelector('[data-basmala]'),
    ayahs: document.querySelector('[data-ayahs]'),
    /* البحث */
    search: document.querySelector('[data-search-input]'),
    results: document.querySelector('[data-search-results]'),
    /* الأذكار */
    dhikrTabs: document.querySelectorAll('[data-d-tab]'),
    dhikrList: document.querySelector('[data-dhikr-list]'),
    dhikrSource: document.querySelector('[data-dhikr-source]')
  };

  var state = {
    tab: 'page',
    page: 1,          /* رقم صفحة المصحف ١..٦٠٤ */
    zoom: 1,
    surah: 1,
    target: 0,
    dhikr: 'morning',
    quran: null,
    pages: null,
    adhkar: null,
    pdf: null,
    rendering: false,
    pending: 0
  };

  var memory = { quran: null, pages: null, adhkar: null };
  var cache = new Map();      /* رقم الصفحة → canvas */
  var CACHE_MAX = 5;

  /* ---------- أدوات ---------- */
  var DIAC = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;

  function normalize(text) {
    return String(text || '')
      .replace(DIAC, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function readNum(key, fallback) {
    try {
      var value = Number(localStorage.getItem(key));

      return value > 0 ? value : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeNum(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch (e) {
      /* التخزين مقفول */
    }
  }

  function hashTab() {
    var hash = '';

    try {
      hash = String(window.parent.location.hash || '');
    } catch (e) {
      hash = String(location.hash || '');
    }

    if (hash.indexOf('adhkar') !== -1) {
      return 'adhkar';
    }

    return 'page';
  }

  /* ---------- تحميل الملفات ---------- */
  function loadJson(path, name, embedded) {
    if (memory[name]) {
      return Promise.resolve(memory[name]);
    }

    if (embedded) {
      memory[name] = embedded;

      return Promise.resolve(embedded);
    }

    return fetch(path).then(function (res) {
      return res.json();
    }).then(function (data) {
      memory[name] = data;

      return data;
    });
  }

  function loadQuran() {
    return loadJson('assets/quran/quran-data-v2.json', 'quran', window.WIRD_QURAN).then(function (data) {
      state.quran = data;

      return data;
    });
  }

  function loadPages() {
    return loadJson('assets/quran/surah-pages.json', 'pages', window.WIRD_SURAH_PAGES).then(function (data) {
      state.pages = data;

      return data;
    });
  }

  function loadAdhkar() {
    return loadJson('assets/adhkar/adhkar.json', 'adhkar', window.WIRD_ADHKAR).then(function (data) {
      state.adhkar = data;

      return data;
    });
  }

  /* ---------- pdf.js ---------- */
  function pdfjs() {
    return window.pdfjsLib || null;
  }

  function workerSource() {
    if (window.WIRD_PDFJS_WORKER) {
      try {
        return URL.createObjectURL(new Blob([window.WIRD_PDFJS_WORKER], { type: 'application/javascript' }));
      } catch (e) {
        /* بنكمل على المسار العادي */
      }
    }

    var base = document.baseURI;

    try {
      if (window.parent && window.parent.location) {
        base = window.parent.location.href;
      }
    } catch (e) {
      /* إطار من أصل تاني */
    }

    try {
      return new URL('assets/pdfjs/wird-pdf.worker.min.js', base).href;
    } catch (e) {
      return 'assets/pdfjs/wird-pdf.worker.min.js';
    }
  }

  var sources = {};      /* key → Promise<doc> */
  var order = [];

  function chunkOf(number) {
    return Math.max(0, Math.floor((number - 1) / CHUNK_PAGES));
  }

  function chunkUrl(index) {
    var name = 'c' + (index < 10 ? '0' + index : String(index)) + '.pdf';

    try {
      return new URL(CHUNK_DIR + name, document.baseURI).href;
    } catch (e) {
      return CHUNK_DIR + name;
    }
  }

  function pdfUrl() {
    try {
      return new URL(MUSHAF_PDF, document.baseURI).href;
    } catch (e) {
      return MUSHAF_PDF;
    }
  }

  /* الصفحة بتتحوّل لمصدرها: الملف الكبير، أو الجزء اللي فيه الصفحة */
  function sourceOf(number) {
    if (MUSHAF_MODE === 'chunks') {
      var index = chunkOf(number);

      return { key: 'c' + index, url: chunkUrl(index), local: number - index * CHUNK_PAGES };
    }

    return { key: 'pdf', url: pdfUrl(), local: number };
  }

  function loadSource(source) {
    if (sources[source.key]) {
      return sources[source.key];
    }

    var lib = pdfjs();

    if (!lib) {
      return Promise.reject(new Error('no-pdfjs'));
    }

    lib.GlobalWorkerOptions.workerSrc = workerSource();

    var job = lib.getDocument({ url: source.url }).promise.then(function (doc) {
      order.push(source.key);

      while (order.length > CHUNK_KEEP) {
        var old = order.shift();

        if (old !== source.key && sources[old]) {
          sources[old].then(function (d) {
            try {
              d.destroy();
            } catch (e) {
              /* مفيش مشكلة */
            }
          }).catch(function () {});

          delete sources[old];
        }
      }

      return doc;
    });

    sources[source.key] = job;

    job.catch(function () {
      delete sources[source.key];
    });

    return job;
  }

  /* ---------- عارض الصفحات ---------- */
  function showLoading(text) {
    if (els.loadingText) {
      els.loadingText.textContent = text;
    }

    if (els.loading) {
      els.loading.hidden = false;
    }
  }

  function hideLoading() {
    if (els.loading) {
      els.loading.hidden = true;
    }
  }

  function stageWidth() {
    return els.stage ? Math.max(240, els.stage.clientWidth - 16) : 360;
  }

  function stageHeight() {
    return els.stage ? Math.max(260, els.stage.clientHeight - 16) : 480;
  }

  function renderPage(number) {
    var cached = cache.get(number);

    if (cached) {
      return Promise.resolve(cached);
    }

    var source = sourceOf(number);
    var dpr = Math.min(3, window.devicePixelRatio || 1);

    return loadSource(source).then(function (doc) {
      return doc.getPage(source.local);
    }).then(function (page) {
      var base = page.getViewport({ scale: 1 });
      var fit = Math.min(stageWidth() / base.width, stageHeight() / base.height);
      var scale = fit * dpr * state.zoom;
      var viewport = page.getViewport({ scale: scale });
      var canvas = document.createElement('canvas');
      var ctx = canvas.getContext('2d');

      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);

      return page.render({ canvasContext: ctx, viewport: viewport }).promise.then(function () {
        canvas.dataset.page = String(number);

        cache.set(number, canvas);

        if (cache.size > CACHE_MAX) {
          var oldest = cache.keys().next().value;

          if (oldest !== state.page) {
            cache.delete(oldest);
          }
        }

        return canvas;
      });
    });
  }

  function paintPage() {
    var number = state.page + PAGE_OFFSET;
    var total = MUSHAF_PAGES + PAGE_OFFSET;

    if (els.pageInput) {
      els.pageInput.value = String(state.page);
    }

    if (els.pageTotal) {
      els.pageTotal.textContent = '/ ' + I.num(MUSHAF_PAGES);
    }

    if (els.prev) {
      els.prev.disabled = state.page <= 1;
    }

    if (els.next) {
      els.next.disabled = state.page >= MUSHAF_PAGES;
    }

    if (state.page < 1 || state.page > MUSHAF_PAGES || number > total) {
      return;
    }

    writeNum(PAGE_KEY, state.page);

    var cached = cache.get(number);

    if (cached) {
      swapCanvas(cached);
      hideLoading();
      prefetch();

      return;
    }

    showLoading(I.t('v3.mushaf.pageLoading', { n: I.num(state.page) }));

    renderPage(number).then(function (canvas) {
      if (!canvas) {
        return;
      }

      /* لو المستخدم قلّب بسرعة، بنرسم اللي هو واقف عليه بس */
      if (canvas.dataset.page !== String(state.page + PAGE_OFFSET)) {
        return;
      }

      swapCanvas(canvas);
      hideLoading();
      prefetch();
    }).catch(function () {
      showLoading(I.t('v3.mushaf.loadFail'));
    });
  }

  function swapCanvas(canvas) {
    var holder = els.canvas;

    if (!holder) {
      return;
    }

    holder.width = canvas.width;
    holder.height = canvas.height;
    holder.getContext('2d').drawImage(canvas, 0, 0);
    holder.style.width = '100%';
    holder.style.height = 'auto';
  }

  /* رسم الصفحة اللي قبل واللي بعد في الخلفية عشان التقليب يبقى سريع */
  function prefetch() {
    var list = [state.page + PAGE_OFFSET + 1, state.page + PAGE_OFFSET - 1];

    list.forEach(function (number) {
      if (number < 1 || number > MUSHAF_PAGES + PAGE_OFFSET || cache.has(number)) {
        return;
      }

      renderPage(number).catch(function () {
        /* مش مشكلة — هيتحاول تاني لما المستخدم يوصلها */
      });
    });

    /* في وضع الأجزاء: قربنا من آخر جزء؟ بنجيب اللي بعده في الخلفية */
    if (MUSHAF_MODE === 'chunks') {
      var here = state.page + PAGE_OFFSET;
      var index = chunkOf(here);
      var left = (index + 1) * CHUNK_PAGES - here;

      if (left <= 6 && index + 1 < CHUNK_TOTAL) {
        loadSource(sourceOf((index + 1) * CHUNK_PAGES + 1)).catch(function () {});
      }
    }
  }

  function goPage(number) {
    var target = Math.max(1, Math.min(MUSHAF_PAGES, Math.round(number)));

    if (target === state.page) {
      return;
    }

    state.page = target;
    paintPage();
  }

  function zoomBy(delta) {
    state.zoom = Math.max(1, Math.min(3, Math.round((state.zoom + delta) * 10) / 10));

    /* الصفحة اللي على الشاشة بتترسم من جديد بمقاس أكبر */
    cache.delete(state.page + PAGE_OFFSET);
    paintPage();
  }

  /* ---------- التبويبات ---------- */
  function selectTab(name) {
    state.tab = name;

    Array.prototype.forEach.call(els.tabs, function (tab) {
      var on = tab.getAttribute('data-m-tab') === name;

      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    Array.prototype.forEach.call(els.panels, function (panel) {
      panel.hidden = panel.getAttribute('data-m-panel') !== name;
    });

    if (name === 'page') {
      startViewer();
    }

    if (name === 'read') {
      paintSurah();
    }

    if (name === 'adhkar') {
      paintAdhkar();
    }
  }

  /* ---------- تشغيل العارض ---------- */
  function startViewer() {
    var source = sourceOf(state.page + PAGE_OFFSET);

    if (sources[source.key]) {
      paintPage();
      return;
    }

    showLoading(I.t('v3.mushaf.pdfLoading'));

    loadSource(source).then(function () {
      paintPage();
    }).catch(function () {
      showLoading(I.t('v3.mushaf.loadFail'));
    });
  }

  /* ---------- قايمة السور (للنص وللقفز) ---------- */
  function paintSurahOptions() {
    if (!state.quran) {
      return;
    }

    var options = [];

    state.quran.surahs.forEach(function (surah) {
      var label = I.lang() === 'en' ? I.num(surah.n) + '. ' + surah.en : I.num(surah.n) + '. ' + surah.name;

      options.push({ value: String(surah.n), label: label });
    });

    [els.surah, els.surahSelect].forEach(function (select) {
      if (!select) {
        return;
      }

      select.textContent = '';

      options.forEach(function (item) {
        var option = UI.el('option', '', item.label);

        option.value = item.value;
        select.appendChild(option);
      });
    });

    if (els.surah) {
      els.surah.value = String(state.surah);
    }
  }

  function pageOfSurah(n) {
    if (!state.pages) {
      return n;
    }

    var found = 1;

    state.pages.surahs.forEach(function (item) {
      if (item.n === n) {
        found = item.page;
      }
    });

    return found;
  }

  /* ---------- صفحة السورة (نص) ---------- */
  function paintSurah() {
    if (!state.quran) {
      return;
    }

    var surah = state.quran.surahs[state.surah - 1];

    if (!surah) {
      return;
    }

    els.title.textContent = surah.name;
    els.meta.textContent = I.t('v3.mushaf.surahMeta', {
      n: I.num(surah.ayahs.length),
      m: I.num(surah.n)
    });

    els.basmala.textContent = surah.basmala ? 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ' : '';
    els.basmala.hidden = !surah.basmala;

    els.ayahs.textContent = '';

    surah.ayahs.forEach(function (text, index) {
      var row = UI.el('span', 'ayah' + (state.target === index + 1 ? ' is-target' : ''));

      row.setAttribute('data-ayah', String(index + 1));
      row.appendChild(document.createTextNode(text + ' '));
      row.appendChild(UI.el('span', 'ayah-num', I.num(index + 1)));
      els.ayahs.appendChild(row);
    });

    els.surahPrev.disabled = state.surah <= 1;
    els.surahNext.disabled = state.surah >= state.quran.surahs.length;
    els.surah.value = String(state.surah);
    writeNum(SURAH_KEY, state.surah);

    if (state.target) {
      var node = els.ayahs.querySelector('[data-ayah="' + state.target + '"]');

      if (node && node.scrollIntoView) {
        node.scrollIntoView({ block: 'center' });
      }

      state.target = 0;
    }
  }

  /* ---------- البحث ---------- */
  function search() {
    var query = normalize(els.search.value);
    var data = state.quran;
    var hits = 0;

    els.results.textContent = '';

    if (!data || query.length < 2) {
      els.results.appendChild(UI.el('p', 'search-empty', I.t('v3.mushaf.searchHint')));
      return;
    }

    data.surahs.forEach(function (surah) {
      surah.ayahs.forEach(function (text, index) {
        if (hits >= 60) {
          return;
        }

        if (normalize(text).indexOf(query) === -1) {
          return;
        }

        hits += 1;

        var hit = UI.el('button', 'search-hit');

        hit.type = 'button';
        hit.setAttribute('data-goto', surah.n + ':' + (index + 1));
        hit.appendChild(UI.el('span', 'search-hit-title', surah.name + ' · ' + I.t('v3.mushaf.ayah') + ' ' + I.num(index + 1)));
        hit.appendChild(UI.el('span', 'search-hit-text', text));
        els.results.appendChild(hit);
      });
    });

    if (!hits) {
      els.results.appendChild(UI.el('p', 'search-empty', I.t('v3.mushaf.noResults')));
    }
  }

  /* ---------- الأذكار ---------- */
  function paintAdhkar() {
    var data = state.adhkar;

    if (!data) {
      return;
    }

    Array.prototype.forEach.call(els.dhikrTabs, function (tab) {
      var on = tab.getAttribute('data-d-tab') === state.dhikr;

      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    var section = null;

    data.sections.forEach(function (item) {
      if (item.id === state.dhikr) {
        section = item;
      }
    });

    els.dhikrList.textContent = '';

    if (!section) {
      return;
    }

    section.items.forEach(function (item) {
      /* أذكار المساء: بنشيل اللي ليه صيغة صبح بس */
      if (state.dhikr === 'evening' && item.morningOnly && !item.eveningText) {
        return;
      }

      var text = state.dhikr === 'evening' && item.eveningText ? item.eveningText : item.text;
      var card = UI.el('div', 'dhikr');
      var foot = UI.el('div', 'dhikr-foot');

      card.appendChild(UI.el('div', 'dhikr-text', text));
      foot.appendChild(UI.el('span', 'dhikr-count', I.t('v3.adhkar.repeat', { n: I.num(item.repeat) })));
      card.appendChild(foot);
      els.dhikrList.appendChild(card);
    });

    els.dhikrSource.textContent = I.t('v3.adhkar.source');
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    Array.prototype.forEach.call(els.tabs, function (tab) {
      tab.addEventListener('click', function () {
        selectTab(tab.getAttribute('data-m-tab'));
      });
    });

    Array.prototype.forEach.call(els.dhikrTabs, function (tab) {
      tab.addEventListener('click', function () {
        state.dhikr = tab.getAttribute('data-d-tab');
        paintAdhkar();
      });
    });

    if (els.prev) {
      els.prev.addEventListener('click', function () {
        goPage(state.page - 1);
      });
    }

    if (els.next) {
      els.next.addEventListener('click', function () {
        goPage(state.page + 1);
      });
    }

    if (els.pageInput) {
      els.pageInput.addEventListener('change', function () {
        goPage(Number(els.pageInput.value));
      });
    }

    if (els.zoomIn) {
      els.zoomIn.addEventListener('click', function () {
        zoomBy(0.5);
      });
    }

    if (els.zoomOut) {
      els.zoomOut.addEventListener('click', function () {
        zoomBy(-0.5);
      });
    }

    if (els.surahSelect) {
      els.surahSelect.addEventListener('change', function () {
        goPage(pageOfSurah(Number(els.surahSelect.value)));
      });
    }

    /* السحب للإقلاع والتقليب */
    if (els.stage) {
      var startX = 0;
      var startY = 0;
      var moved = false;

      els.stage.addEventListener('touchstart', function (event) {
        var touch = event.changedTouches[0];

        startX = touch.clientX;
        startY = touch.clientY;
        moved = false;
      }, { passive: true });

      els.stage.addEventListener('touchmove', function (event) {
        var touch = event.changedTouches[0];

        if (Math.abs(touch.clientX - startX) > 30 && Math.abs(touch.clientX - startX) > Math.abs(touch.clientY - startY)) {
          moved = true;
        }
      }, { passive: true });

      els.stage.addEventListener('touchend', function (event) {
        if (!moved) {
          return;
        }

        var touch = event.changedTouches[0];
        var dx = touch.clientX - startX;

        /* في العربي بنقلب يمين → الصفحة اللي بعدها */
        if (Math.abs(dx) < 40) {
          return;
        }

        if (dx > 0) {
          goPage(state.page - 1);
        } else {
          goPage(state.page + 1);
        }
      }, { passive: true });
    }

    if (els.surah) {
      els.surah.addEventListener('change', function () {
        state.surah = Number(els.surah.value) || 1;
        paintSurah();
      });
    }

    if (els.surahPrev) {
      els.surahPrev.addEventListener('click', function () {
        if (state.surah > 1) {
          state.surah -= 1;
          paintSurah();
        }
      });
    }

    if (els.surahNext) {
      els.surahNext.addEventListener('click', function () {
        if (state.quran && state.surah < state.quran.surahs.length) {
          state.surah += 1;
          paintSurah();
        }
      });
    }

    if (els.search) {
      els.search.addEventListener('input', search);
    }

    if (els.results) {
      els.results.addEventListener('click', function (event) {
        var hit = event.target.closest('[data-goto]');

        if (!hit) {
          return;
        }

        var parts = hit.getAttribute('data-goto').split(':');

        state.surah = Number(parts[0]);
        state.target = Number(parts[1]);
        selectTab('read');
      });
    }

    document.addEventListener('click', function (event) {
      if (event.target.closest('[data-soon]')) {
        UI.toast(I.t('common.soon'));
      }
    });
  }

  /* ---------- التشغيل ---------- */
  I.onChange(function () {
    paintSurahOptions();

    if (state.tab === 'read') {
      paintSurah();
    }

    if (state.tab === 'adhkar') {
      paintAdhkar();
    }

    if (els.search && els.search.value) {
      search();
    }
  });

  I.boot();
  wire();

  state.surah = readNum(SURAH_KEY, 1);
  state.page = Math.max(1, Math.min(MUSHAF_PAGES, readNum(PAGE_KEY, pageOfSurah(1))));

  Promise.all([loadQuran(), loadPages()]).then(function () {
    paintSurahOptions();
    selectTab(hashTab());
    search();
  }).catch(function () {
    if (els.ayahs) {
      els.ayahs.appendChild(UI.el('p', 'search-empty', I.t('v3.mushaf.loadFail')));
    }
  });

  loadAdhkar().catch(function () {
    if (els.dhikrList) {
      els.dhikrList.appendChild(UI.el('p', 'search-empty', I.t('v3.mushaf.loadFail')));
    }
  });

  window.WirdPage = {
    refresh: function () {
      selectTab(hashTab());
    }
  };
}());
