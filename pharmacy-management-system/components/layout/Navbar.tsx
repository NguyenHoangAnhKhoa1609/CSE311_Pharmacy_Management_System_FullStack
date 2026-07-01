"use client"

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import { useAuth } from "@/context/AuthContext"; 
import {
    UserOutlined,
    ShoppingCartOutlined,
    ShoppingOutlined,
    MessageOutlined,
    CarOutlined,
    PhoneOutlined,
    SafetyOutlined,
    LogoutOutlined,
    DashboardOutlined,
    ProfileOutlined,
    LockOutlined,
    DownOutlined,
    ThunderboltOutlined
} from "@ant-design/icons";
import SearchBar from "@/components/shared/SearchBar";

export default function Navbar() {
    const { user, logout } = useAuth(); 
    const [cartCount, setCartCount] = useState(0);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false); 
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Lấy số lượng sản phẩm thực tế trong giỏ hàng từ Database
    const fetchCartCount = async () => {
        if (!user || user.role !== "CUSTOMER") {
            setCartCount(0);
            return;
        }

        try {
            const res = await axios.get(`http://localhost:5129/api/Cart/count/${user.id}`);
            setCartCount(res.data);
        } catch (error) {
            console.error("Không lấy được số lượng giỏ hàng:", error);
        }
    };

    useEffect(() => {
        fetchCartCount();
        window.addEventListener("cartUpdated", fetchCartCount);

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            window.removeEventListener("cartUpdated", fetchCartCount);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [user]); 

    return (
        <>
            {/* SECTION 1: ANNOUNCEMENT BAR */}
            <div className="relative overflow-hidden border-b border-white/10">
                <div className="absolute inset-0 bg-linear-to-r from-blue-900 via-blue-800 to-blue-950 shadow-[inset_0_-1px_0_rgba(255,255,255,0.1)]"></div>
                <div className="max-w-7xl mx-auto px-4 py-2 relative z-10 flex justify-between items-center text-[11px] font-black uppercase tracking-[0.1em] text-blue-100">
                    <div className="flex items-center gap-6">
                        <span className="flex items-center gap-2 group cursor-default">
                            <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center shadow-inner group-hover:bg-blue-500 transition-colors">
                                <PhoneOutlined className="text-white" />
                            </div>
                            Tư vấn miễn phí: <strong className="text-white text-xs ml-[-4px]">1800 xxxx</strong>
                        </span>
                        <span className="hidden md:flex items-center gap-2 group cursor-default border-l border-white/10 pl-6">
                            <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center shadow-inner group-hover:bg-cyan-500 transition-colors">
                                <CarOutlined className="text-white" />
                            </div>
                            Giao hàng nhanh <strong className="text-cyan-300 ml-[-4px]">2 giờ</strong> nội thành
                        </span>
                        <span className="hidden lg:flex items-center gap-2 group cursor-default border-l border-white/10 pl-6">
                            <div className="w-6 h-6 bg-white/10 rounded-lg flex items-center justify-center shadow-inner group-hover:bg-emerald-500 transition-colors">
                                <SafetyOutlined className="text-white" />
                            </div>
                            Cam kết chính hãng <strong className="text-emerald-400 ml-[-4px]">100%</strong>
                        </span>
                    </div>
                    <div className="flex items-center gap-4">
                        <a href="#" className="hover:text-white transition-all flex items-center gap-1 group">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_red]"></div>
                            Tải ứng dụng nhận ưu đãi
                        </a>
                    </div>
                </div>
            </div>

            {/* SECTION 2: HEADER */}
            <header className="pms-header-glossy bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-6">

                    <Link href="/" className="flex items-center shrink-0 group transition-transform hover:scale-105 active:scale-95 duration-300">
                        <img
                            src="/images/bg/logo-prj1-removebg-preview.png"
                            alt="PMS Logo"
                            style={{ width: '140px', height: '50px' }}
                            className="rounded-xl shadow-sm border border-white/20"
                        />
                    </Link>

                    {/* Search Bar trung tâm */}
                    <SearchBar />

                    {/* Khu vực chức năng bên phải */}
                    <div className="flex items-center gap-4 shrink-0 ml-auto">
                        
                        {user ? (
                            /* GIAO DIỆN KHI ĐÃ ĐĂNG NHẬP */
                            <div className="flex items-center gap-3 relative" ref={dropdownRef}>
                                <button 
                                    type="button"
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center gap-2 text-xs font-semibold text-blue-900 bg-blue-50/50 hover:bg-blue-100/70 pl-2 pr-3 py-1 rounded-full border border-blue-100 shadow-xs transition duration-300 cursor-pointer select-none h-9"
                                >
                                    <span className="w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-xs">
                                        <UserOutlined />
                                    </span>
                                    <div className="text-left hidden sm:block">
                                        <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold leading-none mb-0.5">Tài khoản</p>
                                        <p className="leading-tight text-gray-700 max-w-[120px] truncate">{user.fullName}</p>
                                    </div>
                                    <DownOutlined className={`text-[10px] text-gray-400 transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} />
                                </button>

                                {isDropdownOpen && (
                                    <div className="absolute right-0 top-11 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-fadeIn font-medium">
                                        <div className="px-4 py-2 border-b border-gray-50 mb-1">
                                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Xin chào</p>
                                            <p className="text-xs font-black text-gray-800 truncate">{user.fullName}</p>
                                        </div>

                                        <Link 
                                            href="/customer/profile" 
                                            onClick={() => setIsDropdownOpen(false)}
                                            className="flex items-center gap-2 px-4 py-2 text-xs text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition"
                                        >
                                            <ProfileOutlined className="text-sm" /> Hồ sơ của tôi
                                        </Link>

                                        <Link 
                                            href="/auth/change-password" 
                                            onClick={() => setIsDropdownOpen(false)}
                                            className="flex items-center gap-2 px-4 py-2 text-xs text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition"
                                        >
                                            <LockOutlined className="text-sm" /> Đổi mật khẩu
                                        </Link>

                                        {(user.role === "ADMIN" || user.role === "PHARMACIST") && (
                                            <Link 
                                                href={user.role === "ADMIN" ? "/admin/dashboard" : "/pharmacist"}
                                                onClick={() => setIsDropdownOpen(false)}
                                                className="flex items-center gap-2 px-4 py-2 text-xs text-orange-600 hover:bg-orange-50 font-bold transition border-t border-gray-50 mt-1"
                                            >
                                                <DashboardOutlined className="text-sm" /> Trang Quản lý
                                            </Link>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsDropdownOpen(false);
                                                logout();
                                            }}
                                            className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-500 hover:bg-red-50 font-bold text-left transition border-t border-gray-50 mt-1 cursor-pointer"
                                        >
                                            <LogoutOutlined className="text-sm" /> Đăng xuất
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* GIAO DIỆN KHI CHƯA ĐĂNG NHẬP */
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/auth/login"
                                    className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-medium transition flex items-center gap-1"
                                >
                                    <UserOutlined /> Đăng nhập
                                </Link>
                                <Link
                                    href="/auth/register"
                                    className="text-sm border border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-full transition font-medium"
                                >
                                    Đăng ký
                                </Link>
                            </div>
                        )}

                        {/* Đường dẫn lịch sử đơn hàng thật */}
                        <Link
                            href="/customer/orders"
                            className="text-sm text-blue-700 hover:text-blue-900 font-medium transition flex items-center gap-1 ml-1"
                        >
                            <ShoppingOutlined /> Đơn hàng
                        </Link>

                        {/* Khối hiển thị số lượng giỏ hàng */}
                        <Link
                            href="/customer/cart"
                            className="relative flex items-center gap-1 text-sm text-blue-700 hover:text-blue-900 font-medium transition ml-1"
                        >
                            <ShoppingCartOutlined className="text-xl" />
                            <span className="hidden sm:inline">Giỏ hàng</span>

                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-bounce shadow-md">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </header>

            {/* SECTION 3: CATEGORY NAV */}
            <nav className="relative z-40 border-t border-white/10">
                <div className="absolute inset-0 bg-blue-700/80 backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"></div>
                <div className="max-w-7xl mx-auto px-4 relative">
                    <ul className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
                        {[
                            { name: "Thuốc", slug: "thuoc" },
                            { name: "Thực phẩm chức năng", slug: "thuc-pham-chuc-nang" },
                            { name: "Dược mỹ phẩm", slug: "duoc-my-pham" },
                            { name: "Thiết bị y tế", slug: "thiet-bi-y-te" },
                            { name: "Chăm sóc cá nhân", slug: "cham-soc-ca-nhan" },
                            { name: "Mẹ & Bé", slug: "me-va-be" },
                            { name: "Góc sức khỏe", slug: "nhan-hang" },
                        ].map((item) => (
                            <li key={item.slug}>
                                <Link
                                    href={`/customer/category/${item.slug}`}
                                    className="block px-4 py-3 text-[13px] font-black text-white/90 uppercase tracking-tighter hover:text-white hover:bg-white/10 transition-all relative group"
                                >
                                    {item.name}
                                    <span className="absolute bottom-1 left-4 right-4 h-0.5 bg-cyan-300 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 shadow-[0_0_8px_#22d3ee]"></span>
                                </Link>
                            </li>
                        ))}
                        
                        {/* ĐÃ BỔ SUNG: Nút tắt liên kết trực tiếp đến trang dữ liệu thật Flash Sale */}
                        <li>
                            <Link
                                href="/customer/flashsale"
                                className="block px-4 py-3 text-[13px] font-black text-yellow-400 uppercase tracking-tighter hover:text-yellow-300 hover:bg-white/10 transition-all relative group flex items-center gap-1"
                            >
                                <ThunderboltOutlined className="text-sm animate-pulse" /> Flash Sale
                                <span className="absolute bottom-1 left-4 right-4 h-0.5 bg-yellow-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 shadow-[0_0_8px_#facc15]"></span>
                            </Link>
                        </li>

                        <li className="ml-auto py-1 pr-2">
                            <Link
                                href="/customer/consulting"
                                className="block px-5 py-2 text-[12px] font-black text-yellow-300 hover:text-white whitespace-nowrap transition-all flex items-center gap-2 border border-yellow-300/50 rounded-full bg-linear-to-b from-blue-500/50 to-blue-700/50 backdrop-blur-sm shadow-[0_0_15px_rgba(253,224,71,0.2),inset_0_1px_1px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95"
                            >
                                <MessageOutlined className="text-lg animate-pulse" /> TƯ VẤN ONLINE
                            </Link>
                        </li>
                    </ul>
                </div>
            </nav>
        </>
    );
}