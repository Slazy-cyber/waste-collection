"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Users, Truck, CheckCircle2, DollarSign, TrendingUp } from "lucide-react";
import { LOCAL_GOVERNMENTS } from "@/lib/utils";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [lga, setLga] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ month });
    if (lga) params.set("lga", lga);
    fetch(`/api/admin/stats?${params}`).then(r => r.json()).then(d => {
      setStats(d);
      setLoading(false);
    });
  }, [month, lga]);

  const overview = stats?.overview;

  const cards = overview ? [
    { label: "Total Clients", value: overview.totalClients, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "PSP Agents", value: overview.totalPSPs, icon: Truck, color: "text-purple-600 bg-purple-50" },
    { label: "Completed Pickups", value: overview.completedPickups, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
    { label: "Revenue", value: `₦${overview.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-yellow-600 bg-yellow-50" },
  ] : [];

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    in_progress: "bg-orange-100 text-orange-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Overview</h1>
        <div className="flex gap-2">
          <select
            className="input-field text-sm py-1.5 w-48"
            value={lga}
            onChange={e => setLga(e.target.value)}
          >
            <option value="">All LGAs</option>
            {LOCAL_GOVERNMENTS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <input
            type="month"
            className="input-field text-sm py-1.5"
            value={month}
            onChange={e => setMonth(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{loading ? "—" : value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* PSP Trip Leaderboard */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-600" />
            <h2 className="font-semibold text-gray-900">PSP Trips This Month</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="py-10 text-center text-gray-400 text-sm">Loading…</div>
            ) : !stats?.pspTrips?.length ? (
              <div className="py-10 text-center text-gray-400 text-sm">No completed trips this month</div>
            ) : (
              stats.pspTrips.map((psp: any, i: number) => (
                <div key={psp._id} className="px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? "bg-yellow-100 text-yellow-700" :
                      i === 1 ? "bg-gray-100 text-gray-600" :
                      i === 2 ? "bg-orange-100 text-orange-700" : "bg-gray-50 text-gray-400"
                    }`}>{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{psp.name}</p>
                      <p className="text-xs text-gray-500">{psp.localGovernment}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-primary-600">{psp.trips} trip{psp.trips !== 1 ? "s" : ""}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent pickups */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Pickups</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="py-10 text-center text-gray-400 text-sm">Loading…</div>
            ) : !stats?.recentPickups?.length ? (
              <div className="py-10 text-center text-gray-400 text-sm">No pickups yet</div>
            ) : (
              stats.recentPickups.map((pickup: any) => (
                <div key={pickup._id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{pickup.address}</p>
                    <p className="text-xs text-gray-500">{pickup.client?.name} · {format(new Date(pickup.createdAt), "dd MMM")}</p>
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
    </div>
  );
}
