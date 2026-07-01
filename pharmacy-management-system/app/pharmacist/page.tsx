"use client"

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import axios from "axios";
import * as signalR from "@microsoft/signalr";
import { UserOutlined, LoadingOutlined } from "@ant-design/icons";

const API = "http://localhost:5129";

type WaitingSession = {
    id: number;
    customerName: string;
    status: string;
};
export default function PharmacistSessionsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [sessions, setSessions] = useState<WaitingSession[]>([]);
    const [loadingSessions, setLoadingSessions] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user) router.push("/auth/login");
        else if (user.role?.toUpperCase() !== "PHARMACIST") router.push("/");
    }, [user, authLoading, router]);

    const fetchSessions = async () => {
        if (!user || user.role?.toUpperCase() !== "PHARMACIST") return;
        try {
            const token = localStorage.getItem("pms_token") || "";
            if (!token) return;

            const res = await axios.get(`${API}/api/Consulting/active-sessions`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSessions(res.data);
        } catch (err) {
            console.error("Lỗi lấy danh sách sessions:", err);
        } finally {
            setLoadingSessions(false);
        }
    };

    useEffect(() => {
        if (authLoading || !user || user.role?.toUpperCase() !== "PHARMACIST") return;

        fetchSessions();

        const token = localStorage.getItem("pms_token") || "";
        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${API}/consultinghub`, {
                accessTokenFactory: () => token,
                skipNegotiation: false,
                transport: signalR.HttpTransportType.WebSockets
            })
            .withAutomaticReconnect()
            .build();

        connection.on("NewSession", (newSession: any) => {
            setSessions(prev => {
                if (prev.some(s => s.id === newSession.id)) return prev;
                return [newSession, ...prev];
            });
        });

        connection.on("SessionUpdated", (sessionId: string, status: string) => {
            setSessions(prev => prev.map(s => s.id === Number(sessionId) ? { ...s, status } : s));
        });

        const startHubConnection = async () => {
            try {
                await connection.start();
                await connection.invoke("JoinRoom", "PHARMACISTS");
            } catch (err) {
                console.error("Lỗi kết nối Hub danh sách:", err);
            }
        };

        startHubConnection();

        return () => {
            connection.stop();
        };
    }, [user, authLoading]);

    if (authLoading) return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center">
            <LoadingOutlined spin className="text-xl text-blue-600" />
        </div>
    );
    if (!user || user.role?.toUpperCase() !== "PHARMACIST") return null;

    return (
        <div className="min-h-screen bg-slate-100 p-6 font-sans">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-black text-gray-800">DANH SÁCH PHÒNG CHỜ TƯ VẤN</h1>
                        <p className="text-xs text-slate-400 font-medium mt-1">Dược sĩ trực: <span className="text-blue-600 font-bold">{user.fullName}</span></p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 min-h-[400px]">
                    <div className="flex flex-col gap-3">
                        {loadingSessions ? (
                            <div className="text-center p-12 text-gray-400 text-xs font-bold">
                                <LoadingOutlined spin className="text-blue-500 mr-2" /> Đang đồng bộ phòng chờ...
                            </div>
                        ) : sessions.length === 0 ? (
                            <div className="text-center p-12 text-gray-300 text-xs font-bold">
                                📭 Hiện chưa có ca bệnh nào đăng ký tư vấn.
                            </div>
                        ) : (
                            sessions.map((session) => (
                                <div
                                    key={session.id}
                                    onClick={() => router.push(`/pharmacist/chat?id=${session.id}`)}
                                    className="p-4 rounded-xl border border-gray-100 bg-slate-50 hover:bg-blue-50/50 hover:border-blue-200 transition cursor-pointer flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        <UserOutlined className="text-blue-600 text-base bg-blue-50 p-2.5 rounded-full" />
                                        <div>
                                            <p className="text-sm font-black text-gray-800">{session.customerName}</p>
                                            <p className="text-[11px] text-slate-400 font-bold">Mã số phiên: #{session.id}</p>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider
                                        ${session.status === "CHAT_WITH_AI" ? "bg-amber-100 text-amber-600" : "bg-green-100 text-green-600"}`}
                                    >
                                        {session.status === "CHAT_WITH_AI" ? "Nhận ca bệnh" : "Đang xử lý"}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}