"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Truck, CheckCircle2, Clock, DollarSign } from "lucide-react";
import { format } from "date-fns";

export default function PSPDashboard() {
  const { data: session } = useSession();
  const [pickups, setPickups] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/pickups?limit=10").then(r => r.json()),
      fetch("/api/payments").then(r => r.json()),
    ]).then(([p, pay]) => {
      setPickups(p.pickups || []);
      setPayments(pay.payments || []);
      setLoading(false);
    });
  }, []);

  const myPickups = pickups.filter(p => p.psp?._id === session?.user?.id || !p.psp);
  const completed = pickups.filter(p => p.psp?._id === session?.user?.id && p.status === "completed");
  const earnings = payments.reduce((sum, p) => sum + p.amount, 0);

  const stats = [
    { label: "Available Jobs", value: pickups.filter(p => p.status === "pending").length, icon: Truck, color: "text-blue-600 bg-blue-50" },
    { label: "My Completed", value: completed.length, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
    { label: "In Progress", value: pickups.filter(p => p.psp?._id === session?.user?.id && p.status === "in_progress").length, icon: Clock, color: "text-orange-600 bg-orange-50" },
    { label: "Total Earned", value: `₦${earnings.toLocaleString()}`, icon: DollarSign, color: "text-purple-600 bg-purple-50" },
  ];

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    in_progress: "bg-orange-100 text-orange-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">PSP Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">{session?.user?.localGovernment} LGA · {session?.user?.name}</p>
      </div>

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

      <div className="card">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Available & Active Pickups</h2>
          <Link href="/dashboard/psp/pickups" className="text-sm text-primary-600 hover:underline">View all</Link>
        </div>
        <div className="divide-y divide-gray-100">
          {loading ? (
            <div className="py-12 text-center text-gray-400 text-sm">Loading…</div>
          ) : pickups.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">No pickups in your LGA</div>
          ) : (
            pickups.slice(0, 5).map(pickup => (
              <div key={pickup._id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{pickup.address}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {pickup.client?.name} · {pickup.wasteType} · {format(new Date(pickup.createdAt), "dd MMM")}
                  </p>
                </div>
                <span className={`status-badge ${statusColor[pickup.status]}`}>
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
