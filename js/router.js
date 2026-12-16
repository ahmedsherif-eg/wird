/* ============================================================
   وِرد — الراوتر
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   الموقع كله صفحة واحدة، والتنقل بين الصفحات بالهاش:
   #/student مثلًا. الملف ده بيقرا الهاش، بيظهر الإطار اللي
   عليه الدور، وبيخبّي الباقي. أول مرة الصفحة تظهر بيحط
   محتواها جوه الإطار، وبعد كده بينادي refresh عشان تقرا
   البيانات الجديدة لو حد عدّل حاجة في صفحة تانية.
   ============================================================ */

(function () {
  'use strict';
  var frames = Array.prototype.slice.call(document.querySelectorAll('iframe.wv'));
  function show(name) {
    var found = false;
    frames.forEach(function (f) {
      var on = f.getAttribute('data-view') === name;
      if (on) {
        found = true;
        if (!f.getAttribute('src') && !f.dataset.filled) {
          var tpl = document.getElementById('tpl-' + name);
          f.srcdoc = tpl.innerHTML;
          f.dataset.filled = '1';
        }
        f.classList.add('is-active');
        document.title = 'وِرد — ' + tpl_title(name);

        /* الصفحة بتقرأ البيانات من جديد كل مرة تظهر */
        try {
          if (f.contentWindow && f.contentWindow.WirdPage) {
            f.contentWindow.WirdPage.refresh();
          }
        } catch (e) {
          /* لسه بتتحمّل — هي بترسم نفسها لوحدها */
        }
      } else {
        f.classList.remove('is-active');
      }
    });
    if (!found) { show('index'); }
  }
  function tpl_title(name) {
    var t = document.getElementById('tpl-' + name);
    return t ? t.getAttribute('data-title') : '';
  }
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    show(h || 'index');
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('load', route);
  if (document.readyState !== 'loading') { route(); }
})();

