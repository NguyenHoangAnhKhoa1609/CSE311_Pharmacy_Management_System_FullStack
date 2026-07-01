"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { 
    ShoppingCartOutlined, UserOutlined, WarningOutlined, DollarOutlined 
} from "@ant-design/icons";

export default function AdminDashboardPage() {
    const [stats, setStats] = useState({ revenue: "0đ", orders: 0, users: 0, lowStock: 0 });
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [lowStockItems, setLowStockItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Gọi đúng các route đã định nghĩa trong Controller
                const statsRes = await axios.get("http://localhost:5129/api/Dashboard/stats");
                const ordersRes = await axios.get("http://localhost:5129/api/Orders/all");
                const stockRes = await axios.get("http://localhost:5129/api/Products/search");

                setStats(statsRes.data);
                
                // 2. Map dữ liệu lấy từ API
                setRecentOrders(ordersRes.data.slice(0, 5));
                
                // Lọc sản phẩm sắp hết hàng từ kết quả tìm kiếm/danh sách kho
                setLowStockItems(stockRes.data.filter((p: any) => p.stockQuantity < 10));
                
            } catch (error) {
                console.error("Lỗi kết nối API:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="p-10 text-center text-blue-800 font-bold">Đang kết nối Database...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto flex flex-col gap-8">
                
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-blue-800">Tổng quan hệ thống</h1>
                        <p className="text-sm text-gray-400">Dữ liệu thời gian thực từ Database.</p>
                    </div>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <StatCard label="Doanh thu" value={stats.revenue} icon={<DollarOutlined />} bg="bg-blue-50" />
                    <StatCard label="Đơn hàng" value={stats.orders.toString()} icon={<ShoppingCartOutlined />} bg="bg-green-50" />
                    <StatCard label="Người dùng" value={stats.users.toString()} icon={<UserOutlined />} bg="bg-purple-50" />
                    <StatCard label="Sắp hết hàng" value={stats.lowStock.toString()} icon={<WarningOutlined />} bg="bg-orange-50" />
                </div>

                {/* ORDERS & STOCK */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="font-bold text-blue-800 mb-4">Đơn hàng mới nhất</h2>
                        {recentOrders.map((o: any) => (
                            <div key={o.id} className="flex justify-between py-3 border-b text-sm">
                                <p className="font-bold">{o.customer}</p>
                                <p className="text-blue-600 font-bold">{o.total.toLocaleString()}đ</p>
                            </div>
                        ))}
                    </div>
                    
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="font-bold text-blue-800 mb-4">Cảnh báo tồn kho</h2>
                        {lowStockItems.map((item: any) => (
                            <div key={item.id} className="flex justify-between py-3 border-b text-xs">
                                <span>{item.name}</span>
                                <span className="font-bold text-red-500">Còn {item.stockQuantity}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon, bg }: any) {
    return (
        <div className="bg-white p-5 rounded-2xl shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center text-2xl`}>{icon}</div>
            <div>
                <p className="text-xl font-black text-gray-800">{value}</p>
                <p className="text-[10px] uppercase font-bold text-gray-400">{label}</p>
            </div>
        </div>
    );
}