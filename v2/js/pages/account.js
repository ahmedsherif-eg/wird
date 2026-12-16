/* ============================================================
   وِرد — سكربت صفحة الحساب
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   بتوريك مين داخل، إيه دوره، وكود حسابك (اللي بتديه للشيخ
   عشان يربط حسابك بحلقتك). وفيه زرار الخروج من الحساب.
   البيانات نفسها جاية من WirdStore زي أي صفحة تانية.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var Store = window.WirdStore;
  var UI = window.WirdUI;

  var els = {
    initial: document.querySelector('[data-acc-initial]'),
    name: document.querySelector('[data-acc-name]'),
    email: document.querySelector('[data-acc-email]'),
    role: document.querySelector('[data-acc-role]'),
    state: document.querySelector('[data-acc-state]'),
    codeCard: document.querySelector('[data-acc-code-card]'),
    code: document.querySelector('[data-acc-code]'),
    copy: document.querySelector('[data-acc-copy]'),
    linkNote: document.querySelector('[data-acc-link-note]'),
    go: document.querySelector('[data-acc-go]'),
    goLabel: document.querySelector('[data-acc-go-label]'),
    signOut: document.querySelector('[data-acc-signout]'),
    signIn: document.querySelector('[data-acc-signin]')
  };

  function app() {
    try {
      return window.parent && window.parent.WirdApp ? window.parent.WirdApp : null;
    } catch (e) {
      return null;
    }
  }

  function data() {
    return window.WIRD_DATA || Store.data;
  }

  function syncState() {
    var cloud = app();

    if (!cloud) {
      return I.t('v3.account.stateOffline');
    }

    if (cloud.status === 'off') {
      return I.t('v3.account.stateOffline');
    }

    if (!cloud.user) {
      return I.t('v3.account.stateSignedOut');
    }

    return I.t('v3.account.stateSynced');
  }

  /* ---------- الرسم ---------- */
  function render() {
    var state = data();
    var role = state.role === 'sheikh' ? 'sheikh' : 'student';
    var me = Store.me();
    var name = me ? I.pick(me.name) : (state.displayName || '—');

    els.initial.textContent = me ? I.pick(me.initial) : I.initialOf(state.displayName || '');
    els.name.textContent = name;
    els.email.textContent = state.email || '—';
    els.email.setAttribute('dir', 'ltr');

    els.role.textContent = I.t(role === 'sheikh' ? 'v3.account.roleSheikh' : 'v3.account.roleStudent');
    els.role.className = 'badge ' + (role === 'sheikh' ? 'badge-solid' : 'badge-good');
    els.state.textContent = syncState();

    els.code.textContent = state.uid || '—';
    els.codeCard.hidden = role === 'sheikh';

    if (role === 'student') {
      els.linkNote.textContent = me && me.userId && me.docId
        ? I.t('v3.account.linked', { name: I.pick(state.sheikh.name) })
        : I.t('v3.account.notLinked');
    } else {
      els.linkNote.textContent = '';
    }

    els.go.setAttribute('href', role === 'sheikh' ? '#/dashboard' : '#/student');
    els.goLabel.textContent = I.t(role === 'sheikh' ? 'v3.account.goDashboard' : 'v3.account.goStudent');
    els.signOut.hidden = !(app() && app().user);
    els.signIn.hidden = !!(app() && app().user);
  }

  /* ---------- النسخ ---------- */
  function copyCode() {
    var value = els.code.textContent;
    var done = function () { UI.toast(I.t('v3.account.codeCopied')); };
    var fail = function () { UI.toast(I.t('v3.account.codeCopyFail')); };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(fail);
      return;
    }

    try {
      var box = document.createElement('textarea');

      box.value = value;
      document.body.appendChild(box);
      box.select();
      document.execCommand('copy');
      document.body.removeChild(box);
      done();
    } catch (e) {
      fail();
    }
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    els.copy.addEventListener('click', copyCode);

    els.signOut.addEventListener('click', function () {
      var cloud = app();

      if (!cloud || !window.confirm(I.t('v3.account.signOutConfirm'))) {
        return;
      }

      cloud.signOut().then(function () {
        UI.toast(I.t('v3.account.signOutDone'));
      });
    });

    document.addEventListener('click', function (event) {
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
