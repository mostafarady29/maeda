import { AdminShell } from "@/components/admin/AdminShell";

export const metadata = {
  title: "لوحة تحكم المطعم | مائدة",
  description: "لوحة تحكم مطعم زيتون: المبيعات، الطلبات، إدارة المنيو، وأكواد QR للطاولات.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
