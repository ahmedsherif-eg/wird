# وِرد — خطة فايربيز

الخطة دي جاهزة للتنفيذ: كل اللي فيها مكتوب بالتفصيل، والقواعد متجرّبة.
الهدف: حسابات حقيقية + بيانات محفوظة على السيرفر، من غير أي فلوس.

---

## ١. الخدمات اللي هنستخدمها

| الخدمة | هنستخدمها؟ | ليه |
|---|---|---|
| **Authentication** (Email/Password + Google) | ✅ | حسابات الطلبة والشيخ |
| **Cloud Firestore** | ✅ | البيانات: الطلبة، الحلقات، الورد، التسميع، الدروس، الملاحظات |
| **Cloud Storage** | ❌ | محتاج خطة Blaze (بطاقة بنكية) — ومالناش لازمة دلوقتي |
| **Hosting** | ❌ | الموقع على GitHub Pages مجانًا |
| **Cloud Functions** | ❌ | محتاج Blaze |

**مواضيع الفيديو فين؟** الدرس بيخزّن لينك (`mediaUrl`): يوتيوب أو جوجل درايف.
ده مجاني، ومحتاجش Storage ولا بطاقة.

---

## ٢. شكل البيانات

### أ. اللي هيشتغل دلوقتي (النسخة الحالية)

التطبيق كله بيقرأ ويكتب من كائن واحد في localStorage. عشان التبديل يبقى ميكانيكي
من غير ما نلمس كود التطبيق، الموديول بينسخ نفس الكائن زي ما هو على مستند واحد
لكل مستخدم:

```
users/{uid}/app/state
  data       : map     ← نفس محتوى localStorage (wird.data.v2)
  version    : number  ← ٢
  updatedAt  : timestamp
```

حجم البيانات الحالية: **٩ كيلوبايت** لكل مستخدم. حد Firestore للمستند الواحد
**١ ميجابايت** — يعني في مساحة كبيرة جدًا قبل ما نحتاج نقسّم.

**التزامن:** localStorage بيتكتب الأول دايمًا (فالتطبيق عمره ما بيقف)، وبعدها
التغيير بيطلع للسحابة بعد نص ثانية. اللي جاي من السحابة بينزل في localStorage
والصفحات المفتوحة بتعيد رسم نفسها. لو اتنين عدّلوا في نفس اللحظة من جهازين،
آخر تعديل هو اللي بيفوز (بسيط ومقصود في المرحلة دي).

### ب. الشكل النهائي (لما الشيخ والطلبة يبقى لكل واحد حساب)

```
users/{uid}
  email         : string
  displayName   : string
  role          : 'student' | 'sheikh' | 'admin'
  lang          : 'ar' | 'en'
  createdAt     : timestamp
  updatedAt     : timestamp

students/{studentId}
  sheikhId      : string      ← uid الشيخ
  userId        : string|null ← uid الطالب لما يسجّل
  name          : { ar, en }
  initial       : { ar, en }
  level         : { ar, en }
  tone          : string      ← لون الأفاتار
  memorised     : number      ← نسبة الحفظ
  present       : boolean
  status        : 'solid' | 'good' | 'redo' | 'support'
  part          : number
  streak        : number      ← أيام متواصلة
  parts         : number
  accuracy      : number      ← دقة التسميع
  attendance    : number      ← عدد الحلقات
  createdAt     : timestamp
  updatedAt     : timestamp

sessions/{sessionId}          ← الحلقة
  sheikhId      : string
  name          : { ar, en }
  startsAt      : timestamp
  durationMin   : number
  studentIds    : string[]
  done          : boolean
  zoomCode      : string
  createdAt     : timestamp

wirds/{wirdId}                ← الورد اليومي
  studentId     : string
  studentUserId : string
  sheikhId      : string
  surah         : { ar, en }
  from          : number
  to            : number
  done          : number
  date          : 'YYYY-MM-DD'
  updatedAt     : timestamp

recitations/{recitationId}    ← التسميع
  studentId     : string
  studentUserId : string
  sheikhId      : string
  surah         : { ar, en }
  from          : number
  to            : number
  kind          : 'new' | 'revision'
  status        : 'solid' | 'good' | 'redo' | 'support'
  accuracy      : number
  sessionId     : string|null
  at            : timestamp

attendance/{attendanceId}
  studentId     : string
  studentUserId : string
  sheikhId      : string
  sessionId     : string
  present       : boolean
  at            : timestamp

lessons/{lessonId}
  track         : 'tajweed' | 'tafsir' | 'hifz'
  no            : number
  title         : { ar, en }
  desc          : { ar, en }
  durationSec   : number
  views         : number
  tone          : string
  mediaUrl      : string      ← لينك يوتيوب/درايف، مش ملف مرفوع
  published     : boolean
  createdAt     : timestamp

notes/{noteId}
  studentId     : string
  studentUserId : string
  sheikhId      : string
  lessonId      : string|null
  sessionId     : string|null
  body          : string
  updatedAt     : timestamp

admins/{uid}                  ← من الكونسول بس، مفيش كتابة من الموقع
```

**ليه كل ده؟** عشان كل واحد يشوف اللي يخصه بس: الطالب يشوف ورده وتسميعه،
والشيخ يشوف طلبته، ومحدش يقدر يقرا بيانات حد تاني.

---

## ٣. قواعد الأمان

الملف: `firebase/firestore.rules` — الصقه زي ما هو في تاب Rules في الكونسول.

الفكرة:
- مفيش أي قراءة أو كتابة من غير تسجيل دخول (ما عدا اللي مكتوب صريح).
- المستخدم بيعمل مستنده بنفسه، ودور `student` بس. **محدش يقدر يخلّي نفسه شيخ أو أدمن من الموقع.**
- الأدمن بيتضاف من الكونسول في `admins/{uid}`.
- الشيخ بيكتب لطلبته هو بس (`sheikhId == uid`).
- الطالب بيقرا ويكتب اللي بتاعه هو بس.
- أي مجموعة مش مذكورة = مرفوضة.

**الاختبار:** القواعد اتجرّبت فعليًا على محاكي Firestore الرسمي — **٣٤ اختبار، كلهم نجحوا**،
منهم: طالب بيحاول يقرا بيانات زميله (اترفض)، طالب بيحاول يخلّي نفسه شيخ (اترفض)،
شيخ بيحاول يكتب لطالب شيخ تاني (اترفض)، زائر من غير حساب (اترفض).

---

## ٤. الموديول

الملف: `js/firebase.js` — ٢٥٠ سطر تقريبًا، ومش بيلغي أي حاجة في التطبيق.

**إزاي بيشتغل:**

1. التطبيق بيكتب في localStorage زي ما هو (مالوش أي علم بفايربيز).
2. الموديول سامع أي تغيير في التخزين من أي صفحة → بيجمّع التغييرات نص ثانية → بيرفعها.
3. لما البيانات تتغير من جهاز تاني → بينزّلها في localStorage → الصفحات بتعيد رسم نفسها.

**الأمان عند الفشل (مهم):**
- إعدادات فاضية → الموديول بيسكت، مفيش أي طلب شبكة، الموقع شغال عادي.
- النت واقف أو فايربيز وقع → التطبيق بيكمل على localStorage، ومفيش رسالة بتقف قدام المستخدم.
- حد مش داخل بحساب → مفيش أي كتابة للسحابة.

**الواجهة اللي بيعرضها** (لما تعمل شاشة الدخول بعدين):

```js
WirdCloud.signIn(email, password)   // دخول
WirdCloud.signUp(email, password)   // حساب جديد
WirdCloud.signInWithGoogle()        // دخول بجوجل
WirdCloud.resetPassword(email)      // نسيت الباسورد
WirdCloud.signOut()
WirdCloud.onChange(fn)              // الحالة اتغيرت
WirdCloud.status                    // 'off' | 'signed-out' | 'syncing' | 'synced' | 'error'
```

---

## ٥. الحدود المجانية (خطة Spark)

الأرقام دي من صفحة أسعار فايربيز الرسمية، ومفيش عليها أي فلوس ولا بطاقة بنكية.

| البند | المجاني | احتياجك المتوقّع |
|---|---|---|
| قراءات Firestore | ٥٠٠٠٠ قراءة في اليوم | ~٧٢٠ في **الشهر** (٨ مستخدمين × ٣ فتحات × ٣٠ يوم) |
| كتابات Firestore | ٢٠٠٠٠ كتابة في اليوم | مئات في الشهر |
| حذف Firestore | ٢٠٠٠٠ في اليوم | صفر تقريبًا |
| تخزين Firestore | ١ جيجابايت | ٩ كيلو × ٨ = **٧٢ كيلوبايت** |
| خروج الشبكة | ١٠ جيجا في الشهر | أقل من ١٠ ميجا |
| Authentication | مجاني | ٨ حسابات |
| Storage | ❌ محتاج Blaze + بطاقة | مش مستخدم |

**الخلاصة:** استهلاكك أقل من **٢٪** من حد يوم واحد، وإنت بتستخدم الشهر كله.
يعني مش هتدفع جنيه، ومش هيطلب منك بطاقة أصلًا.

**إمتى تبدأ التكلفة؟** لو وصلت لحوالي ٥٠ ألف قراءة في اليوم — يعني آلاف الطلبة
بيفتحوا التطبيق كل يوم. ساعتها بس هتحتاج خطة Blaze، وساعتها هتبقى بتكسب فلوس
أصلًا تغطيها.

**ملاحظة على GitHub Pages:** حد الباندويث عنده **١٠٠ جيجا في الشهر** (سوفت ليمت).
بالصفحة الـ ٢ ميجا دي، يعني حوالي **٥٠ ألف فتحة** في الشهر. كفاية جدًا للبداية.

⚠️ **نقطة قانونية مهمة:** شروط GitHub Pages بتقول إنه مش مخصص لموقع بيزنس تجاري.
وِرد دلوقتي موقع تعريفي وتجريبي — تمام. لكن لما يبقى خدمة مدفوعة فعلية، لازم
يتنقل على استضافة مخصصة (Firebase Hosting أو Cloudflare Pages)، والملف يتخفّف الأول.
