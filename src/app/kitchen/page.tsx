import { getActiveOrders } from "@/lib/data";
import { KitchenBoard } from "@/components/kitchen/KitchenBoard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "شاشة المطبخ | زيتون — مائدة",
  description: "شاشة المطبخ الحيّة: تذاكر الطلبات الجديدة، قيد التحضير، والجاهزة للتقديم.",
};

export default function KitchenPage() {
  const orders = getActiveOrders();
  return <KitchenBoard initialOrders={orders} initialNow={new Date().toISOString()} />;
}
