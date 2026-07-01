"use client"
import axios from "axios";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DeleteOutlined,
  MinusOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
  ArrowLeftOutlined,
  TagOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/context/AuthContext";

type CartItem = {
  id: number;          
  productId: number;   
  name: string;        
  price: number;       
  quantity: number;    
  imageUrl: string;    
  unit: string;        
};

function formatPrice(price: number) {
  return price.toLocaleString("vi-VN") + "đ";
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchCartItems = async () => {
      if (!user || !user.id) {
        setLoading(false);
        return;
      }
        
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5129/api/Cart/${user.id}`);
        setItems(res.data); 
      } catch (error) {
        console.error("Lỗi lấy giỏ hàng:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCartItems();
  }, [user]);

  const updateQuantity = async (id: number, newQty: number) => {
    if (newQty < 1) return;
    try {
      await axios.put(`http://localhost:5129/api/Cart/update/${id}`, { quantity: newQty });
      setItems(prev => prev.map(item => item.id === id ? { ...item, quantity: newQty } : item));
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      alert("Lỗi cập nhật số lượng");
    }
  };

  const increase = (id: number, currentQty: number) => {
    updateQuantity(id, currentQty + 1);
  };

  const decrease = (id: number, currentQty: number) => {
    if (currentQty > 1) {
      updateQuantity(id, currentQty - 1);
    }
  };

  const remove = async (id: number) => {
    try {
      await axios.delete(`http://localhost:5129/api/Cart/delete/${id}`);
      setItems(prev => prev.filter(item => item.id !== id));
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      alert("Lỗi khi xóa sản phẩm");
    }
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = couponApplied ? subtotal * 0.1 : 0;
  const shipping = (subtotal > 0 && subtotal >= 500000) ? 0 : (subtotal > 0 ? 30000 : 0);
  const total = subtotal - discount + shipping;

  const handleApplyCoupon = () => {
    if (coupon.trim().toUpperCase() === "GIAM10") {
      setCouponApplied(true);
    } else {
      alert("Mã giảm giá không hợp lệ hoặc đã hết hạn!");
    }
  };

  if (loading) return <div className="p-20 text-center text-blue-600 font-bold">Đang tải giỏ hàng...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* TIÊU ĐỀ */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/customer/products"
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium transition"
          >
            <ArrowLeftOutlined /> Tiếp tục mua hàng
          </Link>
          <h1 className="text-2xl font-bold text-blue-800 flex items-center gap-2">
            <ShoppingCartOutlined /> Giỏ hàng của bạn
            <span className="text-sm font-normal text-gray-400">
              ({items.length} sản phẩm)
            </span>
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center shadow-sm">
            <ShoppingCartOutlined className="text-6xl text-blue-200 mb-4" />
            <h2 className="text-xl font-bold text-gray-400 mb-2">Giỏ hàng trống</h2>
            <p className="text-gray-400 text-sm mb-6">Bạn chưa thêm sản phẩm nào vào giỏ hàng</p>
            <Link
              href="/customer/products"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-medium transition inline-block"
            >
              Mua sắm ngay
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* DANH SÁCH SẢN PHẨM THỰC TẾ */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4"
                >
                  {/* ĐÃ SỬA: Chuẩn hóa nối chuỗi Domain http://localhost:5129 cho đường dẫn ảnh bóc từ SQL Server */}
                  <div className="w-20 h-20 border border-gray-100 rounded-xl flex items-center justify-center shrink-0 p-1 overflow-hidden bg-white">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl.startsWith("http") ? item.imageUrl : `http://localhost:5129${item.imageUrl}`} 
                        alt={item.name} 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/images/default-medicine.png"
                        }}
                      />
                    ) : (
                      <ShoppingCartOutlined className="text-2xl text-blue-200" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-gray-800 mb-1 truncate">{item.name}</h3>
                    <p className="text-xs text-gray-400 mb-2">{item.unit || "Hộp"}</p>
                    <p className="text-blue-600 font-bold">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => decrease(item.id, item.quantity)}
                      className="w-8 h-8 rounded-full border border-blue-200 flex items-center justify-center hover:bg-blue-50 text-blue-600 transition"
                    >
                      <MinusOutlined className="text-xs" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-gray-700">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => increase(item.id, item.quantity)}
                      className="w-8 h-8 rounded-full border border-blue-200 flex items-center justify-center hover:bg-blue-50 text-blue-600 transition"
                    >
                      <PlusOutlined className="text-xs" />
                    </button>
                  </div>

                  <div className="text-right w-24 hidden sm:block">
                    <p className="text-sm font-bold text-blue-700">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>

                  <button
                    onClick={() => remove(item.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-red-50 text-gray-300 hover:text-red-500 transition"
                  >
                    <DeleteOutlined />
                  </button>
                </div>
              ))}

              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <TagOutlined className="text-blue-500" /> Mã giảm giá
                </h3>
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Nhập mã giảm giá (Thử: GIAM10)"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="flex-1 px-4 py-2 border border-blue-200 rounded-full text-sm outline-none focus:border-blue-500 transition"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full text-sm font-medium transition"
                  >
                    Áp dụng
                  </button>
                </div>
                {couponApplied && (
                  <p className="text-green-600 text-xs font-medium mt-2">
                    ✅ Áp dụng mã thành công! Giảm 10% cho đơn hàng thuốc
                  </p>
                )}
              </div>
            </div>

            {/* TỔNG ĐƠN HÀNG */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24 border border-blue-50">
                <h2 className="text-lg font-bold text-blue-800 mb-6">Tóm tắt đơn hàng</h2>

                <div className="flex flex-col gap-3 text-sm mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Tạm tính</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  {couponApplied && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá (10%)</span>
                      <span>- {formatPrice(discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Phí vận chuyển</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600 font-medium">Miễn phí</span>
                      ) : (
                        formatPrice(shipping)
                      )}
                    </span>
                  </div>

                  {subtotal > 0 && subtotal < 500000 && (
                    <p className="text-xs text-blue-500 bg-blue-50 px-3 py-2 rounded-lg">
                      Mua thêm {formatPrice(500000 - subtotal)} để được miễn phí vận chuyển
                    </p>
                  )}

                  <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-blue-800 text-base">
                    <span>Tổng cộng</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <Link
                  href="/customer/checkout"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-full font-bold text-sm text-center block transition uppercase tracking-wider"
                >
                  Tiến hành thanh toán →
                </Link>

                <div className="mt-4 flex flex-col gap-2 text-xs text-gray-400 text-center">
                  <span> Thanh toán an toàn theo tiêu chuẩn mã hóa</span>
                  <span> Giao hàng hỏa tốc trong vòng 2 giờ</span>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}