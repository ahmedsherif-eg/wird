/* ============================================================
   وِرد — طبقة فايربيز
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   الملف ده هو الحلقة الوحيدة بين الموقع وفايربيز:
   - تسجيل الدخول والخروج (إيميل + باسورد، وجوجل).
   - قراءة بيانات المستخدم من Firestore حسب دوره.
   - كتابة أي تعديل جاي من الصفحات (حضور، حالة تسميع، ورد، درس...).
   - بناء الحالة اللي الصفحات بتقراها ويسيبها في localStorage كاش.

   الصفحات نفسها مش عارفة فايربيز خالص: هي بتكلّم WirdStore،
   وWirdStore بيبعت التعديل هنا. عشان كده أي صفحة اتكتبت زمان
   شغالة زي ما هي.

   لو الإعدادات فاضية أو النت واقف: الموقع بيكمل على الكاش
   (localStorage) ومفيش أي رسالة بتقف قدام المستخدم.
   ============================================================ */

/* ---------- ١. الإعدادات / config ---------- */
const CONFIG = {
  apiKey: 'AIzaSyBze5nT645L5aA6eNZD8S2Fb5Izaf2gZfs',
  authDomain: 'wird-ee399.firebaseapp.com',
  projectId: 'wird-ee399',
  storageBucket: 'wird-ee399.firebasestorage.app',
  messagingSenderId: '160485199942',
  appId: '1:160485199942:web:d23d025a0afd5a2211fa47'
};

/* ---------- ٢. ثوابت / constants ---------- */
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
const CACHE_KEY = 'wird.data.v3';
const LANG_KEY = 'wird.lang.v1';
const ROLE_SHEIKH = 'sheikh';

const configured = Object.keys(CONFIG).every(function (key) {
  return typeof CONFIG[key] === 'string' && CONFIG[key] && CONFIG[key].indexOf('PASTE_') !== 0;
});

/* ---------- ٣. الحالة / state ---------- */
const state = {
  status: configured ? 'starting' : 'off',
  user: null,
  profile: null,
  role: 'student',
  error: null,
  ready: false
};

const snaps = {
  students: [],
  lessons: [],
  sessions: [],
  wirds: [],
  recitations: [],
  attendance: [],
  prefs: {},
  offers: [],
  notifications: []
};

const watchers = [];
const queued = [];

let app = null;
let auth = null;
let db = null;
let M = null;               /* الموديولات / the SDK modules */
let unsubs = [];
let profileUnsub = null;
let prefsUnsub = null;
let resolveReady = null;
const readyPromise = new Promise(function (resolve) {
  resolveReady = resolve;
});

/* ---------- ٤. أدوات صغيرة / helpers ---------- */
function log(message) {
  try { console.info('[wird/firebase] ' + message); } catch (e) { /* متجاهل */ }
}

function lang() {
  try {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar';
  } catch (e) {
    return 'ar';
  }
}

function cache(raw) {
  try {
    localStorage.setItem(CACHE_KEY, raw);
  } catch (e) {
    /* التخزين مقفول — بنكمل من غير كاش */
  }
}

function notify() {
  watchers.forEach(function (fn) {
    try { fn(state); } catch (e) { /* متجاهل */ }
  });
}

/* كل الصفحات المفتوحة جوه الإطارات بتقرا الكاش من جديد */
function refreshFrames() {
  const frames = document.querySelectorAll('iframe.wv');

  Array.prototype.forEach.call(frames, function (frame) {
    try {
      const win = frame.contentWindow;

      if (win && win.WirdStore && win.WirdStore.reload) {
        win.WirdStore.reload();
      }
    } catch (e) {
      /* الصفحة لسه بتتحمّل */
    }
  });
}

function publish() {
  if (!window.WirdModel) {
    return;
  }

  const own = state.role === 'student' ? (snaps.students[0] || null) : null;
  const data = window.WirdModel.build({
    role: state.role,
    profile: Object.assign({ uid: state.user ? state.user.uid : '' }, state.profile || {}),
    student: own,
    students: snaps.students,
    lessons: snaps.lessons,
    sessions: snaps.sessions,
    wirds: snaps.wirds,
    recitations: snaps.recitations,
    attendance: snaps.attendance,
    offers: snaps.offers,
    prefs: snaps.prefs
  });

  cache(JSON.stringify(data));
  refreshFrames();
  notify();
}

/* ---------- ٥. تحويل مستند فايربيز لكائن عادي / plain doc ---------- */
function plain(doc) {
  const data = doc.data() || {};
  const out = { id: doc.id };

  Object.keys(data).forEach(function (key) {
    const value = data[key];

    if (value && typeof value === 'object' && typeof value.toDate === 'function') {
      out[key] = value.toDate().toISOString();
    } else {
      out[key] = value;
    }
  });

  return out;
}

/* ---------- ٦. الملف الشخصي / the profile ---------- */
async function ensureProfile(user) {
  const ref = M.doc(db, 'users', user.uid);
  const snap = await M.getDoc(ref);

  if (snap.exists()) {
    return snap.data();
  }

  const data = {
    email: user.email || '',
    displayName: (user.displayName || String(user.email || '').split('@')[0] || '—').slice(0, 60),
    role: 'student',
    lang: lang(),
    createdAt: M.serverTimestamp(),
    updatedAt: M.serverTimestamp()
  };

  await M.setDoc(ref, data);
  log('اتعمل ملف شخصي جديد');

  return Object.assign({}, data, { createdAt: new Date().toISOString() });
}

async function ensurePrefs(uid) {
  const ref = M.doc(db, 'users', uid, 'app', 'prefs');
  const snap = await M.getDoc(ref);

  if (snap.exists()) {
    return;
  }

  await M.setDoc(ref, {
    savedLessons: [],
    reviewMarks: {},
    notes: { session: '', lessons: {} },
    updatedAt: M.serverTimestamp()
  });
}

/* ---------- ٧. الاشتراك في البيانات / live listeners ---------- */
function where(name, field, value) {
  return M.query(M.collection(db, name), M.where(field, '==', value));
}

function watchList(name, ref) {
  const stop = M.onSnapshot(ref, function (snap) {
    snaps[name] = snap.docs.map(plain);
    publish();
  }, function (err) {
    state.error = (err && err.code) || String(err);
    log('listener ' + name + ': ' + state.error);
    notify();
  });

  unsubs.push(stop);
}

function attach(user, role) {
  detach();

  const uid = user.uid;
  const lessons = M.collection(db, 'lessons');

  if (role === ROLE_SHEIKH) {
    watchList('students', where('students', 'sheikhId', uid));
    watchList('wirds', where('wirds', 'sheikhId', uid));
    watchList('recitations', where('recitations', 'sheikhId', uid));
    watchList('attendance', where('attendance', 'sheikhId', uid));
    watchList('sessions', where('sessions', 'sheikhId', uid));
  } else {
    watchList('students', where('students', 'userId', uid));
    watchList('wirds', where('wirds', 'studentUserId', uid));
    watchList('recitations', where('recitations', 'studentUserId', uid));
    watchList('attendance', where('attendance', 'studentUserId', uid));
    watchList('sessions', M.collection(db, 'sessions'));
  }

  watchList('lessons', lessons);
  watchList('offers', M.collection(db, 'offers'));
  watchList('notifications', where('notifications', 'userId', uid));

  prefsUnsub = M.onSnapshot(M.doc(db, 'users', uid, 'app', 'prefs'), function (snap) {
    snaps.prefs = snap.exists() ? snap.data() : {};
    publish();
  }, function (err) {
    log('listener prefs: ' + ((err && err.code) || String(err)));
  });
}

function detach() {
  unsubs.forEach(function (stop) {
    try { stop(); } catch (e) { /* متجاهل */ }
  });

  unsubs = [];

  if (prefsUnsub) {
    try { prefsUnsub(); } catch (e) { /* متجاهل */ }
    prefsUnsub = null;
  }

  if (profileUnsub) {
    try { profileUnsub(); } catch (e) { /* متجاهل */ }
    profileUnsub = null;
  }
}

/* ---------- ٨. دخول وخروج / auth ---------- */
async function handleUser(user) {
  state.user = user ? { uid: user.uid, email: user.email || '', displayName: user.displayName || '' } : null;

  if (!user) {
    detach();
    state.profile = null;
    state.role = 'student';
    state.status = 'signed-out';
    notify();

    if (window.WirdRouter) {
      window.WirdRouter.refresh();
    }

    return;
  }

  state.status = 'syncing';

  try {
    const profile = await ensureProfile(user);

    state.profile = profile;
    state.role = profile.role === ROLE_SHEIKH ? ROLE_SHEIKH : 'student';

    await ensurePrefs(user.uid);
    attach(user, state.role);

    state.status = 'synced';
    state.error = null;
    log('داخل كـ ' + state.role);
  } catch (err) {
    state.status = 'error';
    state.error = (err && err.code) || String(err);
    log('handleUser: ' + state.error);
  }

  notify();
  flushQueue();

  if (window.WirdRouter) {
    window.WirdRouter.refresh();
  }
}

function mapAuthError(err) {
  return (err && err.code) || 'auth/unknown';
}

const api = {
  get configured() { return configured; },
  get status() { return state.status; },
  get role() { return state.role; },
  get user() { return state.user; },
  get profile() { return state.profile; },
  get error() { return state.error; },
  ready: readyPromise,

  onChange: function (fn) {
    watchers.push(fn);
    try { fn(state); } catch (e) { /* متجاهل */ }
  },

  whenReady: function () {
    return readyPromise;
  },

  /* ---------- طلب حصة تجريبية (بيوصل السيرفر من غير حساب) ---------- */
  async bookTrial(payload) {
    if (!db) {
      throw new Error('offline');
    }

    const ref = M.doc(M.collection(db, 'bookings'));

    await M.setDoc(ref, {
      name: String(payload.name || '').trim().slice(0, 80),
      phone: String(payload.phone || '').trim().slice(0, 20),
      level: String(payload.level || '').slice(0, 10),
      note: String(payload.note || '').trim().slice(0, 500),
      status: 'new',
      source: 'landing',
      createdAt: M.serverTimestamp()
    });

    return true;
  },

  /* ---------- الحساب ---------- */
  async signIn(email, password) {
    try {
      await M.signInWithEmailAndPassword(auth, email, password);
      return { ok: true };
    } catch (err) {
      return { ok: false, code: mapAuthError(err) };
    }
  },

  async signUp(email, password, name) {
    try {
      const cred = await M.createUserWithEmailAndPassword(auth, email, password);

      if (name && cred.user) {
        await M.updateProfile(cred.user, { displayName: String(name).trim().slice(0, 60) });
        state.user = { uid: cred.user.uid, email: cred.user.email || '', displayName: String(name).trim() };
      }

      return { ok: true };
    } catch (err) {
      return { ok: false, code: mapAuthError(err) };
    }
  },

  async signInWithGoogle() {
    try {
      await M.signInWithPopup(auth, new M.GoogleAuthProvider());
      return { ok: true };
    } catch (err) {
      return { ok: false, code: mapAuthError(err) };
    }
  },

  async resetPassword(email) {
    try {
      await M.sendPasswordResetEmail(auth, email);
      return { ok: true };
    } catch (err) {
      return { ok: false, code: mapAuthError(err) };
    }
  },

  async signOut() {
    try {
      await M.signOut(auth);
      return { ok: true };
    } catch (err) {
      return { ok: false, code: mapAuthError(err) };
    }
  },

  /* ---------- التعديلات / writes ---------- */
  op: function (op) {
    if (!op) {
      return;
    }

    /* الصفحات جوه إطارات، وكائناتها من عالم تاني — بنعمل نسخة
       نضيفة هنا عشان Firestore يقبلها. */
    try {
      op = JSON.parse(JSON.stringify(op));
    } catch (e) {
      return;
    }

    if (!state.user || state.status === 'signed-out' || !db) {
      queued.push(op);
      return;
    }

    apply(op).catch(function (err) {
      state.error = (err && err.code) || String(err);
      log('op ' + op.type + ' فشل: ' + state.error + ' — ' + ((err && err.message) || ''));
      notify();
    });
  },

  reloadFromServer: function () {
    publish();
  }
};

function flushQueue() {
  if (!state.user) {
    return;
  }

  while (queued.length) {
    const op = queued.shift();

    apply(op).catch(function (err) {
      log('queued op ' + op.type + ' فشل: ' + ((err && err.code) || String(err)));
    });
  }
}

/* ---------- ٩. تنفيذ التعديل على Firestore / apply one op ---------- */
function ownStudentId() {
  const own = snaps.students[0];

  return own ? own.id : '';
}

function resolveId(id) {
  if (id === 'me') {
    return ownStudentId();
  }

  return id;
}

function studentDoc(id) {
  let found = null;

  snaps.students.forEach(function (item) {
    if (item.id === id) {
      found = item;
    }
  });

  return found;
}

/* ---------- إشعارات / notifications ---------- */
async function sendNotification(userId, kind, title, body) {
  if (!userId || !state.user) {
    return;
  }

  var id = 'n' + Date.now() + Math.floor(Math.random() * 1000);

  await M.setDoc(M.doc(db, 'notifications', id), {
    userId: userId,
    sheikhId: state.user.uid,
    kind: kind,
    title: title,
    body: body,
    read: false,
    createdAt: M.serverTimestamp()
  });
}

function studentsOfSheikh() {
  return snaps.students.filter(function (item) {
    return item.userId;
  });
}

async function savePrefs(patch) {
  const ref = M.doc(db, 'users', state.user.uid, 'app', 'prefs');

  await M.setDoc(ref, Object.assign({ updatedAt: M.serverTimestamp() }, patch), { merge: true });
}

async function apply(op) {
  const uid = state.user.uid;
  const today = window.WirdModel.dateKey();
  const now = new Date().toISOString();

  if (op.type === 'resync') {
    publish();
    return;
  }

  if (op.type === 'setNote') {
    await savePrefs({ notes: Object.assign({}, snaps.prefs.notes || {}, { session: op.value }) });
    return;
  }

  if (op.type === 'setLessonNote') {
    const notes = Object.assign({ lessons: {} }, snaps.prefs.notes || {});

    notes.lessons = Object.assign({}, notes.lessons || {}, { [op.id]: op.value });
    await savePrefs({ notes: notes });
    return;
  }

  if (op.type === 'toggleSavedLesson') {
    const list = (snaps.prefs.savedLessons || []).slice();
    const at = list.indexOf(op.id);

    if (op.saved && at === -1) {
      list.push(op.id);
    }

    if (!op.saved && at !== -1) {
      list.splice(at, 1);
    }

    await savePrefs({ savedLessons: list });
    return;
  }

  if (op.type === 'setReviewMark') {
    const marks = Object.assign({}, snaps.prefs.reviewMarks || {});

    marks[op.id] = op.mark;
    await savePrefs({ reviewMarks: marks });
    return;
  }

  if (op.type === 'stepWird') {
    const studentId = ownStudentId();

    if (!studentId) {
      return;
    }

    const ref = M.doc(db, 'wirds', 'w_' + studentId + '_' + today);

    await M.setDoc(ref, {
      studentId: studentId,
      studentUserId: uid,
      sheikhId: (studentDoc(studentId) || {}).sheikhId || '',
      surah: op.surah,
      from: op.from,
      to: op.to,
      done: op.done,
      date: today,
      updatedAt: M.serverTimestamp()
    }, { merge: true });
    return;
  }

  if (op.type === 'setPresent') {
    const id = resolveId(op.id);

    if (state.role !== ROLE_SHEIKH) {
      /* القواعد بتسمح للشيخ بس يكتب الحضور، فالطالب بيسجّل
         إنه موجود في ملفه الشخصي، والشيخ هو اللي بيعتمد الحضور. */
      await savePrefs({ checkin: { date: today, present: !!op.present } });
      return;
    }

    const student = studentDoc(id) || {};

    if (student.userId) {
      await sendNotification(student.userId, 'attendance', {
        ar: 'اتسجّل حضورك النهاردة',
        en: 'Your attendance is marked for today'
      }, {
        ar: op.present ? 'الشيخ سجّل إنك حاضر.' : 'الشيخ سجّل إنك غايب النهاردة.',
        en: op.present ? 'Your sheikh marked you present.' : 'Your sheikh marked you absent today.'
      }).catch(function () { /* الإشعار مش أهم من الحضور */ });
    }

    await M.setDoc(M.doc(db, 'attendance', 'att_' + id + '_' + today), {
      studentId: id,
      studentUserId: student.userId || '',
      sheikhId: uid,
      sessionId: '',
      present: !!op.present,
      at: now
    }, { merge: true });

    await M.setDoc(M.doc(db, 'students', id), {
      present: !!op.present,
      updatedAt: M.serverTimestamp()
    }, { merge: true });
    return;
  }

  if (op.type === 'setStatus') {
    const id = resolveId(op.id);
    const student = studentDoc(id) || {};
    const wird = student.wird || {};

    await M.setDoc(M.doc(db, 'students', id), {
      status: op.status,
      last: { ar: 'النهاردة', en: 'Today' },
      updatedAt: M.serverTimestamp()
    }, { merge: true });

    if (student.userId) {
      await sendNotification(student.userId, 'status', {
        ar: 'حالة التسميع اتحدّثت',
        en: 'Your recitation status was updated'
      }, {
        ar: 'الشيخ سجّل حالتك: ' + op.status,
        en: 'Your sheikh recorded your status: ' + op.status
      }).catch(function () { /* متجاهل */ });
    }

    await M.setDoc(M.doc(db, 'recitations', 'rec_' + id + '_' + today), {
      studentId: id,
      studentUserId: student.userId || '',
      sheikhId: uid,
      surah: wird.surah || { ar: 'الفاتحة', en: 'Al-Fatihah' },
      from: Number(wird.from) || 1,
      to: Number(wird.to) || 7,
      kind: 'new',
      status: op.status,
      accuracy: Number(student.accuracy) || 0,
      sessionId: '',
      at: now
    }, { merge: true });
    return;
  }

  if (op.type === 'markClassDone') {
    await M.setDoc(M.doc(db, 'sessions', op.id), { done: true, updatedAt: M.serverTimestamp() }, { merge: true });
    return;
  }

  if (op.type === 'markNotificationsRead') {
    var unread = snaps.notifications.filter(function (item) {
      return item.read !== true;
    });

    await Promise.all(unread.map(function (item) {
      return M.setDoc(M.doc(db, 'notifications', item.id), { read: true }, { merge: true });
    }));
    return;
  }

  if (op.type === 'addOffer') {
    studentsOfSheikh().forEach(function (item) {
      sendNotification(item.userId, 'offer', {
        ar: 'عرض جديد: ' + op.title,
        en: 'New offer: ' + op.title
      }, {
        ar: 'عرض جديد نزل في صفحة الدروس.',
        en: 'A new offer is up in the library.'
      }).catch(function () { /* متجاهل */ });
    });

    await M.setDoc(M.doc(db, 'offers', op.id), {
      sheikhId: uid,
      title: { ar: op.title, en: op.title },
      body: { ar: op.body || '', en: op.body || '' },
      price: Number(op.price) || 0,
      currency: op.currency || 'EGP',
      active: true,
      createdAt: M.serverTimestamp(),
      updatedAt: M.serverTimestamp()
    });
    return;
  }

  if (op.type === 'addLesson') {
    const minutes = Number(op.minutes) || 10;

    studentsOfSheikh().forEach(function (item) {
      sendNotification(item.userId, 'lesson', {
        ar: 'درس جديد: ' + op.title,
        en: 'New lesson: ' + op.title
      }, {
        ar: 'درس جديد اتضاف في المكتبة.',
        en: 'A new lesson was added to the library.'
      }).catch(function () { /* متجاهل */ });
    });
    const tone = ['green', 'dark', 'gold', 'blue'][Math.floor(Math.random() * 4)];

    await M.setDoc(M.doc(db, 'lessons', op.id), {
      track: ['tajweed', 'tafsir', 'hifz'].indexOf(op.track) === -1 ? 'tajweed' : op.track,
      no: 0,
      total: 6,
      title: { ar: op.title, en: op.title },
      desc: op.desc || { ar: 'درس جديد اتضاف من المكتبة.', en: 'A new lesson added from the library.' },
      durationSec: Math.round(minutes * 60),
      views: 0,
      tone: tone,
      mediaUrl: op.mediaUrl || '',
      published: true,
      createdAt: M.serverTimestamp()
    });
    return;
  }

  if (op.type === 'addStudent') {
    const sheikhName = (state.profile && state.profile.displayName) || 'الشيخ';
    const id = op.id;

    await M.setDoc(M.doc(db, 'students', id), {
      sheikhId: uid,
      userId: op.userId || '',
      email: op.email || '',
      name: { ar: op.name, en: op.name },
      initial: { ar: op.name.charAt(0), en: op.name.charAt(0) },
      tone: ['blue', 'mint', 'purple', 'gold'][Math.floor(Math.random() * 4)],
      level: op.level,
      tenure: { ar: 'طالب جديد', en: 'New student' },
      memorised: 0,
      wird: { surah: { ar: 'الفاتحة', en: 'Al-Fatihah' }, from: 1, to: 7, done: 0 },
      last: { ar: '—', en: '—' },
      status: 'support',
      present: false,
      part: 0,
      streak: 0,
      parts: 0,
      accuracy: 0,
      attendance: 0,
      sheikhName: { ar: sheikhName, en: sheikhName },
      createdAt: M.serverTimestamp(),
      updatedAt: M.serverTimestamp()
    });

    await M.setDoc(M.doc(db, 'wirds', 'w_' + id + '_' + today), {
      studentId: id,
      studentUserId: op.userId || '',
      sheikhId: uid,
      surah: { ar: 'الفاتحة', en: 'Al-Fatihah' },
      from: 1,
      to: 7,
      done: 0,
      date: today,
      updatedAt: M.serverTimestamp()
    }, { merge: true });
    return;
  }
}

/* ---------- ١٠. التشغيل / boot ---------- */
async function boot() {
  window.WirdApp = api;

  if (!configured) {
    state.status = 'off';
    state.ready = true;
    resolveReady(state);
    log('مفيش إعدادات فايربيز — التطبيق شغال على الكاش بس.');
    return;
  }

  try {
    const mods = await Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js'),
      import(SDK + 'firebase-firestore.js')
    ]);

    const appMod = mods[0];
    const authMod = mods[1];
    const dbMod = mods[2];

    M = Object.assign({}, authMod, dbMod);

    app = appMod.initializeApp(CONFIG);
    auth = authMod.getAuth(app);
    db = dbMod.initializeFirestore(app, {
      localCache: dbMod.persistentLocalCache({ tabManager: dbMod.persistentMultipleTabManager() })
    });

    authMod.onAuthStateChanged(auth, function (user) {
      handleUser(user).catch(function (err) {
        state.status = 'error';
        state.error = (err && err.code) || String(err);
        log('auth state: ' + state.error);
        notify();
      }).then(function () {
        if (!state.ready) {
          state.ready = true;
          resolveReady(state);
        }
      });
    });

    log('جاهز — مستني تسجيل الدخول.');
  } catch (err) {
    state.status = 'error';
    state.error = (err && err.code) || String(err);
    state.ready = true;
    resolveReady(state);
    log('boot failed: ' + state.error);
  }
}

boot();
