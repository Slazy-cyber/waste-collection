import { Recycle } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4">
      <div className="flex justify-center mb-8">
        <Link href="/" className="flex items-center gap-2">
          <Recycle className="text-primary-600 w-8 h-8" />
          <span className="font-bold text-2xl text-gray-900">WasteCollect</span>
        </Link>
      </div>
      {children}
    </div>
  );
}
