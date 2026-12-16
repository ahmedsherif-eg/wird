/* ============================================================
   وِرد — طبقة فايربيز (اختيارية)
   Wird — optional Firebase layer
   ------------------------------------------------------------
   التطبيق بيخزّن كل بياناته في localStorage تحت المفتاح
   wird.data.v2. الملف ده بيعمل نسخة من نفس البيانات على
   Firestore تحت حساب المستخدم: أي تغيير في أي صفحة بيطلع
   للسحابة، وأي تغيير جاي من السحابة بينزل في الصفحات.

   لو فايربيز مش متظبّطة، أو النت واقف، أو المستخدم مش داخل
   بحساب: الملف بيسكت خالص والتطبيق بيكمل على localStorage
   زي ما هو بالظبط. مفيش أي حاجة بتتكسر.

   التركيب (خطوتين):
   ١) املأ CONFIG تحت من Firebase console → Project settings.
   ٢) السطر ده محطوط في index.html خلاص — مش محتاج تعمله حاجة.
      <script type="module" src="js/firebase.js"><\/script>
   ============================================================ */

/* ---------- ١. الإعدادات / config ---------- */
const CONFIG = {
  apiKey: 'PASTE_API_KEY',
  authDomain: 'PASTE_PROJECT_ID.firebaseapp.com',
  projectId: 'PASTE_PROJECT_ID',
  appId: 'PASTE_APP_ID'
};

/* ---------- ٢. ثوابت / constants ---------- */
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
const KEY = 'wird.data.v2';      /* نفس مفتاح التخزين اللي التطبيق بيستخدمه */
const VERSION = 2;
const PUSH_DELAY = 700;          /* تجميع التغييرات قبل الرفع (ms) */

const configured = Object.keys(CONFIG).every(function (k) {
  return typeof CONFIG[k] === 'string' && CONFIG[k] && CONFIG[k].indexOf('PASTE_') !== 0;
});

const state = { status: configured ? 'starting' : 'off', user: null, error: null };
const watchers = [];

let db = null;
let auth = null;
let authMod = null;
let dbMod = null;
let docRef = null;
let unsubscribe = null;
let pushTimer = null;
let pendingRaw = null;

/* ---------- ٣. أدوات صغيرة / helpers ---------- */
function log(message) {
  try { console.info('[wird/firebase] ' + message); } catch (e) {}
}

function readLocal() {
  try { return localStorage.getItem(KEY); } catch (e) { return null; }
}

function writeLocal(raw) {
  try { localStorage.setItem(KEY, raw); } catch (e) {}
}

function parse(raw) {
  try { return JSON.parse(raw); } catch (e) { return null; }
}

function notify() {
  watchers.forEach(function (fn) {
    try { fn(state); } catch (e) {}
  });
}

/* الصفحات مفتوحة في iframes — بنقولها تقرا من التخزين تاني */
function refreshFrames() {
  const frames = document.querySelectorAll('iframe.wv');
  Array.prototype.forEach.call(frames, function (frame) {
    try {
      const win = frame.contentWindow;
      if (win && win.WirdStore && win.WirdStore.reload) win.WirdStore.reload();
    } catch (e) {
      /* الصفحة لسه بتتحمّل */
    }
  });
}

/* ---------- ٤. الرفع للسحابة / push ---------- */
function schedule(raw) {
  pendingRaw = raw;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(flush, PUSH_DELAY);
}

function flush() {
  clearTimeout(pushTimer);
  pushTimer = null;

  const raw = pendingRaw;
  pendingRaw = null;

  if (!raw || !docRef || !dbMod || !state.user) return;

  const data = parse(raw);
  if (!data) return;

  dbMod.setDoc(docRef, {
    data: data,
    version: VERSION,
    updatedAt: dbMod.serverTimestamp()
  }).catch(function (err) {
    state.status = 'error';
    state.error = (err && err.code) || String(err);
    log('push failed: ' + state.error);
    notify();
  });
}

/* ---------- ٥. التنزيل من السحابة / pull ---------- */
function attach(user) {
  docRef = dbMod.doc(db, 'users', user.uid, 'app', 'state');

  unsubscribe = dbMod.onSnapshot(docRef, function (snap) {
    /* الكتابة بتاعتنا لسه طايرة — مش هنرجع نكتبها على نفسها */
    if (snap.metadata.hasPendingWrites) return;

    if (!snap.exists()) {
      /* أول مرة الحساب ده يدخل: بنرفع اللي عنده */
      const raw = readLocal();
      if (raw) schedule(raw);
      state.status = 'synced';
      notify();
      return;
    }

    const remote = snap.data() || {};
    const remoteRaw = JSON.stringify(remote.data || {});

    if (remoteRaw === readLocal()) {
      state.status = 'synced';
      notify();
      return;
    }

    writeLocal(remoteRaw);
    refreshFrames();
    state.status = 'synced';
    state.error = null;
    notify();
  }, function (err) {
    state.status = 'error';
    state.error = (err && err.code) || String(err);
    log('listener failed: ' + state.error);
    notify();
  });
}

function detach() {
  if (unsubscribe) { unsubscribe(); unsubscribe = null; }
  docRef = null;
}

/* ---------- ٦. الواجهة العامة / public API ---------- */
const api = {
  ready: false,
  configured: configured,
  get status() { return state.status; },
  get user() { return state.user; },
  get error() { return state.error; },
  onChange: function (fn) {
    watchers.push(fn);
    try { fn(state); } catch (e) {}
  },
  pushNow: flush,
  signIn: null,
  signUp: null,
  signInWithGoogle: null,
  resetPassword: null,
  signOut: null
};

/* ============================================================
   الملف ده بيتحمّل في الصفحة الأم بس (اللي فيها الـ iframes).
   لو اتضاف بالغلط جوه الصفحات، بيتجاهل نفسه عشان مايتعملش
   اتصال مكرر بنفس الحساب.
   ============================================================ */
const isShell = window.top === window.self;

if (isShell) window.WirdCloud = api;

/* ---------- ٧. التشغيل / boot ---------- */
async function boot() {
  if (!configured) {
    log('مفيش إعدادات فايربيز — التطبيق شغال على localStorage بس.');
    return;
  }

  try {
    const mods = await Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js'),
      import(SDK + 'firebase-firestore.js')
    ]);

    const appMod = mods[0];
    authMod = mods[1];
    dbMod = mods[2];

    const app = appMod.initializeApp(CONFIG);
    auth = authMod.getAuth(app);
    db = dbMod.getFirestore(app);

    Object.assign(api, {
      ready: true,
      signIn: function (email, password) {
        return authMod.signInWithEmailAndPassword(auth, email, password);
      },
      signUp: function (email, password) {
        return authMod.createUserWithEmailAndPassword(auth, email, password);
      },
      signInWithGoogle: function () {
        return authMod.signInWithPopup(auth, new authMod.GoogleAuthProvider());
      },
      resetPassword: function (email) {
        return authMod.sendPasswordResetEmail(auth, email);
      },
      signOut: function () {
        return authMod.signOut(auth);
      }
    });

    authMod.onAuthStateChanged(auth, function (user) {
      state.user = user ? { uid: user.uid, email: user.email } : null;

      if (user) {
        state.status = 'syncing';
        attach(user);
      } else {
        detach();
        state.status = 'signed-out';
      }

      notify();
    });

    /* أي تغيير في localStorage من أي صفحة → بنرفعه */
    window.addEventListener('storage', function (event) {
      if (event.key === KEY && event.newValue && state.user) schedule(event.newValue);
    });

    log('جاهز — مستني تسجيل الدخول.');
  } catch (err) {
    state.status = 'error';
    state.error = (err && err.code) || String(err);
    log('boot failed: ' + state.error);
    notify();
  }
}

if (isShell) boot();
