"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Home() {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [rooms, setRooms] = useState("1");
  const [guests, setGuests] = useState("2");
  const [hotels, setHotels] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState(3);

  // Hero slideshow uses local public images room1..room6
  const slides = [
    "/room1.jpg",
    "/room2.jpg",
    "/room3.jpg",
    "/room4.jpg",
    "/room5.jpg",
    "/room6.jpg",
  ];
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    async function fetchHotels() {
      try {
        const res = await fetch('/api/rooms');
        if (res.ok) {
          const data = await res.json();
          // Ensure data is an array and show all available hotels, up to 12
          const hotelsArray = Array.isArray(data) ? data : [];
          const hotelsToShow = hotelsArray.slice(0, 12);
          if (hotelsToShow.length > 0) {
            setHotels(hotelsToShow);
            return;
          }
        } else {
          console.error('Failed to fetch hotels:', res.status);
          // continue to fallback
        }
      } catch (error) {
        console.error('Error fetching hotels:', error);
        // continue to fallback
      }

      // Fallback: local sample hotels using public images
      const sample = [
        { _id: 's1', name: 'Taj Palace Mumbai', slug: 'taj-palace-mumbai', location: 'Mumbai', pricePerNight: 15999, rating: 4.8, images: ['/room1.jpg'] },
        { _id: 's2', name: 'Oberoi Udaipur', slug: 'oberoi-udaipur', location: 'Udaipur', pricePerNight: 12999, rating: 4.9, images: ['/room2.jpg'] },
        { _id: 's3', name: 'ITC Maratha Mumbai', slug: 'itc-maratha-mumbai', location: 'Mumbai', pricePerNight: 8999, rating: 4.6, images: ['/room3.jpg'] },
        { _id: 's4', name: 'Leela Palace Bangalore', slug: 'leela-palace-bangalore', location: 'Bangalore', pricePerNight: 11999, rating: 4.7, images: ['/room4.jpg'] },
        { _id: 's5', name: 'Rambagh Palace Jaipur', slug: 'rambagh-palace-jaipur', location: 'Jaipur', pricePerNight: 13999, rating: 4.8, images: ['/room5.jpg'] },
        { _id: 's6', name: 'Park Hyatt Chennai', slug: 'park-hyatt-chennai', location: 'Chennai', pricePerNight: 9999, rating: 4.5, images: ['/room6.jpg'] },
        { _id: 's7', name: 'JW Marriott Delhi', slug: 'jw-marriott-delhi', location: 'Delhi', pricePerNight: 12999, rating: 4.7, images: ['/room7.jpg'] },
        { _id: 's8', name: 'Grand Hyatt Goa', slug: 'grand-hyatt-goa', location: 'Goa', pricePerNight: 15999, rating: 4.8, images: ['/room8.jpg'] },
        { _id: 's9', name: 'The Leela Mumbai', slug: 'leela-mumbai', location: 'Mumbai', pricePerNight: 10999, rating: 4.6, images: ['/room9.jpg'] },
        { _id: 's10', name: 'Taj Falaknuma Palace', slug: 'taj-falaknuma-palace', location: 'Hyderabad', pricePerNight: 18999, rating: 4.9, images: ['/room10.jpg'] },
        { _id: 's11', name: 'The Oberoi Gurgaon', slug: 'oberoi-gurgaon', location: 'Gurgaon', pricePerNight: 11999, rating: 4.7, images: ['/room11.jpg'] },
        { _id: 's12', name: 'Four Seasons Mumbai', slug: 'four-seasons-mumbai', location: 'Mumbai', pricePerNight: 17999, rating: 4.8, images: ['/room12.jpg'] },
      ];
      setHotels(sample);
    }
    fetchHotels();
  }, []);


  const handleSearch = () => {
    const params = new URLSearchParams();
    if (destination) params.append("destination", destination);
    if (checkIn) params.append("checkIn", checkIn);
    if (checkOut) params.append("checkOut", checkOut);
    router.push(`/rooms?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
      {/* Hero Section with Slideshow - NO animated particles to avoid hydration error */}
      <div className="relative h-screen overflow-hidden">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={slide}
              alt="Hotel"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder-room.svg";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80"></div>
          </div>
        ))}

        {/* Slideshow Navigation */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "bg-green-400 w-8 shadow-lg shadow-green-400/50"
                  : "bg-white/30 hover:bg-white/50"
              }`}
              suppressHydrationWarning
            />
          ))}
        </div>

        {/* Centered Search Card - SMALLER size */}
        <div className="absolute inset-0 flex items-center justify-center px-4 z-10">
          <div className="neon-card rounded-2xl shadow-2xl p-6 max-w-4xl w-full border-2 border-green-500/30 animate-scale-in">
            <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-cyan-400 to-green-400 mb-6 text-center">
              Find the right hotel for you
            </h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="relative group">
                <label className="block text-xs text-gray-300 mb-2 uppercase font-bold tracking-wider">Check In</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border-2 border-white/20 rounded-xl text-white focus:outline-none focus:border-green-400 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300"
                />
              </div>
              <div className="relative group">
                <label className="block text-xs text-gray-300 mb-2 uppercase font-bold tracking-wider">Check Out</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border-2 border-white/20 rounded-xl text-white focus:outline-none focus:border-green-400 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300"
                />
              </div>
              <div className="relative group">
                <label className="block text-xs text-gray-300 mb-2 uppercase font-bold tracking-wider">Rooms/Guests</label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm border-2 border-white/20 rounded-xl text-white focus:outline-none focus:border-green-400 focus:shadow-lg focus:shadow-green-500/30 transition-all duration-300"
                >
                  <option className="bg-gray-800">1 Room, 2 Guests</option>
                  <option className="bg-gray-800">1 Room, 1 Guest</option>
                  <option className="bg-gray-800">2 Rooms, 4 Guests</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSearch}
              className="w-full relative overflow-hidden bg-gradient-to-r from-green-500 via-cyan-500 to-green-500 text-white py-4 rounded-xl font-bold text-lg hover:from-green-400 hover:to-cyan-400 transition-all duration-300 shadow-lg shadow-green-500/50 hover:shadow-2xl hover:shadow-green-500/70 hover:scale-[1.02] group neon-green"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Search Hotels
                <span className="text-2xl group-hover:translate-x-2 transition-transform duration-300">→</span>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>
      </div>

      {/* Trusted Brands Section - Right after slideshow */}
      <section className="py-8 bg-gradient-to-r from-gray-800/50 to-gray-900/50 backdrop-blur-sm border-t border-white/10 border-b border-white/10">
        <div className="container mx-auto px-4">
          <h3 className="text-white font-semibold mb-6 text-center text-xl">Trusted by popular brands</h3>
          <div className="relative overflow-hidden">
            <div className="flex gap-8 animate-marquee-left">
              {/* duplicated track for seamless loop */}
              {[1,2,3,4,5,6,7,8,9,1,2,3,4,5,6,7,8,9].map((n, i) => (
                <div key={i} className="flex items-center justify-center min-w-[140px] h-16 rounded-xl bg-white/5 border border-white/10 px-4 hover:bg-white/10 transition-all duration-300">
                  <img src={`/img${n}.png`} alt={`brand-${n}`} className="h-8 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity duration-300" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Popular Cities slider */}
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-white mb-4">Popular cities</h2>
          <div className="relative overflow-hidden">
            <div className="flex gap-4 animate-marquee-left">
              {[
                "Mumbai","Bangalore","Delhi","Hyderabad","Chennai","Pune",
                "Mumbai","Bangalore","Delhi","Hyderabad","Chennai","Pune"
              ].map((city, i) => (
                <Link key={`${city}-${i}`} href={`/rooms?destination=${encodeURIComponent(city)}`} className="px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-200 hover:bg-white/10 hover:border-green-500/40 transition min-w-[140px] text-center">
                  {city}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400 mb-2">
            Compare {hotels.length || '12+'} hotels
          </h2>
          <p className="text-gray-400">Choose your perfect stay</p>
        </div>

        {/* Hotel Listings - show in batches of 3 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels && hotels.length > 0 ? hotels.slice(0, visibleCount).map((hotel, index) => (
            hotel ? (
            <Link
              key={`${hotel._id || index}-${index}`}
              href={`/rooms/${hotel.slug || 'default'}`}
              className="group relative neon-card rounded-2xl overflow-hidden hover-lift animate-fade-in border-2 border-transparent hover:border-green-500/50 transition-all duration-500"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={(hotel.images?.[0]?.startsWith('/') || hotel.images?.[0]?.startsWith('http')) ? (hotel.images?.[0] as string) : `/${hotel.images?.[0] || 'placeholder-room.svg'}`}
                  alt={hotel.name || 'Hotel'}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder-room.svg";
                  }}
                  loading="eager"
                />
                {/* Price tag style */}
                <div className="absolute top-3 left-3">
                  <div className="bg-white text-gray-900 rounded-lg shadow px-3 py-1.5 font-bold text-base">
                    ₹{hotel.pricePerNight || 0}
                  </div>
                </div>
                <div className="absolute top-3 right-3 bg-white/90 text-gray-900 text-sm font-semibold rounded px-2 py-1 shadow">
                  ★ {hotel.rating || 0}
                </div>
              </div>

              <div className="p-3 bg-gradient-to-b from-gray-800/90 to-gray-900/90">
                <h3 className="font-bold text-[17px] mb-1 text-white line-clamp-1">
                  {hotel.name || 'Hotel Name'}
                </h3>
                <div className="flex items-center gap-2 mb-2 text-sm">
                  <span className="text-gray-400">📍</span>
                  <span className="text-gray-300 line-clamp-1">{hotel.location || 'Premium Location'}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-gray-300 mb-3">
                  <span className="text-green-400">Good</span>
                  <span>•</span>
                  <span>{hotel.reviewsCount || 120} reviews</span>
                </div>
                <button className="w-full bg-gradient-to-r from-green-500 to-cyan-500 text-white py-2 rounded-md font-semibold hover:from-green-400 hover:to-cyan-400 transition-all duration-300 shadow-md group-hover:scale-[1.02] text-sm">
                  Check availability
                </button>
              </div>

              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/15 via-transparent to-cyan-500/15 blur-xl"></div>
              </div>
            </Link>
            ) : null
          )) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-400 text-lg">No hotels available at the moment</p>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-center gap-3">
          {visibleCount < hotels.length && (
            <button
              onClick={() => setVisibleCount((c) => Math.min(c + 3, hotels.length))}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-cyan-500 text-white rounded-lg font-semibold hover:from-green-400 hover:to-cyan-400 transition-all duration-300 shadow-lg shadow-green-500/40"
            >
              Show more
            </button>
          )}
          {visibleCount >= hotels.length && hotels.length > 3 && (
            <button
              onClick={() => setVisibleCount(3)}
              className="px-6 py-3 bg-white/10 text-white rounded-lg font-semibold hover:bg-white/20 transition-all duration-300"
            >
              Show less
            </button>
          )}
        </div>

        <div className="mt-6 flex justify-center">
          <Link href="/rooms" className="px-6 py-3 bg-white text-gray-900 rounded-lg font-semibold hover:bg-gray-100">
            See all hotels
          </Link>
        </div>


        {/* About Us - richer design */}
        <section className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">About VD Rooms</h2>
            <p className="text-gray-300 leading-relaxed text-lg mb-6">
              Discover beautifully curated stays with transparent pricing, trusted reviews and a
              seamless booking experience. Our mission is to make every trip feel effortless and memorable.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="neon-card rounded-xl p-5 border border-white/10">
                <div className="text-2xl mb-2">🏆</div>
                <h3 className="text-white font-semibold mb-1">Top Rated</h3>
                <p className="text-gray-400 text-sm">Thousands of verified reviews.</p>
              </div>
              <div className="neon-card rounded-xl p-5 border border-white/10">
                <div className="text-2xl mb-2">💳</div>
                <h3 className="text-white font-semibold mb-1">Secure Checkout</h3>
                <p className="text-gray-400 text-sm">Safe payments with instant confirmation.</p>
              </div>
              <div className="neon-card rounded-xl p-5 border border-white/10">
                <div className="text-2xl mb-2">🧭</div>
                <h3 className="text-white font-semibold mb-1">Great Locations</h3>
                <p className="text-gray-400 text-sm">Find stays near what matters.</p>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="neon-card rounded-2xl overflow-hidden border-2 border-green-500/30">
              <img src="/room.jpg" alt="About VD Rooms" className="w-full h-[360px] object-cover" />
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
