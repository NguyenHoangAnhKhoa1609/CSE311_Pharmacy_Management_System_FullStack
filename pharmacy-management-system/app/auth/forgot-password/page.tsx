"use client"

import React, { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { MailOutlined, SendOutlined, LoadingOutlined, CheckCircleOutlined } from "@ant-design/icons";

const API = "http://localhost:5129";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;

        setIsSubmitting(true);
        setErrorMsg("");
        setSuccessMsg("");

        try {
            await axios.post(`${API}/api/Auth/forgot-password`, { email });
            setSuccessMsg("Link đặt lại mật khẩu đã được gửi! Kiểm tra hộp thư của bạn.");
            setEmail("");
        } catch (err: any) {
            setErrorMsg(err.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <Link href="/">
                    <span className="text-4xl font-black text-blue-700 tracking-tighter uppercase italic">PMS</span>
                </Link>
                <h2 className="mt-2 text-xl font-black tracking-tight text-slate-900 uppercase">
                    Quên mật khẩu
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                    Nhập email đăng ký — chúng tôi sẽ gửi link đặt lại mật khẩu
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-10 px-6 shadow-2xl border border-blue-50 sm:rounded-[2rem] sm:px-10">

                    {errorMsg && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                            ⚠️ {errorMsg}
                        </div>
                    )}

                    {successMsg ? (
                        <div className="text-center py-6">
                            <CheckCircleOutlined className="text-5xl text-green-500 mb-3" />
                            <p className="text-sm font-bold text-green-700 mb-1">Đã gửi email!</p>
                            <p className="text-xs text-gray-400 mb-6">{successMsg}</p>
                            <Link href="/auth/login"
                                className="text-xs font-black text-blue-600 hover:underline uppercase tracking-widest">
                                ← Quay lại đăng nhập
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                    Địa chỉ Email
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600">
                                        <MailOutlined />
                                    </span>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Nhập email đã đăng ký"
                                        className="w-full pl-12 pr-6 py-4 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 text-sm text-gray-700"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex justify-center items-center gap-3 bg-gradient-to-r from-blue-700 to-cyan-500 text-white py-4 rounded-2xl font-black shadow-xl hover:scale-[1.02] transition-all uppercase tracking-widest text-sm disabled:opacity-60"
                            >
                                {isSubmitting ? <LoadingOutlined spin /> : <SendOutlined />}
                                Gửi link đặt lại
                            </button>

                            <p className="text-center text-xs text-gray-400 pt-2">
                                Nhớ mật khẩu rồi?{" "}
                                <Link href="/auth/login" className="text-blue-600 font-black hover:underline">
                                    Đăng nhập
                                </Link>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}