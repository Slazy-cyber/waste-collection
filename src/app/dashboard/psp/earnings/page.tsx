"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { DollarSign, Receipt } from "lucide-react";

export default function PSPEarningsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/payments").then(r => r.json()).then(d => {
      setPayments(d.payments || []);
      setLoading(false);
    });
  }, []);

  const total = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Earnings</h1>

      <div className="card p-5 flex items-center gap-4 mb-6">
        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
          <DollarSign className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <p className="text-3xl font-bold text-gray-900">₦{total.toLocaleString()}</p>
          <p className="text-sm text-gray-500">Total earnings ({payments.length} trips)</p>
        </div>
      </div>

      <div className="card">
        <div className="px-5 py-3 border-b border-gray-100 text-sm font-medium text-gray-700">
          Payment History
        </div>
        {loading ? (
          <div className="py-12 text-center text-gray-400">Loading…</div>
        ) : payments.length === 0 ? (
          <div className="py-12 text-center">
            <Receipt className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">No earnings yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {payments.map(p => (
              <div key={p._id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.receiptNumber}</p>
                  <p className="text-xs text-gray-500">{p.client?.name} · {p.pickup?.address}</p>
                  <p className="text-xs text-gray-400">{p.paidAt ? format(new Date(p.paidAt), "dd MMM yyyy") : "—"}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-green-600">+₦{p.amount.toLocaleString()}</p>
                  <a
                    href={`/api/payments/${p._id}/receipt`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary-600 hover:underline"
                  >
                    Receipt
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
