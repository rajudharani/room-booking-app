"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Submission {
  _id: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  city: string;
  propertyName: string;
  address: string;
  rooms: number;
  basePrice: number;
  amenities?: string[];
  createdAt?: string;
}

export default function PropertySubmissionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [rows, setRows] = useState<Submission[]>([]);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || (session.user as any)?.role !== 'admin') {
      router.push('/auth/signin');
      return;
    }
    (async () => {
      try {
        const res = await fetch('/api/properties', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load submissions');
        const data = await res.json();
        setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        setError('Unable to load submissions.');
      } finally {
        setLoading(false);
      }
    })();
  }, [session, status, router]);

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 pt-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Property Submissions</h1>
          <p className="text-gray-400">New properties submitted via the List your property form.</p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 px-4 py-3">{error}</div>
        )}

        <div className="neon-card rounded-2xl overflow-hidden border-2 border-green-500/30">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-green-500/20 to-cyan-500/20 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Owner</th>
                  <th className="px-4 py-3 text-left">Contact</th>
                  <th className="px-4 py-3 text-left">Property</th>
                  <th className="px-4 py-3 text-left">City</th>
                  <th className="px-4 py-3 text-left">Rooms</th>
                  <th className="px-4 py-3 text-left">Base Price</th>
                  <th className="px-4 py-3 text-left">Amenities</th>
                  <th className="px-4 py-3 text-left">Submitted</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-gray-200">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-6 text-center text-gray-400">No submissions yet</td>
                  </tr>
                ) : rows.map((r) => (
                  <tr key={r._id} className="hover:bg-white/5">
                    <td className="px-4 py-3">{r.ownerName}</td>
                    <td className="px-4 py-3">{r.ownerEmail}<br />{r.ownerPhone}</td>
                    <td className="px-4 py-3">{r.propertyName}<br /><span className="text-xs text-gray-400">{r.address}</span></td>
                    <td className="px-4 py-3">{r.city}</td>
                    <td className="px-4 py-3">{r.rooms}</td>
                    <td className="px-4 py-3">₹{r.basePrice}</td>
                    <td className="px-4 py-3">{(r.amenities || []).join(', ')}</td>
                    <td className="px-4 py-3">{r.createdAt ? new Date(r.createdAt).toLocaleString() : '-'}</td>
                    <td className="px-4 py-3 space-x-2">
                      <button
                        disabled={!!submittingId}
                        onClick={async () => {
                          try {
                            setSubmittingId(r._id);
                            const res = await fetch(`/api/properties?id=${r._id}&action=approve`, { method: 'PATCH' });
                            if (!res.ok) throw new Error('Approve failed');
                            setRows(prev => prev.filter(x => x._id !== r._id));
                          } catch (e) {
                            alert('Failed to approve.');
                          } finally {
                            setSubmittingId(null);
                          }
                        }}
                        className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-60"
                      >
                        {submittingId === r._id ? 'Approving...' : 'Approve'}
                      </button>
                      <button
                        disabled={!!submittingId}
                        onClick={async () => {
                          if (!confirm('Reject this submission?')) return;
                          try {
                            setSubmittingId(r._id);
                            const res = await fetch(`/api/properties?id=${r._id}`, { method: 'DELETE' });
                            if (!res.ok) throw new Error('Reject failed');
                            setRows(prev => prev.filter(x => x._id !== r._id));
                          } catch (e) {
                            alert('Failed to reject.');
                          } finally {
                            setSubmittingId(null);
                          }
                        }}
                        className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-semibold disabled:opacity-60"
                      >
                        {submittingId === r._id ? 'Rejecting...' : 'Reject'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}


