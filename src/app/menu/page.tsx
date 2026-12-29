import { getMenuSections } from "@/lib/data";
import { MenuClient } from "@/components/menu/MenuClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "المنيو | زيتون — مائدة",
  description: "منيو مطعم زيتون الرقمي: اختر أطباقك، أضفها للسلة، وأرسل طلبك مباشرة إلى المطبخ.",
};

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  const sp = await searchParams;
  const parsed = Number.parseInt(sp.table ?? "5", 10);
  const table = Number.isFinite(parsed) && parsed >= 1 && parsed <= 12 ? parsed : 5;
  const sections = getMenuSections();
  return <MenuClient sections={sections} table={table} />;
}
