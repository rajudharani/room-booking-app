"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="absolute w-full top-0 z-50 bg-transparent">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400 hover:from-green-300 hover:to-cyan-300 transition-all duration-300">
              VD Rooms
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-white hover:text-green-400 transition-all duration-300 relative group">
                Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-400 group-hover:w-full transition-all duration-300"></span>
              </Link>
              <Link href="/rooms" className="text-white hover:text-green-400 transition-all duration-300 relative group">
                Hotels
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-400 group-hover:w-full transition-all duration-300"></span>
              </Link>
              <Link href="/bookings" className="text-white hover:text-green-400 transition-all duration-300 relative group">
                My Bookings
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-400 group-hover:w-full transition-all duration-300"></span>
              </Link>
              
              {session && session.user?.role === 'admin' && (
                <Link href="/admin" className="text-white hover:text-green-400 transition-all duration-300 relative group">
                  Admin
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-400 group-hover:w-full transition-all duration-300"></span>
                </Link>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link 
              href="/list-your-property"
              className="hidden md:inline-block bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300"
            >
              List your property
            </Link>
            {status === "loading" ? (
              <span className="text-gray-400 text-sm">Loading...</span>
            ) : session ? (
              <>
                <div className="hidden md:flex items-center space-x-2 text-gray-300 text-sm">
                  <span>Welcome, {session.user?.name}</span>
                </div>
                <button
                  onClick={() => signOut()}
                  className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link 
                href="/auth/signin" 
                className="relative overflow-hidden bg-gradient-to-r from-green-500 to-cyan-500 text-white px-8 py-3 rounded-lg font-bold hover:from-green-400 hover:to-cyan-400 transition-all duration-300 shadow-lg shadow-green-500/50 hover:shadow-xl hover:shadow-green-500/70 hover:scale-105"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
