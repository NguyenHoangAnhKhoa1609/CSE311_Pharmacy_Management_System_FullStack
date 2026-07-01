"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    DashboardOutlined,
    MedicineBoxOutlined,
    ShoppingCartOutlined,
    UserOutlined,
    DollarOutlined,
    LogoutOutlined,
    FileTextOutlined,
} from "@ant-design/icons";

// ĐƯỢC GỘP CHUNG VÀO ĐỂ QUẢN LÝ TẬP TRUNG
const menuItems = [
    { href: "/admin/dashboard", icon: <DashboardOutlined />, label: "Tổng quan", group: "main" },
    { href: "/admin/inventory", icon: <MedicineBoxOutlined />, label: "Quản lý kho", group: "main" },
    { href: "/admin/orders", icon: <ShoppingCartOutlined />, label: "Đơn hàng", group: "main" },
    { href: "/admin/users", icon: <UserOutlined />, label: "Người dùng", group: "main" },
    { href: "/admin/revenue", icon: <DollarOutlined />, label: "Doanh thu", group: "report" },
    { href: "/admin/logs", icon: <FileTextOutlined />, label: "Activity Logs", group: "report" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* SIDEBAR */}
            <aside className="w-64 bg-blue-900 text-white flex flex-col shrink-0 sticky top-0 h-screen shadow-2xl z-10">
                {/* Logo */}
                <div className="px-6 py-6 border-b border-blue-800">
                    <Link href="/" className="block">
                        <div className="relative w-[160px] h-[60px]">
                            <img
                                src="/images/bg/logo-prj1-removebg-preview.png"
                                alt="PMS Logo"
                                className="w-full h-full object-contain"
                            />
                        </div>
                    </Link>
                </div>

                {/* Menu */}
                <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest px-3 mb-2">
                        Menu chính
                    </p>
                    {menuItems.filter(i => i.group === "main").map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium
                                ${isActive
                                    ? "bg-white text-blue-900 shadow-md font-black"
                                    : "text-blue-100 hover:bg-blue-800 hover:text-white"
                                }`}
                            >
                                {item.icon}
                                {item.label}
                                {isActive && <span className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full" />}
                            </Link>
                        );
                    })}

                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest px-3 mb-2 mt-6">
                        Báo cáo
                    </p>
                    {menuItems.filter(i => i.group === "report").map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium
                                ${isActive
                                    ? "bg-white text-blue-900 shadow-md font-black"
                                    : "text-blue-100 hover:bg-blue-800 hover:text-white"
                                }`}
                            >
                                {item.icon}
                                {item.label}
                                {isActive && <span className="ml-auto w-1.5 h-1.5 bg-blue-600 rounded-full" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* Đăng xuất */}
                <div className="px-4 py-4 border-t border-blue-800">
                    <Link
                        href="/auth/login"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-600 transition duration-300 text-sm font-bold text-blue-200 hover:text-white"
                    >
                        <LogoutOutlined /> Đăng xuất
                    </Link>
                </div>
            </aside>

            <main className="flex-1 overflow-auto h-screen bg-gray-50/50">
                {children}
            </main>
        </div>
    );
}