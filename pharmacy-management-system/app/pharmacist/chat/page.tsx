"use client"

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import * as signalR from "@microsoft/signalr";
import { CommentOutlined, SendOutlined, LoadingOutlined, ArrowLeftOutlined } from "@ant-design/icons";

const API = "http://localhost:5129";

type ChatMessage = {
    sender: "CUSTOMER" | "AI" | "PHARMACIST";
    message: string;
    createdAt?: string;
};

export default function PharmacistChatPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("id");

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputMessage, setInputMessage] = useState("");
    const [hubReady, setHubReady] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const hubConnectionRef = useRef<signalR.HubConnection | null>(null);
    // ✅ Ngăn initChatRoom chạy nhiều lần do re-render
    const initializedRef = useRef(false);

    useEffect(() => {
        if (authLoading) return;
        if (!user) router.push("/auth/login");
        else if (user.role?.toUpperCase() !== "PHARMACIST") router.push("/");
    }, [user, authLoading, router]);

    useEffect(() => {
        if (authLoading || !user || !sessionId) return;
        // ✅ Chỉ chạy 1 lần duy nhất
        if (initializedRef.current) return;
        initializedRef.current = true;

        const token = localStorage.getItem("pms_token") || "";

        const initChatRoom = async () => {
            try {
                // 1. Accept session — chỉ gọi 1 lần
                await axios.put(`${API}/api/Consulting/accept-session/${sessionId}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                // 2. Load lịch sử
                const historyRes = await axios.get(
                    `${API}/api/Consulting/session-history/${sessionId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setMessages(historyRes.data);

                // 3. Kết nối Hub
                const connection = new signalR.HubConnectionBuilder()
                    .withUrl(`${API}/consultinghub`, {
                        accessTokenFactory: () => token,
                    })
                    .withAutomaticReconnect()
                    .build();

                connection.on("ReceiveMessage", (sender: string, message: string, time?: string) => {
                    setMessages(prev => [...prev, {
                        sender: sender as ChatMessage["sender"],
                        message,
                        createdAt: time
                    }]);
                });

                connection.on("SessionClosed", () => {
                    setHubReady(false);
                    alert("Phiên tư vấn đã đóng.");
                    router.push("/pharmacist");
                });

                await connection.start();
                await connection.invoke("JoinRoom", sessionId.toString());

                hubConnectionRef.current = connection;
                setHubReady(true);

            } catch (err) {
                console.error("Lỗi khởi tạo phòng chat:", err);
                // Reset để có thể retry
                initializedRef.current = false;
            }
        };

        initChatRoom();

        return () => {
            hubConnectionRef.current?.stop();
            hubConnectionRef.current = null;
        };
    }, [sessionId, user, authLoading]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || !sessionId || !hubConnectionRef.current) return;
        const text = inputMessage.trim();
        setInputMessage("");
        try {
            await hubConnectionRef.current.invoke("SendMessageToRoom", sessionId.toString(), text);
        } catch (err) {
            console.error("Lỗi gửi tin:", err);
            setInputMessage(text);
        }
    };

    if (authLoading) return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center">
            <LoadingOutlined spin className="text-xl text-blue-600" />
        </div>
    );
    if (!user || user.role?.toUpperCase() !== "PHARMACIST") return null;

    return (
        <div className="min-h-screen bg-slate-100 p-6 font-sans">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 h-[600px] flex flex-col overflow-hidden">

                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-slate-50/50">
                    <button
                        onClick={() => router.push("/pharmacist")}
                        className="text-xs font-black uppercase text-slate-500 hover:text-blue-600 transition flex items-center gap-1 cursor-pointer"
                    >
                        <ArrowLeftOutlined /> Thoát phòng
                    </button>
                    <div className="flex items-center gap-2">
                        <CommentOutlined className="text-blue-600 text-sm" />
                        <h3 className="text-xs font-black text-gray-700 uppercase">
                            Phòng tư vấn bệnh án #{sessionId}
                        </h3>
                    </div>
                    <div className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider
                        ${hubReady ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"}`}>
                        {hubReady ? "● Trực tuyến" : "⏳ Đang kết nối..."}
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 bg-slate-50/30 p-6 overflow-y-auto flex flex-col gap-3">
                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            className={`flex flex-col max-w-[75%]
                                ${msg.sender === "PHARMACIST" ? "ml-auto items-end" : "mr-auto items-start"}`}
                        >
                            <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm whitespace-pre-wrap
                                ${msg.sender === "PHARMACIST"
                                    ? "bg-blue-600 text-white rounded-tr-none"
                                    : msg.sender === "AI"
                                        ? "bg-purple-50 text-purple-800 border border-purple-100 rounded-tl-none"
                                        : "bg-white text-gray-700 border border-gray-100 rounded-tl-none"
                                }`}>
                                <p className="text-[9px] font-black opacity-40 mb-1 uppercase tracking-wide">
                                    {msg.sender === "AI" ? "🤖 Trợ lý AI"
                                        : msg.sender === "PHARMACIST" ? "Dược sĩ (Bạn)"
                                        : "Khách hàng"}
                                </p>
                                <p>{msg.message}</p>
                                {msg.createdAt && (
                                    <p className="text-[9px] opacity-40 mt-1">{msg.createdAt}</p>
                                )}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-100 bg-white flex gap-2">
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                        disabled={!hubReady}
                        placeholder={hubReady
                            ? "Nhập lời khuyên chuyên môn hoặc kê đơn thuốc gửi khách..."
                            : "Vui lòng đợi kết nối..."}
                        className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-400 focus:bg-white transition disabled:opacity-50"
                    />
                    <button
                        type="button"
                        onClick={handleSendMessage}
                        disabled={!inputMessage.trim() || !hubReady}
                        className="px-5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-100 disabled:shadow-none"
                    >
                        <SendOutlined /> Gửi tin
                    </button>
                </div>
            </div>
        </div>
    );
}