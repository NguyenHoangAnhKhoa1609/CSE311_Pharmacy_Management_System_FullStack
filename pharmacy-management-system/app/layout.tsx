import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "PMS - Pharmacy Management System",
  description: "Hệ thống quản lý nhà thuốc",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="pms-page-root">
      <body className="bg-transparent">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}