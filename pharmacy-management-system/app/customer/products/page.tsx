"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import { SearchOutlined, MedicineBoxOutlined, ExperimentOutlined, SafetyOutlined, SkinOutlined, HeartOutlined } from "@ant-design/icons";
import AddToCartBtn from "@/components/shared/AddToCartBtn";

type ProductReal = {
    id: number; 
    name: string; 
    categoryName?: string; 
    price: number; 
    discountPrice?: number; 
    imageUrl?: string; 
    isFlashSale?: boolean; 
    categoryId?: number;
    unit?: string;
};

const categories = [
    { label: "Tất cả", id: null, icon: <MedicineBoxOutlined /> },
    { label: "Thuốc", id: 1, icon: <MedicineBoxOutlined /> },
    { label: "Thực phẩm chức năng", id: 2, icon: <ExperimentOutlined /> },
    { label: "Dược mỹ phẩm", id: 3, icon: <SkinOutlined /> },
    { label: "Thiết bị y tế", id: 4, icon: <SafetyOutlined /> },
    { label: "Chăm sóc cá nhân", id: 5, icon: <HeartOutlined /> },
];

function formatPrice(price: number) { return price.toLocaleString("vi-VN") + "đ"; }

export default function ProductsPage() {
    const [products, setProducts] = useState<ProductReal[]>([]);
    const [selectedCatId, setSelectedCatId] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProducts = async () => {
            setLoading(true);
            try {
                const url = `http://localhost:5129/api/Products/search?query=${search}&categoryId=${selectedCatId ?? ""}`;
                const res = await axios.get(url);
                setProducts(res.data);
            } catch (err) { console.error(err); } 
            finally { setLoading(false); }
        };
        loadProducts();
    }, [search, selectedCatId]);

    if (loading) return <div className="p-20 text-center text-blue-600 font-bold">Đang tải danh sách kho thuốc...</div>;

    return (
        <div className="p-6 max-w-[1400px] mx-auto w-full">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-black uppercase italic text-blue-800">Danh sách sản phẩm</h1>
                <input 
                    className="border rounded-full px-6 py-2 w-80 outline-none focus:border-blue-500 text-sm" 
                    placeholder="Tìm kiếm sản phẩm..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <div className="grid grid-cols-4 gap-8">
                <aside className="col-span-1 bg-white p-6 rounded-[2rem] shadow-xl border border-blue-50 h-fit">
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Danh mục hệ thống</h2>
                    <div className="flex flex-col gap-1">
                        {categories.map((cat) => (
                            <button 
                                key={cat.label} 
                                onClick={() => setSelectedCatId(cat.id)} 
                                className={`w-full p-3 rounded-xl flex items-center gap-3 text-sm font-medium text-left transition
                                    ${selectedCatId === cat.id ? "bg-blue-600 text-white shadow-md" : "text-slate-600 hover:bg-blue-50"}`}
                            >
                                {cat.icon} {cat.label}
                            </button>
                        ))}
                    </div>
                </aside>
                <div className="col-span-3 grid grid-cols-3 gap-6">
                    {products.length === 0 ? (
                        <div className="col-span-3 bg-white rounded-[2rem] p-16 text-center shadow-sm text-gray-400 font-medium">
                            Không tìm thấy sản phẩm nào khớp từ khóa.
                        </div>
                    ) : (
                        products.map((p) => (
                            <div key={p.id} className="bg-white p-6 rounded-[2rem] shadow-lg border border-blue-50 flex flex-col justify-between group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                                <Link href={`/customer/products/${p.id}`}>
                                    <div className="w-full h-48 bg-white rounded-2xl mb-4 overflow-hidden flex items-center justify-center p-2 border border-gray-50">
                                        <img src={p.imageUrl} alt={p.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                                    </div>
                                    <span className="text-[10px] text-cyan-500 font-black tracking-wider uppercase">
                                        {p.unit || "Dược phẩm"}
                                    </span>
                                    <h3 className="font-black text-sm text-gray-800 mt-1 mb-2 leading-snug line-clamp-2 hover:text-blue-600 transition uppercase italic tracking-tight">{p.name}</h3>
                                </Link>
                                <div className="mt-2">
                                    <p className="text-blue-700 font-black text-base mb-3">{formatPrice(p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price)}</p>
                                    <AddToCartBtn productId={p.id} />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}