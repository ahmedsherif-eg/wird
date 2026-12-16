/* ============================================================
   وِرد — مخزن البيانات
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   كل بيانات التطبيق (الطلبة، الحضور، حالات التسميع، الورد،
   الدروس، والملاحظات) بتتحفظ في localStorage تحت مفتاح واحد:
   wird.data.v2. أي تغيير بيتكتب على طول، وكل الصفحات المفتوحة
   بتسمعه وبتعيد رسم نفسها، فاللوحة وصفحات الطالب بيوروا نفس
   الأرقام دايمًا.
   الملف ده هو المكان الوحيد اللي بيتكلم مع التخزين. في النسخة
   التالتة بقى في نسختين: نسخة على السيرفر (Firestore) هي الأصل،
   ونسخة هنا في localStorage بتشتغل ككاش عشان التطبيق يفضل شغال
   لو النت قطع. أي تعديل بيتعمل هنا الأول (عشان الشاشة تردّ فورًا)،
   وبعدين بيتبعت للصفحة الأم اللي بتكتبه على فايربيز.
   ============================================================ */

(function (global) {
  'use strict';

  /* ---------- المفتاح والإصدار / key and version ---------- */
  var KEY = 'wird.data.v3';
  var VERSION = 3;

  var listeners = [];
  var memory = null;

  /* ---------- الجسر مع الصفحة الأم / bridge to the shell ----------
     الصفحة الأم هي الوحيدة اللي بتتكلم مع فايربيز. الصفحات اللي
     جوه الإطارات بتبعتلها التعديل، وهي اللي بتكتبه على السيرفر. */
  function cloud() {
    try {
      if (global.parent && global.parent !== global && global.parent.WirdApp) {
        return global.parent.WirdApp;
      }
    } catch (e) {
      /* إطار من أصل تاني — بنكمل محلي */
    }

    return null;
  }

  function send(op) {
    var app = cloud();

    if (app && typeof app.op === 'function') {
      app.op(op);
    }
  }

  /* ---------- أدوات صغيرة / small helpers ---------- */
  function has(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  /* نص بلغتين / a bilingual string */
  function both(ar, en) {
    return { ar: ar, en: en };
  }

  /* ---------- القراءة والكتابة في التخزين / storage ---------- */
  function readRaw() {
    try {
      return global.localStorage.getItem(KEY);
    } catch (e) {
      return memory;
    }
  }

  function writeRaw(value) {
    memory = value;

    try {
      global.localStorage.setItem(KEY, value);
    } catch (e) {
      /* التخزين مقفول (وضع خاص مثلًا) — بنكمل في الذاكرة */
    }
  }

  /* ---------- أسبوع الحضور: آخر ٧ أيام لآخر النهاردة ---------- */
  function weekSeed() {
    var base = [86, 94, 78, 94, 62, 86, 70];
    var today = new Date().getDay();
    var list = [];
    var i;

    for (i = 0; i < 7; i += 1) {
      list.push({
        day: (today - 6 + i + 7) % 7,
        value: base[i]
      });
    }

    return list;
  }

  /* ---------- بيانات أول تشغيل / first run seed ---------- */
  function seed() {
    return {
      version: VERSION,

      /* ---------- الشيخ ---------- */
      sheikh: {
        name: both('الشيخ عبد الرحمن السيد', 'Sheikh Abdelrahman El-Sayed'),
        firstName: both('عبد الرحمن', 'Abdelrahman'),
        initial: both('ع', 'A')
      },

      /* ---------- الحلقة الجاية ---------- */
      liveClass: {
        name: both('حلقة التجويد', 'Tajweed class'),
        startsInHours: 2,
        students: 8,
        classmates: [
          { initial: both('م', 'M'), tone: 'gold' },
          { initial: both('ي', 'Y'), tone: 'blue' },
          { initial: both('س', 'S'), tone: 'purple' }
        ],
        extraClassmates: 5,
        time: { h: 19, m: 30 },
        endTime: { h: 20, m: 10 },
        durationMin: 40,
        zoomCode: '478 196 375',
        level: both('التجويد · المستوى الثاني', 'Tajweed · Level 2')
      },

      /* ---------- الحفظ الجديد والمراجعة ---------- */
      newMemorisation: {
        surah: both('الملك', 'Al-Mulk'),
        from: 1,
        to: 12,
        meta: both('الجزء ٣٠ · النهاردة', 'Juz 30 · today')
      },

      review: {
        surah: both('القلم', 'Al-Qalam'),
        from: 1,
        to: 20,
        pages: 4,
        meta: both('مستحقة النهاردة', 'due today'),
        lastSeen: both('امبارح', 'Yesterday')
      },

      /* ---------- الطلبة (وأنا واحد منهم) ---------- */
      students: [
        {
          id: 'me',
          name: both('أحمد شريف', 'Ahmed Sherif'),
          initial: both('أ', 'A'),
          tone: 'mint',
          level: both('التجويد · المستوى الثاني', 'Tajweed · Level 2'),
          tenure: both('معاك من ٣ شهور', '3 months with you'),
          memorised: 62,
          wird: { surah: both('البقرة', 'Al-Baqarah'), from: 1, to: 20, done: 13 },
          last: both('النهاردة', 'Today'),
          status: 'solid',
          present: true,
          part: 3,
          streak: 12,
          parts: 4,
          accuracy: 92,
          attendance: 18
        },
        {
          id: 's1',
          name: both('يوسف عادل', 'Yousef Adel'),
          initial: both('ي', 'Y'),
          tone: 'blue',
          level: both('التجويد · المستوى ٢', 'Tajweed · Level 2'),
          tenure: both('معاك من ٣ شهور', '3 months with you'),
          memorised: 45,
          wird: { surah: both('الملك', 'Al-Mulk'), from: 1, to: 12, done: 5 },
          last: both('امبارح', 'Yesterday'),
          status: 'solid',
          present: true
        },
        {
          id: 's2',
          name: both('مريم سيد', 'Mariam Sayed'),
          initial: both('م', 'M'),
          tone: 'mint',
          level: both('الحفظ · الجزء ٣', 'Memorisation · Juz 3'),
          tenure: both('معاك من ٥ شهور', '5 months with you'),
          memorised: 68,
          wird: { surah: both('القلم', 'Al-Qalam'), from: 1, to: 20, done: 20 },
          last: both('امبارح', 'Yesterday'),
          status: 'good',
          present: true
        },
        {
          id: 's3',
          name: both('خالد فتحي', 'Khaled Fathy'),
          initial: both('خ', 'Kh'),
          tone: 'purple',
          level: both('التجويد · المستوى ١', 'Tajweed · Level 1'),
          tenure: both('معاك من شهرين', '2 months with you'),
          memorised: 30,
          wird: { surah: both('البقرة', 'Al-Baqarah'), from: 1, to: 8, done: 2 },
          last: both('٣ أيام', '3 days ago'),
          status: 'redo',
          present: false
        },
        {
          id: 's4',
          name: both('آية محمود', 'Aya Mahmoud'),
          initial: both('آ', 'A'),
          tone: 'gold',
          level: both('الحفظ · الجزء ٢٩', 'Memorisation · Juz 29'),
          tenure: both('معاك من ٧ شهور', '7 months with you'),
          memorised: 82,
          wird: { surah: both('عبس', 'Abasa'), from: 1, to: 21, done: 14 },
          last: both('النهاردة', 'Today'),
          status: 'solid',
          present: true
        },
        {
          id: 's5',
          name: both('عمر حسين', 'Omar Hussein'),
          initial: both('ع', 'O'),
          tone: 'blue',
          level: both('التجويد · المستوى ٢', 'Tajweed · Level 2'),
          tenure: both('معاك من ٣ شهور', '3 months with you'),
          memorised: 55,
          wird: { surah: both('الملك', 'Al-Mulk'), from: 8, to: 16, done: 3 },
          last: both('٥ أيام', '5 days ago'),
          status: 'support',
          present: false
        },
        {
          id: 's6',
          name: both('سلمى إبراهيم', 'Salma Ibrahim'),
          initial: both('س', 'S'),
          tone: 'mint',
          level: both('الحفظ · الجزء ٣', 'Memorisation · Juz 3'),
          tenure: both('معاك من ٤ شهور', '4 months with you'),
          memorised: 74,
          wird: { surah: both('النبأ', 'An-Naba'), from: 1, to: 20, done: 11 },
          last: both('امبارح', 'Yesterday'),
          status: 'good',
          present: true
        }
      ],

      /* ---------- حلقات النهاردة ---------- */
      classesToday: [
        {
          id: 'c1',
          time: { h: 19, m: 30 },
          name: both('التجويد · المستوى ٢', 'Tajweed · Level 2'),
          students: 8,
          durationMin: 40,
          done: false
        },
        {
          id: 'c2',
          time: { h: 16, m: 0 },
          name: both('الحفظ · الجزء ٣', 'Memorisation · Juz 3'),
          students: 12,
          durationMin: 40,
          done: true
        },
        {
          id: 'c3',
          time: { h: 21, m: 0 },
          name: both('مراجعة عامة', 'General revision'),
          students: 7,
          durationMin: 30,
          done: true
        }
      ],

      /* ---------- حضور آخر ٧ أيام ---------- */
      attendanceWeek: weekSeed(),

      /* ---------- الدروس المسجلة ---------- */
      lessons: [
        {
          id: 'l4',
          no: 4,
          total: 6,
          track: 'tajweed',
          title: both('أحكام النون الساكنة والتنوين', 'Rules of the silent noon and tanween'),
          duration: 1122,
          views: 124,
          tone: 'green',
          desc: both(
            'الدرس الرابع من سلسلة التجويد: الإظهار والإدغام والقلب، مع أمثلة من جزء عمّ، وتدريب تسميع في آخر الدرس.',
            'Lesson four of the Tajweed series: izhar, idgham and iqlab, with examples from Juz Amma, and a recitation exercise at the end.'
          )
        },
        {
          id: 'l5',
          no: 5,
          total: 6,
          track: 'tajweed',
          title: both('المدود: الطبيعي والفرعي', 'Elongation: natural and secondary'),
          duration: 1230,
          views: 112,
          tone: 'dark',
          desc: both(
            'الفرق بين المد الطبيعي والمد الفرعي، ومقادير المد بالأمثلة، وإزاي تظبط المد في التسميع.',
            'The difference between natural and secondary elongation, how long each is held, and how to keep it steady while reciting.'
          )
        },
        {
          id: 'l6',
          no: 6,
          total: 6,
          track: 'tafsir',
          title: both('تفسير سورة الملك', 'Tafsir of Surah Al-Mulk'),
          duration: 720,
          views: 96,
          tone: 'gold',
          desc: both(
            'معاني سورة الملك آية بآية، وسبب نزولها، وأهم الدروس اللي بناخدها منها.',
            'The meaning of Surah Al-Mulk verse by verse, why it was revealed, and the lessons we take from it.'
          )
        },
        {
          id: 'l0',
          no: 0,
          total: 6,
          track: 'tajweed',
          title: both('طريقة التسميع الصحيحة', 'How to recite for your teacher'),
          duration: 570,
          views: 208,
          tone: 'blue',
          desc: both(
            'درس منفصل بيشرح إزاي تجهّز نفسك للتسميع: الوقفات، النفس، والترتيب اللي الشيخ بيسمعه بيه.',
            'A standalone lesson on preparing to recite: where to pause, how to breathe, and the order your teacher expects.'
          )
        },
        {
          id: 'l1',
          no: 1,
          total: 6,
          track: 'tajweed',
          title: both('مخارج الحروف', 'Points of articulation'),
          duration: 960,
          views: 183,
          tone: 'green',
          desc: both(
            'أول درس في السلسلة: مخارج الحروف من الحلق واللسان والشفتين، مع تدريب عملي على كل مخرج.',
            'The first lesson in the series: articulation points from the throat, tongue and lips, with a practical drill for each one.'
          )
        },
        {
          id: 'l3',
          no: 3,
          total: 6,
          track: 'hifz',
          title: both('خطة حفظ جزء عمّ', 'A plan for memorising Juz Amma'),
          duration: 840,
          views: 141,
          tone: 'dark',
          desc: both(
            'خطة عملية لحفظ جزء عمّ في ٦ شهور: الورد اليومي، المراجعة الأسبوعية، وإزاي تثبّت اللي حفظته.',
            'A practical plan to memorise Juz Amma in six months: the daily portion, weekly revision, and how to hold on to what you have memorised.'
          )
        }
      ],

      /* ---------- متابعة الحفظ ---------- */
      tracker: {
        memorisedValue: both('٤ أجزاء · ١٩ سورة', '4 juz · 19 surahs'),
        lastLine: both('الأخير: الملك ١–١٢ · دقة التسميع ٩٢٪', 'Last: Al-Mulk 1–12 · 92% accuracy'),
        percent: 13,
        week: [
          { day: 6, verses: 18 },
          { day: 0, verses: 12 },
          { day: 1, verses: 8 },
          { day: 2, verses: 16 },
          { day: 3, verses: 10 },
          { day: 4, verses: 6 },
          { day: 5, verses: 4 }
        ],
        surahs: [
          { name: both('الملك', 'Al-Mulk'), range: both('١–١٢', '1–12'), part: 29, date: both('١٤ ديسمبر', '14 Dec'), status: 'solid' },
          { name: both('القلم', 'Al-Qalam'), range: both('١–٢٠', '1–20'), part: 29, date: both('١١ ديسمبر', '11 Dec'), status: 'good' },
          { name: both('الحاقة', 'Al-Haqqah'), range: both('١–١٥', '1–15'), part: 29, date: both('٩ ديسمبر', '9 Dec'), status: 'redo' },
          { name: both('المعارج', 'Al-Ma\u2019arij'), range: both('١–٢٤', '1–24'), part: 29, date: both('٦ ديسمبر', '6 Dec'), status: 'solid' }
        ],
        recitations: [
          { name: both('سورة الملك', 'Surah Al-Mulk'), range: both('١–١٢', '1–12'), date: both('الأحد ١٤ ديسمبر', 'Sunday 14 December'), kind: 'new', status: 'solid' },
          { name: both('سورة القلم', 'Surah Al-Qalam'), range: both('١–٢٠', '1–20'), date: both('الخميس ١١ ديسمبر', 'Thursday 11 December'), kind: 'revision', status: 'good' },
          { name: both('سورة الحاقة', 'Surah Al-Haqqah'), range: both('١–١٥', '1–15'), date: both('الثلاثاء ٩ ديسمبر', 'Tuesday 9 December'), kind: 'new', status: 'redo' }
        ],
        reviews: [
          { id: 'r1', name: both('الملك', 'Al-Mulk'), range: both('١–١٢', '1–12'), days: 5 },
          { id: 'r2', name: both('القلم', 'Al-Qalam'), range: both('١–٢٠', '1–20'), days: 3 },
          { id: 'r3', name: both('الحاقة', 'Al-Haqqah'), range: both('١–١٥', '1–15'), days: 2 }
        ],
        log: [
          { title: both('حلقة التجويد · المستوى الثاني', 'Tajweed class · Level 2'), meta: both('الأحد ١٤ ديسمبر · ٤٠ دقيقة', 'Sunday 14 December · 40 min'), status: 'solid' },
          { title: both('تسميع جديد: الملك ١–١٢', 'New recitation: Al-Mulk 1–12'), meta: both('الأحد ١٤ ديسمبر · دقة ٩٢٪', 'Sunday 14 December · 92% accuracy'), status: 'solid' },
          { title: both('مراجعة: القلم ١–٢٠', 'Revision: Al-Qalam 1–20'), meta: both('الخميس ١١ ديسمبر · ٨٨٪', 'Thursday 11 December · 88%'), status: 'good' },
          { title: both('حلقة الحفظ · الجزء ٢٩', 'Memorisation class · Juz 29'), meta: both('الثلاثاء ٩ ديسمبر · ٤٠ دقيقة', 'Tuesday 9 December · 40 min'), status: 'redo' }
        ]
      },

      /* ---------- ملاحظات الطالب ---------- */
      notes: {
        session: '',
        lessons: {}
      },

      /* ---------- الدروس المحفوظة وعلامات المراجعة ---------- */
      savedLessons: [],
      reviewMarks: {}
    };
  }

  /* ---------- التحميل / load ---------- */
  function load() {
    var raw = readRaw();
    var parsed = null;

    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch (e) {
        parsed = null;
      }
    }

    /* الكاش اللي جاي من السيرفر بنستخدمه زي ما هو */
    if (parsed && parsed.version === VERSION && parsed.students) {
      return parsed;
    }

    /* مفيش كاش (أول مرة أو فايربيز مش متظبّط) → البيانات الافتراضية */
    return seed();
  }

  var state = load();

  /* ---------- الحفظ والإبلاغ / persist and notify ---------- */
  function persist() {
    writeRaw(JSON.stringify(state));
  }

  function notify() {
    var i;

    for (i = 0; i < listeners.length; i += 1) {
      listeners[i]();
    }
  }

  function save() {
    persist();
    notify();
  }

  /* بنستبدل المفاتيح في نفس الكائن عشان كل صفحة تفضل شايفاه */
  function swap(next) {
    var key;

    for (key in state) {
      if (has(state, key) && !has(next, key)) {
        delete state[key];
      }
    }

    for (key in next) {
      if (has(next, key)) {
        state[key] = next[key];
      }
    }
  }

  /* ---------- قراءة الحالة / reading the state ---------- */
  function me() {
    var found = null;
    var i;

    for (i = 0; i < state.students.length; i += 1) {
      if (state.students[i].id === 'me') {
        found = state.students[i];
      }
    }

    return found;
  }

  function studentById(id) {
    var found = null;
    var i;

    for (i = 0; i < state.students.length; i += 1) {
      if (state.students[i].id === id) {
        found = state.students[i];
      }
    }

    return found;
  }

  /* عدد أوجه الورد في اليوم / how many verses the portion holds */
  function wirdTotal(wird) {
    return wird.to - wird.from + 1;
  }

  /* نسبة الورد اللي خلص / share of the portion finished */
  function wirdPercent(wird) {
    var total = wirdTotal(wird);

    if (total <= 0) {
      return 0;
    }

    return Math.round((wird.done / total) * 100);
  }

  /* ---------- أرقام اللوحة / dashboard numbers ---------- */
  function presentCount() {
    var count = 0;
    var i;

    for (i = 0; i < state.students.length; i += 1) {
      if (state.students[i].present) {
        count += 1;
      }
    }

    return count;
  }

  function attendancePercent() {
    if (!state.students.length) {
      return 0;
    }

    return Math.round((presentCount() / state.students.length) * 100);
  }

  function averageHifz() {
    var total = 0;
    var i;

    if (!state.students.length) {
      return 0;
    }

    for (i = 0; i < state.students.length; i += 1) {
      total += state.students[i].memorised;
    }

    return Math.round(total / state.students.length);
  }

  /* الطلبة اللي محتاجين إعادة / students flagged for a redo */
  function needsWork() {
    var count = 0;
    var i;

    for (i = 0; i < state.students.length; i += 1) {
      if (state.students[i].status === 'redo') {
        count += 1;
      }
    }

    return count;
  }

  function classesDone() {
    var count = 0;
    var i;

    for (i = 0; i < state.classesToday.length; i += 1) {
      if (state.classesToday[i].done) {
        count += 1;
      }
    }

    return count;
  }

  /* ---------- الأسبوع / the attendance week ---------- */
  function syncWeek() {
    var week = state.attendanceWeek;
    var today = new Date().getDay();
    var last = week[week.length - 1];

    /* لو دخلنا يوم جديد، بنشيل أقدم يوم ونحط النهاردة */
    if (last && last.day !== today) {
      week.shift();
      week.push({ day: today, value: 0 });
    }

    if (last) {
      last.value = attendancePercent();
    }
  }

  /* ---------- التعديلات / the changes ---------- */

  /* إضافة طالب */
  function addStudent(name, level, code) {
    var clean = String(name || '').replace(/\s+/g, ' ').trim();
    var tones = ['blue', 'mint', 'purple', 'gold'];
    var record;

    if (!clean) {
      return null;
    }

    record = {
      id: 's' + Date.now(),
      userId: String(code || '').trim(),
      name: both(clean, clean),
      initial: both(clean.charAt(0), clean.charAt(0)),
      tone: tones[state.students.length % tones.length],
      level: level,
      tenure: both('طالب جديد', 'New student'),
      memorised: 0,
      wird: { surah: both('الفاتحة', 'Al-Fatihah'), from: 1, to: 7, done: 0 },
      last: both('—', '—'),
      status: 'support',
      present: false
    };

    state.students.push(record);
    save();
    send({ type: 'addStudent', id: record.id, name: clean, level: level, userId: String(code || '').trim() });

    return record;
  }

  /* حضور / غياب */
  function setPresent(id, present) {
    var student = studentById(id);

    if (!student) {
      return;
    }

    student.present = !!present;
    syncWeek();
    save();
    send({ type: 'setPresent', id: id, present: !!present });
  }

  function toggleAttendance(id) {
    var student = studentById(id);

    if (!student) {
      return null;
    }

    setPresent(id, !student.present);

    return student.present;
  }

  /* حالة التسميع */
  function setStatus(id, status) {
    var student = studentById(id);

    if (!student) {
      return;
    }

    student.status = status;
    save();
    send({ type: 'setStatus', id: id, status: status });
  }

  /* ورد النهاردة: زيادة أو تقليل آية */
  function stepWird(delta) {
    var student = me();
    var total;

    if (!student) {
      return;
    }

    total = wirdTotal(student.wird);
    student.wird.done = Math.max(0, Math.min(total, student.wird.done + delta));
    save();
    send({
      type: 'stepWird',
      done: student.wird.done,
      from: student.wird.from,
      to: student.wird.to,
      surah: student.wird.surah
    });
  }

  /* بدء الحلقة */
  function markClassDone(id) {
    var i;

    for (i = 0; i < state.classesToday.length; i += 1) {
      if (state.classesToday[i].id === id) {
        state.classesToday[i].done = true;
      }
    }

    save();
    send({ type: 'markClassDone', id: id });
  }

  /* إضافة درس للمكتبة */
  function addLesson(input) {
    var title = String(input.title || '').replace(/\s+/g, ' ').trim();
    var minutes = Number(input.minutes);
    var mediaUrl = String(input.mediaUrl || '').trim();
    var lesson;

    if (!title) {
      return null;
    }

    if (!minutes || minutes < 1) {
      minutes = 10;
    }

    lesson = {
      id: 'l' + Date.now(),
      no: 0,
      total: 6,
      track: input.track || 'tajweed',
      title: both(title, title),
      duration: Math.round(minutes * 60),
      views: 0,
      tone: 'green',
      desc: input.desc || both('درس جديد اتضاف من المكتبة.', 'A new lesson added from the library.'),
      mediaUrl: mediaUrl
    };

    state.lessons.unshift(lesson);
    save();
    send({
      type: 'addLesson',
      id: lesson.id,
      title: title,
      minutes: minutes,
      track: lesson.track,
      mediaUrl: mediaUrl,
      desc: lesson.desc
    });

    return lesson;
  }

  /* إضافة عرض / publish an offer */
  function addOffer(input) {
    var title = String(input.title || '').replace(/\s+/g, ' ').trim();
    var price = Number(input.price);
    var offer;

    if (!title) {
      return null;
    }

    offer = {
      id: 'o' + Date.now(),
      title: both(title, title),
      body: both(String(input.body || ''), String(input.body || '')),
      price: isNaN(price) ? 0 : price,
      currency: 'EGP',
      active: true
    };

    state.offers = state.offers || [];
    state.offers.unshift(offer);
    save();
    send({
      type: 'addOffer',
      id: offer.id,
      title: title,
      body: String(input.body || ''),
      price: offer.price
    });

    return offer;
  }

  /* ملاحظة الحلقة */
  function setNote(value) {
    state.notes.session = String(value || '');
    save();
    send({ type: 'setNote', value: state.notes.session });
  }

  /* ملاحظة درس */
  function setLessonNote(id, value) {
    state.notes.lessons[id] = String(value || '');
    save();
    send({ type: 'setLessonNote', id: id, value: state.notes.lessons[id] });
  }

  /* درس محفوظ / مش محفوظ */
  function toggleSavedLesson(id) {
    var index = state.savedLessons.indexOf(id);

    if (index === -1) {
      state.savedLessons.push(id);
    } else {
      state.savedLessons.splice(index, 1);
    }

    save();
    send({ type: 'toggleSavedLesson', id: id, saved: index === -1 });

    return index === -1;
  }

  /* علامة المراجعة */
  function setReviewMark(id, mark) {
    state.reviewMarks[id] = mark;
    save();
    send({ type: 'setReviewMark', id: id, mark: mark });
  }

  /* ---------- إعادة الضبط / reset ---------- */
  /* في النسخة التالتة البيانات على السيرفر، فالإعادة معناها
     إننا نسيب الكاش ونجيب اللي على السيرفر من جديد. */
  function reset() {
    var app = cloud();

    save();
    send({ type: 'resync' });

    if (app && typeof app.reloadFromServer === 'function') {
      app.reloadFromServer();
    }
  }

  /* ---------- إعادة التحميل من التخزين / reload after another screen wrote ---------- */
  function reload() {
    swap(load());
    notify();
  }

  function onChange(fn) {
    listeners.push(fn);
  }

  /* صفحة تانية كتبت؟ بنقرأ تاني ونرسم */
  global.addEventListener('storage', function (event) {
    if (event.key === KEY) {
      reload();
    }
  });

  /* ---------- التشغيل / start ---------- */
  syncWeek();
  persist();

  /* ---------- الواجهة العامة / public API ---------- */
  global.WirdStore = {
    KEY: KEY,
    data: state,
    me: me,
    studentById: studentById,
    students: function () { return state.students; },
    lessons: function () { return state.lessons; },
    classes: function () { return state.classesToday; },
    week: function () { return state.attendanceWeek; },
    tracker: function () { return state.tracker; },
    notes: function () { return state.notes; },
    offers: function () { return state.offers || []; },
    notifications: function () { return state.notifications || []; },
    unreadCount: function () {
      return (state.notifications || []).filter(function (item) {
        return !item.read;
      }).length;
    },
    markNotificationsRead: function () {
      (state.notifications || []).forEach(function (item) {
        item.read = true;
      });
      save();
      send({ type: 'markNotificationsRead' });
    },
    savedLessons: function () { return state.savedLessons; },
    reviewMarks: function () { return state.reviewMarks; },
    wirdTotal: wirdTotal,
    wirdPercent: wirdPercent,
    presentCount: presentCount,
    attendancePercent: attendancePercent,
    averageHifz: averageHifz,
    needsWork: needsWork,
    classesDone: classesDone,
    addStudent: addStudent,
    setPresent: setPresent,
    toggleAttendance: toggleAttendance,
    setStatus: setStatus,
    stepWird: stepWird,
    markClassDone: markClassDone,
    addLesson: addLesson,
    addOffer: addOffer,
    setNote: setNote,
    setLessonNote: setLessonNote,
    toggleSavedLesson: toggleSavedLesson,
    setReviewMark: setReviewMark,
    reset: reset,
    reload: reload,
    onChange: onChange
  };

  /* الصفحات القديمة بتقرأ من WIRD_DATA — بنسيبها شايفة نفس الكائن */
  global.WIRD_DATA = state;
}(window));

