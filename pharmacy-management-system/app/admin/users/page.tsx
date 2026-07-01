"use client"

import { useState, useEffect } from "react";
import axios from "axios";
import {
    SearchOutlined, UserAddOutlined, EditOutlined, 
    CheckCircleOutlined, UserOutlined, MailOutlined, 
    CalendarOutlined, SafetyCertificateOutlined, CloseOutlined,
} from "@ant-design/icons";

export default function AdminUsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [selectedUser, setSelectedUser] = useState<any | null>(null);

    // Load user thật từ Database
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await axios.get("http://localhost:5129/api/User/all");
                setUsers(res.data);
            } catch (err) {
                console.error("Lỗi tải user:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    // Cập nhật trạng thái qua API
    const updateStatus = async (id: number, status: string) => {
        try {
            await axios.put(`http://localhost:5129/api/User/status/${id}?status=${status}`);
            setUsers(prev => prev.map(u => u.id === id ? { ...u, status: status.toUpperCase() } : u));
            if (selectedUser?.id === id) setSelectedUser({ ...selectedUser, status: status.toUpperCase() });
        } catch (err) {
            alert("Lỗi cập nhật!");
        }
    };

    const filtered = users.filter((u) => {
        const matchSearch = u.fullName?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
        const matchRole = filterRole === "all" || u.role?.toLowerCase() === filterRole;
        return matchSearch && matchRole;
    });

    if (loading) return <div className="p-10 text-center font-bold">Đang tải dữ liệu thành viên...</div>;

    return (
        <div className="p-8 max-w-[1400px] mx-auto w-full flex flex-col gap-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-black text-blue-900 uppercase italic tracking-tighter">Quản lý người dùng</h1>
            </div>

            {/* BẢNG NGƯỜI DÙNG */}
            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-blue-50 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-[0.2em] font-black">
                        <tr>
                            <th className="px-8 py-6">Thành viên</th>
                            <th className="px-6 py-6">Vai trò</th>
                            <th className="px-6 py-6">Trạng thái</th>
                            <th className="px-8 py-6 text-right">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filtered.map((user) => (
                            <tr key={user.id} className="hover:bg-blue-50/30 transition-all">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 text-xl font-black">{user.fullName?.charAt(0)}</div>
                                        <div>
                                            <div className="text-sm font-black text-slate-800">{user.fullName}</div>
                                            <div className="text-[11px] text-slate-400 font-bold">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-6 text-[10px] font-black uppercase tracking-wider text-blue-600">{user.role}</td>
                                <td className="px-6 py-6">
                                    <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${user.status === 'ACTIVE' ? 'text-green-500' : 'text-red-400'}`}>
                                        <span className={`w-2 h-2 rounded-full ${user.status === 'ACTIVE' ? 'bg-green-500' : 'bg-red-400'}`}></span>
                                        {user.status}
                                    </div>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <button onClick={() => setSelectedUser(user)} className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all">
                                        <EditOutlined />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL CHI TIẾT */}
            {selectedUser && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg p-10 relative">
                        <h2 className="text-2xl font-black text-blue-900 mb-8">Hồ sơ: {selectedUser.fullName}</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => updateStatus(selectedUser.id, "ACTIVE")} className="py-4 bg-green-500 text-white rounded-2xl font-black">Hoạt động</button>
                            <button onClick={() => updateStatus(selectedUser.id, "INACTIVE")} className="py-4 bg-red-500 text-white rounded-2xl font-black">Khóa</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}