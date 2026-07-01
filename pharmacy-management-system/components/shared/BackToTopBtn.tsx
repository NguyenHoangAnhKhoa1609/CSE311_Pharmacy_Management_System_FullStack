"use client"

import { useState, useEffect } from "react";

export default function BackToTopBtn() {
  const [isVisible, setIsVisible] = useState(false);

  // Theo dõi sự kiện cuộn trang
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 bg-cyan-400 hover:bg-cyan-500 text-blue-900 w-12 h-12 rounded-full flex items-center justify-center shadow-2xl transition hover:scale-110 cursor-pointer border-2 border-white"
          aria-label="Lên đầu trang"
        >
          <span className="text-xl font-black">↑</span>
        </button>
      )}
    </>
  );
}