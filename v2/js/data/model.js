/* ============================================================
   وِرد — بناء الحالة من بيانات السيرفر
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   الملف ده بياخد اللي جاي من Firestore (طلبة، حلقات، دروس، ورد،
   تسميع، حضور، ملاحظات، وتفضيلات) ويرجّعه بنفس شكل الحالة القديمة
   اللي الصفحات متعوّدة عليه — عشان ولا صفحة تتغيّر.
   مفيش هنا أي كود شبكة ولا أي localStorage: دالة واحدة بتاخد
   بيانات وترجّع كائن. عشان كده بتشتغل في الصفحة الأم وفي الصفحات
   اللي جوه الإطارات، أونلاين وأوفلاين، بنفس النتيجة.
   ============================================================ */

(function (global) {
  'use strict';

  /* ---------- ثوابت صغيرة / small constants ---------- */
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ---------- أدوات / helpers ---------- */
  function both(ar, en) {
    return { ar: ar, en: en };
  }

  function has(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function arNum(value) {
    return String(value).replace(/[0-9]/g, function (digit) {
      return AR_DIGITS.charAt(Number(digit));
    });
  }

  function num(value, fallback) {
    var miss = fallback === undefined ? 0 : fallback;

    /* null وundefined و'' معناها «مفيش قيمة»، مش صفر */
    if (value === null || value === undefined || value === '') {
      return miss;
    }

    var n = Number(value);

    if (isNaN(n)) {
      return miss;
    }

    return n;
  }

  /* تاريخ من أي شكل: نص، أو Date، أو Timestamp بتاع فايربيز */
  function toDate(value) {
    if (!value) {
      return null;
    }

    if (value instanceof Date) {
      return value;
    }

    if (typeof value === 'object' && has(value, 'seconds')) {
      return new Date(value.seconds * 1000);
    }

    if (typeof value === 'object' && typeof value.toDate === 'function') {
      return value.toDate();
    }

    var parsed = new Date(value);

    if (isNaN(parsed.getTime())) {
      return null;
    }

    return parsed;
  }

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  /* مفتاح اليوم اللي بيتخزن في فايربيز / the day key stored in Firestore */
  function dateKey(value) {
    var d = toDate(value) || new Date();

    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function daysSince(value) {
    var d = toDate(value);

    if (!d) {
      return 0;
    }

    var diff = Date.now() - d.getTime();

    return Math.max(0, Math.floor(diff / 86400000));
  }

  /* تاريخ قصير بلغتين / a short date in both languages */
  function shortDate(value) {
    var d = toDate(value);

    if (!d) {
      return both('—', '—');
    }

    return both(
      arNum(d.getDate()) + ' ' + AR_MONTHS[d.getMonth()],
      d.getDate() + ' ' + EN_MONTHS[d.getMonth()]
    );
  }

  function clock(value) {
    var d = toDate(value) || new Date();

    return { h: d.getHours(), m: d.getMinutes() };
  }

  function addMinutes(date, minutes) {
    return new Date(date.getTime() + minutes * 60000);
  }

  function sameDay(a, b) {
    return dateKey(a) === dateKey(b);
  }

  /* ---------- أسماء افتراضية / fallbacks ---------- */
  function fallbackName(profile) {
    var name = String((profile && profile.displayName) || '').trim();

    if (name) {
      return name;
    }

    var email = String((profile && profile.email) || '').trim();

    if (email.indexOf('@') > 0) {
      return email.split('@')[0];
    }

    return '—';
  }

  function initialOf(name) {
    var clean = String(name || '').trim();

    return clean ? clean.charAt(0) : '•';
  }

  /* ---------- الدرس ---------- */
  function mapLesson(doc) {
    return {
      id: doc.id,
      no: num(doc.no),
      total: num(doc.total, 6),
      track: doc.track || 'tajweed',
      title: doc.title || both('', ''),
      duration: num(doc.durationSec, 600),
      views: num(doc.views),
      tone: doc.tone || 'green',
      mediaUrl: doc.mediaUrl || '',
      desc: doc.desc || both('', ''),
      published: doc.published !== false
    };
  }

  /* ---------- الورد / the daily portion ---------- */
  function mapWird(doc) {
    return {
      id: doc.id,
      studentId: doc.studentId || '',
      studentUserId: doc.studentUserId || '',
      date: doc.date || '',
      surah: doc.surah || both('الفاتحة', 'Al-Fatihah'),
      from: num(doc.from, 1),
      to: num(doc.to, 7),
      done: num(doc.done)
    };
  }

  /* ورد الطالب: بتاع النهاردة الأول، وبعده الأحدث */
  function pickWird(list, student) {
    var mine = list.filter(function (item) {
      return (student.docId && item.studentId === student.docId) ||
        (student.userId && item.studentUserId === student.userId);
    });

    if (!mine.length) {
      return null;
    }

    var today = dateKey();
    var found = null;

    mine.forEach(function (item) {
      if (item.date === today) {
        found = item;
      }
    });

    if (found) {
      return found;
    }

    mine.sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    });

    return mine[0];
  }

  /* ---------- التسميع / recitations ---------- */
  function mapRecitation(doc) {
    return {
      id: doc.id,
      studentId: doc.studentId || '',
      studentUserId: doc.studentUserId || '',
      surah: doc.surah || both('', ''),
      from: num(doc.from, 1),
      to: num(doc.to, 1),
      kind: doc.kind === 'revision' ? 'revision' : 'new',
      status: doc.status || 'good',
      accuracy: num(doc.accuracy),
      at: doc.at || ''
    };
  }

  function mine(list, student) {
    return list.filter(function (item) {
      return (student.docId && item.studentId === student.docId) ||
        (student.userId && item.studentUserId === student.userId);
    });
  }

  function latestRecitation(list, student) {
    var list2 = mine(list, student);

    list2.sort(function (a, b) {
      return String(b.at).localeCompare(String(a.at));
    });

    return list2[0] || null;
  }

  /* ---------- الطالب / one student record ---------- */
  function mapStudent(doc, ctx) {
    var isSelf = !!ctx.self;
    var wird = pickWird(ctx.wirds, { docId: doc.id, userId: doc.userId });
    var lastRec = latestRecitation(ctx.recitations, { docId: doc.id, userId: doc.userId });
    var name = doc.name || both(fallbackName(doc.profile), fallbackName(doc.profile));

    if (!wird && doc.wird) {
      wird = { surah: doc.wird.surah, from: doc.wird.from, to: doc.wird.to, done: doc.wird.done };
    }

    return {
      id: isSelf ? 'me' : doc.id,
      docId: doc.id,
      userId: doc.userId || '',
      email: doc.email || '',
      name: name,
      initial: doc.initial || both(initialOf(name.ar), initialOf(name.en)),
      tone: doc.tone || 'mint',
      level: doc.level || both('', ''),
      tenure: doc.tenure || both('طالب', 'Student'),
      memorised: num(doc.memorised),
      wird: {
        assigned: !!wird,
        surah: (wird && wird.surah) || both('الفاتحة', 'Al-Fatihah'),
        from: wird ? num(wird.from) : 0,
        to: wird ? num(wird.to) : 0,
        done: wird ? num(wird.done) : 0
      },
      last: doc.last || (lastRec ? shortDate(lastRec.at) : both('—', '—')),
      status: doc.status || 'support',
      present: !!doc.present,
      part: num(doc.part),
      streak: num(doc.streak),
      parts: num(doc.parts),
      accuracy: num(doc.accuracy),
      attendance: num(doc.attendance)
    };
  }

  /* ---------- الحلقة الجاية / the next class ---------- */
  function mapSession(doc) {
    return {
      id: doc.id,
      name: doc.name || both('', ''),
      level: doc.level || both('', ''),
      startsAt: doc.startsAt || '',
      durationMin: num(doc.durationMin, 40),
      studentIds: doc.studentIds || [],
      students: num(doc.students, (doc.studentIds || []).length),
      done: !!doc.done,
      zoomCode: doc.zoomCode || '',
      classmates: doc.classmates || []
    };
  }

  function liveFrom(session, roster) {
    var start = toDate(session.startsAt);
    var end = start ? addMinutes(start, session.durationMin) : null;
    var classmates = [];

    roster.slice(0, 3).forEach(function (person) {
      classmates.push({ initial: person.initial, tone: person.tone });
    });

    return {
      name: session.name,
      level: session.level,
      startsInHours: start ? Math.max(0, Math.round((start.getTime() - Date.now()) / 3600000)) : 0,
      students: session.students,
      classmates: classmates,
      extraClassmates: Math.max(0, session.students - classmates.length),
      time: clock(start),
      endTime: clock(end),
      durationMin: session.durationMin,
      zoomCode: session.zoomCode
    };
  }

  /* ---------- متابعة الحفظ / the tracker ---------- */
  function buildTracker(person, ctx) {
    var recs = mine(ctx.recitations, person);

    recs.sort(function (a, b) {
      return String(b.at).localeCompare(String(a.at));
    });

    var week = [];
    var i;

    for (i = 6; i >= 0; i -= 1) {
      var day = new Date();

      day.setDate(day.getDate() - i);

      var verses = 0;

      recs.forEach(function (item) {
        if (dateKey(item.at) === dateKey(day)) {
          verses += Math.max(1, item.to - item.from + 1);
        }
      });

      week.push({ day: day.getDay(), verses: verses });
    }

    var newOnes = recs.filter(function (item) {
      return item.kind === 'new';
    });

    var surahs = newOnes.slice(0, 8).map(function (item) {
      return {
        name: item.surah,
        range: both(arNum(item.from) + '–' + arNum(item.to), item.from + '–' + item.to),
        part: person.part,
        date: shortDate(item.at),
        status: item.status
      };
    });

    var list = recs.slice(0, 6).map(function (item) {
      return {
        name: item.surah,
        range: both(arNum(item.from) + '–' + arNum(item.to), item.from + '–' + item.to),
        date: shortDate(item.at),
        kind: item.kind,
        status: item.status
      };
    });

    var reviews = recs.filter(function (item) {
      return item.status !== 'solid';
    }).slice(0, 5).map(function (item) {
      return {
        id: item.id,
        name: item.surah,
        range: both(arNum(item.from) + '–' + arNum(item.to), item.from + '–' + item.to),
        days: daysSince(item.at)
      };
    });

    var log = [];

    recs.slice(0, 4).forEach(function (item) {
      log.push({
        title: both(
          (item.kind === 'new' ? 'تسميع جديد: ' : 'مراجعة: ') + item.surah.ar + ' ' + arNum(item.from) + '–' + arNum(item.to),
          (item.kind === 'new' ? 'New recitation: ' : 'Revision: ') + item.surah.en + ' ' + item.from + '–' + item.to
        ),
        meta: both(shortDate(item.at).ar + ' · ' + arNum(item.accuracy) + '٪', shortDate(item.at).en + ' · ' + item.accuracy + '%'),
        status: item.status
      });
    });

    var last = recs[0] || null;
    var memorisedValue = both(
      arNum(person.parts) + ' أجزاء · ' + arNum(surahs.length) + ' سورة',
      person.parts + ' juz · ' + surahs.length + ' surahs'
    );

    var lastLine = last
      ? both(
        'الأخير: ' + last.surah.ar + ' ' + arNum(last.from) + '–' + arNum(last.to) + ' · دقة التسميع ' + arNum(last.accuracy) + '٪',
        'Last: ' + last.surah.en + ' ' + last.from + '–' + last.to + ' · ' + last.accuracy + '% accuracy'
      )
      : both('لسه مفيش تسميع مسجّل', 'No recitation recorded yet');

    return {
      memorisedValue: memorisedValue,
      lastLine: lastLine,
      percent: person.memorised,
      week: week,
      surahs: surahs,
      recitations: list,
      reviews: reviews,
      log: log
    };
  }

  /* ---------- الحضور آخر ٧ أيام / attendance for the week ---------- */
  function buildWeek(attendance, roster) {
    var week = [];
    var i;

    for (i = 6; i >= 0; i -= 1) {
      var day = new Date();

      day.setDate(day.getDate() - i);

      var present = 0;
      var total = 0;

      roster.forEach(function (person) {
        var record = null;

        attendance.forEach(function (item) {
          if ((item.studentId === person.docId || item.studentUserId === person.userId) && dateKey(item.at) === dateKey(day)) {
            record = item;
          }
        });

        if (record) {
          total += 1;

          if (record.present) {
            present += 1;
          }
        }
      });

      week.push({ day: day.getDay(), value: total ? Math.round((present / total) * 100) : 0 });
    }

    return week;
  }

  /* ---------- الحالة الكاملة / the whole state ---------- */
  function build(input) {
    var role = input.role === 'sheikh' ? 'sheikh' : 'student';
    var profile = input.profile || {};
    var prefs = input.prefs || {};
    var lessons = (input.lessons || []).map(mapLesson);
    var sessions = (input.sessions || []).map(mapSession);
    var wirds = (input.wirds || []).map(mapWird);
    var recitations = (input.recitations || []).map(mapRecitation);
    var attendance = input.attendance || [];
    var roster = (input.students || []).map(function (doc) {
      return { doc: doc, person: mapStudent(doc, { self: false, wirds: wirds, recitations: recitations }) };
    });
    var people = roster.map(function (item) {
      return item.person;
    });

    var own = null;

    if (role === 'student') {
      var doc = input.student || {
        id: '',
        userId: profile.uid || '',
        email: profile.email || '',
        name: both(fallbackName(profile), fallbackName(profile)),
        level: both('', ''),
        status: 'support',
        profile: profile
      };

      own = mapStudent(doc, { self: true, wirds: wirds, recitations: recitations });
      people = [own];
    }

    var name = fallbackName(profile);
    var sheikhName = both('الشيخ', 'The sheikh');

    if (role === 'student' && own) {
      var ownDoc = input.student;

      if (ownDoc && ownDoc.sheikhName) {
        sheikhName = ownDoc.sheikhName;
      }
    } else if (role === 'sheikh') {
      sheikhName = both(name, name);
    }

    var now = Date.now();
    var upcoming = sessions.filter(function (item) {
      var start = toDate(item.startsAt);

      return start && start.getTime() >= now - 60 * 60000;
    });

    upcoming.sort(function (a, b) {
      return String(a.startsAt).localeCompare(String(b.startsAt));
    });

    var todays = sessions.filter(function (item) {
      return sameDay(item.startsAt, new Date());
    });

    var liveClass = null;

    if (role === 'student' && upcoming.length) {
      var first = upcoming[0];

      if (!first.studentIds.length || (own && first.studentIds.indexOf(own.docId) !== -1)) {
        liveClass = liveFrom(first, people);
      }
    }

    var newest = null;

    if (own) {
      newest = mine(recitations, own).filter(function (item) {
        return item.kind === 'new';
      })[0] || null;
    }

    var due = own ? mine(recitations, own).filter(function (item) {
      return item.status !== 'solid';
    })[0] : null;

    var newMemorisation = {
      exists: !!newest,
      surah: (newest && newest.surah) || (own && own.wird.surah) || both('الفاتحة', 'Al-Fatihah'),
      from: newest ? newest.from : (own ? own.wird.from : 1),
      to: newest ? newest.to : (own ? own.wird.to : 7),
      meta: both('آخر تسميع مسجّل', 'Last recorded recitation')
    };

    var review = {
      exists: !!due,
      surah: (due && due.surah) || both('', ''),
      from: due ? due.from : 0,
      to: due ? due.to : 0,
      pages: due ? Math.max(1, Math.round((due.to - due.from + 1) / 5)) : 0,
      meta: due ? both('مستحقة للمراجعة', 'Due for revision') : both('مفيش مراجعة مستحقة', 'Nothing due'),
      lastSeen: due ? shortDate(due.at) : both('—', '—')
    };

    return {
      version: 3,
      role: role,
      uid: profile.uid || '',
      email: profile.email || '',
      displayName: name,
      linked: role === 'sheikh' || !!(input.student && input.student.userId),
      sheikh: {
        name: sheikhName,
        firstName: both(String(sheikhName.ar).split(' ')[0], String(sheikhName.en).split(' ')[0]),
        initial: both(initialOf(sheikhName.ar), initialOf(sheikhName.en))
      },
      liveClass: liveClass,
      newMemorisation: newMemorisation,
      review: review,
      students: people,
      classesToday: todays.map(function (item) {
        return {
          id: item.id,
          time: clock(item.startsAt),
          name: item.name,
          students: item.students,
          durationMin: item.durationMin,
          done: item.done
        };
      }),
      attendanceWeek: buildWeek(attendance, people),
      lessons: lessons,
      notifications: (input.notifications || []).map(function (doc) {
        return {
          id: doc.id,
          kind: doc.kind || 'info',
          title: doc.title || both('', ''),
          body: doc.body || both('', ''),
          read: doc.read === true,
          at: doc.createdAt || ''
        };
      }).sort(function (a, b) {
        return String(b.at).localeCompare(String(a.at));
      }),
      offers: (input.offers || []).map(function (doc) {
        return {
          id: doc.id,
          title: doc.title || both('', ''),
          body: doc.body || both('', ''),
          price: num(doc.price),
          currency: doc.currency || 'EGP',
          active: doc.active !== false
        };
      }),
      tracker: own ? buildTracker(own, { recitations: recitations }) : emptyTracker(),
      notes: {
        session: String((prefs.notes && prefs.notes.session) || ''),
        lessons: (prefs.notes && prefs.notes.lessons) || {}
      },
      savedLessons: prefs.savedLessons || [],
      reviewMarks: prefs.reviewMarks || {}
    };
  }

  function emptyTracker() {
    return {
      memorisedValue: both('—', '—'),
      lastLine: both('—', '—'),
      percent: 0,
      week: [],
      surahs: [],
      recitations: [],
      reviews: [],
      log: []
    };
  }

  /* ---------- الواجهة العامة / public API ---------- */
  global.WirdModel = {
    build: build,
    both: both,
    arNum: arNum,
    num: num,
    dateKey: dateKey,
    toDate: toDate,
    shortDate: shortDate,
    daysSince: daysSince,
    fallbackName: fallbackName,
    initialOf: initialOf,
    emptyTracker: emptyTracker
  };
}(window));
