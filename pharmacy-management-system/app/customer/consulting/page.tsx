"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import * as signalR from "@microsoft/signalr";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
    SendOutlined,
    UserOutlined,
    RobotOutlined,
    CustomerServiceOutlined,
    LoadingOutlined
} from "@ant-design/icons";

type Message = {
    id?: number;
    sender: "CUSTOMER" | "AI" | "PHARMACIST" | "SYSTEM";
    message: string;
};

type Pharmacist = {
    id: number;
    fullName: string;
    phone: string;
    specialty: string;
};

type ChatMode = "AI" | "WAITING" | "CONNECTED";

const SESSION_STORAGE_KEY = "pms_consulting_session_id";

export default function ConsultingPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [sessionId, setSessionId] = useState<number | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [suggestedDoctors, setSuggestedDoctors] = useState<Pharmacist[]>([]);
    const [mode, setMode] = useState<ChatMode>("AI");
    const [pharmacistName, setPharmacistName] = useState<string>("");

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const hubConnectionRef = useRef<signalR.HubConnection | null>(null);

    useEffect(() => {
        if (authLoading) return;
        if (user && user.role !== "CUSTOMER") {
            router.push("/");
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (authLoading) return;
        if (user && user.role !== "CUSTOMER") return;

        const startSession = async () => {
            try {
                const existingId = sessionStorage.getItem(SESSION_STORAGE_KEY);
                if (existingId) {
                    setSessionId(Number(existingId));
                    setMessages([
                        { sender: "AI", message: "Chào mừng bạn quay lại phiên tư vấn. Bạn có thể tiếp tục trao đổi triệu chứng hoặc bấm 'Kết nối ngay với Dược sĩ'." }
                    ]);
                    return;
                }

                const currentUserName = user?.fullName || user?.username || "Khách vãng lai";
                const res = await axios.post(
                    `http://localhost:5129/api/Consulting/start?name=${encodeURIComponent(currentUserName)}`
                );
                setSessionId(res.data.id);
                sessionStorage.setItem(SESSION_STORAGE_KEY, res.data.id.toString());
                setMessages([
                    { sender: "AI", message: `Xin chào ${currentUserName}! Tôi là trợ lý AI tư vấn của PMS. Bạn cần hỗ trợ về triệu chứng sức khỏe nào hôm nay?` },
                    { sender: "AI", message: "Tôi có thể giúp bạn phân tích triệu chứng sơ bộ, sau đó đề xuất Dược sĩ chuyên khoa phù hợp để chat trực tiếp cùng bạn. Hoặc bạn có thể bấm 'Kết nối ngay với Dược sĩ' ở khung bên trái để bỏ qua bước này." }
                ]);
            } catch (error) {
                console.error("Lỗi khởi tạo phiên chat:", error);
            }
        };
        startSession();
    }, [user, authLoading]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        return () => {
            hubConnectionRef.current?.stop();
        };
    }, []);

    const handleSendToAI = async () => {
        if (!input.trim() || !sessionId || loading) return;

        const userMsg = input;
        setInput("");
        setMessages(prev => [...prev, { sender: "CUSTOMER", message: userMsg }]);
        setSuggestedDoctors([]);
        setLoading(true);

        try {
            // ĐÃ ĐỒNG BỘ: Gửi Object JSON sạch sẽ vào thẳng HTTP Body, chấm dứt lỗi 400
            const res = await axios.post("http://localhost:5129/api/Consulting/message", {
                sessionId: sessionId,
                userMessage: userMsg
            });

            if (res.data?.aiMessage) {
                setMessages(prev => [...prev, { sender: "AI", message: res.data.aiMessage }]);
            }
            if (res.data?.suggestedPharmacists) {
                setSuggestedDoctors(res.data.suggestedPharmacists);
            }
        } catch (error) {
            console.error("Lỗi gửi tin nhắn:", error);
            setMessages(prev => [...prev, { sender: "AI", message: "Hệ thống đang bận, vui lòng thử lại sau!" }]);
        } finally {
            setLoading(false);
        }
    };

    const connectToPharmacistRoom = async () => {
        if (!sessionId) return;
        if (hubConnectionRef.current) {
            await hubConnectionRef.current.stop();
        }

        setMode("WAITING");
        setMessages(prev => [
            ...prev,
            { sender: "SYSTEM", message: "Đang kết nối tới phòng chờ Dược sĩ, vui lòng đợi trong giây lát..." }
        ]);

        try {
            const token = localStorage.getItem("pms_token") || "";

            const connection = new signalR.HubConnectionBuilder()
                .withUrl(`http://localhost:5129/consultinghub`, {
                    accessTokenFactory: () => token,
                })
                .withAutomaticReconnect()
                .build();

            connection.on("PharmacistJoined", (fullName: string) => {
                setPharmacistName(fullName);
                setMode("CONNECTED");
                setMessages(prev => [
                    ...prev,
                    { sender: "SYSTEM", message: `Dược sĩ ${fullName} đã tham gia phòng chat. Bạn có thể trao đổi trực tiếp ngay bây giờ.` }
                ]);
            });

            connection.on("ReceiveMessage", (sender: string, message: string) => {
                if (sender === "CUSTOMER") return;
                setMessages(prev => [...prev, { sender: sender as any, message }]);
            });

            await connection.start();
            await connection.invoke("JoinRoom", sessionId.toString());

            hubConnectionRef.current = connection;
        } catch (error) {
            console.error("Lỗi kết nối phòng chat Dược sĩ:", error);
            setMessages(prev => [
                ...prev,
                { sender: "SYSTEM", message: "Không thể kết nối tới phòng chat Dược sĩ. Vui lòng thử lại sau." }
            ]);
            setMode("AI");
        }
    };

    const handleSendDirect = async () => {
        if (!input.trim() || !sessionId || !hubConnectionRef.current) return;

        const textToSend = input.trim();
        setInput("");
        setMessages(prev => [...prev, { sender: "CUSTOMER", message: textToSend }]);

        try {
            await hubConnectionRef.current.invoke("SendMessageToRoom", sessionId.toString(), textToSend);
        } catch (error) {
            console.error("Lỗi gửi tin nhắn tới Dược sĩ:", error);
            setInput(textToSend);
        }
    };

    const handleSend = () => {
        if (mode === "AI") {
            handleSendToAI();
        } else {
            handleSendDirect();
        }
    };

    const renderSenderIcon = (sender: Message["sender"]) => {
        if (sender === "CUSTOMER") return <UserOutlined />;
        if (sender === "PHARMACIST") return <CustomerServiceOutlined />;
        return <RobotOutlined />;
    };

    if (authLoading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <LoadingOutlined spin className="text-xl text-blue-600" />
            </div>
        );
    }

    if (user && user.role !== "CUSTOMER") return null;

    return (
        <div className="min-h-screen bg-gray-50/50 py-8" suppressHydrationWarning>
            <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-4 gap-6">

                <div className="lg:col-span-1 flex flex-col gap-4">
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 text-lg">
                                <CustomerServiceOutlined />
                            </div>
                            <div>
                                <h2 className="font-bold text-gray-800 text-sm">Tư vấn trực tuyến</h2>
                                <p className="text-xs text-green-500 font-medium">● Đang hoạt động 24/7</p>
                            </div>
                        </div>
                        <div className="text-xs text-gray-400 flex flex-col gap-2 border-t border-gray-50 pt-4 font-medium">
                            <p>⏱ Thời gian phản hồi AI: Tức thì</p>
                            <p>⏱ Thời gian kết nối Dược sĩ: ~2 phút</p>
                            <p>🛡 Đội ngũ được cấp chứng chỉ hành nghề</p>
                        </div>

                        {mode === "AI" && (
                            <button
                                type="button"
                                disabled={!sessionId}
                                onClick={connectToPharmacistRoom}
                                className="w-full mt-4 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-200 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
                            >
                                <CustomerServiceOutlined /> Kết nối ngay với Dược sĩ
                            </button>
                        )}

                        {mode === "WAITING" && (
                            <div className="w-full mt-4 bg-amber-50 text-amber-600 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-amber-100">
                                <LoadingOutlined spin /> Đang chờ Dược sĩ tiếp nhận...
                            </div>
                        )}

                        {mode === "CONNECTED" && (
                            <div className="w-full mt-4 bg-green-50 text-green-600 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-green-100">
                                ● Đang chat với DS. {pharmacistName}
                            </div>
                        )}
                    </div>

                    {mode === "AI" && suggestedDoctors.length > 0 && (
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-blue-100 animate-fadeIn">
                            <h3 className="text-xs font-black text-blue-800 uppercase tracking-wider mb-4">Dược sĩ đề xuất</h3>
                            <div className="flex flex-col gap-3">
                                {suggestedDoctors.map((doc) => (
                                    <div key={doc.id} className="p-3 bg-blue-50/50 rounded-2xl border border-blue-50 flex flex-col gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">
                                                <UserOutlined />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-800">{doc.fullName}</p>
                                                <p className="text-[10px] text-gray-400">{doc.specialty}</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={connectToPharmacistRoom}
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded-xl text-[11px] font-bold transition shadow-sm cursor-pointer"
                                        >
                                            Kết nối ngay
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-3 bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col h-[600px] overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-cyan-50 rounded-full flex items-center justify-center text-cyan-500 text-xl shadow-inner">
                                {mode === "CONNECTED" ? <CustomerServiceOutlined /> : <RobotOutlined />}
                            </div>
                            <div>
                                <h2 className="font-bold text-gray-800 text-sm">
                                    {mode === "CONNECTED" ? `Đang chat với DS. ${pharmacistName}` : "Phòng tư vấn thông minh PMS"}
                                </h2>
                                <p className="text-[11px] text-gray-400">
                                    {mode === "CONNECTED" ? "Kết nối trực tiếp qua phòng chat" : "Hệ thống phân tích triệu chứng tự động"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-4 bg-slate-50/30">
                        {messages.map((msg, index) => {
                            if (msg.sender === "SYSTEM") {
                                return (
                                    <div key={index} className="text-[10px] text-center text-gray-400 font-semibold bg-gray-200/50 py-1.5 px-3 rounded-full mx-auto my-1">
                                        {msg.message}
                                    </div>
                                );
                            }
                            return (
                                <div
                                    key={index}
                                    className={`flex gap-3 max-w-[75%] ${msg.sender === "CUSTOMER" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                                >
                                    <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs shadow-sm
                                        ${msg.sender === "CUSTOMER" ? "bg-blue-600 text-white" : "bg-cyan-500 text-white"}`}
                                    >
                                        {renderSenderIcon(msg.sender)}
                                    </div>
                                    <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap
                                        ${msg.sender === "CUSTOMER" ? "bg-blue-600 text-white rounded-tr-none" : "bg-white text-gray-700 border border-gray-100 rounded-tl-none"}`}
                                    >
                                        {msg.message}
                                    </div>
                                </div>
                            );
                        })}
                        {loading && (
                            <div className="flex gap-3 mr-auto items-center text-gray-400 text-xs font-medium pl-2 bg-white/80 px-4 py-2 rounded-2xl border border-gray-100 shadow-sm animate-pulse">
                                <LoadingOutlined spin className="text-cyan-500" /> Hệ thống AI đang phân tích triệu chứng của bạn...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 bg-white border-t border-gray-50 flex gap-3 items-center">
                        <input
                            type="text"
                            placeholder={
                                mode === "AI"
                                    ? "Nhập triệu chứng của bạn vào đây (Ví dụ: Tôi bị sốt và đau đầu từ sáng)..."
                                    : "Trao đổi chi tiết với Dược sĩ..."
                            }
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            disabled={loading}
                            className="flex-1 px-5 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm outline-none focus:border-blue-400 focus:bg-white transition"
                        />
                        <button
                            type="button"
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            className="w-11 h-11 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white rounded-2xl flex items-center justify-center text-lg transition shadow-md disabled:shadow-none cursor-pointer shrink-0"
                        >
                            <SendOutlined />
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}