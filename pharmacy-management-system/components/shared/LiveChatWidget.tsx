"use client"

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import * as signalR from "@microsoft/signalr";
import {
    MessageOutlined, CloseOutlined, SendOutlined,
    RobotOutlined, UserOutlined, LoadingOutlined, MedicineBoxOutlined
} from "@ant-design/icons";

const API = "http://localhost:5129";

type ChatMode = "AI" | "PHARMACIST";

type Message = {
    sender: "CUSTOMER" | "AI" | "PHARMACIST";
    message: string;
};

type SuggestedPharmacist = {
    id: number;
    fullName: string;
    specialty: string;
};

export default function LiveChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [sessionId, setSessionId] = useState<number | null>(null);
    const [messages, setMessages] = useState<Message[]>([
        { sender: "AI", message: "Xin chào! Mình là trợ lý AI trực tuyến của nhà thuốc PMS. 💊" },
        { sender: "AI", message: "Bạn đang gặp triệu chứng gì, hoặc cần mình hướng dẫn mua thuốc không?" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [chatMode, setChatMode] = useState<ChatMode>("AI");
    const [suggestedPharmacists, setSuggestedPharmacists] = useState<SuggestedPharmacist[]>([]);
    const [pharmacistName, setPharmacistName] = useState<string | null>(null);

    const hubRef = useRef<signalR.HubConnection | null>(null);
    // ✅ Guard chống connect Hub nhiều lần
    const connectingRef = useRef(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    // Khởi tạo session khi mở widget
    useEffect(() => {
        if (isOpen && !sessionId) {
            axios.post(`${API}/api/Consulting/start?name=KhachTrangChu`)
                .then(res => setSessionId(res.data.id))
                .catch(err => console.error("Lỗi tạo session:", err));
        }
    }, [isOpen, sessionId]);

    // Scroll xuống cuối
    useEffect(() => {
        if (isOpen && chatContainerRef.current) {
            const el = chatContainerRef.current;
            requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; });
        }
    }, [messages, loading, isOpen]);

    // Cleanup Hub khi unmount
    useEffect(() => {
        return () => {
            hubRef.current?.stop();
            hubRef.current = null;
        };
    }, []);

    // Gửi tin nhắn tới AI
    const handleSendToAI = async (userText: string) => {
        setLoading(true);
        try {
            const res = await axios.post(`${API}/api/Consulting/message`, {
                sessionId: sessionId,
                userMessage: userText
            });

            const aiMessage = res.data?.aiMessage || "Hệ thống phản hồi trống.";
            setMessages(prev => [...prev, { sender: "AI", message: aiMessage }]);

            if (res.data?.suggestedPharmacists?.length > 0) {
                setSuggestedPharmacists(res.data.suggestedPharmacists);
            }
        } catch (error: any) {
            const errMsg = error.response?.data?.aiMessage || "Hệ thống đang bận, vui lòng thử lại!";
            setMessages(prev => [...prev, { sender: "AI", message: errMsg }]);
        } finally {
            setLoading(false);
        }
    };

    // Gửi tin nhắn tới Pharmacist qua Hub
    const handleSendToPharmacist = async (text: string) => {
        if (!hubRef.current || !sessionId) return;
        try {
            await hubRef.current.invoke("SendMessageToRoom", sessionId.toString(), text);
        } catch (err) {
            console.error("Lỗi gửi Hub:", err);
        }
    };

    // Handler chung
    const handleSend = async () => {
        if (!input.trim() || loading) return;
        const text = input.trim();
        setInput("");
        setMessages(prev => [...prev, { sender: "CUSTOMER", message: text }]);

        if (chatMode === "AI") {
            await handleSendToAI(text);
        } else {
            await handleSendToPharmacist(text);
        }
    };

    // Kết nối dược sĩ thật
    const connectToPharmacist = async () => {
        // ✅ Guard: đã kết nối rồi hoặc đang kết nối thì bỏ qua
        if (!sessionId || hubRef.current || connectingRef.current) return;
        connectingRef.current = true;

        const token = localStorage.getItem("pms_token") || "";

        try {
            const conn = new signalR.HubConnectionBuilder()
                .withUrl(`${API}/consultinghub`, {
                    accessTokenFactory: () => token,
                })
                .withAutomaticReconnect()
                .build();

            // Nhận tin nhắn realtime
            conn.on("ReceiveMessage", (sender: string, message: string) => {
                setMessages(prev => [...prev, {
                    sender: sender as Message["sender"],
                    message
                }]);
            });

            // ✅ Nhận tên dược sĩ khi họ join vào
            conn.on("PharmacistJoined", (name: string) => {
                setPharmacistName(name);
                setMessages(prev => [...prev, {
                    sender: "AI",
                    message: `✅ Dược sĩ ${name} đã kết nối! Bạn có thể trao đổi trực tiếp ngay bây giờ.`
                }]);
            });

            conn.on("SessionClosed", () => {
                setMessages(prev => [...prev, {
                    sender: "AI",
                    message: "Dược sĩ đã kết thúc phiên tư vấn. Cảm ơn bạn đã sử dụng dịch vụ! 💙"
                }]);
                setChatMode("AI");
                setPharmacistName(null);
                hubRef.current?.stop();
                hubRef.current = null;
                connectingRef.current = false;
            });

            await conn.start();
            await conn.invoke("JoinRoom", sessionId.toString());

            hubRef.current = conn;
            setChatMode("PHARMACIST");
            setSuggestedPharmacists([]);
            setMessages(prev => [...prev, {
                sender: "AI",
                message: "⏳ Đã vào phòng chờ! Dược sĩ sẽ tham gia trong giây lát..."
            }]);

        } catch (err) {
            console.error("Lỗi kết nối Hub:", err);
            setMessages(prev => [...prev, {
                sender: "AI",
                message: "Không thể kết nối kênh chat. Vui lòng thử lại!"
            }]);
            connectingRef.current = false;
        }
    };

    return (
        <div className="fixed bottom-24 right-8 z-50 font-sans" suppressHydrationWarning>

            {/* Nút mở widget */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 cursor-pointer border-2 border-white animate-bounce"
                >
                    <MessageOutlined className="text-2xl" />
                </button>
            )}

            {/* Chat box */}
            {isOpen && (
                <div className="w-80 sm:w-96 h-[520px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">

                    {/* Header */}
                    <div className={`text-white px-4 py-3 flex items-center justify-between shrink-0 transition-colors duration-300
                        ${chatMode === "PHARMACIST" ? "bg-green-600" : "bg-blue-600"}`}>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                                {chatMode === "PHARMACIST"
                                    ? <MedicineBoxOutlined className="text-base" />
                                    : <RobotOutlined className="text-base" />}
                            </div>
                            <div>
                                <h3 className="text-xs font-bold leading-tight">
                                    {chatMode === "PHARMACIST"
                                        ? pharmacistName ? `DS. ${pharmacistName}` : "Dược sĩ trực tuyến"
                                        : "Trợ lý AI PMS"}
                                </h3>
                                <p className="text-[10px] text-white/70 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-green-300 rounded-full inline-block"></span>
                                    {chatMode === "PHARMACIST"
                                        ? pharmacistName ? "Đang kết nối trực tiếp" : "Đang chờ dược sĩ..."
                                        : "Hỗ trợ sức khỏe 24/7"}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white/80 hover:text-white cursor-pointer w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition"
                        >
                            <CloseOutlined />
                        </button>
                    </div>

                    {/* Messages */}
                    <div
                        ref={chatContainerRef}
                        className="flex-1 min-h-0 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3"
                    >
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className="flex gap-2 shrink-0 max-w-[85%]"
                                style={{
                                    marginLeft: msg.sender === "CUSTOMER" ? "auto" : "0",
                                    flexDirection: msg.sender === "CUSTOMER" ? "row-reverse" : "row"
                                }}
                            >
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5
                                    ${msg.sender === "CUSTOMER" ? "bg-blue-600 text-white"
                                    : msg.sender === "PHARMACIST" ? "bg-green-600 text-white"
                                    : "bg-cyan-500 text-white"}`}
                                >
                                    {msg.sender === "CUSTOMER" ? <UserOutlined />
                                        : msg.sender === "PHARMACIST" ? <MedicineBoxOutlined />
                                        : <RobotOutlined />}
                                </div>

                                <div className={`p-3 rounded-xl text-xs leading-relaxed whitespace-pre-wrap break-words
                                    ${msg.sender === "CUSTOMER"
                                        ? "bg-blue-600 text-white rounded-tr-none"
                                        : msg.sender === "PHARMACIST"
                                            ? "bg-green-50 text-green-900 border border-green-100 rounded-tl-none"
                                            : "bg-white text-gray-700 border border-gray-100 rounded-tl-none shadow-sm"
                                    }`}
                                >
                                    {msg.message}
                                </div>
                            </div>
                        ))}

                        {/* Loading AI */}
                        {loading && (
                            <div className="flex gap-2 items-center mr-auto shrink-0">
                                <div className="w-6 h-6 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[10px]">
                                    <RobotOutlined />
                                </div>
                                <div className="bg-white border border-gray-100 rounded-xl rounded-tl-none px-4 py-2.5 shadow-sm flex items-center gap-2 text-gray-400 text-xs">
                                    <LoadingOutlined className="text-blue-600" />
                                    <span>Trợ lý đang suy nghĩ...</span>
                                </div>
                            </div>
                        )}

                        {/* Card gợi ý dược sĩ */}
                        {suggestedPharmacists.length > 0 && chatMode === "AI" && (
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 shrink-0">
                                <p className="text-[10px] font-bold text-blue-700 mb-2 uppercase tracking-wide">
                                    💊 Dược sĩ phù hợp với bạn
                                </p>
                                {suggestedPharmacists.map((p) => (
                                    <div key={p.id} className="flex items-center justify-between mb-2 last:mb-0">
                                        <div>
                                            <p className="text-xs font-bold text-gray-800">{p.fullName}</p>
                                            <p className="text-[10px] text-gray-500">{p.specialty}</p>
                                        </div>
                                        <button
                                            onClick={connectToPharmacist}
                                            className="text-[10px] bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-bold transition cursor-pointer"
                                        >
                                            Kết nối ngay
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <div className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center shrink-0">
                        <input
                            suppressHydrationWarning
                            type="text"
                            placeholder={
                                chatMode === "PHARMACIST"
                                    ? pharmacistName ? "Nhắn tin với dược sĩ..." : "Đang chờ dược sĩ kết nối..."
                                    : "Nhập câu hỏi hoặc triệu chứng..."
                            }
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                            // ✅ Disable khi đang chờ pharmacist join
                            disabled={loading || (chatMode === "PHARMACIST" && !pharmacistName)}
                            className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-400 focus:bg-white transition disabled:opacity-60"
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim() || (chatMode === "PHARMACIST" && !pharmacistName)}
                            className={`w-8 h-8 text-white rounded-xl flex items-center justify-center text-sm transition cursor-pointer shrink-0 disabled:cursor-not-allowed disabled:bg-gray-200
                                ${chatMode === "PHARMACIST" ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"}`}
                        >
                            <SendOutlined />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}