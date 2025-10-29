import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession();
    
    if (!session || typeof session !== 'object' || !('user' in session) || !(session as any).user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Try to connect to MongoDB first
    try {
      const { connectDB } = await import("@/lib/db");
      const Booking = (await import("@/models/booking")).default;
      
      await connectDB();
      const bookings = await Booking.find({ user: (session as any).user.id })
        .populate('room')
        .sort({ createdAt: -1 });
      
      return NextResponse.json(bookings);
    } catch (dbError) {
      console.log('MongoDB not available, returning empty bookings');
      // Return empty array if MongoDB is not available
      return NextResponse.json([]);
    }
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
