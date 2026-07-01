"use client"

import { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import {
    PlusOutlined, EditOutlined, DeleteOutlined,
    CloseOutlined, ThunderboltOutlined, MedicineBoxOutlined
} from "@ant-design/icons";

function cleanProductName(name: string) {
    return name
        .replace(/\s+\d+(mg|g|ml|l| viên| gói| tuýp| hộp)\b.*/gi, "")
        .trim();
}

export default function InventoryPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any | null>(null);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:5129/api/Products/search");
            setProducts(res.data);
        } catch (err) { 
            console.error("Lỗi tải kho:", err); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { loadProducts(); }, []);

    const handleDelete = async (id: number) => {
        if (confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi hệ thống kho?")) {
            await axios.delete(`http://localhost:5129/api/Products/${id}`);
            loadProducts();
        }
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const data = {
            id: editingProduct?.id || 0,
            name: formData.get("name"),
            price: parseFloat(formData.get("price") as string),
            stockQuantity: parseInt(formData.get("stock") as string),
            unit: formData.get("unit"),
            categoryId: editingProduct?.categoryId || 1 
        };

        try {
            if (editingProduct) {
                await axios.put(`http://localhost:5129/api/Products/${data.id}`, data);
            } else {
                await axios.post("http://localhost:5129/api/Products", data);
            }
            setShowModal(false);
            loadProducts();
        } catch (err) { 
            alert("Lỗi lưu dữ liệu!"); 
        }
    };

    const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    if (loading) return <div className="p-10 text-center text-blue-800 font-bold">Đang tải danh sách kho dược phẩm...</div>;

    return (
        <div className="p-6 flex flex-col gap-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                <div className="flex items-center gap-6">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 uppercase italic">Quản lý kho hàng</h1>
                        <p className="text-xs text-slate-400 font-bold uppercase mt-1">
                            Tổng số: {products.length} mặt hàng thực tế trong kho
                        </p>
                    </div>
                    <input 
                        className="border rounded-full px-6 py-2 w-64 outline-none focus:border-blue-500 text-xs font-semibold" 
                        placeholder="Tìm nhanh tên thuốc..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button 
                    onClick={() => { setEditingProduct(null); setShowModal(true); }} 
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-black uppercase px-5 py-3 rounded-xl flex items-center gap-2 transition shadow-md cursor-pointer"
                >
                    <PlusOutlined /> Thêm sản phẩm
                </button>
            </div>

            {/* BẢNG THÔNG TIN SẢN PHẨM */}
            <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-50 overflow-hidden p-6">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <th className="px-6 py-4">Sản phẩm</th>
                            <th className="px-6 py-4">Tồn kho</th>
                            <th className="px-6 py-4">Đơn giá gốc</th>
                            <th className="px-6 py-4 text-center">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="p-8 text-center text-gray-400 font-medium">Không tìm thấy sản phẩm nào khớp từ khóa.</td>
                            </tr>
                        ) : (
                            filtered.map((p) => (
                                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors text-xs font-semibold text-slate-700">
                                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                                        <MedicineBoxOutlined className="text-blue-500 text-base" />
                                        {cleanProductName(p.name)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-black ${p.stockQuantity < 10 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                                            {p.stockQuantity} {p.unit || "Hộp"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-black">{p.price.toLocaleString("vi-VN")}đ</td>
                                    <td className="px-6 py-4 flex items-center justify-center gap-2">
                                        <Link 
                                            href={`/admin/inventory/${p.id}/flashsale`}
                                            className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1 transition shadow-sm cursor-pointer
                                                ${p.isFlashSale 
                                                    ? "bg-orange-500 text-white hover:bg-orange-600" 
                                                    : "bg-orange-50 text-orange-600 hover:bg-orange-100"
                                                }`}
                                            title="Cấu hình Flash Sale"
                                        >
                                            <ThunderboltOutlined /> {p.isFlashSale ? "Đang Sale" : "Flash Sale"}
                                        </Link>

                                        <button 
                                            onClick={() => { setEditingProduct(p); setShowModal(true); }} 
                                            className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 transition rounded-xl cursor-pointer"
                                        >
                                            <EditOutlined />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(p.id)} 
                                            className="p-2 text-red-500 bg-red-50 hover:bg-red-100 transition rounded-xl cursor-pointer"
                                        >
                                            <DeleteOutlined />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL THÊM/SỬA */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-fadeIn">
                    <form onSubmit={handleSave} className="bg-white rounded-[2rem] w-full max-w-md p-6 flex flex-col gap-4 shadow-2xl border border-slate-50">
                        <div className="flex justify-between items-center text-sm font-black uppercase tracking-wider text-slate-800 border-b pb-3">
                            <span>{editingProduct ? "Cập nhật thông tin thuốc" : "Thêm thuốc mới vào kho"}</span>
                            <CloseOutlined className="cursor-pointer text-gray-400 hover:text-gray-600 p-1" onClick={() => setShowModal(false)} />
                        </div>
                        <div className="flex flex-col gap-3 text-xs font-bold text-slate-600">
                            <div>
                                <label className="block mb-1 text-[10px] font-black uppercase text-slate-400">Tên sản phẩm thuốc</label>
                                <input name="name" defaultValue={editingProduct?.name} placeholder="Ví dụ: Paracetamol 500mg" className="w-full border border-slate-200 p-2.5 rounded-xl outline-none focus:border-blue-500 transition" required />
                            </div>
                            <div>
                                <label className="block mb-1 text-[10px] font-black uppercase text-slate-400">Đơn giá bán gốc (đ)</label>
                                <input name="price" type="number" defaultValue={editingProduct?.price} placeholder="Ví dụ: 120000" className="w-full border border-slate-200 p-2.5 rounded-xl outline-none focus:border-blue-500 transition" required />
                            </div>
                            <div>
                                <label className="block mb-1 text-[10px] font-black uppercase text-slate-400">Số lượng tồn kho thực tế</label>
                                <input name="stock" type="number" defaultValue={editingProduct?.stockQuantity} placeholder="Ví dụ: 100" className="w-full border border-slate-200 p-2.5 rounded-xl outline-none focus:border-blue-500 transition" required />
                            </div>
                            <div>
                                <label className="block mb-1 text-[10px] font-black uppercase text-slate-400">Đơn vị tính đóng gói</label>
                                <input name="unit" defaultValue={editingProduct?.unit} placeholder="Ví dụ: Hộp 30 viên, Vỉ 10 viên" className="w-full border border-slate-200 p-2.5 rounded-xl outline-none focus:border-blue-500 transition" required />
                            </div>
                        </div>
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-black text-xs uppercase tracking-wider transition shadow-md shadow-blue-100 mt-2 cursor-pointer">
                            Lưu thay đổi
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}