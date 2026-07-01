// app/not-found.tsx
"use client"    
import Link from "next/link";
import { HomeOutlined, ArrowLeftOutlined, MedicineBoxOutlined } from "@ant-design/icons";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="text-center max-w-md">

                {/* Icon */}
                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MedicineBoxOutlined className="text-5xl text-blue-200" />
                </div>

                {/* Số 404 */}
                <h1 className="text-8xl font-black text-blue-100 leading-none mb-2">404</h1>

                {/* Thông báo */}
                <h2 className="text-xl font-bold text-gray-700 mb-2">
                    Không tìm thấy trang
                </h2>
                <p className="text-gray-400 text-sm mb-8">
                    Trang bạn đang tìm không tồn tại hoặc đã bị di chuyển.
                </p>

                {/* Nút điều hướng */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        href="/"
                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium text-sm transition"
                    >
                        <HomeOutlined /> Về trang chủ
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center justify-center gap-2 border border-blue-200 text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-full font-medium text-sm transition"
                    >
                        <ArrowLeftOutlined /> Quay lại
                    </button>
                </div>

            </div>
        </div>
    );
}