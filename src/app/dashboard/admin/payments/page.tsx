"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { LOCAL_GOVERNMENTS } from "@/lib/utils";
import { DollarSign } from "lucide-react";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lga, setLga] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (lga) params.set("lga", lga);
    fetch(`/api/payments?${params}`).then(r => r.json()).then(d => {
      setPayments(d.payments || []);
      setLoading(false);
    });
  }, [lga]);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Payments</h1>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="card px-4 py-3 flex items-center gap-3">
          <DollarSign className="w-5 h-5 text-green-600" />
          <div>
            <p className="text-xl font-bold text-gray-900">₦{total.toLocaleString()}</p>
            <p className="text-xs text-gray-500">Total revenue · {payments.length} payments</p>
          </div>
        </div>
        <select className="input-field text-sm py-1.5 w-48" value={lga} onChange={e => setLga(e.target.value)}>
          <option value="">All LGAs</option>
          {LOCAL_GOVERNMENTS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {["Receipt No", "Client", "PSP", "Amount", "LGA", "Date", ""].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={7} className="py-12 text-center text-gray-400">Loading…</td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan={7} className="py-12 text-center text-gray-400">No payments yet</td></tr>
            ) : (
              payments.map(p => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-mono text-gray-700">{p.receiptNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.client?.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.psp?.name}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-green-700">₦{p.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.localGovernment}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.paidAt ? format(new Date(p.paidAt), "dd MMM yyyy") : "—"}</td>
                  <td className="px-4 py-3">
                    <a href={`/api/payments/${p._id}/receipt`} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-primary-600 hover:underline">Receipt</a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
