"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

type UserSession = {
    id: number;
    username: string;
    fullName: string;
    role: string;
    email?: string; // Đã thêm vào đây
};

type AuthContextType = {
    user: UserSession | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserSession | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const savedUser = localStorage.getItem("pms_user");
        const savedToken = localStorage.getItem("pms_token");
        if (savedUser && savedToken) {
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username: string, password: string): Promise<boolean> => {
        try {
            const res = await axios.post("http://localhost:5129/api/Auth/login", { username, password });
            if (res.data && res.data.token) {
                const sessionData: UserSession = {
                    id: res.data.id,
                    username: res.data.username,
                    fullName: res.data.fullName,
                    role: res.data.role,
                    email: res.data.email // Đã thêm vào đây
                };
                
                localStorage.setItem("pms_token", res.data.token);
                localStorage.setItem("pms_user", JSON.stringify(sessionData));
                setUser(sessionData);

                router.push("/");
                return true;
            }
            return false;
        } catch (error) {
            console.error("Lỗi đăng nhập:", error);
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem("pms_token");
        localStorage.removeItem("pms_user");
        setUser(null);
        router.push("/auth/login");
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth phải được đặt trong bộ bọc AuthProvider");
    }
    return context;
};