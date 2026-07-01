"use client"

import { useState, useEffect, useRef } from "react"
import { SearchOutlined, LoadingOutlined } from "@ant-design/icons"
import { useRouter } from "next/navigation"
import axios from "axios"

export default function SearchBar() {
    const [keyword, setKeyword] = useState("")
    const [suggestions, setSuggestions] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [showDropdown, setShowDropdown] = useState(false)
    const router = useRouter()
    const dropdownRef = useRef<HTMLDivElement>(null)

    const handleSearch = () => {
        if (keyword.trim()) {
            setShowDropdown(false)
            router.push(`/customer/products?search=${keyword}`)
        }
    }

    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (keyword.trim().length > 1) {
                setLoading(true)
                try {
                    const res = await axios.get(`http://localhost:5129/api/Products/search?query=${keyword}`)
                    setSuggestions(res.data)
                    setShowDropdown(true)
                } catch (error) {
                    console.error("Lỗi tìm kiếm gợi ý:", error)
                } finally {
                    setLoading(false)
                }
            } else {
                setSuggestions([])
                setShowDropdown(false)
            }
        }, 300)

        return () => clearTimeout(delayDebounceFn)
    }, [keyword])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    return (
        <div className="relative flex-1 group" ref={dropdownRef}>
            <div className="flex items-center border-2 border-blue-500 rounded-full overflow-hidden bg-white shadow-sm focus-within:shadow-md transition-shadow">
                <input
                    suppressHydrationWarning
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    onFocus={() => keyword.length > 1 && setShowDropdown(true)}
                    placeholder="Tìm thuốc, bệnh lý, thực phẩm chức năng..."
                    className="flex-1 px-4 py-2 text-sm outline-none"
                />
                <button
                    suppressHydrationWarning
                    type="button"
                    onClick={handleSearch}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 text-sm font-medium transition flex items-center gap-1"
                >
                    {loading ? <LoadingOutlined spin /> : <SearchOutlined />}
                    <span className="hidden sm:inline">Tìm kiếm</span>
                </button>
            </div>

            {showDropdown && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                    {suggestions.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => {
                                router.push(`/customer/products/${item.id}`)
                                setShowDropdown(false)
                                setKeyword("")
                            }}
                            className="px-4 py-3 hover:bg-blue-50 cursor-pointer flex items-center gap-3 transition"
                        >
                            <img
                                src={`http://localhost:5129${item.imageUrl}`}
                                className="w-10 h-10 object-contain bg-gray-50 rounded-lg"
                                alt={item.name}
                            />
                            <div>
                                <p className="text-sm font-bold text-gray-800">{item.name}</p>
                                <p className="text-xs text-blue-600 font-bold">{item.discountPrice?.toLocaleString()}đ</p>
                            </div>
                        </div>
                    ))}
                    <div
                        onClick={handleSearch}
                        className="px-4 py-2 bg-gray-50 text-center text-xs text-blue-500 font-bold cursor-pointer hover:text-blue-700"
                    >
                        Xem tất cả kết quả cho "{keyword}"
                    </div>
                </div>
            )}
        </div>
    )
}