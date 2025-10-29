import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";

// In-memory fallback store when DB is not available (dev only)
const inMemorySubmissions: any[] = [];
const inMemoryApprovedRooms: any[] = [];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Try DB first
    try {
      const { connectDB } = await import("@/lib/db");
      const Property = (await import("@/models/property")).default;
      await connectDB();
      const doc = await Property.create({
        ownerName: body.ownerName,
        ownerEmail: body.ownerEmail,
        ownerPhone: body.ownerPhone,
        city: body.city,
        propertyName: body.propertyName,
        address: body.address,
        rooms: Number(body.rooms) || 0,
        basePrice: Number(body.basePrice) || 0,
        amenities: typeof body.amenities === 'string' ? body.amenities.split(',').map((s:string)=>s.trim()).filter(Boolean) : [],
      });
      return NextResponse.json({ success: true, id: doc._id });
    } catch (e) {
      // Fallback: accept submission without DB
      console.log('Property submission (no DB):', body);
      const id = `mem-${Date.now()}`;
      inMemorySubmissions.push({
        _id: id,
        ...body,
        rooms: Number(body.rooms) || 0,
        basePrice: Number(body.basePrice) || 0,
        amenities: typeof body.amenities === 'string' ? body.amenities.split(',').map((s:string)=>s.trim()).filter(Boolean) : [],
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({ success: true, id });
    }
  } catch (error) {
    console.error('Property submit error:', error);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session || (session as any).user?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    try {
      const { connectDB } = await import("@/lib/db");
      const Property = (await import("@/models/property")).default;
      await connectDB();
      const rows = await Property.find({}).sort({ createdAt: -1 }).lean();
      return NextResponse.json(rows);
    } catch (e) {
      // Return in-memory fallback
      return NextResponse.json(inMemorySubmissions.sort((a,b) => (a.createdAt < b.createdAt ? 1 : -1)));
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession();
    if (!session || (session as any).user?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') || '';
    const action = searchParams.get('action');
    if (!id || action !== 'approve') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    // Try DB first: move submission to Room
    try {
      const { connectDB } = await import("@/lib/db");
      const Property = (await import("@/models/property")).default;
      const Room = (await import("@/models/room")).default;
      await connectDB();
      const doc: any = await Property.findById(id);
      if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      const slug = (doc.propertyName || 'room').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
      const img = '/room1.jpg';
      const created = await Room.create({
        name: doc.propertyName,
        slug,
        location: doc.city,
        address: doc.address,
        images: [img],
        amenities: doc.amenities || [],
        pricePerNight: doc.basePrice || 0,
        rating: 4.5,
        reviewsCount: 0,
      });
      await Property.deleteOne({ _id: id });
      return NextResponse.json({ success: true, roomId: created._id });
    } catch (e) {
      // In-memory approve: add to approved rooms list
      const idx = inMemorySubmissions.findIndex(x => x._id === id);
      if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      const doc = inMemorySubmissions[idx];
      inMemorySubmissions.splice(idx, 1);
      const slug = (doc.propertyName || 'room').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
      const img = '/room2.jpg';
      inMemoryApprovedRooms.push({
        _id: `approved-${Date.now()}`,
        name: doc.propertyName,
        slug,
        location: doc.city,
        address: doc.address,
        images: [img],
        amenities: doc.amenities || [],
        pricePerNight: doc.basePrice || 0,
        rating: 4.5,
        reviewsCount: 0,
      });
      return NextResponse.json({ success: true, roomId: 'memory' });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession();
    if (!session || (session as any).user?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') || '';
    if (!id) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

    try {
      const { connectDB } = await import("@/lib/db");
      const Property = (await import("@/models/property")).default;
      await connectDB();
      await Property.deleteOne({ _id: id });
      return NextResponse.json({ success: true });
    } catch (e) {
      const idx = inMemorySubmissions.findIndex(x => x._id === id);
      if (idx !== -1) inMemorySubmissions.splice(idx, 1);
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}


