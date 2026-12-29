import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Logo } from "@/components/Logo";
import { Icon } from "@/components/icons";
import { DishVisual } from "@/components/DishVisual";
import { listFeaturedItems } from "@/lib/data";
import { formatEGP } from "@/lib/format";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: "qr",
    title: "منيو QR لكل طاولة",
    text: "اطبع كود QR واحد لكل طاولة، والعميل يفتح منيو مطعمك بالكامل على موبايله في ثانية — من غير تحميل أي تطبيق.",
    tone: "bg-brand-50 text-brand-700",
  },
  {
    icon: "send",
    title: "طلب فوري من الطاولة",
    text: "العميل يختار أطباقه ويرسل الطلب، فيوصل للمطبخ فورًا برقم طلب ورقم الطاولة بدون انتظار الجرسون.",
    tone: "bg-sand-100 text-sand-600",
  },
  {
    icon: "chefHat",
    title: "شاشة مطبخ KDS حيّة",
    text: "شاشة مخصصة للمطبخ بأعمدة: جديد، قيد التحضير، جاهز للتقديم — مع مؤقّت لكل تذكرة وتنبيه للتذاكر المتأخرة.",
    tone: "bg-olive-100 text-olive-700",
  },
  {
    icon: "timer",
    title: "تتبّع لحظي للطلب",
    text: "كل عميل يتابع حالة طلبه لحظة بلحظة من موبايله: تم الاستلام ← قيد التحضير ← جاهز ← تم التقديم.",
    tone: "bg-sky-50 text-sky-700",
  },
  {
    icon: "chart",
    title: "لوحة تحكم ومبيعات",
    text: "إيرادات اليوم والأسبوع، متوسط الفاتورة، الأصناف الأكثر مبيعًا، وأداء كل قسم — كله في نظرة واحدة.",
    tone: "bg-brand-50 text-brand-700",
  },
  {
    icon: "tag",
    title: "إدارة منيو لحظية",
    text: "أضف صنفًا جديدًا أو أخفِ صنفًا نفد من المطبخ بضغطة واحدة، ويتحدّث المنيو فورًا عند كل الطاولات.",
    tone: "bg-olive-100 text-olive-700",
  },
];

const STEPS = [
  { n: "١", title: "امسح الكود", text: "العميل يوجّه كاميرا الموبايل لكود QR على الطاولة ويُفتح المنيو فورًا برقم الطاولة.", icon: "qr" },
  { n: "٢", title: "اختَر أطباقك", text: "يتصفح الأقسام بالصور والأسعار، يضيف للسلة ويكتب ملاحظاته الخاصة.", icon: "utensils" },
  { n: "٣", title: "أرسل الطلب", text: "الطلب يظهر مباشرة على شاشة المطبخ بتذكرة مرقّمة ووقت الاستلام.", icon: "send" },
  { n: "٤", title: "تابع حتى التقديم", text: "المطبخ يحدّث الحالة، والعميل يشاهد التقدّم لحظة بلحظة حتى وصول الطلب لطاولته.", icon: "checkCircle" },
];

const PRICING = [
  {
    name: "كافيه",
    price: 499,
    tagline: "للكافيهات والمحلات الصغيرة",
    features: ["طاولات حتى ١٠", "منيو QR كامل بالصور", "شاشة مطبخ KDS", "تتبّع الطلب للعميل", "تقارير المبيعات اليومية"],
    cta: "ابدأ الآن",
    featured: false,
  },
  {
    name: "مطعم",
    price: 999,
    tagline: "الأكثر اختيارًا للمطاعم المتوسطة",
    features: [
      "طاولات غير محدودة",
      "كل مميزات باقة الكافيه",
      "أقسام وأصناف غير محدودة",
      "أصناف مميزة وشارات مخصصة",
      "تقارير أسبوعية وأكثر مبيعًا",
      "دعم فني على واتساب",
    ],
    cta: "الأكثر طلبًا",
    featured: true,
  },
  {
    name: "فروع",
    price: 1999,
    tagline: "لسلاسل المطاعم متعددة الفروع",
    features: ["كل مميزات باقة المطعم", "فروع متعددة بلوحة واحدة", "تقارير مقارنة بين الفروع", "طباعة أكواد QR لكل الفروع", "تدريب فريق العمل", "مدير حساب مخصص"],
    cta: "تواصل معنا",
    featured: false,
  },
];

const WEEK = [
  { d: "السبت", v: 48 },
  { d: "الأحد", v: 62 },
  { d: "الاثنين", v: 55 },
  { d: "الثلاثاء", v: 74 },
  { d: "الأربعاء", v: 68 },
  { d: "الخميس", v: 92 },
  { d: "الجمعة", v: 80 },
];

export default function LandingPage() {
  const featured = listFeaturedItems(6);

  return (
    <div className="min-h-screen bg-surface">
      <SiteHeader />

      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-32 -top-24 h-[420px] w-[420px] rounded-full bg-brand-100/60 blur-3xl" />
          <div className="absolute -left-24 top-40 h-[360px] w-[360px] rounded-full bg-sand-200/50 blur-3xl" />
        </div>

        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:pb-20 lg:pt-16">
          {/* Copy */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-sm backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
              </span>
              منصة الطلب من الطاولة للمطاعم العربية
            </span>

            <h1 className="mt-5 font-display text-[2.6rem] font-black leading-[1.18] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              منيو <span className="relative inline-block text-brand-700">QR<span className="absolute inset-x-0 -bottom-1 h-1.5 rounded-full bg-sand-300/80" /></span> ذكي
              <br />
              يخلّي كل طاولة
              <span className="bg-gradient-to-l from-brand-600 via-brand-500 to-sand-500 bg-clip-text text-transparent"> تطلب لوحدها</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15.5px] leading-8 text-muted sm:text-base">
              <strong className="font-bold text-ink">مائدة</strong> تحوّل منيو مطعمك الورقي إلى تجربة رقمية متكاملة: العميل يمسح الكود على
              الطاولة، يطلب من موبايله، والمطبخ يستلم التذكرة في نفس اللحظة — مع شاشة KDS حيّة، تتبّع لحظي، ولوحة تحكم
              تعرف منها مبيعاتك وأكثر أطباقك مبيعًا.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/menu?table=5"
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-brand-700 px-6 py-4 text-[15px] font-extrabold text-white shadow-xl shadow-brand-900/25 transition hover:-translate-y-0.5 hover:bg-brand-800"
              >
                <Icon name="qr" className="h-5 w-5" />
                جرّب المنيو كعميل
                <Icon name="arrowLeft" className="h-4 w-4 transition group-hover:-translate-x-1" />
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2.5 rounded-2xl border border-line bg-white px-6 py-4 text-[15px] font-bold text-ink shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:bg-brand-50"
              >
                <Icon name="chart" className="h-5 w-5 text-brand-600" />
                افتح لوحة المطعم
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] font-semibold text-muted">
              <span className="inline-flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-olive-100 text-olive-700"><Icon name="check" className="h-3.5 w-3.5" /></span>
                بدون تحميل تطبيق
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-olive-100 text-olive-700"><Icon name="check" className="h-3.5 w-3.5" /></span>
                بدون تسجيل للعميل
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-olive-100 text-olive-700"><Icon name="check" className="h-3.5 w-3.5" /></span>
                تحديث لحظي للمطبخ
              </span>
            </div>
          </div>

          {/* Visual */}
          <div className="relative mx-auto w-full max-w-[540px]">
            <div className="ember-gradient relative overflow-hidden rounded-[2.6rem] p-6 shadow-2xl shadow-brand-950/40 sm:p-8">
              <div className="dots-warm-light pointer-events-none absolute inset-0 opacity-60" />
              <div className="pointer-events-none absolute -left-10 top-16 h-40 w-40 rounded-full bg-sand-400/30 blur-2xl" />

              <div className="relative flex items-start justify-between text-white">
                <div>
                  <p className="text-[11px] font-bold text-brand-100/80">لوحة المطعم — اليوم</p>
                  <p className="mt-1 font-display text-2xl font-extrabold">٤٨ طلبًا</p>
                  <p className="mt-1 text-xs text-brand-100/80">متوسط التحضير ١٤ دقيقة</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-emerald-200 ring-1 ring-white/15">
                  <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-emerald-300" />
                  مباشر
                </span>
              </div>

              {/* mini bars */}
              <div className="relative mt-6 flex h-24 items-end gap-2 rounded-2xl bg-white/[0.07] p-3 ring-1 ring-white/10">
                {WEEK.map((w, i) => (
                  <div key={w.d} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className={`w-full rounded-t-md ${i === 5 ? "bg-sand-300" : "bg-white/30"}`}
                      style={{ height: `${Math.round(w.v * 0.62)}px` }}
                    />
                    <span className="text-[8px] font-semibold text-white/55">{w.d.slice(0, 4)}</span>
                  </div>
                ))}
              </div>

              {/* phone */}
              <div className="relative mx-auto mt-8 w-[252px] rounded-[2.4rem] border-[7px] border-ink bg-cream shadow-2xl shadow-black/40 sm:w-[268px]">
                <div className="absolute left-1/2 top-2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-ink/80" />
                <div className="overflow-hidden rounded-[1.95rem] bg-surface">
                  <div className="flex items-center justify-between bg-surface px-4 pb-2 pt-5">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-olive-500 to-olive-800 text-white">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M4 19c5-1 11-5 14-14" /></svg>
                      </span>
                      <div>
                        <p className="font-display text-[13px] font-extrabold leading-none text-ink">زيتون</p>
                        <p className="mt-1 text-[9px] font-semibold text-muted">طاولة ٥ • منيو QR</p>
                      </div>
                    </div>
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-brand-700 shadow-sm ring-1 ring-line">
                      <Icon name="bag" className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="space-y-2.5 p-3">
                    {featured.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-[0_6px_18px_-12px_rgba(36,22,17,0.35)] ring-1 ring-line/70">
                        <div className="h-[62px] w-[62px] shrink-0 overflow-hidden rounded-xl">
                          <DishVisual name={item.name} emoji={item.emoji} imageUrl={item.image_url} slug={item.category_slug} emojiClassName="text-2xl" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12.5px] font-extrabold text-ink">{item.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-muted">{item.category_name}</p>
                          <div className="mt-1.5 flex items-center justify-between">
                            <span className="text-[12px] font-extrabold text-brand-700">{formatEGP(item.price)}</span>
                            <span className="grid h-6 w-6 place-items-center rounded-lg bg-brand-700 text-white">
                              <Icon name="plus" className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mx-3 mb-3 flex items-center justify-between rounded-2xl bg-brand-800 px-4 py-3 text-white">
                    <div className="flex items-center gap-2">
                      <Icon name="bag" className="h-4 w-4" />
                      <span className="text-[11px] font-bold">٣ أصناف في السلة</span>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-brand-800">إرسال الطلب</span>
                  </div>
                </div>
              </div>

              {/* floating chips */}
              <div className="animate-floaty absolute right-5 top-[198px] hidden items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-xl shadow-black/20 sm:flex">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-100 text-amber-700">
                  <Icon name="bell" className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold text-ink">طلب جديد • ZT-1058</p>
                  <p className="text-[10px] font-semibold text-muted">طاولة ٧ • ٣ أصناف</p>
                </div>
              </div>
              <div className="animate-floaty-slow absolute bottom-24 left-4 hidden items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-xl shadow-black/20 sm:flex">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-olive-100 text-olive-700">
                  <Icon name="chefHat" className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold text-ink">المطبخ: جاهز للتقديم</p>
                  <p className="text-[10px] font-semibold text-muted">طاولة ٣ • كفتة مشوية</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* stats strip */}
        <div className="border-y border-line/70 bg-white/60">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-5 py-6 sm:px-8 lg:grid-cols-4">
            {[
              { k: "٤٠٪", v: "زيادة متوقعة في متوسط الفاتورة", i: "trending" },
              { k: "١٤ د", v: "متوسط زمن التحضير في العرض التجريبي", i: "timer" },
              { k: "٠ تطبيقات", v: "العميل يطلب من المتصفح مباشرة", i: "qr" },
              { k: "٢٤/٧", v: "متابعة الطلبات بدون انتظار الجرسون", i: "clock" },
            ].map((s) => (
              <div key={s.k} className="flex items-center gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <Icon name={s.i} className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-xl font-extrabold leading-none text-ink">{s.k}</p>
                  <p className="mt-1 text-[11.5px] font-semibold leading-4 text-muted">{s.v}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ FEATURES ============================ */}
      <section id="features" className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-extrabold tracking-wide text-brand-700">كل اللي مطعمك محتاجه</span>
          <h2 className="mt-2 font-display text-3xl font-black leading-snug text-ink sm:text-[2.35rem]">
            منظومة كاملة من الطاولة… للمطبخ… لحساب المبيعات
          </h2>
          <p className="mt-3 text-[15px] leading-8 text-muted">
            مائدة مش مجرد منيو إلكتروني — دي دورة الطلب كاملة: العميل يطلب، المطبخ ينفّذ، والإدارة تتابع الأرقام لحظة بلحظة.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.title} className="group rounded-3xl border border-line/80 bg-white p-6 shadow-[0_10px_30px_-24px_rgba(36,22,17,0.35)] transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_22px_45px_-26px_rgba(154,51,28,0.4)]">
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${f.tone}`}>
                <Icon name={f.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-lg font-extrabold text-ink">{f.title}</h3>
              <p className="mt-2 text-[13.5px] leading-7 text-muted">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ============================== HOW ============================== */}
      <section id="how" className="border-y border-line/70 bg-white/70">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-extrabold tracking-wide text-olive-700">رحلة الطلب في ٤ خطوات</span>
              <h2 className="mt-2 font-display text-3xl font-black text-ink sm:text-[2.1rem]">من مسح الكود… لحد وصول الطلب</h2>
            </div>
            <Link href="/menu?table=5" className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-700 hover:text-brand-800">
              جرّب الرحلة بنفسك
              <Icon name="arrowLeft" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.n} className="relative rounded-3xl bg-surface p-6 ring-1 ring-line/80">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-700 text-white shadow-lg shadow-brand-900/20">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <span className="font-display text-4xl font-black text-brand-100">{s.n}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-extrabold text-ink">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-7 text-muted">{s.text}</p>
                {i < STEPS.length - 1 && (
                  <span className="absolute -left-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-600 shadow ring-1 ring-line lg:grid">
                    <Icon name="chevronLeft" className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== MENU PREVIEW ============================== */}
      <section id="menu" className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-extrabold tracking-wide text-brand-700">المنيو الحي — مطعم زيتون</span>
            <h2 className="mt-2 font-display text-3xl font-black text-ink sm:text-[2.1rem]">أطباق بتفتح النفس… وصور حقيقية من المنيو</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-8 text-muted">
              دي أطباق مختارة من المنيو الحقيقي للعرض التجريبي «زيتون». افتح المنيو الكامل عشان تشوف الأقسام الستة، السلة، وإرسال الطلب.
            </p>
          </div>
          <Link
            href="/menu?table=5"
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-brand-700 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
          >
            افتح المنيو الكامل
            <Icon name="arrowLeft" className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => (
            <article key={item.id} className="group overflow-hidden rounded-3xl border border-line/80 bg-white shadow-[0_14px_40px_-28px_rgba(36,22,17,0.45)] transition hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgba(154,51,28,0.45)]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="h-full w-full transition duration-500 group-hover:scale-[1.04]">
                  <DishVisual name={item.name} emoji={item.emoji} imageUrl={item.image_url} slug={item.category_slug} emojiClassName="text-7xl" />
                </div>
                {item.badge && (
                  <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-brand-700 shadow-md backdrop-blur">
                    {item.badge}
                  </span>
                )}
                <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 rounded-full bg-ink/75 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur">
                  <Icon name="clock" className="h-3 w-3" />
                  {item.prep_minutes} د
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold text-olive-700">{item.category_name}</p>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-ink">{item.name}</h3>
                  </div>
                  <span className="shrink-0 rounded-xl bg-brand-50 px-3 py-1.5 font-display text-sm font-extrabold text-brand-700">{formatEGP(item.price)}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ============================== DASHBOARD PREVIEW ============================== */}
      <section id="dashboard" className="relative overflow-hidden bg-ink py-20 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-60">
          <div className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-brand-700/40 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-olive-700/30 blur-3xl" />
        </div>
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <span className="text-xs font-extrabold tracking-wide text-sand-300">لوحة تحكم المطعم</span>
            <h2 className="mt-2 font-display text-3xl font-black leading-snug sm:text-[2.35rem]">
              أرقام مطعمك قدامك… <span className="text-sand-300">من غير دفتر ولا حسابات يدوية</span>
            </h2>
            <p className="mt-4 text-[15px] leading-8 text-white/70">
              شوف إيرادات اليوم، متوسط الفاتورة، الطلبات النشطة على الطاولات، الأصناف الأكثر مبيعًا، ومبيعات كل قسم خلال آخر ٧ أيام — كله
              بيتحدّث لحظة بلحظة مع كل طلب جديد.
            </p>
            <ul className="mt-6 space-y-3 text-sm font-semibold text-white/85">
              {["مؤشرات فورية: طلبات اليوم، الإيراد، متوسط الفاتورة", "رسم بياني لمبيعات الأسبوع", "أكثر ٥ أصناف مبيعًا وتوزيع الأقسام", "إدارة الطلبات والمنيو من أي متصفح"].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sand-400/20 text-sand-300"><Icon name="check" className="h-3.5 w-3.5" /></span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admin" className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-ink transition hover:bg-sand-100">
                <Icon name="chart" className="h-4.5 w-4.5 text-brand-700" />
                افتح لوحة التحكم
              </Link>
              <Link href="/kitchen" className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">
                <Icon name="chefHat" className="h-4.5 w-4.5 text-sand-300" />
                شاشة المطبخ
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur sm:p-6">
            <div className="grid grid-cols-3 gap-3">
              {[
                { l: "إيراد اليوم", v: "٩٬٤٥٠ ج.م", i: "wallet", c: "text-sand-300" },
                { l: "طلبات اليوم", v: "٤٨", i: "receipt", c: "text-emerald-300" },
                { l: "متوسط الفاتورة", v: "١٩٧ ج.م", i: "trending", c: "text-brand-300" },
              ].map((k) => (
                <div key={k.l} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-white/60">{k.l}</span>
                    <Icon name={k.i} className={`h-4 w-4 ${k.c}`} />
                  </div>
                  <p className="mt-2 font-display text-xl font-extrabold">{k.v}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-white/80">مبيعات آخر ٧ أيام</p>
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">+١٨٪ عن الأسبوع اللي فات</span>
              </div>
              <div className="mt-5 flex h-32 items-end gap-2.5">
                {WEEK.map((w, i) => (
                  <div key={w.d} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-24 w-full items-end justify-center">
                      <div
                        className={`w-full max-w-[34px] rounded-t-lg ${i === 5 ? "bg-gradient-to-t from-sand-500 to-sand-300" : "bg-white/20"}`}
                        style={{ height: `${Math.round(w.v * 0.92)}px` }}
                      />
                    </div>
                    <span className="text-[9px] font-semibold text-white/50">{w.d.slice(0, 4)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { n: "مشكل مشاوي زيتون", q: "٣٢ طلبًا", e: "🍖" },
                { n: "شيش طاووق", q: "٢٨ طلبًا", e: "🍗" },
              ].map((t, i) => (
                <div key={t.n} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-lg">{t.e}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold">{t.n}</p>
                    <p className="text-[10.5px] text-white/55">{t.q}</p>
                  </div>
                  <span className="font-display text-sm font-extrabold text-sand-300">#{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================== PRICING ============================== */}
      <section id="pricing" className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-extrabold tracking-wide text-brand-700">باقات واضحة بدون مفاجآت</span>
          <h2 className="mt-2 font-display text-3xl font-black text-ink sm:text-[2.3rem]">اشترك بالباقة اللي تناسب حجم مطعمك</h2>
          <p className="mt-3 text-[15px] leading-8 text-muted">كل الباقات تشمل تشغيل كامل، تدريب الفريق، ودعم فني بالعربي.</p>
        </div>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
          {PRICING.map((p) => (
            <div
              key={p.name}
              className={`relative flex flex-col rounded-[1.8rem] p-7 ${
                p.featured
                  ? "bg-gradient-to-b from-brand-800 to-brand-950 text-white shadow-2xl shadow-brand-950/35 ring-1 ring-brand-700 lg:-translate-y-3"
                  : "border border-line/80 bg-white text-ink shadow-sm"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3.5 right-1/2 translate-x-1/2 rounded-full bg-sand-300 px-4 py-1.5 text-[11px] font-extrabold text-brand-950 shadow">الأكثر اختيارًا</span>
              )}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-xl font-extrabold">{p.name}</h3>
                  <p className={`mt-1 text-xs font-semibold ${p.featured ? "text-brand-100/75" : "text-muted"}`}>{p.tagline}</p>
                </div>
                <span className={`grid h-11 w-11 place-items-center rounded-2xl ${p.featured ? "bg-white/10 text-sand-300" : "bg-brand-50 text-brand-700"}`}>
                  <Icon name="sparkles" className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-6 flex items-end gap-1.5">
                <span className="font-display text-4xl font-black">{p.price.toLocaleString("ar-EG")}</span>
                <span className={`pb-1.5 text-sm font-bold ${p.featured ? "text-brand-100/75" : "text-muted"}`}>ج.م / شهر</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className={`flex items-center gap-2.5 text-[13.5px] font-semibold ${p.featured ? "text-white/90" : "text-ink/80"}`}>
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${p.featured ? "bg-sand-300/20 text-sand-300" : "bg-olive-100 text-olive-700"}`}>
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={p.name === "فروع" ? "#contact" : "/admin"}
                className={`mt-7 inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold transition ${
                  p.featured ? "bg-white text-brand-900 hover:bg-sand-100" : "bg-brand-700 text-white hover:bg-brand-800"
                }`}
              >
                {p.cta}
                <Icon name="arrowLeft" className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted">* الأسعار توضيحية لعرض تجريبي — يمكن تخصيص العرض حسب عدد الفروع والطاولات.</p>
      </section>

      {/* ============================== CTA ============================== */}
      <section id="contact" className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8">
        <div className="ember-gradient relative overflow-hidden rounded-[2.4rem] px-7 py-12 text-white sm:px-12 sm:py-14">
          <div className="dots-warm-light absolute inset-0 opacity-70" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-black leading-snug sm:text-[2.3rem]">جاهز تشوف مائدة على مطعمك؟</h2>
              <p className="mt-3 text-[15px] leading-8 text-white/75">
                جرّب العرض التجريبي الحي دلوقتي: اطلب من طاولة ٥، شوف الطلب على شاشة المطبخ، وتابع لوحة المطعم. نسخة تجريبية كاملة
                جاهزة للتركيب على استضافتك أو استضافتنا.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/menu?table=5" className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-4 text-sm font-extrabold text-brand-900 shadow-xl transition hover:-translate-y-0.5 hover:bg-sand-100">
                <Icon name="utensils" className="h-4.5 w-4.5" />
                اطلب من طاولة ٥
              </Link>
              <Link href="/admin" className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15">
                <Icon name="grid" className="h-4.5 w-4.5" />
                استكشف لوحة التحكم
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== FOOTER ============================== */}
      <footer className="border-t border-line/70 bg-white/60">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-8 px-5 py-10 sm:px-8 lg:flex-row lg:items-center">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-[13px] leading-7 text-muted">
              مائدة — منصة عربية للمنيو الرقمي والطلب من الطاولة وشاشة المطبخ، مبنية بـ Next.js وNode.js وSQLite.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-x-12 gap-y-2.5 text-sm font-semibold text-muted">
            <Link className="hover:text-brand-700" href="/menu?table=5">المنيو التجريبي</Link>
            <Link className="hover:text-brand-700" href="/admin">لوحة المطعم</Link>
            <Link className="hover:text-brand-700" href="/kitchen">شاشة المطبخ</Link>
            <Link className="hover:text-brand-700" href="/admin/tables">أكواد QR للطاولات</Link>
            <Link className="hover:text-brand-700" href="/admin/orders">إدارة الطلبات</Link>
            <Link className="hover:text-brand-700" href="/admin/menu">إدارة المنيو</Link>
          </nav>
        </div>
        <div className="border-t border-line/70 py-5 text-center text-xs text-muted">
          © {new Date().getFullYear()} مائدة MAEDA — عرض تجريبي لمحفظة الأعمال. مطعم «زيتون» تجريبي بالكامل.
        </div>
      </footer>
    </div>
  );
}
