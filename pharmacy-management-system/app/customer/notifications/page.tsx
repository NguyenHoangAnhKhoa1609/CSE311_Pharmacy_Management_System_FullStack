"use client";

import React, { useState } from "react";
import { BellOutlined, ShoppingOutlined, UserOutlined, LogoutOutlined, TagOutlined, SafetyCertificateOutlined, InboxOutlined } from "@ant-design/icons";

// Giả lập dữ liệu thông báo
const notifications = [
    { id: 1, title: "Đơn hàng #PMS123456 đã được giao thành công", desc: "Kiện hàng của bạn đã được giao vào lúc 10:30 AM. Hãy đánh giá để nhận điểm thưởng.", time: "2 phút trước", type: "order", icon: <InboxOutlined />, color: "bg-blue-100 text-blue-600" },
    { id: 2, title: "Mã giảm giá 15% sắp hết hạn!", desc: "Sử dụng mã DUNG2026 cho đơn hàng thuốc tiếp theo trước tối nay.", time: "1 giờ trước", type: "promo", icon: <TagOutlined />, color: "bg-yellow-100 text-yellow-600" },
    { id: 3, title: "Cảnh báo đăng nhập mới", desc: "Tài khoản vừa đăng nhập từ: MSI GF63 Thin 11UC.", time: "Hôm qua", type: "security", icon: <SafetyCertificateOutlined />, color: "bg-red-100 text-red-600" },
];

export default function NotificationsPage() {
    const [activeTab, setActiveTab] = useState("Tất cả");

    return (
        <div className="max-w-7xl mx-auto p-6 md:p-10 grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="md:col-span-1">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <nav className="flex flex-col gap-2">
                        <SideNavItem icon={<UserOutlined />} label="Thông tin tài khoản" />
                        <SideNavItem icon={<ShoppingOutlined />} label="Đơn hàng của tôi" />
                        <div className="bg-blue-50 text-blue-700 p-3 rounded-xl flex items-center justify-between font-black text-xs uppercase">
                            <span className="flex items-center gap-3"><BellOutlined /> Thông báo</span>
                            <span className="bg-red-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[9px]">3</span>
                        </div>
                        <SideNavItem icon={<LogoutOutlined />} label="Đăng xuất" className="text-red-500" />
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <div className="md:col-span-3 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h1 className="text-xl font-black uppercase mb-6">Thông báo của bạn</h1>
                
                {/* Tabs */}
                <div className="flex gap-4 mb-8">
                    {["Tất cả", "Chưa đọc", "Khuyến mãi"].map(tab => (
                        <button 
                            key={tab} 
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2 rounded-full text-xs font-black uppercase transition ${activeTab === tab ? "bg-blue-700 text-white" : "bg-gray-100 text-slate-500 hover:bg-gray-200"}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Danh sách thông báo */}
                <div className="space-y-4">
                    {notifications.map(n => (
                        <div key={n.id} className="flex items-start gap-4 p-5 rounded-2xl border border-gray-100 hover:bg-gray-50 transition">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl ${n.color}`}>
                                {n.icon}
                            </div>
                            <div className="flex-1">
                                <h4 className="text-sm font-black text-slate-800">{n.title}</h4>
                                <p className="text-xs text-slate-500 mt-1">{n.desc}</p>
                                <p className="text-[10px] font-bold text-slate-400 mt-2">{n.time}</p>
                            </div>
                            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function SideNavItem({ icon, label, className = "" }: { icon: React.ReactNode, label: string, className?: string }) {
    return (
        <button className={`flex items-center gap-3 p-3 text-slate-500 hover:bg-gray-50 rounded-xl text-xs font-black uppercase transition ${className}`}>
            {icon} {label}
        </button>
    );
}