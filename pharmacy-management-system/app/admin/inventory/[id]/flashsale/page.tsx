"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import { ArrowLeftOutlined, SaveOutlined, ThunderboltOutlined } from "@ant-design/icons";
import Link from "next/link";

export default function AdminFlashSaleConfigPage() {
    const params = useParams();
    const id = params?.id; 
    const router = useRouter();

    const [productName, setProductName] = useState("");
    const [originalPrice, setOriginalPrice] = useState(0);
    const [isFlashSale, setIsFlashSale] = useState(false);
    const [discountPrice, setDiscountPrice] = useState("");
    const [startTime, setFlashSaleStartTime] = useState("");
    const [endTime, setFlashSaleEndTime] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!id) return;
        const loadProductDetails = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`http://localhost:5129/api/Products/${id}`);
                const p = res.data;
                setProductName(p.name);
                setOriginalPrice(p.price);
                setIsFlashSale(p.isFlashSale || false);
                setDiscountPrice(p.discountPrice ? String(p.discountPrice) : "");
                
                if (p.flashSaleStartTime) setFlashSaleStartTime(p.flashSaleStartTime.substring(0, 16));
                if (p.flashSaleEndTime) setFlashSaleEndTime(p.flashSaleEndTime.substring(0, 16));
            } catch (error) {
                console.error("Lỗi lấy thông tin sản phẩm:", error);
            } finally {
                setLoading(false);
            }
        };
        loadProductDetails();
    }, [id]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const payload = {
                isFlashSale,
                discountPrice: isFlashSale ? Number(discountPrice) : null,
                flashSaleStartTime: isFlashSale ? new Date(startTime).toISOString() : null,
                flashSaleEndTime: isFlashSale ? new Date(endTime).toISOString() : null,
            };

            const res = await axios.put(`http://localhost:5129/api/Products/${id}/flash-sale`, payload);
            alert(res.data.message);
            router.push("/admin/inventory"); 
        } catch (error) {
            console.error("Lỗi cập nhật flash sale:", error);
            alert("Không thể cập nhật chương trình Flash Sale. Vui lòng kiểm tra lại Backend.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-20 text-center font-bold text-blue-600">Đang tải dữ liệu sản phẩm...</div>;

    return (
        <div className="p-6 max-w-2xl mx-auto w-full">
            <Link href="/admin/inventory" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-bold text-xs uppercase mb-6 transition">
                <ArrowLeftOutlined /> Quay lại danh sách quản lý kho
            </Link>

            <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100">
                <h1 className="text-xl font-black text-slate-900 uppercase italic flex items-center gap-2 mb-2">
                    <ThunderboltOutlined className="text-orange-500" /> Cấu hình Flash Sale
                </h1>
                <p className="text-xs text-slate-400 font-bold uppercase mb-6">
                    Mặt hàng: <span className="text-blue-600">{productName}</span>
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <label className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 cursor-pointer select-none">
                        <input 
                            type="checkbox"
                            checked={isFlashSale}
                            onChange={(e) => setIsFlashSale(e.target.checked)}
                            className="w-5 h-5 accent-blue-600 cursor-pointer"
                        />
                        <div>
                            <p className="text-xs font-black text-slate-800 uppercase">Kích hoạt Flash Sale</p>
                            <p className="text-[10px] text-slate-400 font-medium">Bật cấu hình này để hiển thị đồng hồ đếm ngược và nhãn giảm giá ở phía khách hàng</p>
                        </div>
                    </label>

                    {isFlashSale && (
                        <div className="flex flex-col gap-4 border-l-2 border-orange-400 pl-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Giá gốc hiện hành</label>
                                <input type="text" disabled value={originalPrice.toLocaleString("vi-VN") + "đ"} className="w-full bg-slate-100 border px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 cursor-not-allowed" />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Giá bán Flash Sale (đ)</label>
                                <input 
                                    type="number" 
                                    required
                                    placeholder="Ví dụ: 79000"
                                    value={discountPrice}
                                    onChange={(e) => setDiscountPrice(e.target.value)}
                                    className="w-full bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500 transition"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Thời điểm bắt đầu</label>
                                <input 
                                    type="datetime-local" 
                                    required
                                    value={startTime}
                                    onChange={(e) => setFlashSaleStartTime(e.target.value)}
                                    className="w-full bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500 cursor-pointer transition"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase block mb-1">Thời điểm kết thúc</label>
                                <input 
                                    type="datetime-local" 
                                    required
                                    value={endTime}
                                    onChange={(e) => setFlashSaleEndTime(e.target.value)}
                                    className="w-full bg-white border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500 cursor-pointer transition"
                                />
                            </div>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={submitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition disabled:bg-slate-300 cursor-pointer shadow-md shadow-blue-100"
                    >
                        <SaveOutlined /> {submitting ? "Đang xử lý dữ liệu..." : "Lưu cấu hình"}
                    </button>
                </form>
            </div>
        </div>
    );
}