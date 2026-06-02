"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Receipt } from "lucide-react";

export default function ClientPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/payments").then(r => r.json()).then(d => {
      setPayments(d.payments || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Payment History</h1>

      <div className="card">
        {loading ? (
          <div className="py-16 text-center text-gray-400">Loading…</div>
        ) : payments.length === 0 ? (
          <div className="py-16 text-center">
            <Receipt className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No payments yet</p>
          </div>
        ) : (
          <>
            <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 grid grid-cols-5 gap-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
              <span className="col-span-2">Receipt</span>
              <span>Amount</span>
              <span>Date</span>
              <span className="text-right">Action</span>
            </div>
            {payments.map(p => (
              <div key={p._id} className="px-5 py-4 grid grid-cols-5 gap-2 items-center border-b border-gray-50 hover:bg-gray-50 last:border-0">
                <div className="col-span-2">
                  <p className="text-sm font-medium text-gray-900">{p.receiptNumber}</p>
                  <p className="text-xs text-gray-500 truncate">{p.pickup?.address}</p>
                </div>
                <p className="text-sm font-semibold text-gray-900">₦{p.amount.toLocaleString()}</p>
                <p className="text-xs text-gray-500">{p.paidAt ? format(new Date(p.paidAt), "dd MMM yyyy") : "—"}</p>
                <div className="text-right">
                  <a
                    href={`/api/payments/${p._id}/receipt`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary-600 hover:underline font-medium"
                  >
                    View Receipt
                  </a>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
