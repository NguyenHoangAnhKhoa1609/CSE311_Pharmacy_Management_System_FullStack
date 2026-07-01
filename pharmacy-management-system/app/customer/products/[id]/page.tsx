import Link from "next/link";
import { MedicineBoxOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import AddToCartBtn from "@/components/shared/AddToCartBtn";

type ProductDetailReal = {
    id: number; 
    name: string; 
    categoryName?: string; 
    price: number; 
    discountPrice?: number;
    description?: string; 
    imageUrl?: string; 
    stockQuantity: number; 
    brand?: string; 
    origin?: string; 
    packaging?: string; 
    expiry?: string;
    unit?: string;
};

function formatPrice(p: number) { return p.toLocaleString("vi-VN") + "đ"; }

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    let product: ProductDetailReal | null = null;

    try {
        const res = await fetch(`http://localhost:5129/api/Products/${id}`, { cache: "no-store" });
        if (res.ok) {
            product = await res.json();
        }
    } catch (error) {
        console.error("Lỗi kết nối API lấy chi tiết sản phẩm thuốc:", error);
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-5xl mb-4">🔍</p>
                    <h2 className="text-lg font-bold text-gray-600">Không tìm thấy sản phẩm thuốc yêu cầu</h2>
                    <Link href="/customer/products" className="text-blue-600 text-xs font-bold uppercase mt-4 block">Quay lại danh sách</Link>
                </div>
            </div>
        );
    }

    const currentPrice = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
    const hasDiscount = product.discountPrice && product.discountPrice < product.price;
    const discountPercent = hasDiscount ? Math.round(((product.price - product.discountPrice!) / product.price) * 100) : 0;

    return (
        <div className="p-6 max-w-[1400px] mx-auto w-full">
            <Link href="/customer/products" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-black text-xs uppercase tracking-wider mb-6 transition">
                <ArrowLeftOutlined /> Quay lại danh sách sản phẩm
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white p-10 rounded-[2rem] shadow-xl border border-blue-50">
                <div className="w-full h-[450px] bg-white rounded-[2rem] flex flex-col items-center justify-center p-8 border border-gray-100 shadow-inner relative overflow-hidden">
                    {hasDiscount && (
                        <span className="absolute top-6 left-6 bg-red-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                            -{discountPercent}%
                        </span>
                    )}
                    {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                    ) : (
                        <MedicineBoxOutlined className="text-9xl text-blue-400" />
                    )}
                </div>

                <div className="flex flex-col justify-between">
                    <div>
                        <span className="text-[10px] text-cyan-500 font-black tracking-widest uppercase">
                            {product.categoryName || "Dược phẩm"}
                        </span>

                        <h1 className="text-2xl font-black text-slate-900 mt-2 mb-4 leading-snug uppercase italic tracking-tight">
                            {product.name}
                        </h1>

                        <div className="flex items-center gap-6 text-xs text-slate-500 font-bold mb-6">
                            <span className={product.stockQuantity > 0 ? "text-green-600" : "text-red-500"}>
                                {product.stockQuantity > 0 ? `Còn lại: ${product.stockQuantity} ${product.unit || "sản phẩm"}` : "Hết hàng"}
                            </span>
                        </div>

                        <div className="flex items-center gap-4 mb-8">
                            <span className="text-blue-700 font-black text-3xl tracking-tighter">
                                {formatPrice(currentPrice)}
                            </span>
                            {hasDiscount && (
                                <span className="text-gray-400 text-sm line-through">
                                    {formatPrice(product.price)}
                                </span>
                            )}
                        </div>

                        <p className="text-xs font-bold leading-relaxed text-slate-600 mb-8 whitespace-pre-line">
                            {product.description || "Chưa có mô tả chi tiết từ hệ thống kho cho sản phẩm này."}
                        </p>
                    </div>

                    <div>
                        <div className="flex items-center gap-4">
                            <div className="flex-1">
                                <AddToCartBtn productId={product.id} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-16 bg-white p-10 rounded-[2rem] shadow-xl border border-blue-50">
                <h2 className="text-sm font-black text-blue-800 tracking-widest uppercase mb-6">
                    Thông tin chi tiết sản phẩm
                </h2>
                <div className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                    <div className="grid grid-cols-3 py-4">
                        <span className="col-span-1 text-slate-400 font-bold uppercase">Thương hiệu</span>
                        <span className="col-span-2 text-slate-800 font-medium">{product.brand || "Đang cập nhật"}</span>
                    </div>
                    <div className="grid grid-cols-3 py-4">
                        <span className="col-span-1 text-slate-400 font-bold uppercase">Xuất xứ</span>
                        <span className="col-span-2 text-slate-800 font-medium">{product.origin || "Việt Nam"}</span>
                    </div>
                    <div className="grid grid-cols-3 py-4">
                        <span className="col-span-1 text-slate-400 font-bold uppercase">Đơn vị tính bán lẻ</span>
                        <span className="col-span-2 text-slate-800 font-medium">{product.unit || "Hộp / Vỉ"}</span>
                    </div>
                    <div className="grid grid-cols-3 py-4">
                        <span className="col-span-1 text-slate-400 font-bold uppercase">Quy cách đóng gói</span>
                        <span className="col-span-2 text-slate-800 font-medium">{product.packaging || "Đang cập nhật"}</span>
                    </div>
                    <div className="grid grid-cols-3 py-4">
                        <span className="col-span-1 text-slate-400 font-bold uppercase">Hạn sử dụng</span>
                        <span className="col-span-2 text-slate-800 font-medium">{product.expiry || "Xem trên bao bì"}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}