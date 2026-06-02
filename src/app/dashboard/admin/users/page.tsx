"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { LOCAL_GOVERNMENTS } from "@/lib/utils";
import { UserCheck, UserX } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("");
  const [lga, setLga] = useState("");

  async function loadUsers() {
    const params = new URLSearchParams();
    if (role) params.set("role", role);
    if (lga) params.set("lga", lga);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  }

  useEffect(() => { loadUsers(); }, [role, lga]);

  async function toggleActive(userId: string, current: boolean) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isActive: !current }),
    });
    loadUsers();
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">User Management</h1>

      <div className="flex gap-2 mb-4 flex-wrap">
        <select className="input-field text-sm py-1.5 w-36" value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="client">Clients</option>
          <option value="psp">PSP Agents</option>
        </select>
        <select className="input-field text-sm py-1.5 w-48" value={lga} onChange={e => setLga(e.target.value)}>
          <option value="">All LGAs</option>
          {LOCAL_GOVERNMENTS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Name</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Role</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">LGA</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Phone</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Joined</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={7} className="py-12 text-center text-gray-400">Loading…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="py-12 text-center text-gray-400">No users found</td></tr>
            ) : (
              users.map(user => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`status-badge capitalize ${
                      user.role === "psp" ? "bg-blue-100 text-blue-700" :
                      user.role === "admin" ? "bg-purple-100 text-purple-700" :
                      "bg-gray-100 text-gray-700"
                    }`}>{user.role}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{user.localGovernment}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{user.phone || "—"}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{format(new Date(user.createdAt), "dd MMM yy")}</td>
                  <td className="px-4 py-3">
                    <span className={`status-badge ${user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {user.role !== "admin" && (
                      <button
                        onClick={() => toggleActive(user._id, user.isActive)}
                        className={`flex items-center gap-1 text-xs font-medium ${
                          user.isActive ? "text-red-600 hover:text-red-700" : "text-green-600 hover:text-green-700"
                        }`}
                      >
                        {user.isActive ? <><UserX className="w-3.5 h-3.5" /> Deactivate</> : <><UserCheck className="w-3.5 h-3.5" /> Activate</>}
                      </button>
                    )}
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
