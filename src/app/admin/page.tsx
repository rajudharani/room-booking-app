"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [userCount, setUserCount] = useState(0);
  const [roomCount, setRoomCount] = useState(0);
  const [bookingCount, setBookingCount] = useState(0);

  useEffect(() => {
    if (status === "loading") return;
    
    if (!session || (session.user as any)?.role !== 'admin') {
      router.push('/auth/signin');
      return;
    }

    // Fetch counts
    fetch('/api/users').then(r => r.json()).then(d => {
      setUserCount(d.count || 0);
    }).catch(() => {});
    
    fetch('/api/rooms').then(r => r.json()).then(d => {
      setRoomCount(d.length || 0);
    }).catch(() => {});
    
    fetch('/api/bookings').then(r => r.json()).then(d => {
      setBookingCount(d.length || 0);
    }).catch(() => {});
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!session || !session.user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Redirecting...</div>
      </div>
    );
  }

  const user = session.user as any;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 pt-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-400 text-lg">
            Welcome back, <span className="text-green-400 font-semibold">{user.name}</span>
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="neon-card rounded-2xl p-6 border-2 border-green-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Users</p>
                <p className="text-3xl font-bold text-green-400">
                  {userCount}
                </p>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>

          <div className="neon-card rounded-2xl p-6 border-2 border-blue-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Rooms</p>
                <p className="text-3xl font-bold text-blue-400">
                  {roomCount}
                </p>
              </div>
              <div className="text-4xl">🏨</div>
            </div>
          </div>

          <div className="neon-card rounded-2xl p-6 border-2 border-purple-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Bookings</p>
                <p className="text-3xl font-bold text-purple-400">
                  {bookingCount}
                </p>
              </div>
              <div className="text-4xl">📅</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/admin/users" className="group">
            <div className="neon-card rounded-2xl p-6 border-2 border-transparent hover:border-green-500/50 transition-all duration-300 hover-lift">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-green-400 transition-colors">
                Manage Users
              </h3>
              <p className="text-gray-400">View and manage all user accounts</p>
              <div className="mt-4 text-green-400 text-sm font-semibold">
                View all → 
              </div>
            </div>
          </Link>
          
          <Link href="/admin/rooms" className="group">
            <div className="neon-card rounded-2xl p-6 border-2 border-transparent hover:border-blue-500/50 transition-all duration-300 hover-lift">
              <div className="text-4xl mb-4">🏨</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                Manage Rooms
              </h3>
              <p className="text-gray-400">Add, edit, and manage room listings</p>
              <div className="mt-4 text-blue-400 text-sm font-semibold">
                Manage → 
              </div>
            </div>
          </Link>
          
          <Link href="/admin/bookings" className="group">
            <div className="neon-card rounded-2xl p-6 border-2 border-transparent hover:border-purple-500/50 transition-all duration-300 hover-lift">
              <div className="text-4xl mb-4">📅</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                View Bookings
              </h3>
              <p className="text-gray-400">View and manage all bookings</p>
              <div className="mt-4 text-purple-400 text-sm font-semibold">
                View all → 
              </div>
            </div>
          </Link>

          <Link href="/admin/properties" className="group">
            <div className="neon-card rounded-2xl p-6 border-2 border-transparent hover:border-amber-500/50 transition-all duration-300 hover-lift">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-amber-400 transition-colors">
                Property Submissions
              </h3>
              <p className="text-gray-400">Review new owner submissions</p>
              <div className="mt-4 text-amber-400 text-sm font-semibold">
                Review →
              </div>
            </div>
          </Link>

          <Link href="/list-your-property" className="group">
            <div className="neon-card rounded-2xl p-6 border-2 border-transparent hover:border-emerald-500/50 transition-all duration-300 hover-lift">
              <div className="text-4xl mb-4">🏠</div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                List a Property
              </h3>
              <p className="text-gray-400">Onboard a new property and start receiving bookings</p>
              <div className="mt-4 text-emerald-400 text-sm font-semibold">
                Start →
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="mt-8 neon-card rounded-2xl p-6 border-2 border-green-500/30">
          <h2 className="text-2xl font-bold text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-gray-400">
              <span className="text-green-400">✓</span>
              <span>Admin logged in</span>
              <span className="ml-auto text-sm">Just now</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
