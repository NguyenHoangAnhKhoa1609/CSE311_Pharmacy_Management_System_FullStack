"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
    ShoppingOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    SyncOutlined,
    CloseCircleOutlined,
    ArrowRightOutlined,
    SearchOutlined,
    MedicineBoxOutlined
} from "@ant-design/icons";

type OrderStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";

type OrderItemReal = {
    id: number;
    date: string;
    total: number;
    status: OrderStatus;
    items: string; 
};

const statusMapping: Record<OrderStatus, { label: string; color: string; icon: React.ReactNode }> = {
    PENDING: { label: "Chờ xác nhận", color: "text-yellow-600 bg-yellow-50", icon: <ClockCircleOutlined /> },
    PROCESSING: { label: "Đang giao hàng", color: "text-blue-600 bg-blue-50", icon: <SyncOutlined spin /> },
    COMPLETED: { label: "Đã hoàn thành", color: "text-green-600 bg-green-50", icon: <CheckCircleOutlined /> },
    CANCELLED: { label: "Đã hủy", color: "text-red-600 bg-red-50", icon: <CloseCircleOutlined /> },
};

const tabsConfig: { key: string; label: string }[] = [
    { key: "ALL", label: "Tất cả" },
    { key: "PENDING", label: "Chờ xác nhận" },
    { key: "PROCESSING", label: "Đang giao" },
    { key: "COMPLETED", label: "Hoàn thành" },
    { key: "CANCELLED", label: "Đã hủy" },
];

export default function CustomerOrdersPage() {
    const { user } = useAuth();
    const [orders, setOrders] = useState<OrderItemReal[]>([]);
    const [filteredOrders, setFilteredOrders] = useState<OrderItemReal[]>([]);
    const [activeTab, setActiveTab] = useState("ALL");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserOrders = async () => {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                // CHỈNH SỬA Ở ĐÂY: Đảm bảo link khớp 100% với Backend
                const url = `http://localhost:5129/api/Orders/user/${user.id}`;
                console.log("Đang gọi API:", url);
                
                const res = await axios.get(url);
                setOrders(res.data);
                setFilteredOrders(res.data); 
            } catch (error: any) {
                console.error("Lỗi lấy đơn hàng:", error.response?.status, error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchUserOrders();
    }, [user]);

    useEffect(() => {
        if (activeTab === "ALL") {
            setFilteredOrders(orders);
        } else {
            setFilteredOrders(orders.filter(o => o.status === activeTab));
        }
    }, [activeTab, orders]);

    if (loading) return <div className="p-20 text-center text-blue-600 font-bold">Đang nạp dữ liệu lịch sử đơn hàng...</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-10">
            <div className="max-w-4xl mx-auto px-4">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-blue-900 uppercase italic tracking-tighter">Đơn hàng của tôi</h1>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Theo dõi tiến độ đơn hàng</p>
                    </div>
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-blue-600">
                        <ShoppingOutlined className="text-xl" />
                    </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
                    {tabsConfig.map((tab) => (
                        <button 
                            key={tab.key} 
                            onClick={() => setActiveTab(tab.key)}
                            className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer
                                ${activeTab === tab.key ? "bg-blue-600 text-white shadow-lg" : "bg-white text-slate-400 hover:bg-blue-50"}`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col gap-6">
                    {filteredOrders.length > 0 ? (
                        filteredOrders.map((order) => (
                            <div key={order.id} className="bg-white rounded-[2rem] p-8 shadow-xl border border-blue-50">
                                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-400 text-xl">
                                            <MedicineBoxOutlined />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black text-slate-800 uppercase tracking-tighter">Mã đơn: DH-{order.id}</h3>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase">Ngày đặt: {new Date(order.date).toLocaleDateString("vi-VN")}</p>
                                        </div>
                                    </div>
                                    <div className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 w-fit ${statusMapping[order.status]?.color || "text-gray-600 bg-gray-50"}`}>
                                        {statusMapping[order.status]?.icon}
                                        {statusMapping[order.status]?.label || "Chờ xử lý"}
                                    </div>
                                </div>
                                <div className="border-t border-slate-50 pt-6 flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[10px] text-slate-400 font-black uppercase mb-2 tracking-widest">Sản phẩm</p>
                                        <p className="text-xs font-bold text-slate-600 truncate">{order.items}</p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-[10px] text-slate-400 font-black uppercase mb-1">Tổng thanh toán</p>
                                        <p className="text-xl font-black text-blue-600">{order.total.toLocaleString("vi-VN")}đ</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="bg-white rounded-[2.5rem] p-20 text-center shadow-xl border border-blue-50">
                            <SearchOutlined className="text-6xl text-slate-100 mb-4" />
                            <p className="text-slate-400 font-bold">Không tìm thấy đơn hàng.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}