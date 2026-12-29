import { listCategories, listMenuItems } from "@/lib/data";
import { MenuAdmin } from "@/components/admin/MenuAdmin";

export const dynamic = "force-dynamic";

export const metadata = { title: "إدارة المنيو | مائدة" };

export default function AdminMenuPage() {
  const categories = listCategories();
  const items = listMenuItems({ includeUnavailable: true });
  return <MenuAdmin categories={categories} items={items} />;
}
