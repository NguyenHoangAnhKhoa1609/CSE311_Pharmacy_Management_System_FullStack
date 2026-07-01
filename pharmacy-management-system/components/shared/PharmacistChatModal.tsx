"use client"

import React, { useState, useEffect, useRef } from "react";
import { 
    CloseOutlined, 
    SendOutlined, 
    CustomerServiceOutlined,
    LoadingOutlined
} from "@ant-design/icons";

type PharmacistChatModalProps = {
    isOpen: boolean;
    onClose: () => void;
    pharmacist: {
        id: number;
        fullName: string;
        specialty: string;
    } | null;
};

type ChatMessage = {
    sender: "CUSTOMER" | "PHARMACIST";
    message: string;
    time: string;
};

export default function PharmacistChatModal({ isOpen, onClose, pharmacist }: PharmacistChatModalProps) {
    // Ép chặn hoàn toàn luồng render tĩnh từ server nếu Modal chưa được kích hoạt mở công khai
    if (!isOpen || !pharmacist) return null;

    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [isPharmacistTyping, setIsPharmacistTyping] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    // SỬA ĐỔI CHIẾN THUẬT: Đưa hàm lấy thời gian vào trong useEffect để cách ly hoàn toàn với Server Hydration
    useEffect(() => {
        const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setMessages([
            { 
                sender: "PHARMACIST", 
                message: `Xin chào, tôi là DS. ${pharmacist.fullName}. Tôi đã nhận được phân tích triệu chứng sơ bộ từ trợ lý AI. Tôi có thể hỗ trợ gì thêm cho bạn?`, 
                time: currentTime 
            }
        ]);
    }, [pharmacist]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = () => {
        if (!input.trim()) return;

        // Lấy thời gian chạy thuần túy tại thời điểm click chuột dưới trình duyệt của Client
        const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const userText = input;
        
        setMessages(prev => [...prev, { sender: "CUSTOMER", message: userText, time: currentTime }]);
        setInput("");

        setIsPharmacistTyping(true);
        setTimeout(() => {
            setIsPharmacistTyping(false);
            const responseTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setMessages(prev => [...prev, { 
                sender: "PHARMACIST", 
                message: `Cảm ơn bạn đã chia sẻ. Đối với tình trạng này, bạn nên kết hợp uống nhiều nước ấm và theo dõi thêm. Tôi sẽ lên đơn thuốc tham khảo cho bạn ngay nhé.`, 
                time: responseTime 
            }]);
        }, 2500);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 font-sans animate-fadeIn" suppressHydrationWarning>
            <div className="w-80 sm:w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-blue-100 flex flex-col overflow-hidden">
                
                {/* Header Thanh Điều Hướng Của Modal */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-5 py-4 flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-white text-base">
                            <CustomerServiceOutlined />
                        </div>
                        <div>
                            <h3 className="text-xs font-black leading-tight">DS. {pharmacist.fullName}</h3>
                            <p className="text-[10px] text-blue-200 font-medium">{pharmacist.specialty}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-white/80 hover:text-white transition cursor-pointer text-xs">
                        <CloseOutlined />
                    </button>
                </div>

                {/* Vùng Nội Dung Hiển Thị Tin Nhắn */}
                <div className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3">
                    <div className="text-[10px] text-center text-gray-400 font-semibold bg-gray-200/50 py-1 px-3 rounded-full mx-auto my-1">
                        🔒 Cuộc trò chuyện được bảo mật y tế
                    </div>

                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col max-w-[80%] ${msg.sender === "CUSTOMER" ? "ml-auto items-end" : "mr-auto items-start"}`}>
                            <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm
                                ${msg.sender === "CUSTOMER" ? "bg-blue-600 text-white rounded-tr-none" : "bg-white text-gray-700 border border-gray-100 rounded-tl-none"}`}
                            >
                                {msg.message}
                            </div>
                            <span className="text-[9px] text-gray-400 mt-1 px-1 font-medium">{msg.time}</span>
                        </div>
                    ))}

                    {isPharmacistTyping && (
                        <div className="flex gap-2 items-center text-gray-400 text-[11px] font-medium pl-1 animate-pulse">
                            <LoadingOutlined spin className="text-blue-500" /> Dược sĩ đang gõ phản hồi...
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* Khung Nhập Liệu Ở Chân Modal */}
                <div className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center">
                    <input
                        type="text"
                        placeholder="Trao đổi chi tiết với Dược sĩ..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                        className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-400 focus:bg-white transition"
                    />
                    <button 
                        onClick={handleSendMessage} 
                        disabled={!input.trim()} 
                        className="w-8 h-8 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-100 text-white rounded-xl flex items-center justify-center text-xs transition cursor-pointer shrink-0"
                    >
                        <SendOutlined />
                    </button>
                </div>

            </div>
        </div>
    );
}