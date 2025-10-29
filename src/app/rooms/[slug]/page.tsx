"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface RoomType {
  _id: string;
  name: string;
  slug: string;
  location: string;
  description?: string;
  images?: string[];
  amenities?: string[];
  pricePerNight: number;
  capacity: number;
  rating: number;
  reviewsCount: number;
}

const renderStars = (rating: number) => {
  const fullStars = Math.floor(rating);
  const emptyStars = 5 - fullStars;
  
  return (
    <div className="flex items-center">
      {Array.from({ length: fullStars }).map((_, i) => (
        <span key={i} className="text-yellow-400 text-xl">★</span>
      ))}
      {Array.from({ length: emptyStars }).map((_, i) => (
        <span key={i} className="text-gray-300 text-xl">★</span>
      ))}
    </div>
  );
};

export default function RoomDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [room, setRoom] = useState<RoomType | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [bookLoading, setBookLoading] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [today, setToday] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    async function fetchRoom() {
      const { slug } = await params;
      try {
        const res = await fetch(`/api/rooms?slug=${slug}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setRoom(data.find((r: RoomType) => r.slug === slug) || null);
          }
        }
      } catch (error) {
        console.error('Error fetching room:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchRoom();
    // Compute today on client to avoid hydration mismatch
    setToday(new Date().toISOString().split('T')[0]);
    setMounted(true);
  }, [params]);

  const handleBookNow = async () => {
    if (!session) {
      router.push('/auth/signin');
      return;
    }

    if (!checkIn || !checkOut) {
      alert('Please select check-in and check-out dates');
      return;
    }

    setBookLoading(true);
    try {
      const res = await fetch('/api/payments/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: room?._id,
          roomName: room?.name,
          price: room?.pricePerNight,
          checkIn,
          checkOut
        })
      });

      if (res.ok) {
        const { url } = await res.json();
        if (url) {
          window.location.href = url;
        }
      } else {
        const error = await res.json();
        alert(error.error || 'Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setBookLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white text-2xl">Room not found</div>
      </div>
    );
  }

  // Prefer local room images from public/, then fallback to placeholder
  const defaultPool = Array.from({ length: 26 }, (_, i) => `/room${i + 1}.jpg`);
  const images = room.images && room.images.length > 0 
    ? room.images
    : ["/placeholder-room.svg", ...defaultPool.slice(0, 5)];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative">
      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="text-sm text-gray-400 mb-8 flex items-center gap-2">
            <Link href="/" className="hover:text-green-400 transition-colors duration-300">Home</Link>
            <span>/</span>
            <Link href="/rooms" className="hover:text-green-400 transition-colors duration-300">Hotels</Link>
            <span>/</span>
            <span className="text-white">{room.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Image Slideshow */}
            <div className="lg:col-span-2 space-y-6">
              {/* Main Image Slideshow */}
              <div className="relative neon-card rounded-2xl overflow-hidden border-2 border-green-500/30 h-[500px]">
                <img
                  src={(images[currentImageIndex]?.startsWith('/') || images[currentImageIndex]?.startsWith('http')) ? images[currentImageIndex] : `/${images[currentImageIndex]}`}
                  alt={`${room.name} - Image ${currentImageIndex + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder-room.svg";
                  }}
                />
                
                {/* Navigation Arrows */}
                {mounted && images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-300 hover:scale-110"
                      suppressHydrationWarning
                    >
                      <span className="text-2xl">←</span>
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 backdrop-blur-sm text-white p-3 rounded-full transition-all duration-300 hover:scale-110"
                      suppressHydrationWarning
                    >
                      <span className="text-2xl">→</span>
                    </button>

                    {/* Image Indicators */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            index === currentImageIndex
                              ? "bg-green-400 w-8 shadow-lg shadow-green-400/50"
                              : "bg-white/30 hover:bg-white/50"
                          }`}
                          suppressHydrationWarning
                        />
                      ))}
                    </div>
                  </>
                )}

                {/* Image Counter */}
                {images.length > 1 && (
                  <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-bold">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                )}
              </div>

              {/* Thumbnail Grid */}
              {mounted && images.length > 1 && images.length <= 5 && (
                <div className="grid grid-cols-4 gap-4">
                  {images.slice(0, 4).map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`relative h-32 rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                        currentImageIndex === index
                          ? "border-green-400 shadow-lg shadow-green-400/50 scale-105"
                          : "border-transparent hover:border-white/30"
                      }`}
                      suppressHydrationWarning
                    >
                      <img
                        src={img}
                        alt={`${room.name} thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/placeholder-room.svg";
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Description */}
              <div className="neon-card rounded-2xl p-8 border border-green-500/30">
                <h2 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
                  About this property
                </h2>
                <p className="text-gray-300 leading-relaxed mb-6 text-lg">
                  {room.description || 'Contemporary accommodation in the heart of downtown. High ceilings, modern finishes, and exceptional amenities.'}
                </p>
                
                <div className="border-t border-gray-700 pt-6">
                  <h3 className="text-2xl font-bold mb-6 text-white">Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {room.amenities?.map((amenity: string, index: number) => (
                      <div key={index} className="flex items-center bg-white/5 rounded-lg p-3 border border-white/10 hover:border-green-500/50 transition-colors duration-300">
                        <span className="text-green-400 mr-3 text-xl">✓</span>
                        <span className="text-gray-300">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Booking Card */}
            <div className="lg:col-span-1">
              <div className="neon-card rounded-2xl p-8 sticky top-24 border-2 border-green-500/30 shadow-2xl shadow-green-500/10">
                <div className="mb-6">
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
                      ₹{room.pricePerNight}
                    </span>
                    <span className="text-gray-400 text-lg">/night</span>
                  </div>

                  <div className="flex items-center gap-2 bg-white/5 rounded-lg p-3 border border-white/10">
                    {renderStars(room.rating)}
                    <span className="ml-2 font-bold text-white">{room.rating}</span>
                    <span className="ml-2 text-gray-400 text-sm">({room.reviewsCount} reviews)</span>
                  </div>
                </div>

                {/* Booking Form */}
                <div className="space-y-5 mb-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-300 mb-3">
                      Check-in
                    </label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      min={today || undefined}
                      suppressHydrationWarning
                      className="w-full px-4 py-3 bg-white/5 border-2 border-white/20 rounded-xl text-white focus:outline-none focus:border-green-400 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-300 mb-3">
                      Check-out
                    </label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn || today || undefined}
                      suppressHydrationWarning
                      className="w-full px-4 py-3 bg-white/5 border-2 border-white/20 rounded-xl text-white focus:outline-none focus:border-green-400 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-300 mb-3">
                      Guests
                    </label>
                    <select className="w-full px-4 py-3 bg-white/5 border-2 border-white/20 rounded-xl text-white focus:outline-none focus:border-green-400 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300">
                      <option className="bg-gray-800">1 Guest</option>
                      <option className="bg-gray-800">2 Guests</option>
                      <option className="bg-gray-800">3 Guests</option>
                      <option className="bg-gray-800">4 Guests</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleBookNow}
                  disabled={bookLoading || !checkIn || !checkOut}
                  className="w-full relative overflow-hidden bg-gradient-to-r from-green-500 via-cyan-500 to-green-500 text-white py-4 rounded-xl font-bold text-lg hover:from-green-400 hover:to-cyan-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mb-6 neon-green shadow-lg shadow-green-500/50 hover:shadow-2xl hover:shadow-green-500/70"
                  suppressHydrationWarning
                >
                  {bookLoading ? 'Processing...' : 'Book Now'}
                </button>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center text-gray-300">
                    <span className="text-green-400 mr-3 text-xl">✓</span>
                    <span>Free cancellation</span>
                  </div>
                  <div className="flex items-center text-gray-300">
                    <span className="text-green-400 mr-3 text-xl">✓</span>
                    <span>No prepayment needed</span>
                  </div>
                  <div className="flex items-center text-gray-300">
                    <span className="text-green-400 mr-3 text-xl">✓</span>
                    <span>Instant confirmation</span>
                  </div>
                </div>

                <div className="text-center text-sm text-gray-400 italic">
                  You won&apos;t be charged yet
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
