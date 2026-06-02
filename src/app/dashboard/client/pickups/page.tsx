"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Truck } from "lucide-react";
import { format } from "date-fns";

export default function ClientPickupsPage() {
  const [pickups, setPickups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadPickups() {
    const res = await fetch("/api/pickups?limit=50");
    const data = await res.json();
    setPickups(data.pickups || []);
    setLoading(false);
  }

  useEffect(() => { loadPickups(); }, []);

  async function cancelPickup(id: string) {
    if (!confirm("Cancel this pickup?")) return;
    await fetch(`/api/pickups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    loadPickups();
  }

  async function payPickup(pickupId: string) {
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pickupId }),
    });
    const data = await res.json();
    if (res.ok) {
      // If Paystack returned an authorization URL, redirect the client there
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
        return;
      }

      // Fallback: immediate success
      alert(`Payment successful! Receipt: ${data.payment.receiptNumber}`);
      window.open(`/api/payments/${data.payment._id}/receipt`, "_blank");
      loadPickups();
    } else {
      alert(data.error);
    }
  }

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    in_progress: "bg-orange-100 text-orange-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Pickups</h1>
        <Link href="/dashboard/client/pickups/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Request
        </Link>
      </div>

      <div className="card">
        {loading ? (
          <div className="py-16 text-center text-gray-400">Loading…</div>
        ) : pickups.length === 0 ? (
          <div className="py-16 text-center">
            <Truck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No pickups yet</p>
            <Link href="/dashboard/client/pickups/new" className="btn-primary inline-flex mt-4">Schedule Pickup</Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {pickups.map(pickup => (
              <div key={pickup._id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`status-badge ${statusColor[pickup.status]}`}>
                        {pickup.status.replace("_", " ")}
                      </span>
                      <span className="text-xs text-gray-400 capitalize">{pickup.wasteType}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate">{pickup.address}</p>
                    {pickup.scheduledDate && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Scheduled: {format(new Date(pickup.scheduledDate), "dd MMM yyyy, HH:mm")}
                      </p>
                    )}
                    {pickup.psp && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        PSP: {pickup.psp.name} · {pickup.psp.phone}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      Requested: {format(new Date(pickup.createdAt), "dd MMM yyyy")}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {pickup.status === "completed" && (
                      <button
                        onClick={() => payPickup(pickup._id)}
                        className="btn-primary text-xs py-1 px-3"
                      >
                        Pay & Receipt
                      </button>
                    )}
                    {["pending", "accepted"].includes(pickup.status) && (
                      <button
                        onClick={() => cancelPickup(pickup._id)}
                        className="btn-danger text-xs py-1 px-3"
                      >
                        Cancel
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
