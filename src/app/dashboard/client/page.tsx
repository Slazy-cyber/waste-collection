"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Truck, CreditCard, Clock, CheckCircle2, Plus } from "lucide-react";
import { format } from "date-fns";

export default function ClientDashboard() {
  const { data: session } = useSession();
  const [pickups, setPickups] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/pickups?limit=5").then(r => r.json()),
      fetch("/api/payments").then(r => r.json()),
    ]).then(([p, pay]) => {
      setPickups(p.pickups || []);
      setPayments(pay.payments || []);
      setLoading(false);
    });
  }, []);

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    in_progress: "bg-orange-100 text-orange-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
  };

  const stats = [
    { label: "Total Pickups", value: pickups.length, icon: Truck, color: "text-blue-600 bg-blue-50" },
    { label: "Completed", value: pickups.filter(p => p.status === "completed").length, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
    { label: "Pending", value: pickups.filter(p => p.status === "pending").length, icon: Clock, color: "text-yellow-600 bg-yellow-50" },
    { label: "Payments", value: payments.length, icon: CreditCard, color: "text-purple-600 bg-purple-50" },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {session?.user?.name?.split(" ")[0]}!</h1>
          <p className="text-gray-500 text-sm mt-0.5">{session?.user?.localGovernment} LGA</p>
        </div>
        <Link href="/dashboard/client/pickups/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Request Pickup
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{loading ? "—" : value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent pickups */}
      <div className="card">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Pickups</h2>
          <Link href="/dashboard/client/pickups" className="text-sm text-primary-600 hover:underline">View all</Link>
        </div>
        <div className="divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-gray-400 text-sm">Loading…</div>
          ) : pickups.length === 0 ? (
            <div className="py-12 text-center">
              <Truck className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No pickups yet</p>
              <Link href="/dashboard/client/pickups/new" className="text-primary-600 text-sm hover:underline mt-1 block">
                Schedule your first pickup
              </Link>
            </div>
          ) : (
            pickups.map(pickup => (
              <div key={pickup._id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{pickup.address}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {format(new Date(pickup.createdAt), "dd MMM yyyy")} · {pickup.wasteType}
                  </p>
                </div>
                <span className={`status-badge ${statusColor[pickup.status] || "bg-gray-100 text-gray-600"}`}>
                  {pickup.status.replace("_", " ")}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
