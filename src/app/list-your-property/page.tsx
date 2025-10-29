"use client";

import { useEffect, useState } from "react";

export default function ListYourPropertyPage() {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setError(null);
    const form = e.currentTarget as HTMLFormElement;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to submit');
      setSuccess('Thank you! We will contact you shortly.');
      form.reset();
    } catch (err) {
      setError('Submission failed. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 pt-28 pb-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-extrabold text-white mb-2">List your property</h1>
        <p className="text-gray-300 mb-8">Start earning in minutes. Fill the details below, and our team will reach out.</p>

        {success && (
          <div className="mb-6 rounded-lg border border-green-500/40 bg-green-500/10 text-green-300 px-4 py-3">{success}</div>
        )}
        {error && (
          <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 px-4 py-3">{error}</div>
        )}

        <form onSubmit={onSubmit} className="neon-card rounded-2xl p-6 border border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">Your name</label>
              <input name="ownerName" required className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Email</label>
              <input name="ownerEmail" type="email" required className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Phone</label>
              <input name="ownerPhone" required className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">City</label>
              <input name="city" required className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-300 mb-1">Property name</label>
              <input name="propertyName" required className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-300 mb-1">Address</label>
              <input name="address" required className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Rooms count</label>
              <input name="rooms" type="number" min={1} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">Base price per night (₹)</label>
              <input name="basePrice" type="number" min={0} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-300 mb-1">Amenities</label>
              <input name="amenities" placeholder="WiFi, AC, Parking" className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white" />
            </div>
          </div>
          <button disabled={submitting} className="mt-6 w-full bg-gradient-to-r from-green-500 to-cyan-500 text-white rounded-xl font-bold py-3 hover:from-green-400 hover:to-cyan-400 transition">
            {submitting ? 'Submitting...' : 'Submit property'}
          </button>
        </form>
      </div>
    </div>
  );
}


