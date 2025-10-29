import { Suspense } from "react";
import { getServerSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

async function getMyBookings() {
  try {
    // Use a relative URL so cookies/session are included across environments
    const res = await fetch(`/api/bookings/my`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch bookings');
    return res.json();
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return [];
  }
}

export default async function BookingsPage() {
  const session = await getServerSession();
  
  if (!session) {
    redirect('/auth/signin');
  }

  const bookings = await getMyBookings();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Bookings</h1>
      
      <Suspense fallback={<div>Loading bookings...</div>}>
        <div className="space-y-6">
          {bookings.map((booking: any) => (
            <div key={booking._id} className="border rounded-lg p-6 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold">{booking.room?.name}</h3>
                  <p className="text-gray-600">{booking.room?.location}</p>
                  <div className="mt-2">
                    <p className="text-sm">
                      <span className="font-medium">Check-in:</span> {new Date(booking.startDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium">Check-out:</span> {new Date(booking.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">${booking.totalAmount}</p>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Suspense>
      
      {bookings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">You haven&apos;t made any bookings yet.</p>
        </div>
      )}
    </div>
  );
}
