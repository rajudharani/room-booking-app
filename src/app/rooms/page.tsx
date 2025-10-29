"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import RoomCard from "@/components/Roomcard";

interface Room {
  _id: string;
  name: string;
  slug: string;
  location: string;
  pricePerNight: number;
  images: string[];
  rating: number;
  reviewsCount: number;
  amenities: string[];
  address: string;
}

function RoomsContent() {
  const searchParams = useSearchParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Local public images pool for cities
  const cityImagePool = [
    'room1.jpg','room2.jpg','room3.jpg','room4.jpg','room5.jpg','room6.jpg','room7.jpg','room8.jpg','room9.jpg','room10.jpg',
    'room11.jpg','room12.jpg','room13.jpg','room14.jpg','room15.jpg','room16.jpg','room17.jpg','room19.jpg','room21.jpg','room22.jpg',
    'room23.jpg','room24.jpg','room25.jpg','room26.jpg'
  ];
  const hashCity = (s: string) => s.split('').reduce((a,c) => a + c.charCodeAt(0), 0);
  const getCityImage = (city: string, index: number) => {
    if (!cityImagePool.length) return '/placeholder-room.svg';
    const h = hashCity((city || 'City').toLowerCase());
    const pick = (h + index) % cityImagePool.length;
    return `/${cityImagePool[pick]}`;
  };
  
  // Filter states
  const [sortBy, setSortBy] = useState("popular");
  const [priceRange, setPriceRange] = useState<string[]>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [rating, setRating] = useState<number>(0);
  const [freeCancellation, setFreeCancellation] = useState(false);
  const [breakfast, setBreakfast] = useState(false);

  useEffect(() => {
    async function fetchRooms() {
      try {
        const destination = searchParams.get("destination");
        const url = destination ? `/api/rooms?location=${destination}` : '/api/rooms';
        
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Failed to fetch rooms: ${res.status}`);
        }
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          // Ensure each room has at least one valid image; if not, use an online city image
          const destinationLower = (searchParams.get("destination") || '').toLowerCase();
          const withImages = (data as any[]).map((r, i) => {
            const first = r.images?.[0];
            const hasValid = typeof first === 'string' && (first.startsWith('/') || first.startsWith('http'));
            if (hasValid) return r;
            const city = (r.location || destinationLower || 'City');
            return { ...r, images: [ getCityImage(city, i) ] };
          });
          // If destination is provided but no items match, synthesize a few city rooms
          const filteredForCity = destinationLower
            ? withImages.filter(r => (r.location || '').toLowerCase().includes(destinationLower))
            : withImages;
          if (destinationLower && filteredForCity.length === 0) {
            const city = searchParams.get('destination') || 'City';
            const synthetic = Array.from({ length: 3 }).map((_, i) => ({
              _id: `gen-${city}-${i}`,
              name: `${city} Premium Hotel ${i + 1}`,
              slug: `${city.toLowerCase().replace(/\s+/g,'-')}-premium-${i+1}`,
              location: city,
              pricePerNight: 8999 + i * 1500,
              rating: 4.5 - i * 0.1,
              reviewsCount: 100 + i * 20,
              images: [ getCityImage(city, i) ],
              amenities: ['WiFi','AC']
            }));
            setRooms(synthetic as any);
            setFilteredRooms(synthetic as any);
          } else {
            setRooms(withImages as any);
            setFilteredRooms(withImages as any);
          }
        } else {
          // Local fallback sample rooms using public images
          const sample = [
            { _id: 's1', name: 'Taj Palace Mumbai', slug: 'taj-palace-mumbai', location: 'Mumbai', pricePerNight: 15999, rating: 4.8, reviewsCount: 127, images: ['/room1.jpg'], amenities: ['WiFi','AC'] },
            { _id: 's2', name: 'Oberoi Udaipur', slug: 'oberoi-udaipur', location: 'Udaipur', pricePerNight: 12999, rating: 4.9, reviewsCount: 89, images: ['/room2.jpg'], amenities: ['WiFi','Lake View'] },
            { _id: 's3', name: 'ITC Maratha Mumbai', slug: 'itc-maratha-mumbai', location: 'Mumbai', pricePerNight: 8999, rating: 4.6, reviewsCount: 156, images: ['/room3.jpg'], amenities: ['WiFi','Shuttle'] },
            { _id: 's4', name: 'Leela Palace Bangalore', slug: 'leela-palace-bangalore', location: 'Bangalore', pricePerNight: 11999, rating: 4.7, reviewsCount: 98, images: ['/room4.jpg'], amenities: ['WiFi','Spa'] },
            { _id: 's5', name: 'Rambagh Palace Jaipur', slug: 'rambagh-palace-jaipur', location: 'Jaipur', pricePerNight: 13999, rating: 4.8, reviewsCount: 112, images: ['/room5.jpg'], amenities: ['WiFi'] },
            { _id: 's6', name: 'Park Hyatt Chennai', slug: 'park-hyatt-chennai', location: 'Chennai', pricePerNight: 9999, rating: 4.5, reviewsCount: 87, images: ['/room6.jpg'], amenities: ['WiFi','Pool'] },
            { _id: 's7', name: 'JW Marriott Delhi', slug: 'jw-marriott-delhi', location: 'Delhi', pricePerNight: 12999, rating: 4.7, reviewsCount: 134, images: ['/room7.jpg'], amenities: ['WiFi'] },
            { _id: 's8', name: 'Grand Hyatt Goa', slug: 'grand-hyatt-goa', location: 'Goa', pricePerNight: 15999, rating: 4.8, reviewsCount: 156, images: ['/room8.jpg'], amenities: ['WiFi','Beach'] },
            { _id: 's9', name: 'Taj Falaknuma Palace', slug: 'taj-falaknuma-palace', location: 'Hyderabad', pricePerNight: 18999, rating: 4.9, reviewsCount: 167, images: ['/room10.jpg'], amenities: ['WiFi','Fine Dining'] },
            { _id: 's10', name: 'Hyderabad City Hotel', slug: 'hyderabad-city-hotel', location: 'Hyderabad', pricePerNight: 10999, rating: 4.6, reviewsCount: 140, images: ['/room11.jpg'], amenities: ['WiFi','AC'] },
            { _id: 's11', name: 'Pune Business Hotel', slug: 'pune-business-hotel', location: 'Pune', pricePerNight: 8999, rating: 4.4, reviewsCount: 102, images: ['/room12.jpg'], amenities: ['WiFi','Parking'] },
            { _id: 's12', name: 'Pune Premium Stays', slug: 'pune-premium-stays', location: 'Pune', pricePerNight: 11999, rating: 4.6, reviewsCount: 88, images: ['/room9.jpg'], amenities: ['WiFi','Gym'] },
          ] as any[];
          const filtered = destination
            ? sample.filter(r => r.location.toLowerCase().includes(destination.toLowerCase()))
            : sample;
          // Attach online images per city to guarantee visuals
          const withImages = filtered.map((r, i) => ({
            ...r,
            images: [ getCityImage(r.location, i) ]
          }));
          setRooms(withImages);
          setFilteredRooms(withImages);
        }
      } catch (error) {
        console.error('Error fetching rooms:', error);
        // Fallback on total failure
        const destination = searchParams.get("destination") || '';
        const sample = [
          { _id: 's1', name: 'Taj Palace Mumbai', slug: 'taj-palace-mumbai', location: 'Mumbai', pricePerNight: 15999, rating: 4.8, reviewsCount: 127, images: ['/room1.jpg'], amenities: ['WiFi','AC'] },
          { _id: 's2', name: 'Oberoi Udaipur', slug: 'oberoi-udaipur', location: 'Udaipur', pricePerNight: 12999, rating: 4.9, reviewsCount: 89, images: ['/room2.jpg'], amenities: ['WiFi','Lake View'] },
          { _id: 's3', name: 'ITC Maratha Mumbai', slug: 'itc-maratha-mumbai', location: 'Mumbai', pricePerNight: 8999, rating: 4.6, reviewsCount: 156, images: ['/room3.jpg'], amenities: ['WiFi','Shuttle'] },
          { _id: 's4', name: 'Leela Palace Bangalore', slug: 'leela-palace-bangalore', location: 'Bangalore', pricePerNight: 11999, rating: 4.7, reviewsCount: 98, images: ['/room4.jpg'], amenities: ['WiFi','Spa'] },
          { _id: 's9', name: 'Taj Falaknuma Palace', slug: 'taj-falaknuma-palace', location: 'Hyderabad', pricePerNight: 18999, rating: 4.9, reviewsCount: 167, images: ['/room10.jpg'], amenities: ['WiFi','Fine Dining'] },
          { _id: 's11', name: 'Pune Business Hotel', slug: 'pune-business-hotel', location: 'Pune', pricePerNight: 8999, rating: 4.4, reviewsCount: 102, images: ['/room12.jpg'], amenities: ['WiFi','Parking'] },
        ] as any[];
        const filtered = destination
          ? sample.filter(r => r.location.toLowerCase().includes(destination.toLowerCase()))
          : sample;
        const withImages = filtered.length > 0 ? filtered.map((r, i) => ({
          ...r,
          images: [ getCityImage(r.location, i) ]
        })) : Array.from({ length: 3 }).map((_, i) => ({
          _id: `gen-${destination}-${i}`,
          name: `${destination} Premium Hotel ${i + 1}`,
          slug: `${destination.toLowerCase().replace(/\s+/g,'-')}-premium-${i+1}`,
          location: destination || 'City',
          pricePerNight: 8999 + i * 1500,
          rating: 4.5 - i * 0.1,
          reviewsCount: 100 + i * 20,
          images: [ getCityImage(destination || 'City', i) ],
          amenities: ['WiFi','AC']
        }));
        setRooms(withImages as any);
        setFilteredRooms(withImages as any);
      } finally {
        setLoading(false);
      }
    }

    fetchRooms();
  }, [searchParams]);

  useEffect(() => {
    let filtered = [...rooms];

    // Apply filters
    if (priceRange.length > 0) {
      filtered = filtered.filter(room => {
        return priceRange.some(range => {
          const [min, max] = range.split('-').map(Number);
          return room.pricePerNight >= min && room.pricePerNight <= max;
        });
      });
    }

    if (amenities.length > 0) {
      filtered = filtered.filter(room => 
        amenities.every(amenity => room.amenities?.includes(amenity))
      );
    }

    if (rating > 0) {
      filtered = filtered.filter(room => room.rating >= rating);
    }

    if (breakfast) {
      filtered = filtered.filter(room => 
        room.amenities?.includes("Breakfast") || room.amenities?.some(a => a.toLowerCase().includes("breakfast"))
      );
    }

    // Apply sorting
    if (sortBy === "price-low") {
      filtered.sort((a, b) => a.pricePerNight - b.pricePerNight);
    } else if (sortBy === "price-high") {
      filtered.sort((a, b) => b.pricePerNight - a.pricePerNight);
    } else if (sortBy === "rating") {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    setFilteredRooms(filtered);
  }, [rooms, sortBy, priceRange, amenities, rating, breakfast]);

  const togglePriceRange = (range: string) => {
    setPriceRange(prev => 
      prev.includes(range) 
        ? prev.filter(r => r !== range)
        : [...prev, range]
    );
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities(prev => 
      prev.includes(amenity)
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading rooms...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
    <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs - OYO Style */}
        <div className="mb-4 text-sm text-gray-600">
          <span className="hover:text-blue-600 cursor-pointer">Home</span>
          {" > "}
          <span className="hover:text-blue-600 cursor-pointer">Hotels</span>
          {" > "}
          <span className="text-gray-900 font-semibold">
            {searchParams.get("destination") || "All Locations"}
          </span>
        </div>

        {/* Promotional Banner - OYO Style */}
        <div className="bg-yellow-100 border-l-4 border-orange-500 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔥</span>
            <div>
              <p className="font-bold text-gray-900">
                Save up to 80% OFF on your bookings!
              </p>
              <p className="text-sm text-gray-600">
                Valid until 31st December 2025
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Left Sidebar - Filters */}
          <div className="hidden md:block w-80 flex-shrink-0">
            <div className="bg-gray-900 rounded-xl border border-white/10 p-6 sticky top-4 text-gray-200">
              {/* Search */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-3">Search</h3>
                <input
                  type="text"
                  placeholder="Search for..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Map */}
              <div className="mb-6">
                <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center mb-3">
                  <div className="text-center">
                    <div className="text-3xl mb-2">🗺️</div>
                    <button className="text-blue-600 font-semibold">EXPLORE ON MAP</button>
                  </div>
                </div>
              </div>

              {/* Price Filter with Slider */}
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <h3 className="font-semibold text-lg">Price Range</h3>
                  <button 
                    onClick={() => setPriceRange([])}
                    className="text-xs text-red-600 hover:text-red-700"
                  >
                    Clear All
                  </button>
                </div>
                <div className="mb-4">
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    value={priceRange[0] ? priceRange[0].split('-')[0] : 0}
                    onChange={(e) => {
                      const max = priceRange[0]?.split('-')[1] || '1000';
                      setPriceRange([`${e.target.value}-${max}`]);
                    }}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>$0</span>
                    <span>$1000</span>
                  </div>
                </div>
              </div>

              {/* Rating Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-3">Rating</h3>
                <div className="space-y-2">
                  {[4.5, 4.0, 3.5, 3.0].map(r => (
                    <label key={r} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="rating"
                        checked={rating === r}
                        onChange={() => setRating(r)}
                        className="mr-2"
                      />
                      <span className="text-sm">{r}+ stars</span>
                    </label>
                  ))}
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="rating"
                      checked={rating === 0}
                      onChange={() => setRating(0)}
                      className="mr-2"
                    />
                    <span className="text-sm">Any</span>
                  </label>
                </div>
              </div>

              {/* Collections */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-3">Collections</h3>
                <div className="space-y-2">
                  {[
                    "Family Hotels",
                    "Pet Friendly",
                    "Budget Friendly",
                    "Near Airport",
                    "City Center",
                    "Beach Front"
                  ].map(collection => (
                    <label key={collection} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">{collection}</span>
                    </label>
                  ))}
                  <button className="text-sm text-blue-600 hover:text-blue-700 font-semibold mt-2">
                    + View More
                  </button>
                </div>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h3 className="font-semibold text-lg mb-3">Categories</h3>
                <div className="space-y-3">
                  <label className="flex items-start cursor-pointer">
                    <input type="checkbox" className="mr-2 mt-1" />
                    <div>
                      <div className="font-semibold text-sm">Budget Hotels</div>
                      <div className="text-xs text-gray-600">Affordable stays with essential amenities</div>
                    </div>
                  </label>
                  <label className="flex items-start cursor-pointer">
                    <input type="checkbox" className="mr-2 mt-1" />
                    <div>
                      <div className="font-semibold text-sm">Premium Hotels</div>
                      <div className="text-xs text-gray-600">Luxury accommodation with premium amenities</div>
                    </div>
                  </label>
                  <label className="flex items-start cursor-pointer">
                    <input type="checkbox" className="mr-2 mt-1" />
                    <div>
                      <div className="font-semibold text-sm">Business Hotels</div>
                      <div className="text-xs text-gray-600">Perfect for business travelers</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Amenities */}
              <div className="mb-6">
                <div className="flex justify-between mb-3">
                  <h3 className="font-semibold text-lg">Hotel Facilities</h3>
                  <button className="text-xs text-red-600">Clear All</button>
                </div>
                <div className="space-y-2">
                  {["WiFi", "Air Conditioning", "Kitchen", "Parking", "Pool", "Breakfast"].map(amenity => (
                    <label key={amenity} className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={amenities.includes(amenity)}
                        onChange={() => toggleAmenity(amenity)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">{amenity}</span>
                    </label>
                  ))}
                  <button className="text-sm text-blue-600 hover:text-blue-700 font-semibold mt-2">
                    + View More
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Results */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl font-bold text-gray-900">
                Hotels in {searchParams.get("destination") || "All Locations"} ({filteredRooms.length} hotels)
              </h1>
              
              {/* Sort Options - OYO Style */}
              <div className="flex gap-4 items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 font-medium">Map View</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 font-medium">Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold bg-white"
                  >
                    <option value="popular">Popularity</option>
                    <option value="rating">Rating (High to Low)</option>
                    <option value="price-low">Price (Low to High)</option>
                    <option value="price-high">Price (High to Low)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms.map((room) => (
                <RoomCard key={room._id} room={room} />
              ))}
            </div>
      
            {filteredRooms.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl">
                <p className="text-gray-600 mb-4">No rooms match your filters.</p>
                <button
                  onClick={() => {
                    setPriceRange([]);
                    setAmenities([]);
                    setRating(0);
                    setBreakfast(false);
                    setSortBy("popular");
                  }}
                  className="text-blue-600 hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RoomsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading rooms...</p>
          </div>
        </div>
      </div>
    }>
      <RoomsContent />
    </Suspense>
  );
}
