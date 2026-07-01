"use client"

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingOutlined } from "@ant-design/icons";

export default function AdminGuardPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.replace("/auth/login");
            } else if (user.role?.toUpperCase() !== "ADMIN") {
                router.replace("/");
            } else {
                if (pathname === "/admin") {
                    router.replace("/admin/dashboard");
                }
            }
        }
    }, [user, loading, router, pathname]);

    return (
        <div className="min-h-screen bg-white flex flex-col justify-center items-center font-sans gap-4 text-gray-500">
            <LoadingOutlined spin className="text-4xl text-blue-600" />
            <div className="flex flex-col items-center">
                <p className="text-sm font-black uppercase tracking-widest text-blue-900">
                    Đang xác thực hệ thống
                </p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">
                    Kiểm tra quyền quản trị viên...
                </p>
            </div>
        </div>
    );
}