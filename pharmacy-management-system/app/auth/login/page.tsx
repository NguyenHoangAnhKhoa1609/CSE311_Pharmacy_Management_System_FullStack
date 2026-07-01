"use client"

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { UserOutlined, LockOutlined, LoginOutlined, LoadingOutlined } from "@ant-design/icons";

export default function LoginPage() {
    const { login } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim() || !password.trim()) return;
        setIsSubmitting(true);
        setErrorMsg("");
        const success = await login(username, password);
        if (!success) {
            setErrorMsg("Tài khoản hoặc mật khẩu không chính xác, vui lòng kiểm tra lại.");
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
                        Đăng nhập hệ thống
                    </h2>
                </Link>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-12 px-6 shadow-2xl border border-blue-50 sm:rounded-[2rem] sm:px-10">

                    {errorMsg && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                            ⚠️ {errorMsg}
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {/* Username */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                Tên tài khoản
                            </label>
                            <div className="mt-1 relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600">
                                    <UserOutlined />
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-12 pr-6 py-4 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 shadow-inner text-sm text-gray-700"
                                    placeholder="Nhập tài khoản đăng nhập"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    Mật khẩu
                                </label>
                                {/* ✅ Đúng vị trí: cùng hàng với label "Mật khẩu" */}
                                <Link
                                    href="/auth/forgot-password"
                                    className="text-[10px] text-blue-500 hover:text-blue-700 font-bold transition"
                                >
                                    Quên mật khẩu?
                                </Link>
                            </div>
                            <div className="mt-1 relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600">
                                    <LockOutlined />
                                </span>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-6 py-4 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 shadow-inner text-sm text-gray-700"
                                    placeholder="Nhập mật khẩu"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex justify-center items-center gap-3 bg-gradient-to-r from-blue-700 to-cyan-500 text-white py-4 px-10 border border-transparent rounded-2xl font-black shadow-xl hover:scale-[1.02] transition-all uppercase tracking-widest text-sm cursor-pointer disabled:opacity-60"
                            >
                                {isSubmitting ? <LoadingOutlined spin /> : <LoginOutlined />} Đăng nhập
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}