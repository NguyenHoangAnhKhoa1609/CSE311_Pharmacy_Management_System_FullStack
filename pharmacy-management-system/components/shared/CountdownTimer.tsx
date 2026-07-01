"use client"

import { useState, useEffect } from "react";

interface CountdownTimerProps {
  initialSeconds?: number;
}

export default function CountdownTimer({ initialSeconds = 0 }: CountdownTimerProps) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);

  useEffect(() => {
    setTotalSeconds(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (totalSeconds <= 0) return;

    const interval = setInterval(() => {
      setTotalSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [totalSeconds]);

  // Quy đổi tổng số giây thành hệ thống Ngày - Giờ - Phút - Giây trực quan
  const formatTime = () => {
    if (totalSeconds <= 0) return { d: 0, h: 0, m: 0, s: 0 };
    
    const d = Math.floor(totalSeconds / (3600 * 24));
    const h = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    
    return { d, h, m, s };
  };

  const time = formatTime();

  return (
    <div className="flex items-center gap-1 bg-slate-900/40 p-2 rounded-xl backdrop-blur-xs border border-white/10">
      <div className="flex flex-col items-center">
        <span className="bg-red-600 text-white text-xs font-black px-2 py-1 rounded-md min-w-[28px] text-center shadow-xs">
          {String(time.d).padStart(2, "0")}
        </span>
        <span className="text-[8px] font-black text-white/60 uppercase mt-0.5 tracking-tighter">Ngày</span>
      </div>
      <span className="text-red-500 font-black mb-3 animate-pulse">:</span>

      <div className="flex flex-col items-center">
        <span className="bg-blue-700 text-white text-xs font-black px-2 py-1 rounded-md min-w-[28px] text-center shadow-xs">
          {String(time.h).padStart(2, "0")}
        </span>
        <span className="text-[8px] font-black text-white/60 uppercase mt-0.5 tracking-tighter">Giờ</span>
      </div>
      <span className="text-blue-500 font-black mb-3 animate-pulse">:</span>

      <div className="flex flex-col items-center">
        <span className="bg-blue-700 text-white text-xs font-black px-2 py-1 rounded-md min-w-[28px] text-center shadow-xs">
          {String(time.m).padStart(2, "0")}
        </span>
        <span className="text-[8px] font-black text-white/60 uppercase mt-0.5 tracking-tighter">Phút</span>
      </div>
      <span className="text-blue-500 font-black mb-3 animate-pulse">:</span>

      <div className="flex flex-col items-center">
        <span className="bg-blue-700 text-white text-xs font-black px-2 py-1 rounded-md min-w-[28px] text-center shadow-xs">
          {String(time.s).padStart(2, "0")}
        </span>
        <span className="text-[8px] font-black text-white/60 uppercase mt-0.5 tracking-tighter">Giây</span>
      </div>
    </div>
  );
}