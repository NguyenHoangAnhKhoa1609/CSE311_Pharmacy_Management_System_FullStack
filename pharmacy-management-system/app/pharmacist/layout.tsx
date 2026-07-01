import Navbar from "@/components/layout/Navbar"; // Đảm bảo đường dẫn này khớp với vị trí file Navbar.tsx của bạn

export default function PharmacistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar /> 
      <main className="flex-1 bg-slate-100">
        {children}
      </main>
    </div>
  );
}