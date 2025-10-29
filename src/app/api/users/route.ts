import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession();
    
    // Check if user is authenticated and is admin
    if (!session || typeof session !== 'object' || !('user' in session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = (session as any).user;
    
    // Only admins can view users list
    if (user.role !== 'admin') {
      return NextResponse.json({ error: "Forbidden - Admin access required" }, { status: 403 });
    }

    // Try to connect to MongoDB
    try {
      const { connectDB } = await import("@/lib/db");
      const User = (await import("@/models/user")).default;
      
      await connectDB();
      
      // Fetch all users (excluding password hash)
      const users = await User.find({}, { passwordHash: 0 })
        .sort({ createdAt: -1 })
        .lean();
      
      return NextResponse.json({
        success: true,
        count: users.length,
        users: users
      });
    } catch (dbError) {
      console.log('MongoDB not available:', dbError);
      return NextResponse.json({ 
        error: "Database connection failed",
        message: "Unable to connect to MongoDB. Please check your connection."
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


