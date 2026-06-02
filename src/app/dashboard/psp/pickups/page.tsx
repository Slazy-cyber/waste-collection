"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import { CheckCircle2, Play, MapPin } from "lucide-react";

export default function PSPPickupsPage() {
  const { data: session } = useSession();
  const [pickups, setPickups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"available" | "mine">("available");

  async function loadPickups() {
    const res = await fetch("/api/pickups?limit=50");
    const data = await res.json();
    setPickups(data.pickups || []);
    setLoading(false);
  }

  useEffect(() => { loadPickups(); }, []);

  async function acceptPickup(id: string) {
    await fetch(`/api/pickups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "accept" }),
    });
    loadPickups();
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/pickups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadPickups();
  }

  const available = pickups.filter(p => p.status === "pending");
  const mine = pickups.filter(p => p.psp?._id === session?.user?.id);

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    in_progress: "bg-orange-100 text-orange-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
  };

  const list = activeTab === "available" ? available : mine;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pickups</h1>

      <div className="flex gap-2 mb-4">
        {(["available", "mine"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab ? "bg-primary-600 text-white" : "bg-white text-gray-600 border border-gray-300"
            }`}
          >
            {tab === "available" ? `Available (${available.length})` : `My Pickups (${mine.length})`}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="py-16 text-center text-gray-400">Loading…</div>
        ) : list.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            {activeTab === "available" ? "No available pickups in your LGA" : "You haven't accepted any pickups yet"}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {list.map(pickup => (
              <div key={pickup._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`status-badge ${statusColor[pickup.status]}`}>
                        {pickup.status.replace("_", " ")}
                      </span>
                      <span className="text-xs text-gray-400 capitalize">{pickup.wasteType}</span>
                    </div>
                    <div className="flex items-start gap-1.5 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-900">{pickup.address}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Client: {pickup.client?.name} · {pickup.client?.phone || "No phone"}
                    </p>
                    {pickup.scheduledDate && (
                      <p className="text-xs text-gray-500">
                        Scheduled: {format(new Date(pickup.scheduledDate), "dd MMM yyyy, HH:mm")}
                      </p>
                    )}
                    {pickup.notes && (
                      <p className="text-xs text-gray-500 italic mt-0.5">"{pickup.notes}"</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {format(new Date(pickup.createdAt), "dd MMM yyyy")}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {pickup.status === "pending" && (
                      <button
                        onClick={() => acceptPickup(pickup._id)}
                        className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                      </button>
                    )}
                    {pickup.status === "accepted" && pickup.psp?._id === session?.user?.id && (
                      <button
                        onClick={() => updateStatus(pickup._id, "in_progress")}
                        className="bg-orange-500 hover:bg-orange-600 text-white text-xs py-1.5 px-3 rounded-lg flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5" /> Start
                      </button>
                    )}
                    {pickup.status === "in_progress" && pickup.psp?._id === session?.user?.id && (
                      <button
                        onClick={() => updateStatus(pickup._id, "completed")}
                        className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
