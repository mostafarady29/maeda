import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const globalForDb = globalThis as unknown as { __maedaDb?: DatabaseSync };

function resolveDbPath() {
  return process.env.MAEDA_DB_PATH || path.join(process.cwd(), "data", "maeda.db");
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__maedaDb) {
    const file = resolveDbPath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const db = new DatabaseSync(file);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    migrate(db);
    seed(db);
    globalForDb.__maedaDb = db;
  }
  return globalForDb.__maedaDb;
}

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      emoji TEXT NOT NULL DEFAULT '🍽️',
      tagline TEXT NOT NULL DEFAULT '',
      sort INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      image TEXT,
      emoji TEXT NOT NULL DEFAULT '🍽️',
      badge TEXT,
      prep_minutes INTEGER NOT NULL DEFAULT 10,
      featured INTEGER NOT NULL DEFAULT 0,
      available INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      table_number INTEGER NOT NULL,
      customer_name TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      subtotal INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      item_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      emoji TEXT NOT NULL DEFAULT '🍽️',
      image TEXT,
      price INTEGER NOT NULL,
      qty INTEGER NOT NULL,
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
  `);
}

/* -------------------------------------------------------------------------- */
/*                                   SEED                                     */
/* -------------------------------------------------------------------------- */

interface SeedItem {
  name: string;
  description: string;
  price: number;
  image: string | null;
  emoji: string;
  badge?: string;
  prep: number;
  featured?: boolean;
  available?: boolean;
}

const CATEGORIES: { slug: string; name: string; emoji: string; tagline: string }[] = [
  { slug: "mezze", name: "مقبلات ومازات", emoji: "🥣", tagline: "أطباق صغيرة تُشارَك على السفرة" },
  { slug: "grill", name: "مشاوي على الفحم", emoji: "🔥", tagline: "أشهى المشاوي الطازجة يوميًا" },
  { slug: "mains", name: "أطباق رئيسية", emoji: "🍽️", tagline: "وجبات مشبعة من قلب المطبخ الشامي" },
  { slug: "sides", name: "أطباق جانبية", emoji: "🍚", tagline: "كمّل وجبتك بالأطباق اللي بتحبها" },
  { slug: "desserts", name: "حلويات شرقية", emoji: "🍯", tagline: "خاتمة حلوة بلمسة شامية أصيلة" },
  { slug: "drinks", name: "مشروبات طازجة", emoji: "🍹", tagline: "منعشة وتُحضَّر عند الطلب" },
];

const MENU: Record<string, SeedItem[]> = {
  mezze: [
    {
      name: "حمص بالطحينة",
      description: "حمص كريمي بزيت الزيتون والصنوبر المحمص، يُقدَّم مع خبز بيتي ساخن.",
      price: 55,
      image: "hummus",
      emoji: "🫘",
      badge: "الأكثر طلبًا",
      prep: 8,
      featured: true,
    },
    {
      name: "متبل باذنجان مشوي",
      description: "باذنجان مدخّن على الفحم مع الطحينة والليمون وزيت الزيتون.",
      price: 60,
      image: "mutabbal",
      emoji: "🍆",
      prep: 10,
    },
    {
      name: "سلطة زيتون بالرمان",
      description: "خضروات طازجة مقرمشة مع حبوب الرمان والنعناع ودبس الرمان.",
      price: 65,
      image: "fattoush",
      emoji: "🥗",
      badge: "نباتي",
      prep: 8,
    },
    {
      name: "ورق عنب بالليمون",
      description: "ورق عنب محشي بالأرز والأعشاب، يُقدَّم باردًا مع الزبادي والليمون.",
      price: 75,
      image: "vine-leaves",
      emoji: "🍃",
      prep: 12,
    },
    {
      name: "محمرة حلبية",
      description: "فليفلة حمراء مشوية مع الجوز والفلفل الحار وزيت الزيتون.",
      price: 60,
      image: null,
      emoji: "🌶️",
      badge: "حار",
      prep: 8,
    },
    {
      name: "لحم بعجين حلبي",
      description: "عجينة رقيقة مقرمشة باللحم المفروم والطماطم والبهارات الشامية.",
      price: 85,
      image: "lahmacun",
      emoji: "🫓",
      prep: 12,
    },
  ],
  grill: [
    {
      name: "كفتة مشوية",
      description: "سيخ كفتة متبّل على الفحم مع طماطم مشوية وبقدونس وصوص طحينة.",
      price: 130,
      image: "kofta",
      emoji: "🍢",
      badge: "الأكثر طلبًا",
      prep: 18,
      featured: true,
    },
    {
      name: "مشكل مشاوي زيتون",
      description: "كفتة + شيش طاووق + ريش ضاني على الفحم مع خضار مشوية وسلطات.",
      price: 320,
      image: "mixed-grill",
      emoji: "🍖",
      badge: "يكفي شخصين",
      prep: 25,
      featured: true,
    },
    {
      name: "شيش طاووق",
      description: "قطع دجاج طرية متبّلة بالليمون والثوم، مع صوص الثومية والخبز.",
      price: 140,
      image: "shish-tawook",
      emoji: "🍗",
      prep: 18,
    },
    {
      name: "ريش ضاني مشوية",
      description: "ريش غنم طازجة على الفحم مع خضار مشوية وبهارات الشيف.",
      price: 290,
      image: "lamb-chops",
      emoji: "🥩",
      badge: "اختيار الشيف",
      prep: 22,
      featured: true,
    },
    {
      name: "فروج مشوي على الفحم",
      description: "فروج متبّل بالبهارات الشامية والسماق، يُقدَّم مع الثومية والخبز.",
      price: 160,
      image: "grilled-chicken",
      emoji: "🍗",
      prep: 22,
    },
  ],
  mains: [
    {
      name: "مندي دجاج زيتون",
      description: "نصف دجاجة مدخّنة على الطريقة الحضرمية فوق أرز بسمتي بالبهارات.",
      price: 220,
      image: "mandi-chicken",
      emoji: "🍛",
      badge: "الأكثر طلبًا",
      prep: 20,
      featured: true,
    },
    {
      name: "أرز مندي باللحم",
      description: "أرز مندي غني بالبهارات مع قطع لحم ضاني طرية ومكسرات محمصة.",
      price: 260,
      image: "mandi-beef",
      emoji: "🍛",
      prep: 22,
    },
    {
      name: "شاورما دجاج عربي",
      description: "شاورما دجاج متبّلة بالخلطة العربية مع البطاطس والمخللات والثومية.",
      price: 120,
      image: "shawarma-chicken",
      emoji: "🌯",
      prep: 12,
    },
    {
      name: "شاورما لحم عربي",
      description: "شاورما لحم بقري بالسماق والطحينة والبقدونس في خبز صاج محمص.",
      price: 150,
      image: "shawarma-meat",
      emoji: "🌯",
      prep: 14,
    },
  ],
  sides: [
    {
      name: "أرز بالشعرية",
      description: "أرز مصري بالشعرية المحمرة والكمون — طبق جانبي يكفي شخصين.",
      price: 30,
      image: "vermicelli-rice",
      emoji: "🍚",
      prep: 5,
    },
    {
      name: "خبز عربي طازج",
      description: "أربعة أرغفة خبز بيتي ساخنة من الفرن.",
      price: 15,
      image: "flatbread",
      emoji: "🫓",
      prep: 4,
    },
    {
      name: "بطاطس مقرمشة",
      description: "بطاطس ذهبية مقرمشة مع رشة بهارات وصوص الثومية.",
      price: 35,
      image: null,
      emoji: "🍟",
      prep: 7,
    },
    {
      name: "صوصات إضافية",
      description: "اختر صوصًا: ثومية، طحينة، حار، أو دبس رمان.",
      price: 12,
      image: null,
      emoji: "🥣",
      prep: 2,
    },
  ],
  desserts: [
    {
      name: "كنافة بالقشطة والفستق",
      description: "كنافة ناعمة محشوة قشطة طازجة ومغطاة بالفستق الحلبي والشيرة.",
      price: 85,
      image: "kunafa",
      emoji: "🍮",
      badge: "الأكثر طلبًا",
      prep: 10,
      featured: true,
    },
    {
      name: "بقلاوة مشكلة",
      description: "تشكيلة بقلاوة بالفستق والجوز بطبقات رقيقة وشيرة خفيفة.",
      price: 70,
      image: "baklava",
      emoji: "🥮",
      prep: 5,
    },
    {
      name: "كيكة الفستق الحلبي",
      description: "قطعة كيك طرية بكريمة الفستق واللوز المحمص.",
      price: 65,
      image: "pistachio-cake",
      emoji: "🍰",
      badge: "جديد",
      prep: 5,
    },
    {
      name: "بسبوسة بالقشطة",
      description: "بسبوسة دافئة بالقشطة واللوز مع شيرة خفيفة.",
      price: 55,
      image: null,
      emoji: "🍯",
      prep: 8,
    },
  ],
  drinks: [
    {
      name: "ليمون بالنعناع",
      description: "عصير ليمون طازج مخفوق مع النعناع البلدي والثلج.",
      price: 40,
      image: "lemon-mint",
      emoji: "🍋",
      badge: "منعش",
      prep: 4,
      featured: true,
    },
    {
      name: "شاي مثلج بالليمون",
      description: "شاي أسود مثلج مع الليمون والقرفة — منعش وخفيف.",
      price: 35,
      image: "iced-tea",
      emoji: "🧊",
      prep: 4,
    },
    {
      name: "برتقال فريش",
      description: "عصير برتقال معصور عند الطلب بدون سكر مضاف.",
      price: 40,
      image: null,
      emoji: "🍊",
      prep: 4,
    },
    {
      name: "مانجو طازج",
      description: "عصير مانجو استوائي كثيف مع لبن أو بدون.",
      price: 55,
      image: null,
      emoji: "🥭",
      prep: 5,
    },
    {
      name: "مشروبات غازية",
      description: "كانز مشروب غازي مبرد — اختر النوع من الملاحظات.",
      price: 25,
      image: null,
      emoji: "🥤",
      prep: 2,
    },
  ],
};

const CUSTOMER_NAMES = [
  "محمد عبد الله",
  "أحمد سامي",
  "مريم حسن",
  "سارة إبراهيم",
  "عمر خالد",
  "نورهان مصطفى",
  "يوسف عادل",
  "ليلى طارق",
  "كريم فؤاد",
  "هدى صلاح",
  "مصطفى راضي",
  "دنيا ياسر",
  "زياد عمرو",
  "ملك شريف",
  "حسام الدين",
  "ياسمين نور",
];

const ORDER_NOTES = [
  "بدون بصل لو سمحت",
  "الطلب حار شوية",
  "من غير ثلج",
  "الصوص على الجنب",
  "ناقص ملح",
  "",
  "",
  "",
  "",
  "",
  "",
  "",
];

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function seed(db: DatabaseSync) {
  const existing = db.prepare("SELECT COUNT(*) AS c FROM categories").get() as unknown as { c: number };
  if (existing.c > 0) return;

  const rng = makeRng(20261229);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];

  db.exec("BEGIN");
  try {
    const insCat = db.prepare("INSERT INTO categories (name, slug, emoji, tagline, sort) VALUES (?, ?, ?, ?, ?)");
    const insItem = db.prepare(
      `INSERT INTO menu_items (category_id, name, description, price, image, emoji, badge, prep_minutes, featured, available, sort)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const allItems: { id: number; price: number; name: string; emoji: string; image: string | null; prep: number }[] = [];

    CATEGORIES.forEach((cat, ci) => {
      const catRes = insCat.run(cat.name, cat.slug, cat.emoji, cat.tagline, ci + 1);
      const catId = Number(catRes.lastInsertRowid);
      MENU[cat.slug].forEach((it, ii) => {
        const res = insItem.run(
          catId,
          it.name,
          it.description,
          it.price,
          it.image,
          it.emoji,
          it.badge ?? null,
          it.prep,
          it.featured ? 1 : 0,
          it.available === false ? 0 : 1,
          ii + 1
        );
        allItems.push({
          id: Number(res.lastInsertRowid),
          price: it.price,
          name: it.name,
          emoji: it.emoji,
          image: it.image,
          prep: it.prep,
        });
      });
    });

    const insOrder = db.prepare(
      `INSERT INTO orders (code, table_number, customer_name, notes, status, subtotal, total, created_at, updated_at)
       VALUES ('PENDING', ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const updCode = db.prepare("UPDATE orders SET code = ? WHERE id = ?");
    const insOrderItem = db.prepare(
      `INSERT INTO order_items (order_id, item_id, name, emoji, image, price, qty) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    function makeOrder(createdAt: Date, status: string, explicitItems?: { idx: number; qty: number }[]) {
      const n = explicitItems ? explicitItems.length : 1 + Math.floor(rng() * 4);
      const chosen: { item: (typeof allItems)[number]; qty: number }[] = [];
      if (explicitItems) {
        for (const e of explicitItems) chosen.push({ item: allItems[e.idx % allItems.length], qty: e.qty });
      } else {
        const used = new Set<number>();
        while (chosen.length < n) {
          const item = pick(allItems);
          if (used.has(item.id)) continue;
          used.add(item.id);
          chosen.push({ item, qty: rng() < 0.22 ? 2 : 1 });
        }
      }
      const total = chosen.reduce((sum, c) => sum + c.item.price * c.qty, 0);
      const table = 1 + Math.floor(rng() * 12);
      const customer = rng() < 0.65 ? pick(CUSTOMER_NAMES) : "";
      const notes = rng() < 0.22 ? pick(ORDER_NOTES) : "";
      const maxPrep = Math.max(...chosen.map((c) => c.item.prep));
      const updated = new Date(createdAt.getTime() + (status === "served" ? (maxPrep + 18) * 60000 : 2 * 60000));
      const res = insOrder.run(
        table,
        customer,
        notes,
        status,
        total,
        total,
        createdAt.toISOString(),
        updated.toISOString()
      );
      const orderId = Number(res.lastInsertRowid);
      const code = `ZT-${1000 + orderId}`;
      updCode.run(code, orderId);
      for (const c of chosen) {
        insOrderItem.run(orderId, c.item.id, c.item.name, c.item.emoji, c.item.image, c.item.price, c.qty);
      }
    }

    const now = new Date();
    const y = now.getFullYear();
    const mo = now.getMonth();
    const d = now.getDate();

    // ---- Past 6 days: full service history ----
    for (let back = 6; back >= 1; back--) {
      const count = 11 + Math.floor(rng() * 7);
      const dayMult = back === 1 || back === 2 ? 1 : 0.9;
      for (let i = 0; i < count; i++) {
        const hour = 12 + Math.floor(rng() * 12 * dayMult);
        const minute = Math.floor(rng() * 60);
        const created = new Date(y, mo, d - back, Math.min(hour, 23), minute);
        const status = rng() < 0.08 ? "cancelled" : "served";
        makeOrder(created, status);
      }
    }

    // ---- Today: earlier orders between max(midnight, now-6h) and now-30m ----
    const dayStart = new Date(y, mo, d, 0, 0, 0).getTime();
    const nowMs = now.getTime();
    const earliest = Math.max(dayStart, nowMs - 6 * 3600 * 1000);
    const spanMs = Math.max(25 * 60000, nowMs - 30 * 60000 - earliest);
    const hoursElapsed = (nowMs - dayStart) / 3600000;
    const todayDone = Math.max(12, Math.min(20, Math.round(3 + hoursElapsed * 1.8)));
    for (let i = 0; i < todayDone; i++) {
      const frac = (i + rng() * 0.8) / todayDone;
      const created = new Date(earliest + Math.min(frac, 1) * spanMs);
      const status = rng() < 0.07 ? "cancelled" : "served";
      makeOrder(created, status);
    }

    // ---- Today: live orders for the kitchen screen (relative to seed time) ----
    const fresh = (minsAgo: number) => new Date(nowMs - minsAgo * 60000);
    // Live tickets for the kitchen screen. Item indexes follow the seed insertion order:
    // 0 حمص، 7 مشكل مشاوي، 8 شيش طاووق، 9 ريش، 11 مندي دجاج، 16 خبز، 17 بطاطس، 18 صوصات،
    // 19 كنافة، 20 بقلاوة، 21 كيكة الفستق، 23 ليمون، 24 شاي مثلج، 26 مانجو، 27 مشروبات غازية.
    const active: { minsAgo: number; status: string; items: { idx: number; qty: number }[] }[] = [
      { minsAgo: 26, status: "ready", items: [{ idx: 19, qty: 1 }, { idx: 21, qty: 1 }, { idx: 24, qty: 2 }] },
      { minsAgo: 18, status: "new", items: [{ idx: 8, qty: 1 }, { idx: 11, qty: 2 }, { idx: 26, qty: 1 }] },
      { minsAgo: 11, status: "new", items: [{ idx: 7, qty: 1 }, { idx: 17, qty: 2 }, { idx: 20, qty: 1 }] },
      { minsAgo: 6, status: "preparing", items: [{ idx: 9, qty: 1 }, { idx: 18, qty: 1 }, { idx: 23, qty: 1 }] },
      { minsAgo: 2, status: "preparing", items: [{ idx: 7, qty: 1 }, { idx: 0, qty: 1 }, { idx: 16, qty: 2 }, { idx: 23, qty: 2 }] },
    ];
    // Place active orders in chronological order so ids follow time
    active.sort((a, b) => b.minsAgo - a.minsAgo);
    for (const a of active) makeOrder(fresh(a.minsAgo), a.status, a.items);

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
