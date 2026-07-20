import Link from "next/link";
import {
  Recycle,
  MapPin,
  Shield,
  Receipt,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Recycle className="text-primary-600 w-7 h-7" />
            <span className="font-bold text-xl text-gray-900">
              WasteCollect
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary text-sm py-1.5 px-4">
              Sign In
            </Link>
            <Link href="/register" className="btn-primary text-sm py-1.5 px-4">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <CheckCircle className="w-4 h-4" />
          Certified PSP agents in your area
        </div>
        <h1 className="text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
          Waste Collection, <br />
          <span className="text-primary-600">Simplified.</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
          Schedule pickups, connect with verified PSP agents in your Local
          Government Area, and keep your community clean — all in one platform.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/register?role=client"
            className="btn-primary flex items-center gap-2 py-3 px-6 text-base"
          >
            I need a pickup <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/register?role=psp"
            className="btn-secondary flex items-center gap-2 py-3 px-6 text-base"
          >
            I'm a PSP Agent
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How it works
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: MapPin,
                title: "LGA-Based Matching",
                desc: "Clients and PSP agents are matched within the same Local Government Area for fast service.",
              },
              {
                icon: Shield,
                title: "Verified Agents",
                desc: "All PSP agents are registered with their local government authority before appearing on the platform.",
              },
              {
                icon: Recycle,
                title: "Schedule or Call",
                desc: "Book a pickup in advance or request one immediately. Track status in real time.",
              },
              {
                icon: Receipt,
                title: "Instant Receipts",
                desc: "Every successful pickup generates a digital receipt automatically sent to clients.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        <p>
          © {new Date().getFullYear()} WasteCollect. Keeping communities clean.
        </p>
      </footer>
    </div>
  );
}
