"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { LOCAL_GOVERNMENTS } from "@/lib/utils";

export default function AdminPickupsPage() {
  const [pickups, setPickups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [lga, setLga] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "100" });
    if (status) params.set("status", status);
    if (lga) params.set("lga", lga);
    fetch(`/api/pickups?${params}`).then(r => r.json()).then(d => {
      setPickups(d.pickups || []);
      setLoading(false);
    });
  }, [status, lga]);

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-blue-100 text-blue-700",
    in_progress: "bg-orange-100 text-orange-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Pickups</h1>

      <div className="flex gap-2 mb-4 flex-wrap">
        <select className="input-field text-sm py-1.5 w-36" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All Status</option>
          {["pending","accepted","in_progress","completed","cancelled"].map(s => (
            <option key={s} value={s} className="capitalize">{s.replace("_"," ")}</option>
          ))}
        </select>
        <select className="input-field text-sm py-1.5 w-48" value={lga} onChange={e => setLga(e.target.value)}>
          <option value="">All LGAs</option>
          {LOCAL_GOVERNMENTS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {["Address", "Client", "PSP", "LGA", "Waste Type", "Status", "Date"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={7} className="py-12 text-center text-gray-400">Loading…</td></tr>
            ) : pickups.length === 0 ? (
              <tr><td colSpan={7} className="py-12 text-center text-gray-400">No pickups found</td></tr>
            ) : (
              pickups.map(p => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900 max-w-[200px] truncate">{p.address}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.client?.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.psp?.name || <span className="text-gray-400">Unassigned</span>}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.localGovernment}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 capitalize">{p.wasteType}</td>
                  <td className="px-4 py-3">
                    <span className={`status-badge ${statusColor[p.status]}`}>{p.status.replace("_"," ")}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{format(new Date(p.createdAt), "dd MMM yy")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
