/* ============================================================
   وِرد — نصوص النسخة التالتة
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   نصوص الحاجات الجديدة بس: شاشة الدخول، شاشة الحساب، وكام
   سطر في اللوحة. زي ما عملنا في v2-strings، ملفات الترجمة
   الأصلية مش بنلمسها — كل الجديد هنا.
   ============================================================ */

WirdI18n.extend('ar', {
  v3: {
    lib: {
      emptyTitle: 'مفيش دروس مسجّلة لسه',
      emptyBody: 'أول ما الشيخ يضيف درس للحلقة، هتلاقيه هنا مع ملاحظاتك عليه.',
      emptyCta: 'رجوع للرئيسية'
    },
    session: {
      emptyTitle: 'مفيش حلقة قادمة دلوقتي',
      emptyBody: 'أول ما الشيخ يجدول حلقة جديدة، هتلاقيها هنا بموعدها ولينك الزوم.',
      emptyCta: 'رجوع للرئيسية'
    },
    auth: {
      titleIn: 'ادخل على حسابك',
      titleUp: 'اعمل حساب جديد',
      subIn: 'وردك وحلقاتك وتقدّمك، كلهم مستنيينك.',
      subUp: 'دقيقة واحدة، وبعدها وردك بيوصلك على حسابك.',
      tabIn: 'دخول',
      tabUp: 'حساب جديد',
      name: 'الاسم',
      namePh: 'اسمك زي ما تحب يظهر',
      email: 'الإيميل',
      emailPh: 'name@example.com',
      password: 'الباسورد',
      passwordPh: '٦ حروف على الأقل',
      submitIn: 'ادخل',
      submitUp: 'اعمل الحساب',
      or: 'أو',
      google: 'الدخول بحساب جوجل',
      forgot: 'نسيت الباسورد؟',
      backHome: 'رجوع للرئيسية',
      roleNote: 'بعد ما تعمل حسابك، ابعت كود حسابك للشيخ عشان يربطك بحلقتك.',
      needEmail: 'اكتب الإيميل الأول.',
      needPassword: 'الباسورد لازم ٦ حروف على الأقل.',
      needName: 'اكتب اسمك الأول.',
      resetSent: 'بعتنالك لينك تغيير الباسورد على الإيميل.',
      working: 'لحظة…',
      errors: {
        emailInUse: 'الإيميل ده معمول بيه حساب قبل كده. جرّب تدخل.',
        invalidEmail: 'الإيميل مش مكتوب صح.',
        weakPassword: 'الباسورد ضعيف — ٦ حروف على الأقل.',
        userNotFound: 'مفيش حساب بالإيميل ده.',
        wrongPassword: 'الباسورد غلط.',
        invalidCredential: 'الإيميل أو الباسورد مش مظبوطين.',
        popupClosed: 'قفلت نافذة جوجل قبل ما تخلّص.',
        unauthorizedDomain: 'الدخول بجوجل مش مسموح من اللينك ده لسه.',
        operationNotAllowed: 'طريقة الدخول دي مقفولة في إعدادات المشروع.',
        network: 'النت واقف. جرّب تاني.',
        tooMany: 'محاولات كتير. استنى شوية وجرّب تاني.',
        unknown: 'حصلت مشكلة. جرّب تاني.'
      }
    },
    account: {
      title: 'حسابي',
      role: 'نوع الحساب',
      roleStudent: 'طالب',
      roleSheikh: 'شيخ',
      state: 'حالة البيانات',
      stateSynced: 'متزامنة مع السيرفر',
      stateOffline: 'شغال من غير نت — التعديلات هتترفع لما يرجع',
      stateSignedOut: 'مش داخل بحساب',
      codeLabel: 'كود حسابك',
      codeHint: 'ابعت الكود ده للشيخ عشان يربط حسابك بحلقتك. مش باسورد، عادي تشاركه.',
      codeCopied: 'اتنسخ الكود',
      codeCopyFail: 'مش قادر أنسخ — حدد الكود بايدك.',
      linked: 'حسابك مربوط بحلقة {name}.',
      notLinked: 'حسابك لسه مش مربوط بحلقة. ابعت الكود للشيخ.',
      goDashboard: 'لوحة الشيخ',
      goStudent: 'صفحتي',
      signOut: 'تسجيل الخروج',
      signOutConfirm: 'تخرج من الحساب؟',
      signOutDone: 'خرجت من الحساب',
      signIn: 'تسجيل الدخول',
      language: 'اللغة'
    },
    dash: {
      code: 'كود الطالب',
      codePh: 'كود الطالب (اختياري)',
      codeHint: 'الصق كود حساب الطالب عشان بياناته توصله على حسابه.',
      emptyClasses: 'مفيش حلقات النهاردة',
      reload: 'تحديث البيانات من السيرفر',
      reloadConfirm: 'هنقرا البيانات من السيرفر من جديد. نكمل؟',
      reloadToast: 'البيانات اتحدّثت من السيرفر'
    },
    student: {
      noWirdTitle: 'لسه مفيش ورد متسجّل',
      noWirdMeta: 'شيخك لما يحدّد ورد النهاردة، هيظهر هنا',
      noRecTitle: 'لسه مفيش تسميع',
      noRecMeta: 'أول ما الشيخ يسمّعك، هيظهر هنا',
      noClass: 'مفيش حلقة جاية دلوقتي',
      notLinked: 'حسابك لسه مش مربوط — كلّم الشيخ يضيف كودك.'
    },
    rec: {
      title: 'إضافة تسجيل حلقة',
      sub: 'لينك يوتيوب (Unlisted) وبيظهر في مكتبة الطلبة.',
      titlePh: 'عنوان الحلقة',
      linkPh: 'https://youtu.be/...',
      add: 'أضف التسجيل',
      added: 'التسجيل اتضاف للمكتبة',
      needTitle: 'اكتب عنوان الحلقة الأول.',
      needLink: 'الصق لينك يوتيوب صح (youtu.be أو youtube.com/watch).',
      step1: 'سجّل الحلقة من الزوم على جهازك: Record ← Record on this Computer.',
      step2: 'ارفع الفيديو على يوتيوب واختار الخصوصية Unlisted (مشهور باللينك بس).',
      step3: 'انسخ اللينك والصقه فوق مع عنوان الحلقة — هيظهر للطلبة في الدروس.'
    },
    offers: {
      title: 'عروض الحلقة',
      dashTitle: 'عروض الحلقة',
      dashSub: 'بتظهر للطلبة في صفحة الدروس.',
      titlePh: 'اسم العرض',
      pricePh: 'السعر (جنيه)',
      add: 'أضف العرض',
      added: 'العرض اتنشر',
      needTitle: 'اكتب اسم العرض الأول.',
      empty: 'مفيش عروض منشورة لسه.',
      egp: 'جنيه'
    },
    notif: {
      title: 'الإشعارات',
      readAll: 'تعليم الكل كمقروء',
      empty: 'مفيش إشعارات لسه.',
      badge: 'جديد'
    },
    mushaf: {
      title: 'مصحفي',
      tabRead: 'قراءة',
      tabPdf: 'المصحف',
      tabSearch: 'بحث',
      tabAdhkar: 'الأذكار',
      surahMeta: 'السورة {m} · {n} آية',
      ayah: 'آية',
      prev: 'السورة اللي فاتت',
      next: 'السورة اللي بعدها',
      searchPh: 'اكتب كلمة من آية…',
      searchHint: 'اكتب كلمتين على الأقل، وبعدها اضغط على النتيجة.',
      noResults: 'مفيش نتايج. جرّب كلمة تانية.',
      loadFail: 'مش قادر أحمّل الملف. اتأكد من النت وجرّب تاني.',
      pagePrev: 'الصفحة اللي فاتت',
      pageNext: 'الصفحة اللي بعدها',
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      pageLoading: 'بنجهّز صفحة {n}…',
      pdfLoading: 'بنفتح المصحف… أول مرة ممكن تاخد شوية على نت بطيء.',
    },
    adhkar: {
      title: 'الأذكار',
      morning: 'الصباح',
      evening: 'المساء',
      sleep: 'النوم',
      afterPrayer: 'بعد الصلاة',
      repeat: 'التكرار: {n}',
      once: 'مرة واحدة',
      source: 'المصدر: حصن المسلم (حصن المسلم — api.hisnmuslim.com).'
    }
  }
});

WirdI18n.extend('en', {
  v3: {
    lib: {
      emptyTitle: 'No recorded lessons yet',
      emptyBody: 'When your sheikh adds a lesson it appears here with your notes.',
      emptyCta: 'Back to home'
    },
    session: {
      emptyTitle: 'No upcoming class',
      emptyBody: 'When your sheikh schedules a class, its time and Zoom link appear here.',
      emptyCta: 'Back to home'
    },
    auth: {
      titleIn: 'Sign in to your account',
      titleUp: 'Create a new account',
      subIn: 'Your portion, your classes and your progress are waiting.',
      subUp: 'One minute, then your portion follows you on any device.',
      tabIn: 'Sign in',
      tabUp: 'Sign up',
      name: 'Name',
      namePh: 'The name you want to show',
      email: 'Email',
      emailPh: 'name@example.com',
      password: 'Password',
      passwordPh: 'At least 6 characters',
      submitIn: 'Sign in',
      submitUp: 'Create account',
      or: 'or',
      google: 'Continue with Google',
      forgot: 'Forgot your password?',
      backHome: 'Back to home',
      roleNote: 'Everyone starts as a student. The sheikh role is switched on from the class admin side.',
      needEmail: 'Write your email first.',
      needPassword: 'The password needs at least 6 characters.',
      needName: 'Write your name first.',
      resetSent: 'We sent a password reset link to that email.',
      working: 'One moment…',
      errors: {
        emailInUse: 'That email already has an account. Try signing in.',
        invalidEmail: 'That email does not look right.',
        weakPassword: 'That password is too weak — 6 characters at least.',
        userNotFound: 'No account with that email.',
        wrongPassword: 'Wrong password.',
        invalidCredential: 'Email or password is not right.',
        popupClosed: 'You closed the Google window before finishing.',
        unauthorizedDomain: 'Google sign-in is not allowed from this link yet.',
        operationNotAllowed: 'That sign-in method is switched off in the project settings.',
        network: 'You are offline. Try again.',
        tooMany: 'Too many attempts. Wait a bit and try again.',
        unknown: 'Something went wrong. Try again.'
      }
    },
    account: {
      title: 'My account',
      role: 'Account type',
      roleStudent: 'Student',
      roleSheikh: 'Sheikh',
      state: 'Data state',
      stateSynced: 'Synced with the server',
      stateOffline: 'Working offline — changes upload when you are back',
      stateSignedOut: 'Not signed in',
      codeLabel: 'Your account code',
      codeHint: 'Send this code to your sheikh so he can link your account to your class. It is not a password.',
      codeCopied: 'Code copied',
      codeCopyFail: 'Could not copy — select the code by hand.',
      linked: 'Your account is linked to {name}.',
      notLinked: 'Your account is not linked to a class yet. Send the code to your sheikh.',
      goDashboard: 'Sheikh dashboard',
      goStudent: 'My page',
      signOut: 'Sign out',
      signOutConfirm: 'Sign out of this account?',
      signOutDone: 'Signed out',
      signIn: 'Sign in',
      language: 'Language'
    },
    dash: {
      code: 'Student code',
      codePh: 'Student code (optional)',
      codeHint: 'Paste the student account code so their data reaches their own account.',
      emptyClasses: 'No classes today',
      reload: 'Reload data from the server',
      reloadConfirm: 'This reads everything from the server again. Continue?',
      reloadToast: 'Data reloaded from the server'
    },
    student: {
      noWirdTitle: 'No portion set yet',
      noWirdMeta: 'Your sheikh sets today’s portion and it appears here',
      noRecTitle: 'No recitation yet',
      noRecMeta: 'Your first recorded recitation appears here',
      noClass: 'No class coming up right now',
      notLinked: 'Your account is not linked yet — ask your sheikh to add your code.'
    },
    rec: {
      title: 'Add a class recording',
      sub: 'A YouTube link (unlisted) that shows up in the student library.',
      titlePh: 'Class title',
      linkPh: 'https://youtu.be/...',
      add: 'Add recording',
      added: 'Recording added to the library',
      needTitle: 'Write the class title first.',
      needLink: 'Paste a valid YouTube link (youtu.be or youtube.com/watch).',
      step1: 'Record the class on your own device in Zoom: Record → Record on this Computer.',
      step2: 'Upload the video to YouTube and set the visibility to Unlisted (link only).',
      step3: 'Copy the link and paste it above with the class title — students see it in the library.'
    },
    offers: {
      title: 'Class offers',
      dashTitle: 'Class offers',
      dashSub: 'Students see these in the library page.',
      titlePh: 'Offer name',
      pricePh: 'Price (EGP)',
      add: 'Publish offer',
      added: 'Offer published',
      needTitle: 'Write the offer name first.',
      empty: 'No offers published yet.',
      egp: 'EGP'
    },
    notif: {
      title: 'Notifications',
      readAll: 'Mark all as read',
      empty: 'Nothing yet.',
      badge: 'New'
    },
    mushaf: {
      title: 'My mushaf',
      tabRead: 'Read',
      tabPdf: 'Mushaf',
      tabSearch: 'Search',
      tabAdhkar: 'Adhkar',
      surahMeta: 'Surah {m} · {n} verses',
      ayah: 'verse',
      prev: 'Previous surah',
      next: 'Next surah',
      searchPh: 'Type a word from a verse…',
      searchHint: 'Type at least two letters, then tap a result.',
      noResults: 'No matches. Try another word.',
      loadFail: 'Could not load the file. Check your connection and try again.',
      pagePrev: 'Previous page',
      pageNext: 'Next page',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      pageLoading: 'Preparing page {n}…',
      pdfLoading: 'Opening the mushaf… the first time can take a moment on a slow connection.'
    },
    adhkar: {
      title: 'Adhkar',
      morning: 'Morning',
      evening: 'Evening',
      sleep: 'Sleep',
      afterPrayer: 'After prayer',
      repeat: 'Repeat: {n}',
      once: 'Once',
      source: 'Source: Hisn al-Muslim (api.hisnmuslim.com).'
    }
  }
});
