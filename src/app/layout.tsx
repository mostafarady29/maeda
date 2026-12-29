import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مائدة | منيو QR وطلبات المطاعم من الطاولة",
  description:
    "مائدة — منصة عربية تحوّل منيو مطعمك إلى تجربة QR: طلب من الطاولة، شاشة مطبخ حيّة، تتبع لحظي، ولوحة إدارة للمبيعات والمنيو.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-surface font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
