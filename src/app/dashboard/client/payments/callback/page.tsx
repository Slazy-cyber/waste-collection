"use client";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function PaystackCallbackPage() {
  const search = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const reference = search.get("reference");
    if (!reference) {
      setStatus("No reference provided");
      return;
    }

    (async () => {
      const res = await fetch(`/api/payments/verify?reference=${encodeURIComponent(reference)}`);
      const data = await res.json();
      if (res.ok) {
        setStatus("Payment verified successfully");
        setTimeout(() => router.push('/dashboard/client/pickups'), 2500);
      } else {
        setStatus(data.error || 'Payment verification failed');
        setTimeout(() => router.push('/dashboard/client/pickups'), 4000);
      }
    })();
  }, [search, router]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card p-6 max-w-xl w-full text-center">
        <h1 className="text-lg font-bold mb-2">Payment status</h1>
        <p className="text-sm text-gray-600">{status || 'Verifying payment...'}</p>
      </div>
    </div>
  );
}
