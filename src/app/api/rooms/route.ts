import { NextResponse } from "next/server";
// Access in-memory approved rooms if DB is down
let approvedMemoryRooms: any[] = [];
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mod = require("../properties/route");
  if (mod && mod.inMemoryApprovedRooms) approvedMemoryRooms = mod.inMemoryApprovedRooms;
} catch {}

// Sample data for when MongoDB is not available - Indian Hotels with INR pricing
const sampleRooms = [
  {
    _id: "1",
    name: "Taj Palace Mumbai",
    slug: "taj-palace-mumbai",
    location: "Mumbai",
    address: "Apollo Bunder, Colaba, Mumbai, Maharashtra 400001",
    description: "Luxurious heritage hotel with stunning Arabian Sea views",
    images: ["/room1.jpg"],
    amenities: ["WiFi", "Air Conditioning", "Mini Bar", "Room Service", "Spa"],
    pricePerNight: 15999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.8,
    reviewsCount: 127
  },
  {
    _id: "2",
    name: "Oberoi Udaipur",
    slug: "oberoi-udaipur",
    location: "Udaipur",
    address: "Haridas Ji Ki Magri, Udaipur, Rajasthan 313001",
    description: "Palace hotel on Lake Pichola with royal heritage",
    images: ["/room2.jpg"],
    amenities: ["WiFi", "Lake View", "Boat Ride", "Heritage Tour"],
    pricePerNight: 12999,
    capacity: 2,
    roomsAvailable: 2,
    rating: 4.9,
    reviewsCount: 89
  },
  {
    _id: "3",
    name: "ITC Maratha Mumbai",
    slug: "itc-maratha-mumbai",
    location: "Mumbai",
    address: "Sahar, Andheri East, Mumbai, Maharashtra 400099",
    description: "Business luxury hotel near Mumbai Airport",
    images: ["/room3.jpg"],
    amenities: ["WiFi", "Air Conditioning", "Airport Shuttle", "Business Center"],
    pricePerNight: 8999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.6,
    reviewsCount: 156
  },
  {
    _id: "4",
    name: "Leela Palace Bangalore",
    slug: "leela-palace-bangalore",
    location: "Bangalore",
    address: "23, HAL Old Airport Rd, Kodihalli, Bengaluru, Karnataka 560008",
    description: "Palace-style luxury hotel in Silicon Valley",
    images: ["/room4.jpg"],
    amenities: ["WiFi", "Air Conditioning", "Golf Course", "Spa"],
    pricePerNight: 11999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.7,
    reviewsCount: 98
  },
  {
    _id: "5",
    name: "Rambagh Palace Jaipur",
    slug: "rambagh-palace-jaipur",
    location: "Jaipur",
    address: "Bhawani Singh Rd, Rambagh, Jaipur, Rajasthan 302005",
    description: "Former royal residence turned luxury hotel",
    images: ["/room5.jpg"],
    amenities: ["WiFi", "Palace Tour", "Cultural Shows", "Fine Dining"],
    pricePerNight: 13999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.8,
    reviewsCount: 112
  },
  {
    _id: "6",
    name: "Park Hyatt Chennai",
    slug: "park-hyatt-chennai",
    location: "Chennai",
    address: "39, Velachery Rd, Guindy, Chennai, Tamil Nadu 600032",
    description: "Modern luxury hotel in Chennai's business district",
    images: ["/room6.jpg"],
    amenities: ["WiFi", "Air Conditioning", "Pool", "Fitness Center"],
    pricePerNight: 9999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.5,
    reviewsCount: 87
  },
  {
    _id: "7",
    name: "JW Marriott Delhi",
    slug: "jw-marriott-delhi",
    location: "Delhi",
    address: "Aerocity, New Delhi, Delhi 110037",
    description: "Luxury hotel in Delhi's Aerocity district",
    images: ["/room7.jpg"],
    amenities: ["WiFi", "Air Conditioning", "Airport Shuttle", "Spa"],
    pricePerNight: 12999,
    capacity: 2,
    roomsAvailable: 2,
    rating: 4.7,
    reviewsCount: 134
  },
  {
    _id: "8",
    name: "Grand Hyatt Goa",
    slug: "grand-hyatt-goa",
    location: "Goa",
    address: "Bambolim, Goa 403206",
    description: "Beachfront luxury resort in Goa",
    images: ["/room8.jpg"],
    amenities: ["WiFi", "Beach Access", "Pool", "Spa", "Water Sports"],
    pricePerNight: 15999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.8,
    reviewsCount: 156
  },
  {
    _id: "9",
    name: "The Leela Mumbai",
    slug: "leela-mumbai",
    location: "Mumbai",
    address: "Sahar, Andheri East, Mumbai, Maharashtra 400099",
    description: "Luxury hotel near Mumbai Airport",
    images: ["/room9.jpg"],
    amenities: ["WiFi", "Air Conditioning", "Airport Shuttle", "Business Center"],
    pricePerNight: 10999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.6,
    reviewsCount: 98
  },
  {
    _id: "10",
    name: "Taj Falaknuma Palace",
    slug: "taj-falaknuma-palace",
    location: "Hyderabad",
    address: "Engineer Bowli, Falaknuma, Hyderabad, Telangana 500053",
    description: "Historic palace hotel with royal heritage",
    images: ["/room10.jpg"],
    amenities: ["WiFi", "Palace Tour", "Cultural Shows", "Fine Dining"],
    pricePerNight: 18999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.9,
    reviewsCount: 167
  },
  {
    _id: "11",
    name: "The Oberoi Gurgaon",
    slug: "oberoi-gurgaon",
    location: "Gurgaon",
    address: "DLF Golf Course Rd, Gurgaon, Haryana 122002",
    description: "Modern luxury hotel in Gurgaon's business district",
    images: ["/room11.jpg"],
    amenities: ["WiFi", "Air Conditioning", "Golf Course", "Business Center"],
    pricePerNight: 11999,
    capacity: 2,
    roomsAvailable: 2,
    rating: 4.7,
    reviewsCount: 112
  },
  {
    _id: "12",
    name: "Four Seasons Mumbai",
    slug: "four-seasons-mumbai",
    location: "Mumbai",
    address: "114, Dr E Moses Rd, Worli, Mumbai, Maharashtra 400018",
    description: "Luxury hotel with Arabian Sea views",
    images: ["/room12.jpg"],
    amenities: ["WiFi", "Sea View", "Spa", "Fine Dining"],
    pricePerNight: 17999,
    capacity: 2,
    roomsAvailable: 1,
    rating: 4.8,
    reviewsCount: 145
  }
];

export async function GET(request: Request) {
  try {
    // Try to connect to MongoDB first
    try {
      const { connectDB } = await import("@/lib/db");
      const Room = (await import("@/models/room")).default;
      
      await connectDB();
      const url = new URL(request.url);
      const location = url.searchParams.get("location") || url.searchParams.get("destination") || undefined;
      const slug = url.searchParams.get("slug");
      const page = Number(url.searchParams.get("page") || 1);
      const limit = Number(url.searchParams.get("limit") || 12);

      const filter: any = {};
      if (location) filter.location = { $regex: location, $options: "i" };
      if (slug) filter.slug = slug;

      let rooms = await Room.find(filter)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
      
      // Sanitize images to avoid 404s for missing local files
      try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const publicDir = path.join(process.cwd(), 'public');
        const ensureLocalImage = async (img: any) => {
          if (!img || typeof img !== 'string') return '/placeholder-room.svg';
          if (img.startsWith('http')) return img; // remote ok
          const clean = img.startsWith('/') ? img : `/${img}`;
          const rel = clean.replace(/^\//, '');
          try {
            await fs.access(path.join(publicDir, rel));
            return `/${rel}`; // exists
          } catch {
            return '/placeholder-room.svg';
          }
        };
        const pool = Array.from({ length: 26 }, (_, i) => `room${i + 1}.jpg`);
        const sanitized: any[] = [];
        for (let idx = 0; idx < rooms.length; idx++) {
          const r = rooms[idx] as any;
          const imgs = Array.isArray(r.images) ? r.images : [];
          let fixed: string[] = [];
          for (const i of imgs) {
            fixed.push(await ensureLocalImage(i));
          }
          const allPlaceholders = fixed.length > 0 && fixed.every((f) => f === '/placeholder-room.svg');
          if (!fixed.length || allPlaceholders) {
            // Assign unique room image based on index to avoid repetition
            const candidate = pool[idx % pool.length];
            fixed = [await ensureLocalImage(candidate)];
          }
          // Ensure first image is valid (non-placeholder)
          const firstValidIdx = fixed.findIndex((f) => f !== '/placeholder-room.svg');
          if (firstValidIdx > 0) {
            const firstValid = fixed[firstValidIdx];
            fixed.splice(firstValidIdx, 1);
            fixed.unshift(firstValid);
          }
          sanitized.push({ ...r, images: fixed });
        }
        rooms = sanitized as any;
      } catch {
        // ignore sanitation failures; frontend has onError fallback
      }

      return NextResponse.json(rooms || []);
    } catch (dbError) {
      console.log('MongoDB not available, using sample data');
      // Return sanitized sample data mapped onto local room images
      try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const publicDir = path.join(process.cwd(), 'public');
        const exists = async (p: string) => {
          try { await fs.access(path.join(publicDir, p)); return true; } catch { return false; }
        };
        const pool = Array.from({ length: 26 }, (_, i) => `room${i + 1}.jpg`);
        let rooms = await Promise.all(sampleRooms.map(async (r, idx) => {
          const candidate = pool[idx % pool.length];
          const ok = await exists(candidate);
          const img = ok ? `/${candidate}` : '/placeholder-room.svg';
          return { ...r, images: [img] };
        }));
        if (approvedMemoryRooms && approvedMemoryRooms.length) {
          rooms = rooms.concat(approvedMemoryRooms);
        }
        return NextResponse.json(rooms || []);
      } catch {
        return NextResponse.json(sampleRooms || []);
      }
    }
  } catch (error) {
    console.error('Error fetching rooms:', error);
    // Return sample data as fallback
    return NextResponse.json(sampleRooms || []);
  }
}

export async function POST(request: Request) {
  try {
    const { connectDB } = await import("@/lib/db");
    const Room = (await import("@/models/room")).default;
    
    await connectDB();
    const body = await request.json();
    const room = await Room.create(body);
    return NextResponse.json(room);
  } catch (error) {
    console.error('Error creating room:', error);
    return NextResponse.json({ error: "Database not available" }, { status: 503 });
  }
}
