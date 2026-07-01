"use client"

import { useState, useEffect } from "react";
import axios from "axios";
import {
    CheckCircleOutlined, ClockCircleOutlined,
    ExclamationCircleOutlined, EyeOutlined, CloseOutlined,
} from "@ant-design/icons";

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    PENDING: { label: "Chờ xử lý", color: "bg-yellow-100 text-yellow-700", icon: <ClockCircleOutlined /> },
    PROCESSING: { label: "Đang xử lý", color: "bg-blue-100 text-blue-700", icon: <ClockCircleOutlined /> },
    COMPLETED: { label: "Hoàn thành", color: "bg-green-100 text-green-700", icon: <CheckCircleOutlined /> },
    CANCELLED: { label: "Đã huỷ", color: "bg-red-100 text-red-700", icon: <ExclamationCircleOutlined /> },
};

function formatPrice(price: number) {
    return price.toLocaleString("vi-VN") + "đ";
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await axios.get("http://localhost:5129/api/Orders/all");
                setOrders(res.data);
            } catch (err) {
                console.error("Lỗi tải đơn hàng:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const filtered = orders.filter((o) => {
        const matchSearch = o.id.toString().includes(search) || o.customer?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === "all" || o.status === filterStatus.toUpperCase();
        return matchSearch && matchStatus;
    });

    const updateStatus = async (id: number, status: string) => {
        try {
            await axios.put(`http://localhost:5129/api/Orders/update-status/${id}?status=${status}`);
            setOrders(prev => prev.map(o => o.id === id ? { ...o, status: status.toUpperCase() } : o));
            if (selectedOrder?.id === id) setSelectedOrder({ ...selectedOrder, status: status.toUpperCase() });
        } catch (err) {
            alert("Lỗi cập nhật trạng thái");
        }
    };

    if (loading) return <div className="p-10 text-center font-bold">Đang tải đơn hàng...</div>;

    return (
        <div className="p-6 flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold text-blue-800">Quản lý đơn hàng</h1>
                <p className="text-sm text-gray-400 mt-1">Tổng {orders.length} đơn hàng.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50">
                            <th className="px-6 py-4 text-left">Mã đơn</th>
                            <th className="px-6 py-4 text-left">Khách hàng</th>
                            <th className="px-6 py-4 text-left">Tổng tiền</th>
                            <th className="px-6 py-4 text-left">Trạng thái</th>
                            <th className="px-6 py-4 text-left">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((order) => (
                            <tr key={order.id} className="border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-bold text-blue-600">#{order.id}</td>
                                <td className="px-6 py-4">{order.customer}</td>
                                <td className="px-6 py-4 font-bold">{formatPrice(order.total)}</td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs px-3 py-1 rounded-full ${statusConfig[order.status]?.color}`}>
                                        {statusConfig[order.status]?.label}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <button onClick={() => setSelectedOrder(order)} className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                        <EyeOutlined />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedOrder && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <h2 className="font-bold text-lg">Đơn hàng #{selectedOrder.id}</h2>
                            <button onClick={() => setSelectedOrder(null)}><CloseOutlined /></button>
                        </div>
                        <div className="space-y-2 text-sm">
                            <p><strong>Khách:</strong> {selectedOrder.customer}</p>
                            <p><strong>SĐT:</strong> {selectedOrder.phone}</p>
                            <p><strong>Địa chỉ:</strong> {selectedOrder.address}</p>
                        </div>
                        <div className="border-t pt-4">
                            {selectedOrder.items.map((item: any, i: number) => (
                                <div key={i} className="flex justify-between py-1">
                                    <span>{item.name} x{item.quantity}</span>
                                    <span>{formatPrice(item.price * item.quantity)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4">
                            {Object.keys(statusConfig).map((s) => (
                                <button key={s} onClick={() => updateStatus(selectedOrder.id, s)} className="py-2 bg-gray-100 rounded-lg text-xs font-bold">
                                    {statusConfig[s].label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}