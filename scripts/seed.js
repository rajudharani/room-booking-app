require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define schemas
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  passwordHash: String,
  role: { type: String, enum: ["user","admin"], default: "user" },
}, { timestamps: true });

const RoomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  address: String,
  description: String,
  images: [String],
  amenities: [String],
  pricePerNight: { type: Number, required: true },
  capacity: { type: Number, default: 2 },
  roomsAvailable: { type: Number, default: 1 },
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Room = mongoose.models.Room || mongoose.model("Room", RoomSchema);

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/room-booking-app';
    console.log('Connecting to MongoDB...');
    console.log('URI:', mongoUri.replace(/\/\/.*@/, '//***:***@')); // Hide credentials in log
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB successfully!');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.findOneAndUpdate(
      { email: 'admin@example.com' },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        passwordHash: adminPassword,
        role: 'admin'
      },
      { upsert: true, new: true }
    );
    console.log('Admin user created:', admin.email);

    // Create regular user
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await User.findOneAndUpdate(
      { email: 'user@example.com' },
      {
        name: 'Regular User',
        email: 'user@example.com',
        passwordHash: userPassword,
        role: 'user'
      },
      { upsert: true, new: true }
    );
    console.log('Regular user created:', user.email);

    // Create sample rooms with online images from Unsplash
    const sampleRooms = [
      {
        name: 'Luxury Suite',
        slug: 'luxury-suite',
        location: 'New York',
        address: '123 Broadway, New York, NY 10001',
        description: 'A beautiful luxury suite with amazing city views. Features a spacious living area, modern amenities, and breathtaking skyline views.',
        images: [
          '/FSPM-room-interior-5itorange-wood-kingsize--beds.jpg',
          '/best-triple-bed-room-in.jpg',
          '/bell-tower-hotel-room.jpg'
        ],
        amenities: ['WiFi', 'Air Conditioning', 'Mini Bar', 'Room Service', 'City View', 'Balcony'],
        pricePerNight: 299,
        capacity: 2,
        roomsAvailable: 1,
        rating: 4.8,
        reviewsCount: 127
      },
      {
        name: 'Cozy Studio',
        slug: 'cozy-studio',
        location: 'San Francisco',
        address: '456 Market St, San Francisco, CA 94102',
        description: 'A cozy studio apartment perfect for solo travelers. Modern design with kitchenette and downtown location.',
        images: [
          '/09-05-2021-10-05Ramada-by-Wyndham-Darjeeling07-min.jpg',
          '/1060746_15101217580036798723.jpg',
          '/room.jpg'
        ],
        amenities: ['WiFi', 'Kitchen', 'Laundry', 'Workspace', 'Street View'],
        pricePerNight: 149,
        capacity: 1,
        roomsAvailable: 2,
        rating: 4.5,
        reviewsCount: 89
      },
      {
        name: 'Family Room',
        slug: 'family-room',
        location: 'Los Angeles',
        address: '789 Sunset Blvd, Los Angeles, CA 90028',
        description: 'Spacious family room with multiple beds. Perfect for families with children. Features large living area and full kitchen.',
        images: [
          '/248709699.jpg',
          '/333384568.jpg',
          '/392068697.jpg'
        ],
        amenities: ['WiFi', 'Air Conditioning', 'Kitchen', 'Parking', 'Garden View', 'Pet Friendly'],
        pricePerNight: 199,
        capacity: 4,
        roomsAvailable: 1,
        rating: 4.6,
        reviewsCount: 156
      },
      {
        name: 'Ocean View Penthouse',
        slug: 'ocean-view-penthouse',
        location: 'Miami',
        address: '100 Ocean Drive, Miami Beach, FL 33139',
        description: 'Stunning penthouse with panoramic ocean views. Luxurious amenities and rooftop access.',
        images: [
          '/588449444.jpg',
          '/608922822.jpg',
          '/736862321.webp'
        ],
        amenities: ['WiFi', 'Ocean View', 'Pool', 'Rooftop', 'Concierge', 'Spa Access'],
        pricePerNight: 599,
        capacity: 4,
        roomsAvailable: 1,
        rating: 4.9,
        reviewsCount: 203
      },
      {
        name: 'Modern Loft',
        slug: 'modern-loft',
        location: 'Chicago',
        address: '234 Michigan Ave, Chicago, IL 60601',
        description: 'Contemporary loft in the heart of downtown. High ceilings, exposed brick, and modern finishes.',
        images: [
          '/images.jpeg',
          '/images (1).jpeg',
          '/images (2).jpeg'
        ],
        amenities: ['WiFi', 'High Ceilings', 'Exposed Brick', 'Industrial Design', 'Downtown Location'],
        pricePerNight: 249,
        capacity: 2,
        roomsAvailable: 2,
        rating: 4.7,
        reviewsCount: 142
      }
    ];

    for (const roomData of sampleRooms) {
      const room = await Room.findOneAndUpdate(
        { slug: roomData.slug },
        roomData,
        { upsert: true, new: true }
      );
      console.log('Room created:', room.name);
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
