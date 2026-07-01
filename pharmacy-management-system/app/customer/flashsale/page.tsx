"use client"

import Link from "next/link";
import { ThunderboltOutlined, ClockCircleOutlined, FireOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import CountdownTimer from "@/components/shared/CountdownTimer";
import AddToCartBtn from "@/components/shared/AddToCartBtn";
import { useEffect, useState } from "react";

type FlashSaleProduct = {
    id: number;
    name: string;
    price: number;           
    discountPrice: number; 
    stockQuantity: number;   
    imageUrl?: string;      
    secondsLeft: number;    
};

function formatPrice(price: number) {
    return price.toLocaleString("vi-VN") + "đ";
}

export default function FlashSalePage() {
    const [products, setProducts] = useState<FlashSaleProduct[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:5129/api/Products/flash-sale", { cache: "no-store" })
            .then(res => res.json())
            .then(data => { setProducts(data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, []);

    const activeSecondsLeft = products.length > 0 ? products[0].secondsLeft : 0;

    if (loading) return <div className="p-20 text-center font-bold text-red-500">Đang tải ưu đãi...</div>;

    return (
        <div className="min-h-screen bg-[#fff5f5] pb-20">
            <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white py-12 shadow-lg">
                <div className="max-w-7xl mx-auto px-4">
                    <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white font-bold text-xs uppercase mb-6 transition">
                        <ArrowLeftOutlined /> Quay lại trang chủ
                    </Link>

                    <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                        <div>
                            <h1 className="text-6xl font-black italic uppercase mb-2 flex items-center gap-4">
                                <ThunderboltOutlined className="text-yellow-300 animate-pulse" /> Flash Sale
                            </h1>
                            <p className="text-lg font-bold text-red-100 uppercase tracking-widest">Ưu đãi cực hạn - Số lượng có hạn</p>
                        </div>

                        {/* ĐỒNG HỒ ĐẾM NGƯỢC ĐÃ ĐƯỢC LÀM ĐỀU MÀU */}
                        <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 flex flex-col items-center">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 text-red-100 flex items-center gap-2">
                                <ClockCircleOutlined /> Kết thúc sau
                            </p>
                            <CountdownTimer initialSeconds={activeSecondsLeft} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 -mt-8">
                {products.length === 0 ? (
                    <div className="bg-white rounded-[3rem] p-16 text-center shadow-xl text-gray-400 font-bold">
                        ⚡ Hiện tại chưa có chương trình Flash Sale.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {products.map((p) => {
                            const hasDiscount = p.discountPrice && p.discountPrice < p.price;
                            return (
                                <div key={p.id} className="bg-white rounded-[2rem] p-6 shadow-xl border border-red-50 flex flex-col justify-between hover:shadow-red-200/50 transition-all">
                                    <div className="relative">
                                        {hasDiscount && (
                                            <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase">
                                                -{Math.round(((p.price - p.discountPrice) / p.price) * 100)}%
                                            </div>
                                        )}
                                        <div className="w-full h-40 bg-white border border-gray-50 rounded-[1.5rem] flex items-center justify-center mb-4 overflow-hidden">
                                            <img src={p.imageUrl?.startsWith("http") ? p.imageUrl : `http://localhost:5129${p.imageUrl}`} alt={p.name} className="h-full object-contain mix-blend-multiply" />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-3 mb-4">
                                        <h3 className="text-sm font-black text-slate-800 uppercase italic line-clamp-2">{p.name}</h3>
                                        <div>
                                            <span className="text-xl font-black text-red-600">{formatPrice(p.discountPrice)}</span>
                                            <span className="text-[10px] text-slate-300 line-through font-bold ml-2">{formatPrice(p.price)}</span>
                                        </div>
                                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-red-500 w-[70%]"></div>
                                        </div>
                                    </div>
                                    <AddToCartBtn productId={p.id} />
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}