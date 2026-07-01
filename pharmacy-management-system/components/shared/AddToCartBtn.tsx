"use client"

import { useState } from "react"
import { ShoppingCartOutlined, CheckOutlined, LoadingOutlined } from "@ant-design/icons"
import axios from "axios"
import { useAuth } from "@/context/AuthContext"

export default function AddToCartBtn({ productId }: { productId: number }) {
    const [status, setStatus] = useState<"idle" | "loading" | "success">("idle")
    const { user } = useAuth() // Trích xuất thông tin người dùng hiện tại từ Context

    const handleAdd = async () => {
        if (!user || !user.id) {
            alert("Vui lòng đăng nhập tài khoản trước khi thực hiện mua hàng!")
            return
        }

        setStatus("loading")
        try {
            // ĐÃ SỬA: Viết hoa chữ cái đầu các thuộc tính payload khớp DTO CartItemRequest ở C#
            await axios.post("http://localhost:5129/api/Cart/add", {
                UserId: Number(user.id),
                ProductId: Number(productId),
                Quantity: 1
            });

            setStatus("success")
            
            // Phát sự kiện cập nhật số lượng giỏ hàng real-time lên Navbar
            window.dispatchEvent(new Event("cartUpdated"))
            
            setTimeout(() => setStatus("idle"), 2000)
        } catch (error) {
            console.error("Lỗi thêm vào giỏ:", error)
            alert("Không thể thêm sản phẩm vào giỏ hàng. Kiểm tra lại Backend nhé!")
            setStatus("idle")
        }
    }

    return (
        <button
            suppressHydrationWarning
            type="button"
            disabled={status === "loading"}
            onClick={handleAdd}
            className={`mt-auto text-white text-xs py-1.5 rounded-lg transition flex items-center justify-center gap-1 min-w-[100px]
                ${status === "success" ? "bg-green-500" : "bg-blue-500 hover:bg-blue-600"}
                ${status === "loading" ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
        >
            {status === "loading" ? (
                <><LoadingOutlined spin /> Đang thêm...</>
            ) : status === "success" ? (
                <><CheckOutlined /> Đã thêm!</>
            ) : (
                <><ShoppingCartOutlined /> Thêm vào giỏ</>
            )}
        </button>
    )
}