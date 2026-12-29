import fs from "node:fs";
import path from "node:path";
import { getDb } from "./db";
import { ORDER_STATUSES, dayKeyLocal, type OrderStatus } from "./format";

/* -------------------------------------------------------------------------- */
/*                              Plain-row helpers                             */
/* -------------------------------------------------------------------------- */

/** node:sqlite returns rows with a null prototype; spread so they can cross the Server -> Client boundary. */
function plain<T>(rows: unknown): T[] {
  return (rows as T[]).map((r) => ({ ...r }));
}

function plainOne<T>(row: unknown): T | null {
  return row ? ({ ...(row as T) } as T) : null;
}

/* -------------------------------------------------------------------------- */
/*                                Dish images                                 */
/* -------------------------------------------------------------------------- */

let dishMap: Map<string, string> | null = null;

function getDishMap() {
  if (!dishMap) {
    dishMap = new Map();
    try {
      const dir = path.join(process.cwd(), "public", "dishes");
      for (const f of fs.readdirSync(dir)) {
        if (/\.(jpe?g|png|webp|avif)$/i.test(f)) {
          dishMap.set(f.replace(/\.[^.]+$/, ""), `/dishes/${f}`);
        }
      }
    } catch {
      /* folder may not exist in some environments */
    }
  }
  return dishMap;
}

export function dishImageUrl(base: string | null | undefined): string | null {
  if (!base) return null;
  return getDishMap().get(base) ?? null;
}

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  emoji: string;
  tagline: string;
  sort: number;
  items_count: number;
}

export interface MenuItemRow {
  id: number;
  category_id: number;
  category_name: string;
  category_slug: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
  image_url: string | null;
  emoji: string;
  badge: string | null;
  prep_minutes: number;
  featured: number;
  available: number;
  sort: number;
}

export interface MenuSection extends CategoryRow {
  items: MenuItemRow[];
}

export interface OrderItemRow {
  id: number;
  order_id: number;
  item_id: number;
  name: string;
  emoji: string;
  image: string | null;
  image_url: string | null;
  price: number;
  qty: number;
}

export interface OrderRow {
  id: number;
  code: string;
  table_number: number;
  customer_name: string;
  notes: string;
  status: OrderStatus;
  subtotal: number;
  total: number;
  created_at: string;
  updated_at: string;
  items_count?: number;
  items_summary?: string | null;
}

export interface OrderWithItems extends OrderRow {
  items: OrderItemRow[];
}

/* -------------------------------------------------------------------------- */
/*                                    Menu                                    */
/* -------------------------------------------------------------------------- */

export function listCategories(): CategoryRow[] {
  const db = getDb();
  return plain<CategoryRow>(
    db
      .prepare(
        `SELECT c.id, c.name, c.slug, c.emoji, c.tagline, c.sort,
                (SELECT COUNT(*) FROM menu_items m WHERE m.category_id = c.id) AS items_count
         FROM categories c ORDER BY c.sort, c.id`
      )
      .all()
  );
}

const MENU_SELECT = `
  SELECT m.id, m.category_id, c.name AS category_name, c.slug AS category_slug, c.sort AS category_sort,
         m.name, m.description, m.price, m.image, m.emoji, m.badge, m.prep_minutes,
         m.featured, m.available, m.sort
  FROM menu_items m JOIN categories c ON c.id = m.category_id
`;

function mapMenuItem(row: Record<string, unknown>): MenuItemRow {
  const { category_sort: _ignore, ...rest } = row;
  return {
    ...(rest as unknown as MenuItemRow),
    image_url: dishImageUrl(row.image as string | null),
  };
}

export function listMenuItems(opts: { includeUnavailable?: boolean; categorySlug?: string } = {}): MenuItemRow[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (!opts.includeUnavailable) where.push("m.available = 1");
  if (opts.categorySlug) {
    where.push("c.slug = ?");
    params.push(opts.categorySlug);
  }
  const sql = `${MENU_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY c.sort, m.sort, m.id`;
  return (db.prepare(sql).all(...params) as unknown as Record<string, unknown>[]).map(mapMenuItem);
}

export function getMenuSections(opts: { includeEmpty?: boolean } = {}): MenuSection[] {
  const categories = listCategories();
  const items = listMenuItems();
  return categories
    .map((c) => ({ ...c, items: items.filter((i) => i.category_id === c.id) }))
    .filter((s) => opts.includeEmpty || s.items.length > 0);
}

export function listFeaturedItems(limit = 6): MenuItemRow[] {
  return listMenuItems()
    .filter((i) => i.featured === 1)
    .slice(0, limit);
}

/* -------------------------------------------------------------------------- */
/*                                   Orders                                   */
/* -------------------------------------------------------------------------- */

const ORDER_SELECT = `
  SELECT o.id, o.code, o.table_number, o.customer_name, o.notes, o.status, o.subtotal, o.total,
         o.created_at, o.updated_at,
         (SELECT COALESCE(SUM(oi.qty), 0) FROM order_items oi WHERE oi.order_id = o.id) AS items_count,
         (SELECT GROUP_CONCAT(oi.qty || '× ' || oi.name, '، ') FROM order_items oi WHERE oi.order_id = o.id) AS items_summary
  FROM orders o
`;

export function localDayBounds(dateISO?: string) {
  const [y, m, d] = (dateISO ?? dayKeyLocal(new Date())).split("-").map(Number);
  const start = new Date(y, m - 1, d, 0, 0, 0, 0);
  const end = new Date(y, m - 1, d + 1, 0, 0, 0, 0);
  return { startISO: start.toISOString(), endISO: end.toISOString() };
}

export function listOrders(
  opts: { limit?: number; status?: string; date?: string; q?: string; table?: number } = {}
): OrderRow[] {
  const db = getDb();
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (opts.status && opts.status !== "all") {
    where.push("o.status = ?");
    params.push(opts.status);
  }
  if (opts.date) {
    const { startISO, endISO } = localDayBounds(opts.date);
    where.push("o.created_at >= ? AND o.created_at < ?");
    params.push(startISO, endISO);
  }
  if (opts.table) {
    where.push("o.table_number = ?");
    params.push(opts.table);
  }
  if (opts.q) {
    const like = `%${opts.q}%`;
    where.push("(o.code LIKE ? OR o.customer_name LIKE ? OR CAST(o.table_number AS TEXT) LIKE ?)");
    params.push(like, like, like);
  }
  const sql = `${ORDER_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""}
               ORDER BY o.created_at DESC LIMIT ?`;
  params.push(opts.limit ?? 60);
  return plain<OrderRow>(db.prepare(sql).all(...params));
}

function mapOrderItem(row: Record<string, unknown>): OrderItemRow {
  return { ...(row as unknown as OrderItemRow), image_url: dishImageUrl(row.image as string | null) };
}

export function getOrderByCode(code: string): OrderWithItems | null {
  const db = getDb();
  const clean = code.trim();
  const order = plainOne<OrderRow>(db.prepare(`${ORDER_SELECT} WHERE upper(o.code) = upper(?)`).get(clean));
  if (!order) return null;
  const items = plain<Record<string, unknown>>(
    db.prepare("SELECT id, order_id, item_id, name, emoji, image, price, qty FROM order_items WHERE order_id = ? ORDER BY id").all(order.id)
  ).map(mapOrderItem);
  return { ...order, items };
}

export function getActiveOrders(): OrderWithItems[] {
  const db = getDb();
  const orders = plain<OrderRow>(
    db
      .prepare(
        `${ORDER_SELECT} WHERE o.status IN ('new', 'preparing', 'ready') ORDER BY o.created_at ASC`
      )
      .all()
  );
  if (orders.length === 0) return [];
  const items = plain<Record<string, unknown>>(
    db
      .prepare(
        `SELECT id, order_id, item_id, name, emoji, image, price, qty FROM order_items
         WHERE order_id IN (SELECT id FROM orders WHERE status IN ('new', 'preparing', 'ready')) ORDER BY id`
      )
      .all()
  ).map(mapOrderItem);
  const byOrder = new Map<number, OrderItemRow[]>();
  for (const it of items) {
    const list = byOrder.get(it.order_id) ?? [];
    list.push(it);
    byOrder.set(it.order_id, list);
  }
  return orders.map((o) => ({ ...o, items: byOrder.get(o.id) ?? [] }));
}

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export interface CreateOrderInput {
  table: number;
  items: { id: number; qty: number }[];
  name?: string;
  notes?: string;
}

export function createOrder(input: CreateOrderInput): { id: number; code: string; total: number; status: OrderStatus } {
  const db = getDb();
  if (!Number.isInteger(input.table) || input.table < 1 || input.table > 12) {
    throw new OrderError("رقم الطاولة غير صالح — امسح كود QR الموجود على طاولتك مرة أخرى.", 400);
  }
  const merged = new Map<number, number>();
  for (const it of input.items) {
    if (!Number.isInteger(it.id) || !Number.isInteger(it.qty) || it.qty <= 0) continue;
    merged.set(it.id, Math.min(20, (merged.get(it.id) ?? 0) + it.qty));
  }
  const lines = [...merged.entries()].map(([id, qty]) => ({ id, qty }));
  if (lines.length === 0) throw new OrderError("أضف صنفًا واحدًا على الأقل قبل إرسال الطلب.", 400);
  if (lines.length > 30) throw new OrderError("الطلب كبير جدًا — قسّمه على طلبين من فضلك.", 400);

  const ids = lines.map((l) => l.id);
  const placeholders = ids.map(() => "?").join(",");
  const rows = plain<{
    id: number;
    name: string;
    emoji: string;
    image: string | null;
    price: number;
    available: number;
  }>(
    db
      .prepare(`SELECT id, name, emoji, image, price, available FROM menu_items WHERE id IN (${placeholders})`)
      .all(...ids)
  );
  const byId = new Map(rows.map((r) => [r.id, r]));
  const resolved: { id: number; name: string; emoji: string; image: string | null; price: number; qty: number }[] = [];
  for (const l of lines) {
    const row = byId.get(l.id);
    if (!row) throw new OrderError("أحد الأصناف لم يعد موجودًا في المنيو — حدّث سلتك وحاول مرة أخرى.", 409);
    if (!row.available) throw new OrderError(`الصنف «${row.name}» غير متوفر حاليًا — احذفه من السلة وحاول مرة أخرى.`, 409);
    resolved.push({ ...row, qty: l.qty });
  }
  const total = resolved.reduce((sum, r) => sum + r.price * r.qty, 0);
  const nowISO = new Date().toISOString();
  const name = (input.name ?? "").trim().slice(0, 40);
  const notes = (input.notes ?? "").trim().slice(0, 300);

  db.exec("BEGIN IMMEDIATE");
  try {
    const res = db
      .prepare(
        `INSERT INTO orders (code, table_number, customer_name, notes, status, subtotal, total, created_at, updated_at)
         VALUES ('PENDING', ?, ?, ?, 'new', ?, ?, ?, ?)`
      )
      .run(input.table, name, notes, total, total, nowISO, nowISO);
    const id = Number(res.lastInsertRowid);
    const code = `ZT-${1000 + id}`;
    db.prepare("UPDATE orders SET code = ? WHERE id = ?").run(code, id);
    const insItem = db.prepare(
      "INSERT INTO order_items (order_id, item_id, name, emoji, image, price, qty) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    for (const r of resolved) {
      insItem.run(id, r.id, r.name, r.emoji, r.image, r.price, r.qty);
    }
    db.exec("COMMIT");
    return { id, code, total, status: "new" };
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function updateOrderStatus(code: string, status: OrderStatus): OrderWithItems | null {
  const db = getDb();
  const row = db.prepare("SELECT id, status FROM orders WHERE upper(code) = upper(?)").get(code.trim()) as unknown as
    | { id: number; status: string }
    | undefined;
  if (!row) return null;
  if (row.status !== status) {
    db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(status, new Date().toISOString(), row.id);
  }
  return getOrderByCode(code);
}

/* -------------------------------------------------------------------------- */
/*                                   Admin                                    */
/* -------------------------------------------------------------------------- */

export interface NewMenuItemInput {
  name: string;
  categoryId: number;
  description: string;
  price: number;
  emoji: string;
  badge: string | null;
  prepMinutes: number;
}

export function createMenuItem(input: NewMenuItemInput): MenuItemRow {
  const db = getDb();
  const cat = db.prepare("SELECT id FROM categories WHERE id = ?").get(input.categoryId);
  if (!cat) throw new OrderError("القسم المختار غير موجود.", 400);
  const sortRow = db.prepare("SELECT COALESCE(MAX(sort), 0) AS m FROM menu_items WHERE category_id = ?").get(input.categoryId) as unknown as { m: number };
  const res = db
    .prepare(
      `INSERT INTO menu_items (category_id, name, description, price, image, emoji, badge, prep_minutes, featured, available, sort)
       VALUES (?, ?, ?, ?, NULL, ?, ?, ?, 0, 1, ?)`
    )
    .run(input.categoryId, input.name, input.description, input.price, input.emoji, input.badge, input.prepMinutes, sortRow.m + 1);
  const id = Number(res.lastInsertRowid);
  return listMenuItems({ includeUnavailable: true }).find((i) => i.id === id)!;
}

export function updateMenuItem(id: number, patch: { available?: boolean; featured?: boolean }): MenuItemRow | null {
  const db = getDb();
  const sets: string[] = [];
  const params: (string | number)[] = [];
  if (typeof patch.available === "boolean") {
    sets.push("available = ?");
    params.push(patch.available ? 1 : 0);
  }
  if (typeof patch.featured === "boolean") {
    sets.push("featured = ?");
    params.push(patch.featured ? 1 : 0);
  }
  if (sets.length === 0) return null;
  params.push(id);
  const res = db.prepare(`UPDATE menu_items SET ${sets.join(", ")} WHERE id = ?`).run(...params);
  if (Number(res.changes) === 0) return null;
  return listMenuItems({ includeUnavailable: true }).find((i) => i.id === id) ?? null;
}

export interface DashboardStats {
  todayISO: string;
  todayOrders: number;
  todayRevenue: number;
  todayCancelled: number;
  avgTicket: number;
  activeOrders: number;
  servedToday: number;
  activeTables: number;
  week: { iso: string; label: string; orders: number; revenue: number }[];
  weekRevenue: number;
  weekOrders: number;
  topItems: { name: string; emoji: string; image_url: string | null; qty: number; revenue: number }[];
  categorySales: { name: string; emoji: string; slug: string; qty: number; revenue: number }[];
  menu: { total: number; available: number; unavailable: number; categories: number };
}

export function getStats(): DashboardStats {
  const db = getDb();
  const now = new Date();
  const { startISO: todayStart, endISO: tomorrowStart } = localDayBounds();

  const todayRows = plain<{ status: OrderStatus; total: number; table_number: number }>(
    db.prepare("SELECT status, total, table_number FROM orders WHERE created_at >= ? AND created_at < ?").all(todayStart, tomorrowStart)
  );
  let todayOrders = 0;
  let todayRevenue = 0;
  let todayCancelled = 0;
  let activeOrders = 0;
  let servedToday = 0;
  const activeTables = new Set<number>();
  for (const r of todayRows) {
    if (r.status === "cancelled") {
      todayCancelled += 1;
      continue;
    }
    todayOrders += 1;
    todayRevenue += r.total;
    if (r.status === "served") servedToday += 1;
    if (r.status === "new" || r.status === "preparing" || r.status === "ready") {
      activeOrders += 1;
      activeTables.add(r.table_number);
    }
  }

  // Last 7 days (including today), non-cancelled
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
  const weekRows = plain<{ created_at: string; total: number }>(
    db.prepare("SELECT created_at, total FROM orders WHERE created_at >= ? AND created_at < ? AND status != 'cancelled'").all(weekStart.toISOString(), tomorrowStart)
  );
  const buckets = new Map<string, { orders: number; revenue: number }>();
  for (const r of weekRows) {
    const key = dayKeyLocal(r.created_at);
    const b = buckets.get(key) ?? { orders: 0, revenue: 0 };
    b.orders += 1;
    b.revenue += r.total;
    buckets.set(key, b);
  }
  const week: DashboardStats["week"] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const iso = dayKeyLocal(d);
    const b = buckets.get(iso) ?? { orders: 0, revenue: 0 };
    const label = i === 0 ? "اليوم" : new Intl.DateTimeFormat("ar-EG", { weekday: "short" }).format(d);
    week.push({ iso, label, orders: b.orders, revenue: b.revenue });
  }
  const weekRevenue = week.reduce((s, w) => s + w.revenue, 0);
  const weekOrders = week.reduce((s, w) => s + w.orders, 0);

  const topRows = plain<{ name: string; emoji: string; image: string | null; qty: number; revenue: number }>(
    db
      .prepare(
        `SELECT oi.name AS name, oi.emoji AS emoji, oi.image AS image, SUM(oi.qty) AS qty, SUM(oi.qty * oi.price) AS revenue
         FROM order_items oi JOIN orders o ON o.id = oi.order_id
         WHERE o.created_at >= ? AND o.status != 'cancelled'
         GROUP BY oi.name ORDER BY qty DESC, revenue DESC LIMIT 5`
      )
      .all(weekStart.toISOString())
  );
  const topItems = topRows.map((r) => ({
    name: r.name,
    emoji: r.emoji,
    image_url: dishImageUrl(r.image),
    qty: r.qty,
    revenue: r.revenue,
  }));

  const catRows = plain<{ name: string; emoji: string; slug: string; qty: number; revenue: number }>(
    db
      .prepare(
        `SELECT c.name AS name, c.emoji AS emoji, c.slug AS slug, SUM(oi.qty) AS qty, SUM(oi.qty * oi.price) AS revenue
         FROM order_items oi JOIN orders o ON o.id = oi.order_id
         JOIN menu_items mi ON mi.id = oi.item_id JOIN categories c ON c.id = mi.category_id
         WHERE o.created_at >= ? AND o.status != 'cancelled'
         GROUP BY c.id ORDER BY revenue DESC`
      )
      .all(weekStart.toISOString())
  );

  const menuRow = db
    .prepare("SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN available = 1 THEN 1 ELSE 0 END), 0) AS available FROM menu_items")
    .get() as unknown as { total: number; available: number };
  const catCount = db.prepare("SELECT COUNT(*) AS c FROM categories").get() as unknown as { c: number };

  return {
    todayISO: dayKeyLocal(now),
    todayOrders,
    todayRevenue,
    todayCancelled,
    avgTicket: todayOrders > 0 ? Math.round(todayRevenue / todayOrders) : 0,
    activeOrders,
    servedToday,
    activeTables: activeTables.size,
    week,
    weekRevenue,
    weekOrders,
    topItems,
    categorySales: catRows,
    menu: {
      total: menuRow.total,
      available: menuRow.available,
      unavailable: menuRow.total - menuRow.available,
      categories: catCount.c,
    },
  };
}

export function listTodayOrders(limit = 8): OrderWithItems[] {
  const db = getDb();
  const { startISO, endISO } = localDayBounds();
  const orders = plain<OrderRow>(
    db.prepare(`${ORDER_SELECT} WHERE o.created_at >= ? AND o.created_at < ? ORDER BY o.created_at DESC LIMIT ?`).all(startISO, endISO, limit)
  );
  return orders.map((o) => ({ ...o, items: [] }));
}

export const VALID_STATUSES = ORDER_STATUSES;
