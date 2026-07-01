"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { UserOutlined, ShoppingOutlined, LogoutOutlined, IdcardOutlined, LockOutlined } from "@ant-design/icons";

export default function ProfilePage() {
    const { user, logout } = useAuth();
    const router = useRouter();

    if (!user) return <div className="p-20 text-center">Vui lòng đăng nhập.</div>;

    return (
        <div className="max-w-7xl mx-auto p-6 md:p-10 grid grid-cols-1 md:grid-cols-4 gap-8">

            {/* Sidebar */}
            <div className="md:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center">
                    <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-3xl text-blue-600 mx-auto mb-4 border-4 border-blue-50">
                        <UserOutlined />
                    </div>
                    <h2 className="font-black text-lg">{user.fullName}</h2>
                    <p className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-3 py-1 rounded-full inline-block mt-2">
                        Khách hàng
                    </p>
                </div>

                <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
                    <nav className="flex flex-col gap-2">
                        <button className="flex items-center gap-3 p-3 bg-blue-50 text-blue-700 rounded-xl text-xs font-black uppercase">
                            <IdcardOutlined /> Thông tin tài khoản
                        </button>
                        <button className="flex items-center gap-3 p-3 text-slate-500 hover:bg-gray-50 rounded-xl text-xs font-black uppercase transition">
                            <ShoppingOutlined /> Đơn hàng của tôi
                        </button>

                        {/* ✅ Thêm nút đổi mật khẩu */}
                        <button
                            onClick={() => router.push("/auth/change-password")}
                            className="flex items-center gap-3 p-3 text-slate-500 hover:bg-yellow-50 hover:text-yellow-700 rounded-xl text-xs font-black uppercase transition"
                        >
                            <LockOutlined /> Đổi mật khẩu
                        </button>

                        <button
                            onClick={logout}
                            className="flex items-center gap-3 p-3 text-red-500 hover:bg-red-50 rounded-xl text-xs font-black uppercase transition mt-4 border-t border-gray-100"
                        >
                            <LogoutOutlined /> Đăng xuất
                        </button>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <div className="md:col-span-3 bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-100">
                <h1 className="text-xl font-black uppercase mb-2">Cập nhật hồ sơ</h1>
                <p className="text-xs text-slate-400 font-bold mb-8">Cập nhật thông tin cá nhân để nhận ưu đãi tốt hơn</p>

                <div className="grid md:grid-cols-2 gap-6">
                    <InputField label="Họ và tên" placeholder={user.fullName || "VD: Văn Dũng"} />
                    <InputField label="Số điện thoại" placeholder="VD: 0901234567" />
                    <div className="md:col-span-2">
                        <InputField label="Email" placeholder="dung.van@example.com" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Địa chỉ nhận hàng</label>
                        <textarea
                            className="w-full p-4 rounded-2xl border border-gray-200 text-xs font-bold focus:border-blue-500 outline-none h-24"
                            placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                        />
                    </div>
                </div>

                <div className="flex items-center gap-4 mt-8">
                    <button className="px-10 py-4 bg-blue-700 text-white rounded-2xl text-xs font-black uppercase hover:bg-blue-800 transition">
                        Lưu thay đổi
                    </button>

                    {/* ✅ Shortcut đổi mật khẩu ngay trong form */}
                    <button
                        onClick={() => router.push("/auth/change-password")}
                        className="px-6 py-4 border-2 border-yellow-400 text-yellow-600 rounded-2xl text-xs font-black uppercase hover:bg-yellow-50 transition flex items-center gap-2"
                    >
                        <LockOutlined /> Đổi mật khẩu
                    </button>
                </div>
            </div>
        </div>
    );
}

function InputField({ label, placeholder }: { label: string; placeholder: string }) {
    return (
        <div>
            <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">{label}</label>
            <input
                type="text"
                className="w-full p-4 rounded-2xl border border-gray-200 text-xs font-bold focus:border-blue-500 outline-none"
                placeholder={placeholder}
            />
        </div>
    );
}