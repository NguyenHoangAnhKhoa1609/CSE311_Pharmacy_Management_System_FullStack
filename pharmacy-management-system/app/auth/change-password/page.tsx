"use client"

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { LockOutlined, SaveOutlined, LoadingOutlined, SafetyOutlined } from "@ant-design/icons";

export default function ChangePasswordPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        // LOGIC VERIFY MẬT KHẨU TẠI CLIENT
        if (newPassword.length < 6) {
            setErrorMsg("Mật khẩu mới phải chứa ít nhất 6 ký tự.");
            return;
        }

        if (newPassword === oldPassword) {
            setErrorMsg("Mật khẩu mới không được giống trùng với mật khẩu cũ hiện tại.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMsg("Xác nhận mật khẩu mới không trùng khớp.");
            return;
        }

        setIsSubmitting(true);

        try {
            const token = localStorage.getItem("pms_token");
            
            // Gửi request đổi mật khẩu đính kèm Bearer Token lên C# Backend
            await axios.post(
                "http://localhost:5129/api/Auth/change-password", 
                { oldPassword, newPassword },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setSuccessMsg("Thay đổi mật khẩu thành công!");
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setIsSubmitting(false);
            
            setTimeout(() => router.push("/"), 2000);
        } catch (error: any) {
            console.error("Lỗi đổi mật khẩu:", error);
            setErrorMsg(error.response?.data?.message || "Mật khẩu cũ không chính xác hoặc hệ thống bận.");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <span className="text-3xl font-black text-blue-700 tracking-tighter uppercase italic">PMS</span>
                <h2 className="mt-2 text-center text-xl font-black tracking-tight text-slate-900 uppercase">
                    Đổi mật khẩu tài khoản
                </h2>
                <p className="text-xs text-gray-400 mt-1">Tài khoản: {user?.fullName || "Khách hàng"}</p>
            </div>

            <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-10 px-6 shadow-2xl border border-blue-50 sm:rounded-[2rem] sm:px-10">
                    
                    {errorMsg && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                            ⚠️ {errorMsg}
                        </div>
                    )}

                    {successMsg && (
                        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl text-xs font-semibold">
                            🎉 {successMsg} Đang quay lại trang chủ...
                        </div>
                    )}

                    <form className="space-y-4" onSubmit={handleChangePassword}>
                        {/* Mật khẩu cũ */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mật khẩu cũ hiện tại</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"><SafetyOutlined /></span>
                                <input type="password" required value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-blue-400 text-xs text-gray-700" placeholder="Nhập mật khẩu cũ đang dùng" />
                            </div>
                        </div>

                        {/* Mật khẩu mới */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mật khẩu mới</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600"><LockOutlined /></span>
                                <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 border-transparent rounded-full outline-none transition-all focus:bg-white focus:border-blue-400 text-xs text-gray-700" placeholder="Tối thiểu từ 6 ký tự trở lên" />
                            </div>
                        </div>

                        {/* Xác nhận mật khẩu mới */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Xác nhận mật khẩu mới</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-600"><LockOutlined /></span>
                                <input 
                                    type="password" 
                                    required 
                                    value={confirmPassword} 
                                    onChange={(e) => setConfirmPassword(e.target.value)} 
                                    className={`w-full pl-12 pr-6 py-3.5 bg-slate-100 border-2 rounded-full outline-none transition-all focus:bg-white text-xs text-gray-700 ${
                                        confirmPassword 
                                            ? (newPassword === confirmPassword ? "border-emerald-400 bg-emerald-50/10 focus:border-emerald-500" : "border-red-400 bg-red-50/10 focus:border-red-500") 
                                            : "border-transparent"
                                    }`} 
                                    placeholder="Nhập lại mật khẩu mới để xác nhận" 
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-3 bg-gradient-to-r from-blue-700 to-cyan-500 text-white py-3.5 px-10 border border-transparent rounded-2xl font-black shadow-xl hover:scale-[1.01] transition-all uppercase tracking-widest text-xs cursor-pointer" >
                                {isSubmitting ? <LoadingOutlined spin /> : <SaveOutlined />} Lưu thay đổi
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}