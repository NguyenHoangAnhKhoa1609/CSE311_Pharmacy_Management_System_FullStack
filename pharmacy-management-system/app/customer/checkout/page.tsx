"use client";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
    ArrowLeftOutlined, UserOutlined, PhoneOutlined,
    EnvironmentOutlined, CreditCardOutlined, CheckCircleOutlined,
    QrcodeOutlined, DollarOutlined, PrinterOutlined, LoadingOutlined
} from "@ant-design/icons";

const API = "http://localhost:5129";
const BANK_ID = "970422";      
const ACCOUNT_NO = "0908038795"; 
const ACCOUNT_NAME = "NHA THUOC PMS";

type PaymentMethod = "cash" | "qr";

function formatPrice(price: number) {
    return price.toLocaleString("vi-VN") + "đ";
}

// Tạo URL QR VietQR
function getVietQRUrl(amount: number, orderId: number) {
    const desc = encodeURIComponent(`PMS ${orderId}`);
    return `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact2.png?amount=${amount}&addInfo=${desc}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;
}

type OrderDetail = {
    id: number;
    customerName: string;
    phoneNumber: string;
    address: string;
    paymentMethod: string;
    totalAmount: number;
    createdAt: string;
    items: { name: string; quantity: number; price: number; unit: string }[];
};

export default function CheckoutPage() {
    const { user } = useAuth();

    const [cartItems, setCartItems] = useState<any[]>([]);
    const [customerInfo, setCustomerInfo] = useState({
        fullName: "", phone: "", address: "", note: ""
    });
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState<number | null>(null);
    const [orderCreatedAt, setOrderCreatedAt] = useState("");
    const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
    const [loadingOrder, setLoadingOrder] = useState(false);
    const [qrLoaded, setQrLoaded] = useState(false);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (user) {
            setCustomerInfo(prev => ({
                ...prev,
                fullName: user.fullName || "",
                phone: ""
            }));
        }
    }, [user]);

    useEffect(() => {
        const fetchCart = async () => {
            if (!user?.id) return;
            try {
                const res = await axios.get(`${API}/api/Cart/${user.id}`);
                setCartItems(res.data);
            } catch (err) {
                console.error("Lỗi lấy giỏ hàng:", err);
            }
        };
        fetchCart();
    }, [user]);

    // Load chi tiết đơn hàng sau khi đặt thành công
    useEffect(() => {
        if (!orderId) return;
        const fetchDetail = async () => {
            try {
                const token = localStorage.getItem("pms_token") || "";
                const res = await axios.get(`${API}/api/Orders/detail/${orderId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrderDetail(res.data);
            } catch (err) {
                console.error("Lỗi lấy chi tiết đơn:", err);
            }
        };
        fetchDetail();
    }, [orderId]);

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 500000 ? 0 : 30000;
    const total = subtotal + shipping;

    const handlePlaceOrder = async () => {
        if (!customerInfo.fullName || !customerInfo.phone || !customerInfo.address) {
            alert("Vui lòng điền đầy đủ Họ tên, SĐT và Địa chỉ!");
            return;
        }
        setLoadingOrder(true);
        try {
            const orderData = {
                userId: user?.id ? parseInt(user.id.toString(), 10) : 0,
                customerName: customerInfo.fullName,
                phoneNumber: customerInfo.phone,
                address: customerInfo.address,
                paymentMethod: paymentMethod === "cash" ? "CASH" : "QR_CODE",
                totalAmount: total
            };

            const res = await axios.post(`${API}/api/Orders/create`, orderData, {
                headers: { "Content-Type": "application/json" }
            });

            if (user?.id) {
                await axios.delete(`${API}/api/Cart/clear/${user.id}`);
            }

            setOrderId(res.data.orderId);
            setOrderCreatedAt(res.data.createdAt);
            setOrderPlaced(true);
            window.dispatchEvent(new Event("cartUpdated"));
        } catch (err: any) {
            console.error("Lỗi đặt hàng:", err.response?.data || err.message);
            alert("Lỗi đặt hàng! Kiểm tra Console để biết chi tiết.");
        } finally {
            setLoadingOrder(false);
        }
    };

    // In hóa đơn
    const handlePrint = () => {
        window.print();
    };

    if (orderPlaced) {
        return (
            <>
                {/* CSS in ấn  */}
                <style>{`
                    @media print {
                        body * { visibility: hidden; }
                        #invoice, #invoice * { visibility: visible; }
                        #invoice {
                            position: fixed;
                            top: 0; left: 0;
                            width: 100%;
                            padding: 32px;
                            font-family: 'Arial', sans-serif;
                        }
                        .no-print { display: none !important; }
                    }
                `}</style>

                <div className="min-h-screen bg-gray-50 py-12 px-4">
                    <div className="max-w-2xl mx-auto">

                        {/* Thông báo thành công */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm text-center mb-6 no-print">
                            <CheckCircleOutlined className="text-6xl text-green-500 mb-3" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Đặt hàng thành công!</h2>
                            <p className="text-gray-400 text-sm mb-1">
                                Cảm ơn <strong>{user?.fullName}</strong> đã mua hàng tại PMS.
                            </p>
                            <p className="text-gray-400 text-xs">Mã đơn hàng: <strong className="text-blue-600">#{orderId}</strong></p>
                        </div>

                        {/* QR thanh toán — chỉ hiện nếu chọn QR */}
                        {paymentMethod === "qr" && orderId && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 no-print">
                                <h3 className="text-sm font-bold text-gray-700 mb-4 text-center uppercase tracking-wide">
                                    Quét QR để hoàn tất thanh toán
                                </h3>
                                <div className="flex flex-col items-center gap-4">
                                    {!qrLoaded && (
                                        <div className="w-48 h-48 flex items-center justify-center bg-gray-50 rounded-xl">
                                            <LoadingOutlined className="text-2xl text-blue-500" />
                                        </div>
                                    )}
                                    <img
                                        src={getVietQRUrl(total, orderId)}
                                        alt="QR thanh toán"
                                        className={`w-48 h-48 rounded-xl border border-gray-100 ${!qrLoaded ? "hidden" : ""}`}
                                        onLoad={() => setQrLoaded(true)}
                                    />
                                    <div className="text-center">
                                        <p className="text-xs text-gray-500">Ngân hàng: <strong>MB Bank</strong></p>
                                        <p className="text-xs text-gray-500">STK: <strong>{ACCOUNT_NO}</strong></p>
                                        <p className="text-xs text-gray-500">Chủ TK: <strong>{ACCOUNT_NAME}</strong></p>
                                        <p className="text-xs text-gray-500 mt-1">Nội dung: <strong className="text-blue-600">PMS {orderId}</strong></p>
                                        <p className="text-lg font-bold text-blue-700 mt-2">{formatPrice(total)}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Hóa đơn in được */}
                        <div id="invoice" className="bg-white rounded-2xl p-8 shadow-sm mb-6" ref={printRef}>
                            <div className="text-center border-b pb-4 mb-6">
                                <h1 className="text-2xl font-black text-blue-700 tracking-tight">NHÀ THUỐC PMS</h1>
                                <p className="text-xs text-gray-400 mt-1">Hệ thống nhà thuốc trực tuyến uy tín</p>
                                <h2 className="text-base font-bold text-gray-700 mt-3 uppercase tracking-widest">Hóa đơn mua hàng</h2>
                                <p className="text-xs text-gray-400 mt-1">Mã đơn: <strong className="text-blue-600">#{orderId}</strong> · {orderCreatedAt}</p>
                            </div>

                            {/* Thông tin khách */}
                            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Khách hàng</p>
                                    <p className="font-bold text-gray-800">{customerInfo.fullName}</p>
                                    <p className="text-gray-500">{customerInfo.phone}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Địa chỉ giao hàng</p>
                                    <p className="text-gray-600 text-xs">{customerInfo.address}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Thanh toán</p>
                                    <p className="text-gray-600">{paymentMethod === "cash" ? "Tiền mặt (COD)" : "Chuyển khoản QR"}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Trạng thái</p>
                                    <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-bold">Chờ xác nhận</span>
                                </div>
                            </div>

                            {/* Bảng sản phẩm */}
                            <table className="w-full text-sm mb-6">
                                <thead>
                                    <tr className="border-b border-t text-[10px] uppercase tracking-widest text-gray-400">
                                        <th className="py-2 text-left font-black">Sản phẩm</th>
                                        <th className="py-2 text-center font-black w-16">SL</th>
                                        <th className="py-2 text-right font-black w-28">Đơn giá</th>
                                        <th className="py-2 text-right font-black w-28">Thành tiền</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(orderDetail?.items ?? cartItems).map((item: any, idx: number) => (
                                        <tr key={idx} className="border-b border-dashed border-gray-100">
                                            <td className="py-2.5 text-gray-700">
                                                {item.name}
                                                {item.unit && <span className="text-xs text-gray-400 ml-1">({item.unit})</span>}
                                            </td>
                                            <td className="py-2.5 text-center text-gray-500">{item.quantity}</td>
                                            <td className="py-2.5 text-right text-gray-500">{formatPrice(item.price)}</td>
                                            <td className="py-2.5 text-right font-bold text-gray-800">{formatPrice(item.price * item.quantity)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Tổng tiền */}
                            <div className="border-t pt-4 space-y-2">
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Tạm tính</span>
                                    <span>{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Phí vận chuyển</span>
                                    <span>{shipping === 0 ? "Miễn phí" : formatPrice(shipping)}</span>
                                </div>
                                <div className="flex justify-between font-black text-blue-700 text-lg pt-2 border-t border-dashed">
                                    <span>TỔNG CỘNG</span>
                                    <span>{formatPrice(total)}</span>
                                </div>
                            </div>

                            {/* Footer hóa đơn */}
                            <div className="text-center mt-6 pt-4 border-t border-dashed">
                                <p className="text-xs text-gray-400">Cảm ơn quý khách đã tin tưởng PMS!</p>
                                <p className="text-xs text-gray-400">Hotline hỗ trợ: 1800 XXXX · pms.vn</p>
                            </div>
                        </div>

                        {/* Nút hành động */}
                        <div className="flex gap-3 no-print">
                            <button
                                onClick={handlePrint}
                                className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-blue-600 text-blue-600 py-3 rounded-full font-bold hover:bg-blue-50 transition text-sm"
                            >
                                <PrinterOutlined /> In hóa đơn
                            </button>
                            <Link
                                href="/"
                                className="flex-1 bg-blue-600 text-white py-3 rounded-full font-bold text-center hover:bg-blue-700 transition text-sm"
                            >
                                Về trang chủ
                            </Link>
                        </div>

                    </div>
                </div>
            </>
        );
    }

    // ── Màn hình checkout ────────────────────────
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/customer/cart" className="flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors">
                        <ArrowLeftOutlined /> Quay lại giỏ hàng
                    </Link>
                    <h1 className="text-2xl font-bold text-blue-800">Thanh toán đơn hàng</h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 flex flex-col gap-6">

                        {/* Thông tin giao hàng */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-base font-bold text-blue-800 mb-5 flex items-center gap-2">
                                <EnvironmentOutlined /> Thông tin giao hàng
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Họ và tên</label>
                                    <div className="relative">
                                        <UserOutlined className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 z-10" />
                                        <input type="text" placeholder="Nhập họ tên người nhận"
                                            className="w-full pl-10 pr-4 py-3 border rounded-xl outline-none focus:border-blue-400 text-sm text-slate-700"
                                            value={customerInfo.fullName}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, fullName: e.target.value })} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Số điện thoại</label>
                                    <div className="relative">
                                        <PhoneOutlined className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 z-10" />
                                        <input type="tel" placeholder="Nhập số điện thoại"
                                            className="w-full pl-10 pr-4 py-3 border rounded-xl outline-none focus:border-blue-400 text-sm text-slate-700"
                                            value={customerInfo.phone}
                                            onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })} />
                                    </div>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Địa chỉ nhận hàng</label>
                                    <textarea rows={3} placeholder="Ghi rõ số nhà, tên đường, phường/xã, quận/huyện..."
                                        className="w-full p-4 border rounded-xl outline-none focus:border-blue-400 resize-none text-sm text-slate-700"
                                        value={customerInfo.address}
                                        onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })} />
                                </div>
                            </div>
                        </div>

                        {/* Phương thức thanh toán */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-base font-bold text-slate-800 mb-5 flex items-center gap-2">
                                <CreditCardOutlined className="text-blue-500" />
                                Phương thức thanh toán
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button type="button" onClick={() => setPaymentMethod("cash")}
                                    className={`p-4 rounded-xl border-2 transition-all flex items-center gap-4
                                        ${paymentMethod === "cash" ? "border-blue-500 bg-blue-50/50" : "border-gray-100"}`}>
                                    <DollarOutlined className={`text-xl ${paymentMethod === "cash" ? "text-blue-500" : "text-gray-400"}`} />
                                    <div className="text-left">
                                        <p className="text-sm font-bold text-slate-700">Tiền mặt (COD)</p>
                                        <p className="text-xs text-gray-400">Thanh toán khi nhận hàng</p>
                                    </div>
                                </button>
                                <button type="button" onClick={() => setPaymentMethod("qr")}
                                    className={`p-4 rounded-xl border-2 transition-all flex items-center gap-4
                                        ${paymentMethod === "qr" ? "border-blue-500 bg-blue-50/50" : "border-gray-100"}`}>
                                    <QrcodeOutlined className={`text-xl ${paymentMethod === "qr" ? "text-blue-500" : "text-gray-400"}`} />
                                    <div className="text-left">
                                        <p className="text-sm font-bold text-slate-700">Chuyển khoản QR</p>
                                        <p className="text-xs text-gray-400">VietQR — tự động điền số tiền</p>
                                    </div>
                                </button>
                            </div>

                            {paymentMethod === "qr" && total > 0 && (
                                <div className="mt-4 p-4 bg-blue-50 rounded-xl flex items-center gap-4">
                                    <img
                                        src={getVietQRUrl(total, 0)}
                                        alt="QR preview"
                                        className="w-20 h-20 rounded-lg"
                                    />
                                    <div className="text-xs text-gray-600">
                                        <p className="font-bold text-blue-700 mb-1">Xem trước QR</p>
                                        <p>STK: <strong>{ACCOUNT_NO}</strong></p>
                                        <p>Ngân hàng: <strong>MB Bank</strong></p>
                                        <p className="text-blue-600 font-bold mt-1">{formatPrice(total)}</p>
                                        <p className="text-gray-400 text-[10px] mt-1">QR chính xác sẽ hiện sau khi đặt hàng</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Order summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24 border border-blue-50">
                            <h3 className="text-base font-bold text-blue-800 mb-5">Đơn hàng của {user?.fullName || "bạn"}</h3>
                            <div className="flex flex-col gap-3 mb-5 border-b pb-4 max-h-60 overflow-y-auto">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm gap-2">
                                        <span className="text-gray-600 truncate">
                                            {item.name} <span className="text-xs text-gray-400 font-medium">x{item.quantity}</span>
                                        </span>
                                        <span className="font-bold flex-shrink-0 text-slate-700">{formatPrice(item.price * item.quantity)}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-between text-sm text-gray-500 mb-2">
                                <span>Tạm tính</span><span>{formatPrice(subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500 mb-4">
                                <span>Phí vận chuyển</span>
                                <span>{shipping === 0
                                    ? <span className="text-green-600 font-bold">Miễn phí</span>
                                    : formatPrice(shipping)}
                                </span>
                            </div>
                            <div className="flex justify-between font-bold text-blue-800 text-lg mb-6 pt-2 border-t border-dashed">
                                <span>Tổng cộng</span><span>{formatPrice(total)}</span>
                            </div>
                            <button
                                type="button"
                                onClick={handlePlaceOrder}
                                disabled={loadingOrder}
                                className="w-full bg-blue-600 text-white py-4 rounded-full font-bold hover:bg-blue-700 transition-all tracking-wide uppercase text-sm shadow-md active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {loadingOrder ? <><LoadingOutlined /> Đang xử lý...</> : "ĐẶT HÀNG NGAY"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}