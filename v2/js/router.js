/* ============================================================
   وِرد — الراوتر
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   الموقع كله صفحة واحدة، والتنقل بين الصفحات بالهاش:
   #/student مثلًا. الملف ده بيقرا الهاش، بيظهر الإطار اللي
   عليه الدور، وبيخبّي الباقي. أول مرة الصفحة تظهر بيحط
   محتواها جوه الإطار، وبعد كده بينادي refresh عشان تقرا
   البيانات الجديدة لو حد عدّل حاجة في صفحة تانية.

   في النسخة التالتة زاد حاجتين:
   - الصفحات المحمية: مفيش دخول = شاشة الدخول.
   - الأدوار: الطالب بيشوف صفحاته، والشيخ بيشوف اللوحة.
   ============================================================ */

(function () {
  'use strict';

  var frames = [];

  /* الصفحات اللي مفتوحة لأي حد */
  var PUBLIC = { index: true, auth: true };

  /* صفحات الطالب بس */
  var STUDENT_ONLY = { student: true, session: true, tracker: true };

  /* صفحات الشيخ بس */
  var SHEIKH_ONLY = { dashboard: true };

  var lastShown = '';

  /* مسارات بتفتح نفس الصفحة على تاب معيّن */
  var ALIAS = { adhkar: 'mushaf' };

  function template(name) {
    return document.getElementById('tpl-' + name);
  }

  /* الإطار بيتعمل أول مرة الصفحة تظهر بس — مش تسعة إطارات فاضية مع كل تحميل */
  function frameFor(name) {
    var i;

    for (i = 0; i < frames.length; i += 1) {
      if (frames[i].getAttribute('data-view') === name) {
        return frames[i];
      }
    }

    var tpl = template(name);

    if (!tpl) {
      return null;
    }

    var frame = document.createElement('iframe');

    frame.className = 'wv';
    frame.setAttribute('data-view', name);
    frame.srcdoc = tpl.innerHTML;
    frame.dataset.filled = '1';

    document.body.insertBefore(frame, document.body.firstChild);
    frames.push(frame);

    return frame;
  }

  function show(name) {
    var found = false;
    var target = frameFor(name);

    if (target) {
      found = true;
    }

    frames.forEach(function (frame) {
      var on = frame === target;

      if (on) {
        frame.classList.add('is-active');
        document.title = 'وِرد — ' + titleOf(name);
        lastShown = name;

        /* الصفحة بتقرأ البيانات من جديد كل مرة تظهر */
        try {
          if (frame.contentWindow && frame.contentWindow.WirdPage) {
            frame.contentWindow.WirdPage.refresh();
          }
        } catch (e) {
          /* لسه بتتحمّل — هي بترسم نفسها لوحدها */
        }
      } else {
        frame.classList.remove('is-active');
      }
    });

    if (!found) {
      show('index');
    }
  }

  function titleOf(name) {
    var tpl = template(name);

    return tpl ? tpl.getAttribute('data-title') : '';
  }

  /* ---------- بوابة الدخول والأدوار / the gate ---------- */
  function cloud() {
    return window.WirdApp || null;
  }

  function decide(name) {
    var app = cloud();

    /* فايربيز مش متظبّط (فتح بالدبل كليك مثلًا) → الموقع شغال زي زمان */
    if (!app || app.status === 'off') {
      return name;
    }

    if (!app.user) {
      return PUBLIC[name] ? name : 'auth';
    }

    var role = app.role === 'sheikh' ? 'sheikh' : 'student';

    if (name === 'auth') {
      return role === 'sheikh' ? 'dashboard' : 'student';
    }

    if (role === 'sheikh' && STUDENT_ONLY[name]) {
      return 'dashboard';
    }

    if (role !== 'sheikh' && SHEIKH_ONLY[name]) {
      return 'student';
    }

    return name;
  }

  function route() {
    var hash = (location.hash || '').replace(/^#\/?/, '');
    var name = ALIAS[hash] || hash || 'index';

    if (!template(name)) {
      name = 'index';
    }

    var app = cloud();

    /* فايربيز بيتحمّل عند الطلب: أي صفحة غير التعريفية بتحتاجه */
    if (!app && window.WirdBoot && name !== 'index') {
      window.WirdBoot.load().then(function () { route(); });

      return;
    }

    if (app && typeof app.whenReady === 'function') {
      app.whenReady().then(function () {
        var target = decide(name);

        if (target !== name) {
          try {
            history.replaceState(null, '', '#/' + target);
          } catch (e) {
            location.hash = '#/' + target;
          }
        }

        show(target);
      });

      return;
    }

    show(name);
  }

  /* الصفحة الأم بتنادي دي لما حالة الدخول تتغيّر */
  function refresh() {
    route();
  }

  window.WirdRouter = { show: show, route: route, refresh: refresh };

  window.addEventListener('hashchange', route);
  window.addEventListener('load', route);

  /* أول نداء بيحصل قبل ما موديول فايربيز يشتغل — بنستنى load */
  if (document.readyState !== 'loading' && window.WirdApp) {
    route();
  }
}());
