"use client"
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import axios from "axios";
import { getFlashSaleProducts } from "@/services/productService";

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import {
  FacebookFilled,
  YoutubeFilled,
  MessageFilled,
  MedicineBoxOutlined,
  HeartOutlined,
  CustomerServiceOutlined,
  AppstoreOutlined,
  ThunderboltOutlined,
  SafetyOutlined,
  ExperimentOutlined,
  SkinOutlined,
  StarOutlined,
  ReadOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import dynamic from "next/dynamic";
import AddToCartBtn from "@/components/shared/AddToCartBtn";
import Navbar from "@/components/layout/Navbar";
import BackToTopBtn from "@/components/shared/BackToTopBtn";

function formatPrice(price: number) {
  return price.toLocaleString("vi-VN") + "đ";
}

// Hàm rút gọn tên thuốc (bỏ hàm lượng 500mg, 100ml...)
function cleanProductName(name: string) {
  return name
    .replace(/\s+\d+(mg|g|ml|l| viên| gói| tuýp| hộp)\b.*/gi, "")
    .trim();
}

export default function HomePage() {
  const [flashSaleProducts, setFlashSaleProducts] = useState<any[]>([]);
  const [bestSellers, setBestSellers] = useState<any[]>([]);
  const [loadingBest, setLoadingBest] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getFlashSaleProducts();
        if (data) {
          setFlashSaleProducts(data);
        }

        setLoadingBest(true);
        const res = await axios.get("http://localhost:5129/api/Products/search?query=");
        setBestSellers(res.data.slice(0, 6));
      } catch (error) {
        console.error("Lỗi fetch dữ liệu trang chủ:", error);
      } finally {
        setLoadingBest(false);
      }
    };
    fetchData();
  }, []);

  const CountdownTimer = dynamic(() => import("@/components/shared/CountdownTimer"), {
    ssr: false,
  });
  const LiveChatWidget = dynamic(() => import("@/components/shared/LiveChatWidget"), {
    ssr: false,
  });

  const slides = [
    {
      title: "Sức khỏe của bạn",
      subtitle: "— ưu tiên hàng đầu",
      desc: "Mua 1 giảm 5% · Mua 2 giảm 10% · Mua 3 giảm 15%",
      btnText: "Mua ngay →",
      link: "/customer/products",
      image: "/images/banners/banner-slide-suckhoejpg.jpg",
      overlay: "rgba(0, 82, 204, 0.6)"
    },
    {
      title: "Vitamin & Thực phẩm chức năng",
      subtitle: "Giảm đến 30%",
      desc: "Chăm sóc sức khỏe toàn diện cho cả gia đình bạn",
      btnText: "Xem ưu đãi →",
      link: "/customer/category/thuc-pham-chuc-nang",
      image: "/images/banners/banner-slide-vitamin.jpg",
      overlay: "rgba(5, 150, 105, 0.6)"
    },
    {
      title: "Giao hàng siêu tốc",
      subtitle: "Nội thành 2 giờ",
      desc: "Đặt hàng online - Nhận thuốc ngay tại nhà chỉ trong 120 phút",
      btnText: "Thử ngay →",
      link: "/customer/products",
      image: "/images/banners/banner-slide-ship.jpg",
      overlay: "rgba(79, 70, 229, 0.6)"
    }
  ];

  return (
    <div className="min-h-screen bg-transparent" suppressHydrationWarning>
      <Navbar />

      {/* HERO SLIDER */}
      <section className="bg-transparent py-6">
        <div className="max-w-7xl mx-auto px-4 flex gap-4">
          <div className="flex-1 min-w-0">
            <Swiper
              spaceBetween={30}
              centeredSlides={true}
              autoplay={{ delay: 4000, disableOnInteraction: false }}
              pagination={{ clickable: true, dynamicBullets: true }}
              modules={[Autoplay, Pagination, Navigation]}
              className="h-[320px] rounded-[2rem] shadow-2xl overflow-hidden border-4 border-white/30"
            >
              {slides.map((slide, index) => (
                <SwiperSlide key={index}>
                  <div
                    className="w-full h-full p-12 flex flex-col justify-center text-white relative overflow-hidden"
                    style={{
                      backgroundImage: `linear-gradient(${slide.overlay}, ${slide.overlay}), url(${slide.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
                    <div className="relative z-10">
                      <h2 className="text-4xl font-black mb-1 drop-shadow-lg">{slide.title}</h2>
                      <h2 className="text-4xl font-black mb-4 opacity-90 drop-shadow-md">{slide.subtitle}</h2>
                      <p className="text-blue-50 text-lg mb-8 font-medium drop-shadow-sm">{slide.desc}</p>
                      <Link href={slide.link} className="bg-white text-blue-700 font-black px-8 py-3 rounded-2xl hover:bg-blue-50 transition-all hover:scale-105 shadow-lg active:scale-95 inline-block uppercase tracking-wider text-sm">
                        {slide.btnText}
                      </Link>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          <div className="w-56 grid grid-cols-2 gap-3 shrink-0">
            {[
              { href: "/customer/products", icon: <MedicineBoxOutlined />, label: "Cần mua thuốc" },
              { href: "/customer/consulting", icon: <CustomerServiceOutlined />, label: "Tư vấn dược sĩ" },
              { href: "/customer/orders", icon: <AppstoreOutlined />, label: "Tra cứu đơn" },
              { href: "/customer/category/thiet-bi-y-te", icon: <SafetyOutlined />, label: "Thiết bị y tế" }
            ].map((item, idx) => (
              <Link key={idx} href={item.href} className="bg-white/80 backdrop-blur-md rounded-2xl p-3 flex flex-col items-center justify-center gap-2 text-center shadow-sm hover:shadow-md border border-white transition-all group">
                <span className="text-2xl text-blue-500 group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="text-[10px] text-gray-700 font-bold uppercase tracking-tighter leading-tight">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-8 flex flex-col gap-12">
        {/* DANH MỤC - ĐÃ LOẠI BỎ HẲN MỤC NAM GIỚI DƯ THỪA */}
        <section>
          <h2 className="text-xl font-bold text-blue-800 mb-4 uppercase italic tracking-tighter">Danh mục sản phẩm</h2>
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-3">
            {[
              { icon: <MedicineBoxOutlined />, label: "Thuốc", color: "text-blue-500", slug: "thuoc" },
              { icon: <ExperimentOutlined />, label: "TP chức năng", color: "text-green-500", slug: "thuc-pham-chuc-nang" },
              { icon: <SkinOutlined />, label: "Dược mỹ phẩm", color: "text-pink-400", slug: "duoc-my-pham" },
              { icon: <SafetyOutlined />, label: "Thiết bị y tế", color: "text-blue-400", slug: "thiet-bi-y-te" },
              { icon: <HeartOutlined />, label: "Cá nhân", color: "text-red-400", slug: "cham-soc-ca-nhan" },
              { icon: <TeamOutlined />, label: "Mẹ & Bé", color: "text-yellow-400", slug: "me-va-be" },
              { icon: <StarOutlined />, label: "Góc sức khỏe", color: "text-orange-400", slug: "nhan-hang" },
            ].map((item, idx) => (
              <Link key={idx} href={`/customer/category/${item.slug}`} className="bg-white/80 backdrop-blur-md rounded-xl p-3 flex flex-col items-center gap-2 shadow-sm hover:shadow-md border border-white transition text-center group">
                <span className={`text-3xl ${item.color} group-hover:scale-110 transition-transform`}>{item.icon}</span>
                <span className="text-[11px] text-gray-700 font-bold uppercase tracking-tighter">{item.label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* FLASH SALE KHUNG GIỜ VÀNG REAL-TIME */}
        <section className="bg-white/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/50 shadow-sm">
          <div className="flex items-center gap-4 mb-4 flex-wrap">
            <span className="bg-red-500 text-white text-sm font-black px-4 py-1.5 rounded-full flex items-center gap-1 shadow-lg animate-pulse">
              <ThunderboltOutlined /> FLASH SALE
            </span>
            <CountdownTimer initialSeconds={flashSaleProducts[0]?.secondsLeft || 0} />
            <Link href="/customer/flashsale" className="ml-auto text-sm text-blue-600 hover:underline font-bold uppercase tracking-tighter">Xem tất cả →</Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {flashSaleProducts && flashSaleProducts.map((product) => {
              const hasDiscount = product.discountPrice && product.discountPrice < product.price;
              const discountPercent = hasDiscount ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

              return (
                <div key={product.id} className="bg-white/90 rounded-2xl p-4 shadow-sm hover:shadow-md transition relative flex flex-col gap-2 border border-white group">
                  {hasDiscount && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow-sm">
                      -{discountPercent}%
                    </span>
                  )}

                  <div className="w-full h-32 bg-white rounded-xl flex items-center justify-center overflow-hidden p-2 border border-gray-50 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={product.imageUrl?.startsWith("http") ? product.imageUrl : `http://localhost:5129${product.imageUrl}`}
                      alt={product.name}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </div>

                  <Link href={`/customer/products/${product.id}`}>
                    <p className="text-sm font-bold text-gray-800 line-clamp-1 hover:text-blue-600 transition uppercase italic tracking-tight">
                      {cleanProductName(product.name)}
                    </p>
                  </Link>
                  <div className="flex items-end gap-2">
                    <p className="text-blue-600 font-black text-lg">{formatPrice(product.discountPrice || product.price)}</p>
                    {hasDiscount && (
                      <p className="text-gray-400 text-[10px] line-through mb-1">{formatPrice(product.price)}</p>
                    )}
                  </div>
                  <AddToCartBtn productId={product.id} />
                </div>
              );
            })}
          </div>
        </section>

        {/* SẢN PHẨM BÁN CHẠY */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-blue-800 uppercase italic tracking-tighter">Sản phẩm bán chạy</h2>
            <Link href="/customer/products" className="text-sm text-blue-600 hover:underline font-bold uppercase tracking-tighter">Xem tất cả →</Link>
          </div>
          
          {loadingBest ? (
            <div className="text-center p-10 text-gray-400 text-xs font-bold">Đang tải danh mục bán chạy...</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {bestSellers.map((product) => {
                const currentPrice = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
                return (
                  <div key={product.id} className="bg-white/80 backdrop-blur-md rounded-xl p-3 shadow-sm hover:shadow-md transition relative flex flex-col gap-2 border border-white group">
                    <div className="w-full h-28 bg-white border border-gray-50 rounded-lg flex items-center justify-center overflow-hidden p-2 group-hover:scale-105 transition-transform duration-300">
                      {product.imageUrl ? (
                        <img src={product.imageUrl?.startsWith("http") ? product.imageUrl : `http://localhost:5129${product.imageUrl}`} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                      ) : (
                        <MedicineBoxOutlined className="text-3xl text-blue-200" />
                      )}
                    </div>
                    <Link href={`/customer/products/${product.id}`}>
                      <p className="text-xs font-bold text-gray-700 line-clamp-2 h-8 hover:text-blue-600 transition uppercase tracking-tight">
                        {cleanProductName(product.name)}
                      </p>
                    </Link>
                    <p className="text-blue-600 font-black text-sm">{formatPrice(currentPrice)}</p>
                    <AddToCartBtn productId={product.id} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* CONSULTING BANNER */}
        <section
          className="rounded-[2.5rem] p-10 flex items-center justify-between shadow-2xl relative overflow-hidden group border-4 border-white/20"
          style={{
            backgroundImage: `linear-gradient(to right, rgba(0, 82, 204, 0.9), rgba(34, 211, 238, 0.4)), url('/images/banners/banner-consulting.jpg')`,
            backgroundSize: 'cover', backgroundPosition: 'center'
          }}
        >
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl animate-pulse" />
          <div className="text-white relative z-10 max-w-2xl">
            <h2 className="text-4xl font-black mb-3 drop-shadow-lg uppercase tracking-tighter italic">Cần tư vấn sức khỏe?</h2>
            <p className="text-blue-50 mb-8 text-lg font-medium opacity-90 leading-relaxed">Đội ngũ dược sĩ chuyên nghiệp của PMS luôn sẵn sàng lắng nghe và hỗ trợ bạn 24/7.</p>
            <div className="flex flex-col gap-3 mb-8">
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-2 rounded-xl border border-white/20 w-fit text-sm font-black uppercase tracking-widest"><SafetyOutlined className="text-yellow-300 text-lg" /> Tư vấn hoàn toàn miễn phí</div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-5 py-2 rounded-xl border border-white/20 w-fit text-sm font-black uppercase tracking-widest"><SafetyOutlined className="text-yellow-300 text-lg" /> Dược sĩ có chuyên môn cao</div>
            </div>
            <Link href="/customer/consulting" className="bg-white text-blue-700 font-black px-10 py-4 rounded-2xl hover:bg-blue-50 transition-all hover:scale-105 shadow-xl inline-flex items-center gap-3 uppercase tracking-widest text-sm active:scale-95 shadow-blue-900/40">
              <MessageFilled className="text-lg" /> Chat với dược sĩ ngay
            </Link>
          </div>
          <CustomerServiceOutlined className="text-[250px] text-white opacity-10 absolute -right-16 bottom-[-60px] rotate-[-15deg] group-hover:scale-110 transition-transform duration-700" />
        </section>

        {/* THƯƠNG HIỆU */}
        <section>
          <h2 className="text-xl font-bold text-blue-800 mb-4 uppercase italic tracking-tighter">Thương hiệu uy tín</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {["Blackmores", "Omega", "Klenzit", "Panadol", "Natri", "Dermatix"].map((brand) => (
              <div key={brand} className="bg-white/60 backdrop-blur-sm rounded-xl p-4 flex flex-col items-center gap-2 shadow-sm hover:shadow-md border border-white transition">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 font-black text-xl">{brand[0]}</div>
                <span className="text-[10px] text-gray-600 font-black uppercase">{brand}</span>
              </div>
            ))}
          </div>
        </section>

        {/* GÓC SỨC KHỎE */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-blue-800 uppercase italic tracking-tighter">Góc sức khỏe</h2>
            <Link href="#" className="text-sm text-blue-600 hover:underline font-bold uppercase tracking-tighter">Xem thêm →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/80 backdrop-blur-md rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md border border-white transition group">
                <div className="w-full h-44 bg-blue-100 flex items-center justify-center group-hover:scale-105 transition-transform duration-500"><ReadOutlined className="text-5xl text-blue-300" /></div>
                <div className="p-6">
                  <span className="text-[10px] bg-blue-100 text-blue-600 font-black px-3 py-1 rounded-full uppercase">Kiến thức</span>
                  <h3 className="text-sm font-bold text-gray-800 mt-3 mb-2">Cẩm nang chăm sóc sức khỏe mùa dịch số {i}</h3>
                  <p className="text-xs text-gray-500 mb-4 line-clamp-2">Những lời khuyên hữu ích từ đội ngũ dược sĩ chuyên môn của chúng tôi...</p>
                  <Link href="#" className="text-xs text-blue-600 font-black hover:underline uppercase tracking-widest">Đọc thêm →</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-blue-900/90 backdrop-blur-xl text-white mt-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-4 gap-12">
          <div>
            <span className="font-black text-2xl tracking-tighter text-cyan-300">PMS</span>
            <p className="text-blue-100/70 text-sm leading-relaxed mt-4 mb-6">Hệ thống quản lý nhà thuốc uy tín, chuyên nghiệp hàng đầu.</p>
            <div className="flex gap-4">
              <a href="https://facebook.com/khoa.nguyen.916" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 backdrop-blur-md border border-white/10 rounded-xl flex items-center justify-center hover:bg-[#1877F2] transition-all hover:scale-110 shadow-xl group"><FacebookFilled className="text-xl group-hover:scale-110 transition-transform" /></a>
              <a href="https://zalo.me/0908038795" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 backdrop-blur-md border border-white/10 rounded-xl flex items-center justify-center hover:bg-[#0068FF] transition-all hover:scale-110 shadow-xl group"><MessageFilled className="text-xl group-hover:scale-110 transition-transform" /></a>
              <a href="https://www.youtube.com/@khoanguyenhoanganh5743" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 backdrop-blur-md border border-white/10 rounded-xl flex items-center justify-center hover:bg-[#FF0000] transition-all hover:scale-110 shadow-xl group"><YoutubeFilled className="text-2xl group-hover:scale-110 transition-transform" /></a>
            </div>
          </div>
          <div>
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-6 text-white/50">Sản phẩm</h3>
            <ul className="flex flex-col gap-3 text-sm font-bold text-blue-100/80">
              <li><Link href="#" className="hover:text-cyan-300 transition-all">Thuốc kê đơn</Link></li>
              <li><Link href="#" className="hover:text-cyan-300 transition-all">Thực phẩm chức năng</Link></li>
              <li><Link href="#" className="hover:text-cyan-300 transition-all">Thiết bị y tế</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-6 text-white/50">Hỗ trợ</h3>
            <ul className="flex flex-col gap-3 text-sm font-bold text-blue-100/80">
              <li><Link href="#" className="hover:text-cyan-300 transition-all">Tra cứu đơn hàng</Link></li>
              <li><Link href="#" className="hover:text-cyan-300 transition-all">Chính sách đổi trả</Link></li>
              <li><Link href="#" className="hover:text-cyan-300 transition-all">Tư vấn online</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-black text-xs uppercase tracking-[0.2em] mb-6 text-white/50">Kết nối</h3>
            <p className="text-sm font-bold text-blue-100/80 mb-2">Hotline: 1800 xxxx</p>
            <p className="text-xs text-slate-400">Email: support@pms.com</p>
          </div>
        </div>
        <div className="border-t border-white/5 py-6 text-center text-[10px] font-black uppercase tracking-widest text-blue-200/30">
          <p>© 2026 PMS - Pharmacy Management System. All rights reserved.</p>
        </div>
      </footer>
      <LiveChatWidget />
      <BackToTopBtn />
    </div>
  );
}