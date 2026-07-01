"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { FilterOutlined, ReloadOutlined } from "@ant-design/icons";

const API = "http://localhost:5129";

type Log = {
    logId: number;
    adminName: string;
    actionType: string;
    description: string;
    ipAddress: string;
    createdDate: string;
};

const ACTION_COLORS: Record<string, string> = {
    LOGIN:  "bg-green-100 text-green-700",
    UPDATE: "bg-blue-100 text-blue-700",
    DELETE: "bg-red-100 text-red-700",
    BACKUP: "bg-yellow-100 text-yellow-700",
    CREATE: "bg-purple-100 text-purple-700",
    LOGOUT: "bg-gray-100 text-gray-600",
};

export default function ActivityLogsPage() {
    const [logs, setLogs] = useState<Log[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterDate, setFilterDate] = useState("");
    const [filterAction, setFilterAction] = useState("ALL");

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (filterDate) params.date = filterDate;
            if (filterAction !== "ALL") params.actionType = filterAction;

            const res = await axios.get(`${API}/api/ActivityLog`, { params });
            setLogs(res.data);
        } catch (err) {
            console.error("Lỗi lấy logs:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto flex flex-col gap-6">

                {/* Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-blue-800">System Activity Logs</h1>
                        <p className="text-xs text-gray-400 mt-1">
                            Ghi lại toàn bộ hành động của quản trị viên trong hệ thống
                        </p>
                    </div>
                    <button
                        onClick={fetchLogs}
                        className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-800 transition px-4 py-2 border border-blue-200 rounded-xl hover:bg-blue-50"
                    >
                        <ReloadOutlined /> Làm mới
                    </button>
                </div>

                {/* Filter bar */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-wrap items-center gap-3">
                    <FilterOutlined className="text-blue-500" />

                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-blue-400"
                    />

                    <select
                        value={filterAction}
                        onChange={(e) => setFilterAction(e.target.value)}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-blue-400"
                    >
                        <option value="ALL">Tất cả hành động</option>
                        <option value="LOGIN">LOGIN</option>
                        <option value="CREATE">CREATE</option>
                        <option value="UPDATE">UPDATE</option>
                        <option value="DELETE">DELETE</option>
                        <option value="BACKUP">BACKUP</option>
                        <option value="LOGOUT">LOGOUT</option>
                    </select>

                    <button
                        onClick={fetchLogs}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                    >
                        <FilterOutlined /> Lọc
                    </button>

                    {(filterDate || filterAction !== "ALL") && (
                        <button
                            onClick={() => {
                                setFilterDate("");
                                setFilterAction("ALL");
                                setTimeout(fetchLogs, 100);
                            }}
                            className="text-xs text-gray-400 hover:text-red-500 font-bold transition"
                        >
                            Xóa bộ lọc
                        </button>
                    )}
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                    Thời gian
                                </th>
                                <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                    Người thực hiện
                                </th>
                                <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                    Hành động
                                </th>
                                <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                    Mô tả chi tiết
                                </th>
                                <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                                    Địa chỉ IP
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-16 text-gray-400 text-xs font-bold">
                                        Đang tải dữ liệu...
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center py-16 text-gray-300 text-xs font-bold">
                                        📭 Chưa có log nào được ghi nhận.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.logId} className="border-b border-gray-50 hover:bg-blue-50/30 transition">
                                        <td className="px-6 py-4 text-xs text-gray-500 font-mono whitespace-nowrap">
                                            {log.createdDate}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-gray-800">
                                            {log.adminName}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider
                                                ${ACTION_COLORS[log.actionType] ?? "bg-gray-100 text-gray-600"}`}>
                                                {log.actionType}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-600 max-w-xs">
                                            {log.description}
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-400 font-mono">
                                            {log.ipAddress}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* Footer đếm */}
                    {!loading && logs.length > 0 && (
                        <div className="px-6 py-3 border-t border-gray-50 bg-gray-50/30">
                            <p className="text-[10px] text-gray-400 font-bold">
                                Hiển thị {logs.length} bản ghi gần nhất
                            </p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}