"use client"

import { useState, useEffect } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function RevenuePage() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRevenue = async () => {
            try {
                const res = await axios.get("http://localhost:5129/api/Orders/revenue-report");
                setData(res.data);
            } catch (err) {
                console.error("Lỗi lấy báo cáo:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchRevenue();
    }, []);

    if (loading) return <div className="p-10 text-center">Đang tải dữ liệu...</div>;
    if (!data) return <div className="p-10 text-center text-red-500">Không có dữ liệu báo cáo.</div>;

    return (
        <div className="p-8 flex flex-col gap-8">
            <h1 className="text-2xl font-bold text-blue-800">Báo cáo doanh thu</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border">
                    <p className="text-gray-400 text-sm">Tổng doanh thu</p>
                    <p className="text-3xl font-bold text-green-600">{data.totalRevenue.toLocaleString()}đ</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border">
                    <p className="text-gray-400 text-sm">Tổng đơn hàng</p>
                    <p className="text-3xl font-bold text-blue-600">{data.totalOrdersCount}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border">
                    <p className="text-gray-400 text-sm">Giá trị trung bình</p>
                    <p className="text-3xl font-bold text-purple-600">{Math.round(data.averageOrderValue).toLocaleString()}đ</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border h-[400px]">
                <h2 className="font-bold mb-6">Biểu đồ doanh thu (đơn hoàn thành)</h2>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.orders}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="total" fill="#2563eb" name="Doanh thu" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}