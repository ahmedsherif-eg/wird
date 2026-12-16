/* ============================================================
   وِرد — سكربت شاشة الدخول
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   تبويبين: دخول وحساب جديد. الإيميل والباسورد بيتكلموا مع
   فايربيز من خلال الصفحة الأم (window.parent.WirdApp) — لأن
   الاتصال كله في مكان واحد. أي خطأ من فايربيز بيتحوّل لرسالة
   عربي/إنجليزي مفهومة تحت الفورم.
   ============================================================ */

(function () {
  'use strict';

  var I = window.WirdI18n;
  var UI = window.WirdUI;

  var els = {
    tabs: document.querySelectorAll('[data-auth-tab]'),
    title: document.querySelector('[data-auth-title]'),
    sub: document.querySelector('[data-auth-sub]'),
    form: document.querySelector('[data-auth-form]'),
    nameWrap: document.querySelector('[data-auth-name]'),
    name: document.querySelector('[data-auth-input-name]'),
    email: document.querySelector('[data-auth-input-email]'),
    password: document.querySelector('[data-auth-input-password]'),
    submit: document.querySelector('[data-auth-submit]'),
    error: document.querySelector('[data-auth-error]'),
    google: document.querySelector('[data-auth-google]'),
    forgot: document.querySelector('[data-auth-forgot]'),
    roleNote: document.querySelector('[data-auth-role-note]')
  };

  var state = { mode: 'in', busy: false };

  /* ---------- الصفحة الأم / the shell ---------- */
  function app() {
    try {
      return window.parent && window.parent.WirdApp ? window.parent.WirdApp : null;
    } catch (e) {
      return null;
    }
  }

  function role() {
    var cloud = app();

    return cloud ? cloud.role : '';
  }

  /* ---------- رسالة الخطأ ---------- */
  function errorFor(code) {
    var key = 'v3.auth.errors.' + String(code || '').replace('auth/', '').replace(/-([a-z])/g, function (m, c) {
      return c.toUpperCase();
    });

    var text = I.t(key);

    return text === key ? I.t('v3.auth.errors.unknown') : text;
  }

  function showError(text) {
    els.error.textContent = text || '';
    els.error.hidden = !text;
  }

  function setBusy(busy) {
    state.busy = busy;
    els.submit.disabled = busy;
    els.submit.textContent = busy ? I.t('v3.auth.working') : I.t(state.mode === 'in' ? 'v3.auth.submitIn' : 'v3.auth.submitUp');
  }

  /* ---------- الرسم ---------- */
  function render() {
    var up = state.mode === 'up';

    Array.prototype.forEach.call(els.tabs, function (tab) {
      var on = tab.getAttribute('data-auth-tab') === state.mode;

      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    els.title.textContent = I.t(up ? 'v3.auth.titleUp' : 'v3.auth.titleIn');
    els.sub.textContent = I.t(up ? 'v3.auth.subUp' : 'v3.auth.subIn');
    els.nameWrap.hidden = !up;

    /* «نسيت الباسورد؟» ملهاش لازمة في إنشاء حساب جديد */
    if (els.forgot) {
      els.forgot.hidden = up;
    }

    /* السطر التوضيحي للطالب بس */
    if (els.roleNote) {
      els.roleNote.hidden = !up;
    }
    els.password.setAttribute('autocomplete', up ? 'new-password' : 'current-password');
    els.submit.textContent = I.t(up ? 'v3.auth.submitUp' : 'v3.auth.submitIn');
  }

  /* ---------- الدخول والتسجيل ---------- */
  function submit() {
    var cloud = app();
    var email = els.email.value.trim();
    var password = els.password.value;
    var name = els.name.value.trim();

    if (state.busy) {
      return;
    }

    showError('');

    if (!email) {
      showError(I.t('v3.auth.needEmail'));
      els.email.focus();
      return;
    }

    if (!password || password.length < 6) {
      showError(I.t('v3.auth.needPassword'));
      els.password.focus();
      return;
    }

    if (state.mode === 'up' && !name) {
      showError(I.t('v3.auth.needName'));
      els.name.focus();
      return;
    }

    if (!cloud) {
      showError(I.t('v3.auth.errors.network'));
      return;
    }

    setBusy(true);

    var task = state.mode === 'up' ? cloud.signUp(email, password, name) : cloud.signIn(email, password);

    task.then(function (result) {
      setBusy(false);

      if (!result || !result.ok) {
        showError(errorFor(result && result.code));
        return;
      }

      els.password.value = '';
      UI.toast(I.t('v3.auth.working'));
    });
  }

  function google() {
    var cloud = app();

    showError('');

    if (!cloud) {
      showError(I.t('v3.auth.errors.network'));
      return;
    }

    cloud.signInWithGoogle().then(function (result) {
      if (!result || !result.ok) {
        showError(errorFor(result && result.code));
      }
    });
  }

  function forgot() {
    var cloud = app();
    var email = els.email.value.trim();

    showError('');

    if (!email) {
      showError(I.t('v3.auth.needEmail'));
      els.email.focus();
      return;
    }

    if (!cloud) {
      showError(I.t('v3.auth.errors.network'));
      return;
    }

    cloud.resetPassword(email).then(function (result) {
      if (result && result.ok) {
        UI.toast(I.t('v3.auth.resetSent'));
        return;
      }

      showError(errorFor(result && result.code));
    });
  }

  /* ---------- الأحداث ---------- */
  function wire() {
    Array.prototype.forEach.call(els.tabs, function (tab) {
      tab.addEventListener('click', function () {
        state.mode = tab.getAttribute('data-auth-tab');
        showError('');
        render();
      });
    });

    els.form.addEventListener('submit', function (event) {
      event.preventDefault();
      submit();
    });

    els.google.addEventListener('click', google);
    els.forgot.addEventListener('click', forgot);
  }

  /* ---------- التشغيل ---------- */
  I.onChange(render);
  I.boot();
  render();
  wire();

  window.WirdPage = { refresh: render };
}());
