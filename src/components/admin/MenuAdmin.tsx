"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { CategoryRow, MenuItemRow } from "@/lib/data";
import { ar, formatEGP, minutesText } from "@/lib/format";
import { Icon } from "@/components/icons";
import { DishVisual } from "@/components/DishVisual";

const BADGES = ["", "الأكثر طلبًا", "نباتي", "حار", "اختيار الشيف", "يكفي شخصين", "جديد", "منعش"];
const EMOJIS = ["🍽️", "🥣", "🍢", "🍗", "🥩", "🍛", "🌯", "🍚", "🫓", "🍟", "🍮", "🥮", "🍰", "🍯", "🍋", "🍹", "🥤", "🧊", "🍆", "🥗"];

export function MenuAdmin({ categories, items }: { categories: CategoryRow[]; items: MenuItemRow[] }) {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState<number | "all">("all");
  const [pending, setPending] = useState<string | null>(null);

  // Add-item form
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id ?? 1);
  const [price, setPrice] = useState("");
  const [prep, setPrep] = useState("10");
  const [emoji, setEmoji] = useState("🍽️");
  const [badge, setBadge] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const availableCount = items.filter((i) => i.available === 1).length;
  const unavailableCount = items.length - availableCount;

  const grouped = useMemo(() => {
    const map = new Map<number, MenuItemRow[]>();
    for (const c of categories) map.set(c.id, []);
    for (const it of items) {
      const list = map.get(it.category_id) ?? [];
      list.push(it);
      map.set(it.category_id, list);
    }
    return categories
      .map((c) => ({ category: c, list: map.get(c.id) ?? [] }))
      .filter((g) => activeCat === "all" || g.category.id === activeCat);
  }, [categories, items, activeCat]);

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    const priceNum = Number(price);
    const prepNum = Number(prep);
    if (name.trim().length < 2) {
      setFormError("اكتب اسم الصنف (حرفين على الأقل).");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 5 || priceNum > 5000) {
      setFormError("أدخل سعرًا صحيحًا بين ٥ و٥٠٠٠ ج.م.");
      return;
    }
    if (!Number.isFinite(prepNum) || prepNum < 1 || prepNum > 120) {
      setFormError("وقت التحضير يجب أن يكون بين ١ و١٢٠ دقيقة.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          categoryId,
          price: priceNum,
          prepMinutes: prepNum,
          emoji,
          badge,
          description: description.trim(),
        }),
      });
      const data = (await res.json()) as { item?: MenuItemRow; error?: string };
      if (!res.ok || !data.item) {
        setFormError(data.error ?? "تعذّر إضافة الصنف — حاول مرة أخرى.");
        return;
      }
      setFormSuccess(`تمت إضافة «${data.item.name}» إلى المنيو وظهر فورًا للعملاء.`);
      setName("");
      setPrice("");
      setPrep("10");
      setEmoji("🍽️");
      setBadge("");
      setDescription("");
      router.refresh();
    } catch {
      setFormError("تعذّر الاتصال بالخادم — تحقق من الشبكة.");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(item: MenuItemRow, patch: { available?: boolean; featured?: boolean }, key: string) {
    setPending(key);
    try {
      const res = await fetch(`/api/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) router.refresh();
    } catch {
      /* ignore, state remains unchanged */
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11.5px] font-extrabold text-brand-700">إدارة المنيو</p>
          <h1 className="mt-1 font-display text-[1.8rem] font-black leading-tight text-ink sm:text-[2rem]">أصناف المنيو والتحكم اللحظي</h1>
          <p className="mt-1.5 text-[12.5px] font-semibold text-muted">أضف أطباقًا جديدة، أخفِ الأصناف النافدة، وميّز الأطباق الأكثر طلبًا — التغيير يظهر فورًا في منيو العملاء.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-[12px] font-extrabold text-ink ring-1 ring-line">
            <span className="h-2 w-2 rounded-full bg-olive-500" />
            {ar(availableCount)} صنف متاح
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-[12px] font-extrabold text-ink ring-1 ring-line">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            {ar(unavailableCount)} غير متاح
          </span>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[370px_1fr]">
        {/* ============================== ADD ITEM FORM ============================== */}
        <section className="rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80 xl:sticky xl:top-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-700 text-white shadow-lg shadow-brand-900/20">
              <Icon name="plus" className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="font-display text-[17px] font-extrabold text-ink">إضافة صنف جديد</h2>
              <p className="text-[11px] font-semibold text-muted">هيظهر مباشرة في منيو العملاء</p>
            </div>
          </div>

          <form onSubmit={addItem} className="mt-5 space-y-3.5">
            <label className="block">
              <span className="mb-1.5 block text-[11.5px] font-bold text-ink/80">اسم الصنف</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: طاجن كوارع بالخل"
                className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink outline-none transition placeholder:text-muted/60 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-bold text-ink/80">القسم</span>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-[12.5px] font-bold text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-bold text-ink/80">السعر (ج.م)</span>
                  <input
                    value={price}
                    onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))}
                    inputMode="decimal"
                    placeholder="120"
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] font-semibold text-ink outline-none transition placeholder:text-muted/60 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-bold text-ink/80">التحضير (د)</span>
                  <input
                    value={prep}
                    onChange={(e) => setPrep(e.target.value.replace(/[^\d]/g, ""))}
                    inputMode="numeric"
                    placeholder="10"
                    className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] font-semibold text-ink outline-none transition placeholder:text-muted/60 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-bold text-ink/80">الأيقونة</span>
                <select
                  value={emoji}
                  onChange={(e) => setEmoji(e.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-[13px] font-bold text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
                >
                  {EMOJIS.map((em) => (
                    <option key={em} value={em}>
                      {em}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-bold text-ink/80">شارة (اختياري)</span>
                <select
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-[12px] font-bold text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
                >
                  {BADGES.map((b) => (
                    <option key={b} value={b}>
                      {b === "" ? "بدون شارة" : b}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-[11.5px] font-bold text-ink/80">الوصف</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                maxLength={240}
                placeholder="وصف قصير يشهّي العميل: المكونات وطريقة التحضير…"
                className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-3 text-[12.5px] font-semibold leading-6 text-ink outline-none transition placeholder:text-muted/60 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </label>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-3 text-[11.5px] font-bold leading-5 text-rose-700 ring-1 ring-rose-200">
                <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="flex items-start gap-2 rounded-xl bg-olive-50 px-3.5 py-3 text-[11.5px] font-bold leading-5 text-olive-800 ring-1 ring-olive-200">
                <Icon name="checkCircle" className="mt-0.5 h-4 w-4 shrink-0" />
                {formSuccess}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-5 py-3.5 text-[13.5px] font-extrabold text-white shadow-xl shadow-brand-900/20 transition hover:bg-brand-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Icon name={saving ? "refresh" : "plus"} className={`h-4.5 w-4.5 ${saving ? "animate-spin" : ""}`} />
              {saving ? "جاري الإضافة…" : "إضافة الصنف للمنيو"}
            </button>
            <p className="text-center text-[10.5px] font-semibold text-muted">
              الأصناف الجديدة تُضاف كـ «متاح» وبدون صورة — استخدم أيقونة أو ارفع صورة لاحقًا.
            </p>
          </form>
        </section>

        {/* ============================== ITEMS LIST ============================== */}
        <div className="min-w-0">
          <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCat("all")}
              className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-extrabold transition ${
                activeCat === "all" ? "bg-brand-700 text-white shadow-md shadow-brand-900/20" : "bg-white text-ink/75 ring-1 ring-line hover:bg-brand-50"
              }`}
            >
              كل الأقسام ({ar(items.length)})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCat(c.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-extrabold transition ${
                  activeCat === c.id ? "bg-brand-700 text-white shadow-md shadow-brand-900/20" : "bg-white text-ink/75 ring-1 ring-line hover:bg-brand-50"
                }`}
              >
                <span aria-hidden="true">{c.emoji}</span>
                {c.name}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            {grouped.map(({ category, list }) => (
              <section key={category.id} className="overflow-hidden rounded-3xl bg-white shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80">
                <header className="flex items-center justify-between gap-3 border-b border-line/70 bg-surface/50 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg" aria-hidden="true">{category.emoji}</span>
                    <h2 className="font-display text-[15px] font-extrabold text-ink">{category.name}</h2>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-extrabold text-muted ring-1 ring-line">{ar(list.length)} أصناف</span>
                  </div>
                  <p className="hidden text-[11px] font-semibold text-muted sm:block">{category.tagline}</p>
                </header>

                <ul className="divide-y divide-line/60">
                  {list.map((item) => {
                    const availKey = `${item.id}-avail`;
                    const featKey = `${item.id}-feat`;
                    return (
                      <li key={item.id} className={`flex flex-col gap-3 px-4 py-4 transition sm:flex-row sm:items-center sm:gap-4 sm:px-5 ${item.available ? "" : "bg-surface/40"}`}>
                        <div className={`h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-1 ring-line ${item.available ? "" : "opacity-50 grayscale"}`}>
                          <DishVisual name={item.name} emoji={item.emoji} imageUrl={item.image_url} slug={item.category_slug} emojiClassName="text-2xl" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-[13.5px] font-extrabold text-ink">{item.name}</p>
                            {item.badge && (
                              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-extrabold text-brand-700 ring-1 ring-brand-100">{item.badge}</span>
                            )}
                            {item.featured === 1 && (
                              <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[10px] font-extrabold text-sand-600 ring-1 ring-sand-200">⭐ مميز</span>
                            )}
                            {!item.available && (
                              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-rose-600 ring-1 ring-rose-200">غير متاح</span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-1 text-[11.5px] font-semibold text-muted">{item.description || "بدون وصف"}</p>
                          <p className="mt-1.5 flex items-center gap-3 text-[11px] font-bold text-muted">
                            <span className="font-display text-[13px] font-black text-brand-700">{formatEGP(item.price)}</span>
                            <span className="inline-flex items-center gap-1"><Icon name="clock" className="h-3.5 w-3.5" />{minutesText(item.prep_minutes)}</span>
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                          <button
                            type="button"
                            disabled={pending !== null}
                            onClick={() => void toggle(item, { featured: item.featured !== 1 }, featKey)}
                            className={`grid h-9 w-9 place-items-center rounded-xl ring-1 transition disabled:opacity-50 ${
                              item.featured === 1
                                ? "bg-sand-100 text-sand-600 ring-sand-200 hover:bg-sand-200"
                                : "bg-white text-muted ring-line hover:bg-sand-50 hover:text-sand-600"
                            }`}
                            title={item.featured === 1 ? "إزالة من الأصناف المميزة" : "تمييز الصنف"}
                            aria-label={item.featured === 1 ? "إزالة التمييز" : "تمييز الصنف"}
                            aria-pressed={item.featured === 1}
                          >
                            <Icon name={pending === featKey ? "refresh" : "star"} className={`h-4 w-4 ${pending === featKey ? "animate-spin" : ""}`} />
                          </button>

                          <button
                            type="button"
                            disabled={pending !== null}
                            onClick={() => void toggle(item, { available: item.available !== 1 }, availKey)}
                            className={`inline-flex h-9 min-w-[104px] items-center justify-center gap-1.5 rounded-xl px-3 text-[11.5px] font-extrabold ring-1 transition disabled:opacity-50 ${
                              item.available
                                ? "bg-olive-50 text-olive-800 ring-olive-200 hover:bg-olive-100"
                                : "bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-100"
                            }`}
                            title={item.available ? "اضغط لإخفاء الصنف من المنيو" : "اضغط لإعادة إتاحة الصنف"}
                            aria-pressed={item.available === 1}
                          >
                            {pending === availKey ? (
                              <Icon name="refresh" className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Icon name={item.available ? "eye" : "eyeOff"} className="h-3.5 w-3.5" />
                            )}
                            {item.available ? "متاح" : "نفد — إتاحة"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                  {list.length === 0 && (
                    <li className="px-5 py-8 text-center text-[12px] font-semibold text-muted">لا توجد أصناف في هذا القسم بعد.</li>
                  )}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
