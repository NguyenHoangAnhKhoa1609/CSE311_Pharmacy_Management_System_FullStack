"use client"

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { UserOutlined, LockOutlined, LoginOutlined, MailOutlined, LoadingOutlined } from "@ant-design/icons";

export default function RegisterPage() {
    const router = useRouter();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg("");

        if (password.length < 6) {
            setErrorMsg("Mật khẩu phải chứa ít nhất 6 ký tự.");
            return;
        }

        if (password !== confirmPassword) {
            setErrorMsg("Mật khẩu xác nhận không trùng khớp. Vui lòng kiểm tra lại.");
            return;
        }

        setIsSubmitting(true);

        try {
            // ĐÃ CHỈNH SỬA: Thêm .trim() bảo vệ chuỗi không dính khoảng trắng thừa
            await axios.post("http://localhost:5129/api/Auth/register", {
                username: username.trim(),
                password: password,
                fullName: fullName.trim(),
                email: email.trim(),
                role: "CUSTOMER"
            });
            
            router.push("/auth/login");
        } catch (error: any) {
            console.error("Lỗi đăng ký:", error);
            setErrorMsg(error.response?.data?.message || "Đăng ký thất bại. Tên tài khoản hoặc email có thể đã tồn tại!");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <Link href="/" className="flex flex-col items-center group cursor-pointer">
                    <span className="text-4xl font-black text-blue-700 tracking-tighter uppercase italic mb-2 group-hover:text-blue-800 transition">
                        PMS
                    </span>
                    <h2 className="text-center text-2xl font-black tracking-tight text-slate-900 uppercase">
                        Đăng ký tài khoản
                    </h2>
                    <p className="mt-2 text-center text-xs text-slate-400 uppercase tracking-widest">
                        Pharmacy Management System
                    </p>
                </Link>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-12 px-6 shadow-2xl border border-blue-50 sm:rounded-[2rem] sm:px-10">
                    
                    {errorMsg && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold animate-pulse">
                            ⚠️ {errorMsg}
                        </div>
                    )}

                    <form className="space-y-4" onSubmit={handleRegister}>
                        {/* Họ và tên Field */}
                        <div>
                            <label htmlFor="name" className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                Họ và tên
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600">
                                    <UserOutlined />
                                </span>
                                <input id="name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 text-xs text-gray-700" placeholder="Nhập họ và tên của bạn" />
                            </div>
                        </div>

                        {/* Email Field */}
                        <div>
                            <label htmlFor="email" className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                Địa chỉ Email
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600">
                                    <MailOutlined />
                                </span>
                                <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 text-xs text-gray-700" placeholder="Nhập email của bạn" />
                            </div>
                        </div>

                        {/* Username Field */}
                        <div>
                            <label htmlFor="username" className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                Tên tài khoản
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600">
                                    <UserOutlined />
                                </span>
                                <input id="username" type="text" required value={username} onChange={(e) => setUsername(e.target.value)} className="w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 text-xs text-gray-700" placeholder="Tạo tên tài khoản đăng nhập" />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div>
                            <label htmlFor="password" className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                Mật khẩu
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600">
                                    <LockOutlined />
                                </span>
                                <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 text-xs text-gray-700" placeholder="Tạo mật khẩu (tối thiểu 6 ký tự)" />
                            </div>
                        </div>

                        {/* Confirm Password Field */}
                        <div>
                            <label htmlFor="confirm-password" className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                                Xác nhận mật khẩu
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600">
                                    <LockOutlined />
                                </span>
                                <input 
                                    id="confirm-password" 
                                    type="password" 
                                    required 
                                    value={confirmPassword} 
                                    onChange={(e) => setConfirmPassword(e.target.value)} 
                                    className={`w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 rounded-full outline-none transition-all focus:bg-white text-xs text-gray-700 ${
                                        confirmPassword 
                                            ? (password === confirmPassword 
                                                ? "border-emerald-400 bg-emerald-50/10 focus:border-emerald-500" 
                                                : "border-red-400 bg-red-50/10 focus:border-red-500") 
                                            : "border-transparent"
                                    }`} 
                                    placeholder="Nhập lại mật khẩu để xác nhận" 
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex justify-center items-center gap-3 bg-gradient-to-r from-blue-700 to-cyan-500 text-white py-3.5 px-10 border border-transparent rounded-2xl font-black shadow-xl hover:scale-[1.01] transition-all uppercase tracking-widest text-xs cursor-pointer disabled:opacity-50"
                            >
                                {isSubmitting ? <LoadingOutlined spin /> : <LoginOutlined />} Đăng ký
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 border-t border-slate-100 pt-4 text-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            Đã có tài khoản?{" "}
                            <Link href="/auth/login" className="font-black text-blue-600 hover:text-cyan-500 ml-1 underline">
                                Đăng nhập ngay
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}