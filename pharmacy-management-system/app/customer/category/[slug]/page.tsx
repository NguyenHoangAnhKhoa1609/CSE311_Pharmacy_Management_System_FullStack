"use client";

import { useState, useEffect, use } from "react";
import React from "react";
import Link from "next/link";
import { MedicineBoxOutlined, ExperimentOutlined, SkinOutlined, SafetyOutlined, HeartOutlined, TeamOutlined, ManOutlined, StarOutlined } from "@ant-design/icons";
import AddToCartBtn from "@/components/shared/AddToCartBtn";

type ProductReal = { 
    id: number; 
    name: string; 
    price: number; 
    discountPrice?: number;
    imageUrl?: string; 
    unit?: string;
};

const categoryConfig: Record<string, any> = {
    "thuoc": { label: "Thuốc", icon: <MedicineBoxOutlined />, color: "text-blue-600", bg: "bg-blue-50", subCategories: ["Thuốc hạ sốt", "Thuốc kháng sinh", "Thuốc tim mạch", "Thuốc tiêu hóa", "Thuốc ho", "Thuốc nhỏ mắt"] },
    "thuc-pham-chuc-nang": { label: "Thực phẩm chức năng", icon: <ExperimentOutlined />, color: "text-green-600", bg: "bg-green-50", subCategories: ["Vitamin & Khoáng chất", "Omega 3", "Canxi", "Collagen", "Probiotics", "Tăng cường miễn dịch"] },
    "duoc-my-pham": { label: "Dược mỹ phẩm", icon: <SkinOutlined />, color: "text-pink-600", bg: "bg-pink-50", subCategories: ["Sữa rửa mặt", "Kem dưỡng ẩm", "Chống nắng", "Tẩy tế bào chết", "Serum", "Kem mắt"] },
    "thiet-bi-y-te": { label: "Thiết bị y tế", icon: <SafetyOutlined />, color: "text-blue-600", bg: "bg-blue-50", subCategories: ["Máy đo huyết áp", "Máy đo đường huyết", "Nhiệt kế", "Máy xông mũi họng", "Băng y tế", "Khẩu trang"] },
    "cham-soc-ca-nhan": { label: "Chăm sóc cá nhân", icon: <HeartOutlined />, color: "text-red-500", bg: "bg-red-50", subCategories: ["Chăm sóc răng miệng", "Chăm sóc tóc", "Chăm sóc da tay", "Lăn khử mùi", "Băng vệ sinh", "Sản phẩm tắm"] },
    "me-va-be": { label: "Mẹ & Bé", icon: <TeamOutlined />, color: "text-yellow-600", bg: "bg-yellow-50", subCategories: ["Sữa mẹ bầu", "Vitamin bà bầu", "Tã bỉm", "Sữa tắm em bé", "Phát triển trí não", "Thuốc cho bé"] },
    "suc-khoe-nam": { label: "Sức khỏe nam", icon: <ManOutlined />, color: "text-blue-700", bg: "bg-blue-50", subCategories: ["Tăng cường sinh lực", "Hỗ trợ tiền liệt tuyến", "Chăm sóc tóc nam", "Vitamin nam giới", "Thể thao", "Giảm cân"] },
    "nhan-hang": { label: "Góc sức khỏe", icon: <StarOutlined />, color: "text-orange-500", bg: "bg-orange-50", subCategories: ["Blackmores", "Omega", "Klenzit", "Panadol", "Dermatix", "DHC"] },
};

function formatPrice(price: number) { return price.toLocaleString("vi-VN") + "đ"; }
function cleanProductName(name: string) { return name.replace(/\s+\d+(mg|g|ml|l| viên| gói| tuýp| hộp)\b.*/gi, "").trim(); }

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const config = categoryConfig[slug];
    
    const [products, setProducts] = useState<ProductReal[]>([]);
    const [subCategory, setSubCategory] = useState("");
    const [priceRange, setPriceRange] = useState("");
    const [sort, setSort] = useState("default");

    useEffect(() => {
        async function fetchProducts() {
            // URL gọi về Backend API theo logic đã sửa
            const url = `http://localhost:5129/api/Products/category/${slug}?priceRange=${priceRange}&sort=${sort}&subCategory=${subCategory}`;
            const res = await fetch(url);
            if (res.ok) setProducts(await res.json());
        }
        if (config) fetchProducts();
    }, [slug, priceRange, sort, subCategory]);

    if (!config) return <div>Danh mục không tồn tại!</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-10">
            {/* Header Danh mục - Căn chỉnh lại bằng flexbox */}
            <div className={`${config.bg} border-b border-gray-100 p-8`}>
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-white rounded-[1.5rem] flex items-center justify-center text-4xl shadow-lg">
                            <span className={config.color}>{config.icon}</span>
                        </div>
                        <div>
                            <h1 className="text-3xl font-black uppercase text-slate-950">{config.label}</h1>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                                {products.length} Sản phẩm hiện có
                            </p>
                        </div>
                    </div>

                    {/* Sắp xếp - Gọn gàng và khớp với Header */}
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200">
                        <span className="text-[10px] font-black uppercase text-slate-500 whitespace-nowrap">Sắp xếp:</span>
                        <select 
                            value={sort} 
                            onChange={(e) => setSort(e.target.value)}
                            className="text-xs font-bold text-blue-700 bg-transparent outline-none cursor-pointer"
                        >
                            <option value="default">Phổ biến</option>
                            <option value="price_asc">Giá tăng dần</option>
                            <option value="price_desc">Giá giảm dần</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Content Sidebar và Lưới sản phẩm */}
            <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-4 gap-10">
                {/* Sidebar Filter */}
                <aside className="lg:col-span-1">
                    <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
                        <h3 className="text-[10px] font-black uppercase mb-4 text-slate-400">Danh mục con</h3>
                        <div className="flex flex-col gap-1 mb-6">
                            <button onClick={() => setSubCategory("")} className={`text-xs font-bold py-1.5 text-left ${subCategory === "" ? "text-blue-600" : "text-slate-600"}`}>Tất cả</button>
                            {config.subCategories.map((sub: string) => (
                                <button key={sub} onClick={() => setSubCategory(sub)} className={`text-xs font-bold py-1.5 text-left ${subCategory === sub ? "text-blue-600" : "text-slate-600"}`}>
                                    {sub}
                                </button>
                            ))}
                        </div>
                        <h3 className="text-[10px] font-black uppercase mb-4 text-slate-400">Khoảng giá</h3>
                        <div className="flex flex-col gap-2">
                            {[
                                { label: "Dưới 100k", val: "duoi-100k" },
                                { label: "100k - 300k", val: "100k-300k" },
                                { label: "Trên 500k", val: "tren-500k" }
                            ].map((item) => (
                                <label key={item.val} className="flex items-center gap-3 text-xs font-bold text-slate-600 cursor-pointer">
                                    <input type="checkbox" checked={priceRange === item.val} onChange={() => setPriceRange(prev => prev === item.val ? "" : item.val)} className="accent-blue-600" />
                                    {item.label}
                                </label>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Grid sản phẩm */}
                <div className="lg:col-span-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {products.map((p) => {
                            const hasDiscount = p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price;
                            const currentPrice = hasDiscount ? p.discountPrice! : p.price;
                            return (
                                <div key={p.id} className="bg-white rounded-[2rem] p-6 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-50 flex flex-col justify-between">
                                    <Link href={`/customer/products/${p.id}`}>
                                        <div className="w-full h-40 mb-4 flex items-center justify-center p-2">
                                            <img src={p.imageUrl} alt={p.name} className="max-h-full object-contain" />
                                        </div>
                                        <p className="text-[10px] font-bold text-cyan-600 uppercase">{p.unit || "Dược phẩm"}</p>
                                        <h3 className="text-xs font-black text-slate-800 mt-1 mb-2 leading-snug line-clamp-2 uppercase italic">{cleanProductName(p.name)}</h3>
                                    </Link>
                                    <div className="flex items-center justify-between mt-2">
                                        <p className="text-lg font-black text-blue-700">{formatPrice(currentPrice)}</p>
                                        <AddToCartBtn productId={p.id} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}