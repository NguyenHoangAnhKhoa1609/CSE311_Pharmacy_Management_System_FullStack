"use client"

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import {
    LockOutlined, SaveOutlined, LoadingOutlined,
    CheckCircleOutlined, ExclamationCircleOutlined
} from "@ant-design/icons";

const API = "http://localhost:5129";

export default function ResetPasswordPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        if (!token) {
            setErrorMsg("Link không hợp lệ. Vui lòng yêu cầu link mới.");
        }
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg("");

        if (newPassword.length < 6) {
            setErrorMsg("Mật khẩu phải có ít nhất 6 ký tự.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setErrorMsg("Xác nhận mật khẩu không khớp.");
            return;
        }

        setIsSubmitting(true);
        try {
            await axios.post(`${API}/api/Auth/reset-password`, {
                token,
                newPassword
            });
            setSuccessMsg("Đặt lại mật khẩu thành công!");
            setTimeout(() => router.push("/auth/login"), 2500);
        } catch (err: any) {
            setErrorMsg(err.response?.data?.message || "Link đã hết hạn hoặc không hợp lệ.");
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
                    Đặt lại mật khẩu
                </h2>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-10 px-6 shadow-2xl border border-blue-50 sm:rounded-[2rem] sm:px-10">

                    {successMsg ? (
                        <div className="text-center py-6">
                            <CheckCircleOutlined className="text-5xl text-green-500 mb-3" />
                            <p className="text-sm font-bold text-green-700 mb-1">Thành công!</p>
                            <p className="text-xs text-gray-400 mb-2">{successMsg}</p>
                            <p className="text-xs text-gray-400">Đang chuyển về trang đăng nhập...</p>
                        </div>
                    ) : !token ? (
                        <div className="text-center py-6">
                            <ExclamationCircleOutlined className="text-5xl text-red-400 mb-3" />
                            <p className="text-sm font-bold text-red-600 mb-4">Link không hợp lệ</p>
                            <Link href="/auth/forgot-password"
                                className="text-xs font-black text-blue-600 hover:underline uppercase">
                                Yêu cầu link mới
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {errorMsg && (
                                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                                    ⚠️ {errorMsg}
                                </div>
                            )}

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                    Mật khẩu mới
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600">
                                        <LockOutlined />
                                    </span>
                                    <input
                                        type="password"
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Tối thiểu 6 ký tự"
                                        className="w-full pl-12 pr-6 py-4 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-cyan-400 text-sm text-gray-700"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                    Xác nhận mật khẩu mới
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600">
                                        <LockOutlined />
                                    </span>
                                    <input
                                        type="password"
                                        required
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Nhập lại mật khẩu mới"
                                        className={`w-full pl-12 pr-6 py-4 bg-slate-100 border-2 rounded-full outline-none transition-all focus:bg-white text-sm text-gray-700 ${
                                            confirmPassword
                                                ? newPassword === confirmPassword
                                                    ? "border-emerald-400"
                                                    : "border-red-400"
                                                : "border-transparent"
                                        }`}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex justify-center items-center gap-3 bg-gradient-to-r from-blue-700 to-cyan-500 text-white py-4 rounded-2xl font-black shadow-xl hover:scale-[1.02] transition-all uppercase tracking-widest text-sm disabled:opacity-60"
                            >
                                {isSubmitting ? <LoadingOutlined spin /> : <SaveOutlined />}
                                Lưu mật khẩu mới
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}