/* ============================================================
   وِرد — النصوص الإنجليزية
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   نفس مفاتيح الملف العربي بالظبط، بس بالإنجليزي. أي مفتاح
   ناقص هنا بيظهر بالعربي، عشان كده الملفين لازم يفضلوا
   متطابقين في المفاتيح.
   ============================================================ */

WirdI18n.register('en', {

  /* ---------- Language metadata ---------- */
  meta: {
    label: 'English',
    short: 'EN',
    dir: 'ltr',
    locale: 'en-GB',
    brand: 'Wird',
    tagline: "Your Qur'an memorisation",
    titles: {
      landing: "Wird — Memorise the Qur'an with your teacher",
      student: 'Wird — Home',
      session: 'Wird — Tajweed class',
      library: 'Wird — Recorded lessons',
      tracker: 'Wird — Memorisation tracker',
      dashboard: 'Wird — Teacher dashboard'
    }
  },

  /* ---------- Shared words ---------- */
  common: {
    back: 'Back',
    close: 'Close',
    copy: 'Copy code',
    copied: 'Copied',
    save: 'Save',
    cancel: 'Cancel',
    today: 'Today',
    tomorrow: 'Tomorrow',
    all: 'All',
    min: 'min',
    students: 'students',
    student: 'student',
    classes: 'classes',
    views: 'views',
    part: 'Juz',
    streak: 'day streak',
    surahs: 'surahs',
    changeLang: 'Change language',
    soon: 'This screen arrives in the next version.'
  },

  /* ---------- Navigation ---------- */
  nav: {
    home: 'Home',
    sessions: 'My classes',
    library: 'Lessons',
    progress: 'Progress',
    account: 'Account',
    dashboard: 'Dashboard',
    students: 'Students',
    classes: 'Classes',
    attendance: 'Attendance',
    reports: 'Reports',
    settings: 'Settings',
    menu: 'Menu'
  },

  /* ---------- Landing page ---------- */
  landing: {
    nav: { features: 'Features', classes: 'Classes', about: 'About', menu: 'Menu' },
    login: 'Log in',
    bookTrial: 'Book a trial class',
    heroBadge: 'Live class on Zoom every week',
    mockGreet: 'Today’s portion',
    footer: {
      site: 'Site',
      account: 'Account',
      help: 'Help',
      signup: 'Create account',
      support: 'Support',
      privacy: 'Privacy policy',
      terms: 'Terms of use',
      whatsapp: 'Chat on WhatsApp',
      made: 'Made with care for Quran students.',
      rights: '© 2026 Wird. All rights reserved.'
    },
    legal: {
      privacyTitle: 'Privacy policy',
      privacyBody: 'We keep the minimum: your name and email when you sign up, your WhatsApp number if you request a trial class, and your class data (portion, recitation, attendance) so your sheikh can follow your progress.\nData is stored on Google Firebase. Only you and your sheikh can read your data.\nNo ads, and we never sell data to third parties.\nTo delete your account and data, send a request from your account page.',
      termsTitle: 'Terms of use',
      termsBody: 'The site is a tool for following Quran memorisation between a student and a sheikh; it does not replace the class itself.\nQuran text and mushaf pages come from verified sources; content added by the sheikh is his responsibility.\nUsing the site for anything unlawful, or to harm anyone, is not allowed.\nWe keep improving the site, and some features may change with notice.'
    },
    mockClassMeta: 'With Sheikh Abdelrahman',
    heroTitle1: "Memorise the Qur'an with your teacher,",
    heroTitle2: 'from anywhere',
    heroSub: 'A live class, a daily portion, and a shared board for recitation. Everything you need to finish your memorisation, in one place.',
    ctaFree: 'Book a free trial class',
    ctaHow: 'See how a class works',
    heroNote: 'First class is free, no card needed',
    stats: {
      students: 'students',
      rating: 'student rating',
      weekly: 'classes a week',
      years: 'years teaching'
    },
    features: {
      title: 'What makes Wird different?',
      sub: 'Simple tools, but they change every class.',
      f1title: 'Live class on Zoom',
      f1body: 'Open the class in one tap. Your teacher hears you alongside your classmates, and your portion sits right there in the app.',
      f2title: 'Recitation board and notes',
      f2body: 'Your teacher records your recitation and writes notes on every verse. You see them before the class and after it.',
      f3title: 'Track your progress',
      f3body: "Your daily portion, the revision that's due, and your streak of days, all on one screen."
    },
    steps: {
      title: 'How a class works',
      sub: 'Three steps, and the first class is on us.',
      s1title: 'Book your free class',
      s1body: 'Leave your name and WhatsApp number, and we will call you to pick a time that suits you.',
      s2title: 'Your teacher sets your level',
      s2body: 'A short recitation in the first class, then he picks the portion that fits you.',
      s3title: 'Start your daily portion',
      s3body: 'Six classes a week, a new portion, regular revision. The memorisation builds itself.'
    },
    about: {
      title: 'About your teacher',
      name: 'Sheikh Abdelrahman El-Sayed',
      body: 'A Qur\u2019an teacher and memorisation coach who has taught Tajweed and the recitations for 12 years. More than 120 students have passed through his classes, some of whom completed the whole Qur\u2019an with him. He works on solid memorisation, not fast memorisation.',
      badge1: 'Ijazah in Hafs \u2018an \u2018Asim',
      badge2: '120+ students',
      badge3: '6 classes a week'
    },
    cta: {
      title: 'Ready to start your portion today?',
      body: 'Book a free trial class and see how it works, at no cost.',
      button: 'Book my free class'
    },
    form: {
      title: 'Book a trial class',
      sub: 'Leave your details and we will call you on WhatsApp.',
      name: 'Name',
      namePh: 'Your full name',
      phone: 'WhatsApp number',
      phonePh: '01xxxxxxxxx',
      note: 'Note (optional)',
      notePh: 'A time that suits you, or anything you want to add',
      errSend: 'We could not send your request just now. Please try again shortly.',
      level: 'Your current level',
      level1: 'Beginner',
      level2: 'Intermediate',
      level3: 'Advanced',
      submit: 'Send request',
      success: "Got your request, {name}. We'll send your trial class time on WhatsApp.",
      successIdle: "We got your request. We'll send you the trial class time on WhatsApp.",
      demo: 'Demo build: your details stay on this device only.',
      errName: 'Please enter your name.',
      errPhone: 'Please enter a valid WhatsApp number.'
    }
  },

  /* ---------- Student home ---------- */
  student: {
    greet: 'Welcome, {name}',
    bell: 'Notifications',
    classIn: 'Starts in {n} hours',
    className: 'Tajweed class',
    classMeta: 'with Sheikh Abdelrahman · {n} students',
    enter: 'Join class',
    wirdTitle: "Today's portion",
    wirdRange: 'Al-Baqarah 1–20',
    wirdMeta: '13 of 20 verses · 7 left',
    wirdPct: 'done',
    newMem: 'New memorisation',
    newMemValue: 'Al-Mulk 1–12',
    newMemMeta: 'Juz 30 · today',
    review: 'Revision',
    reviewValue: '4 pages',
    reviewMeta: 'due today',
    progressTitle: 'My progress',
    streak: '{n}-day streak',
    kpiParts: 'juz memorised',
    kpiAccuracy: 'recitation accuracy',
    kpiAttendance: 'classes attended'
  },

  /* ---------- Session page ---------- */
  session: {
    title: 'Tajweed class',
    sub: 'Today · 7:30 PM',
    startsIn: 'Starts in 2 hours',
    live: 'Live class',
    withYou: '{n} students with you',
    zoomTitle: 'Your class runs on Zoom',
    openZoom: 'Open class on Zoom',
    codeLabel: 'Meeting code · opens 5 min before',
    zoomToast: 'The class opens 5 minutes before it starts. The code is above.',
    codeCopied: 'Meeting code copied',
    details: {
      time: 'Time',
      timeValue: '7:30 PM – 8:10 PM',
      duration: '{n} minutes',
      class: 'Class',
      classValue: 'Tajweed · Level 2',
      sheikh: 'Teacher',
      sheikhValue: 'Sheikh Abdelrahman El-Sayed'
    },
    board: 'Recitation board and notes',
    tabRecite: 'Recitation',
    tabNotes: 'Notes',
    present: 'Present',
    presentBtn: "I'm attending today",
    presentDone: 'Attendance recorded',
    presentToast: "You're marked present for today's class",
    absentToast: "Your attendance for today's class was removed",
    recite1: 'Al-Mulk 5–8',
    recite1Meta: "Today's recitation · 2:40",
    recite2: 'Revision: Al-Baqarah 1–20',
    recite2Meta: 'Last recitation: yesterday',
    reciteBtn: 'Recite now',
    reciting: 'Reciting',
    verses: 'Verses to recite',
    notePh: 'Write a note for your teacher before class...',
    noteSave: 'Save note',
    noteSaved: 'Your note is saved',
    noteEmpty: 'Write your note first.',
    sheikhNote: "Teacher's note",
    sheikhNoteBody: 'Watch the ghunnah in the separate elongation, and start reciting from verse 5.'
  },

  /* ---------- Library ---------- */
  library: {
    title: 'Recorded lessons',
    sub: 'Tajweed series · {n} lessons',
    nowPlaying: 'Now playing',
    views: '{n} views',
    lessonOf: 'Lesson {n} of {m}',
    save: 'Save',
    saved: 'Saved',
    share: 'Share',
    myNotes: 'My notes',
    about: 'About this lesson',
    next: 'Next in the series',
    all: 'All lessons',
    showAll: 'Show all lessons',
    hideAll: 'Hide list',
    filterAll: 'All',
    filterTajweed: 'Tajweed',
    filterTafsir: 'Tafsir',
    filterHifz: 'Memorisation',
    play: 'Play',
    pause: 'Pause',
    notePh: 'Write your notes on this lesson...',
    noteSaved: 'Your notes are saved',
    noteEmpty: 'Write your note first.',
    shareToast: 'Lesson link copied',
    savedToast: 'Lesson added to saved',
    unsavedToast: 'Lesson removed from saved',
    empty: 'No lessons in this section',
    mins: '{n} min',
    standalone: 'Standalone lesson'
  },

  /* ---------- Tracker ---------- */
  tracker: {
    title: 'Memorisation tracker',
    sub: 'Tajweed class · Level 2',
    memorised: 'Memorised so far',
    memorisedValue: '4 juz · 19 surahs',
    last: 'Last: Al-Mulk 1–12 · 92% accuracy',
    weekVerse: 'Verses this week',
    tabSaved: 'Memorised',
    tabReview: 'Revision',
    tabLog: 'History',
    last3: 'Last 3 recitations',
    due: 'Revision due today',
    dueCount: '{n} pages',
    lastReview: 'Last reviewed: {n} days ago',
    markDone: 'Done',
    postpone: 'Tomorrow',
    markedToast: 'Revision recorded',
    postponedToast: 'Moved to tomorrow',
    emptySaved: 'No surahs memorised yet',
    emptyReview: 'Nothing due for revision',
    emptyLog: 'No history yet'
  },

  /* ---------- Teacher dashboard ---------- */
  dash: {
    greet: 'Welcome, {name}',
    sub: '{date} · {n} classes today',
    search: 'Search students or classes',
    kpiStudents: 'My students',
    kpiStudentsSub: '{n} students',
    kpiAttendance: 'Attendance today',
    kpiAttendanceSub: '{n} of {m}',
    kpiHifz: 'Average memorisation',
    kpiHifzSub: 'verses / week',
    kpiClasses: "Today's classes",
    kpiClassesSub: '{n} done',
    classes: "Today's classes",
    start: 'Start class',
    done: 'Done',
    chart: 'Attendance, last 7 days',
    chartSub: '86% of students on average',
    chartToday: 'Today',
    chartBelow: 'Below average',
    avg: 'Week average',
    students: 'My students',
    studentsSub: '{n} students in {m} classes',
    thStudent: 'Student',
    thClass: 'Class',
    thHifz: 'Memorised',
    thWird: 'Portion',
    thLast: 'Last recitation',
    thStatus: 'Status',
    thAttend: 'Attendance',
    present: 'Present',
    absent: 'Absent',
    noResults: 'No student with that name',
    teacher: 'Sheikh Abdelrahman El-Sayed',
    teacherRole: 'Ijazah in Hafs \u2018an \u2018Asim',
    startedToast: 'Started {name}',
    attendToast: '{name} marked present',
    absentToast: '{name} marked absent',
    updated: 'Updated today, 10:42 AM'
  },

  /* ---------- Recitation status ---------- */
  status: {
    solid: 'Solid',
    good: 'Good',
    redo: 'Needs redo',
    support: 'Needs support'
  },

  /* ---------- Recitation kinds ---------- */
  kind: {
    new: 'New recitation',
    revision: 'Revision'
  },

  /* ---------- Days and months ---------- */
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  daysShort: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  am: 'AM',
  pm: 'PM'
});
