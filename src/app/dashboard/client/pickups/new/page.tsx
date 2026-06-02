"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { WASTE_TYPES } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewPickupPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [form, setForm] = useState({
    address: session?.user ? "" : "",
    wasteType: "general",
    scheduledDate: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/pickups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error);
      return;
    }

    router.push("/dashboard/client/pickups");
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <Link href="/dashboard/client/pickups" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to pickups
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">Request a Pickup</h1>
      <p className="text-gray-500 text-sm mb-6">
        PSP agents in <strong>{session?.user?.localGovernment}</strong> will be notified.
      </p>

      <div className="card p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Address *</label>
            <input
              name="address"
              className="input-field"
              value={form.address}
              onChange={handleChange}
              required
              placeholder="Enter the address for pickup"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Waste Type *</label>
            <select name="wasteType" className="input-field" value={form.wasteType} onChange={handleChange}>
              {WASTE_TYPES.map(wt => (
                <option key={wt.value} value={wt.value}>{wt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Preferred Date & Time <span className="text-gray-400">(optional)</span>
            </label>
            <input
              name="scheduledDate"
              type="datetime-local"
              className="input-field"
              value={form.scheduledDate}
              onChange={handleChange}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Notes <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              name="notes"
              className="input-field resize-none"
              rows={3}
              value={form.notes}
              onChange={handleChange}
              placeholder="E.g. large bags, gate code, etc."
            />
          </div>

          <div className="bg-primary-50 rounded-lg p-3 text-sm text-primary-700">
            💡 Payment of <strong>₦1,500</strong> is due after successful pickup completion.
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/dashboard/client/pickups" className="btn-secondary flex-1 text-center">
              Cancel
            </Link>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? "Submitting…" : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
