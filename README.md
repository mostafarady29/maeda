<div dir="rtl">

# مائدة (MAEDA) — منصة QR للمطاعم: منيو وطلب من الطاولة + شاشة مطبخ + لوحة تحكم

منصة SaaS للمطاعم والكافيهات: كل طاولة عليها كود QR، العميل يمسحه من الموبايل يفتح المنيو بالصور ويضيف للسلة ويرسل الطلب، المطبخ يستلم الطلب في ثانية على شاشة KDS، والعميل يتابع حالة طلبه لحظة بلحظة — بدون تطبيق وبدون تسجيل.

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-c0512f?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3f5b3a?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-c0512f?style=flat-square&logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-3f5b3a?style=flat-square&logo=sqlite&logoColor=white)
[![Live Demo](https://img.shields.io/badge/Live_Demo-maeda.onrender.com-c0512f?style=flat-square&logo=render&logoColor=white)](https://maeda.onrender.com)

🌐 **تجربة مباشرة:** <https://maeda.onrender.com>

![الصفحة الرئيسية لمائدة](docs/screenshots/01-landing-hero.jpg)

> مطعم العرض التجريبي: **زيتون** — 6 أقسام، 28 صنفًا بالصور، 12 طاولة، وطلبات تجريبية جاهزة.

## المزايا

- **منيو رقمي بالصور لكل طاولة:** رابط واحد لكل طاولة (`/menu?table=5`) — المنيو بأقسامه والبحث والأصناف المميزة، وسلة تُحفظ أثناء التنقل، وإرسال الطلب مباشرة بدون تسجيل أو تحميل تطبيق.
- **كود طلب للتتبع:** كل طلب يأخذ كودًا فريدًا بصيغة `ZT-####` وصفحة تتبع `/order/ZT-####` تعرض حالة الطلب خطوة بخطوة وتتحدث تلقائيًا كل 3.5 ثانية.
- **شاشة مطبخ KDS (`/kitchen`):** الطلبات الجديدة تظهر فورًا (تحديث تلقائي كل 4 ثانية) مع انتقال الحالة: جديد ← قيد التحضير ← جاهز ← تم التقديم، وإلغاء الطلب.
- **لوحة تحكم المطعم (`/admin`):**
  - **نظرة عامة:** إحصائيات اليوم، الإيراد، متوسط قيمة الطلب، أكثر الأصناف مبيعًا، وتوزيع الطلبات على الأقسام.
  - **إدارة الطلبات:** بحث وفلترة حسب الحالة والطاولة وتغيير الحالة.
  - **إدارة المنيو:** إضافة صنف جديد بصورته وسعره وقسمه، وتبديل التوفر والإبراز لأي صنف بضغطة واحدة.
  - **الطاولات وأكواد QR:** توليد أكواد QR حقيقية (SVG) لكل طاولة من 1 إلى 12 مع رابط المنيو وزر طباعة.
- **هوية بصرية دافئة خاصة:** ألوان الطين والرمان والزيتون والكريمي، خطا Cairo و IBM Plex Sans Arabic، ومجموعة أيقونات ورسومات خاصة.
- **واجهة عربية RTL كاملة ومتجاوبة** (موبايل / تابلت / ديسكتوب).

## لقطات الشاشة

| الصفحة الرئيسية | مميزات المنصة |
|---|---|
| ![](docs/screenshots/01-landing-hero.jpg) | ![](docs/screenshots/02-landing-features.jpg) |

| معاينة المنيو | المنيو مع السلة |
|---|---|
| ![](docs/screenshots/03-landing-menu-preview.jpg) | ![](docs/screenshots/04-menu-with-cart.jpg) |

| شاشة المطبخ KDS | تتبع الطلب — جاهز للاستلام |
|---|---|
| ![](docs/screenshots/05-kitchen-kds.jpg) | ![](docs/screenshots/06-order-tracking-ready.jpg) |

| لوحة التحكم — نظرة عامة | إدارة الطلبات |
|---|---|
| ![](docs/screenshots/07-admin-overview.jpg) | ![](docs/screenshots/08-admin-orders.jpg) |

| إدارة المنيو | الطاولات وأكواد QR |
|---|---|
| ![](docs/screenshots/09-admin-menu.jpg) | ![](docs/screenshots/10-admin-qr-tables.jpg) |

| المنيو على الموبايل | تتبع الطلب على الموبايل |
|---|---|
| <img src="docs/screenshots/11-menu-mobile-with-bar.jpg" width="250" alt="المنيو على الموبايل" /> | <img src="docs/screenshots/12-order-tracking-mobile.jpg" width="250" alt="تتبع الطلب على الموبايل" /> |

## التقنيات

| الطبقة | التفاصيل |
|---|---|
| الواجهة | Next.js 16.5.3 (App Router) · React 19.3.1 · TypeScript · Tailwind CSS v4 |
| الخلفية | Route Handlers (REST API) — إنشاء الطلبات وتحديث حالاتها وإدارة المنيو |
| قاعدة البيانات | SQLite عبر `node:sqlite` المدمجة في Node.js — بدون خدمات خارجية، إنشاء الجداول والبيانات التجريبية تلقائيًا |
| أكواد QR | مكتبة `qrcode` لتوليد QR SVG حقيقي لكل طاولة |
| الخطوط | Cairo و IBM Plex Sans Arabic عبر Google Fonts |

## التشغيل المحلي

**المتطلبات:** Node.js 22.13 أو أحدث (مُختبر على Node 24.24.0 و 26.15).

```bash
npm install
npm run build
npm run start
# ثم افتح http://localhost:3002
```

للتطوير: `npm run dev` (يعمل أيضًا على المنفذ 3002).

### روابط التجربة

| الرابط | الوصف |
|---|---|
| `/` | الصفحة الرئيسية للمنصة |
| `/menu?table=5` | منيو مطعم «زيتون» على الطاولة رقم 5 |
| `/order/ZT-####` | تتبع الطلب (يظهر الكود بعد إرسال الطلب) |
| `/kitchen` | شاشة المطبخ KDS |
| `/admin` | لوحة تحكم المطعم — نظرة عامة |
| `/admin/orders` | إدارة الطلبات |
| `/admin/menu` | إدارة المنيو |
| `/admin/tables` | الطاولات وأكواد QR |

### متغيرات البيئة

| المتغير | الوصف | الافتراضي |
|---|---|---|
| `MAEDA_DB_PATH` | مسار ملف قاعدة البيانات | `data/maeda.db` |

> القاعدة تُنشأ وتُملأ ببيانات تجريبية تلقائيًا عند أول تشغيل. لإعادة التهيئة احذف ملفات `data/maeda.db*` وأعد تشغيل التطبيق.

## النشر على Render

المشروع منشور على الخطة المجانية: **<https://maeda.onrender.com>**

- `render.yaml` جاهز للنشر كـ Blueprint، و`scripts/start.mjs` يقرأ متغير `PORT` الذي يحدده Render تلقائيًا (محليًا يظل المنفذ 3002).
- **الخطة المجانية:** الخدمة تنام بعد فترة خمول (أول طلب بعدها قد يستغرق ~50 ثانية للاستيقاظ)، وملف SQLite مؤقت — تُعاد تهيئة البيانات التجريبية عند إعادة التشغيل أو إعادة النشر.
- **بيانات دائمة:** استخدم خطة Render المدفوعة مع Persistent Disk (مثلاً Mount Path: `/var/data`) واضبط `MAEDA_DB_PATH=/var/data/maeda.db`.
- أوقات العرض مثبتة على توقيت القاهرة (`Africa/Cairo`) في الخادم والمتصفح، لذا لا يظهر اختلاف بين الـ SSR والمتصفح.

## واجهات REST API

| الطريقة | المسار | الوصف |
|---|---|---|
| `GET` | `/api/menu` | المنيو كاملًا (أقسام وأصناف) |
| `POST` | `/api/menu` | إضافة صنف جديد |
| `PATCH` | `/api/menu/:id` | تعديل التوفر / الإبراز لصنف |
| `GET` | `/api/orders` | قائمة الطلبات (مع فلترة اختيارية) |
| `POST` | `/api/orders` | إنشاء طلب جديد وإرجاع كوده `ZT-####` |
| `GET` | `/api/orders/:code` | حالة طلب وكوده |
| `PATCH` | `/api/orders/:code` | تحديث حالة الطلب (`new` / `preparing` / `ready` / `served` / `cancelled`) |

## هيكل المشروع

```
public/
└── dishes/                 # 21 صورة طبق
src/
├── app/
│   ├── page.tsx            # الصفحة الرئيسية
│   ├── menu/               # المنيو (مع السلة والطلب)
│   ├── order/[code]/       # تتبع الطلب
│   ├── kitchen/            # شاشة المطبخ KDS
│   ├── admin/              # لوحة التحكم (نظرة عامة، طلبات، منيو، طاولات)
│   └── api/                # Route Handlers (REST API)
├── components/             # مكوّنات الواجهة (admin, kitchen, menu, order)
├── lib/
│   ├── db.ts               # قاعدة البيانات + البيانات التجريبية
│   ├── data.ts             # استعلامات البيانات
│   └── format.ts           # حالات الطلب وتنسيق الأرقام والعملة
└── types/
```

## ملاحظات

- جميع الأصناف والأسعار والطلبات السابقة **بيانات تجريبية (Seed)** لأغراض العرض، وأي طلب جديد يُحفظ فعليًا في قاعدة البيانات.
- صور الأطباق التجريبية من [TheMealDB](https://www.themealdb.com/) و [TheCocktailDB](https://www.thecocktaildb.com/) — استبدلها بصور المطعم الحقيقية لأي مطبوعة فعلية.
- للنشر العام استخدم منصة ذات قرص دائم (Render / Railway / VPS) واضبط `MAEDA_DB_PATH` على مسار القرص — نظام ملفات Vercel المؤقت لا يصلح لكتابة SQLite.
- المشروع قابل للتخصيص الكامل باسم المطعم: المنيو والأسعار والألوان، وربط الطلبات بالدفع الإلكتروني أو الواتساب.

</div>
