import Link from "next/link";

interface Room {
  _id: string;
  name: string;
  slug: string;
  location: string;
  address?: string;
  pricePerNight: number;
  images: string[];
  rating: number;
  reviewsCount: number;
  amenities?: string[];
  description?: string;
  capacity?: number;
}

interface RoomCardProps {
  room: Room;
}

const renderStars = (rating: number) => {
  if (!rating || typeof rating !== 'number') {
    return <div className="flex items-center"><span className="text-gray-300 text-lg">★★★★★</span></div>;
  }
  
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 !== 0;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);
  
  return (
    <div className="flex items-center">
      {Array.from({ length: fullStars }).map((_, i) => (
        <span key={i} className="text-yellow-400 text-lg">★</span>
      ))}
      {hasHalf && <span className="text-yellow-400 text-lg">☆</span>}
      {Array.from({ length: emptyStars }).map((_, i) => (
        <span key={i} className="text-gray-300 text-lg">★</span>
      ))}
    </div>
  );
};

const getRatingLabel = (rating: number) => {
  if (!rating || typeof rating !== 'number') return "No Rating";
  if (rating >= 4.5) return "Excellent";
  if (rating >= 4.0) return "Very Good";
  if (rating >= 3.5) return "Good";
  if (rating >= 3.0) return "Fair";
  return "Average";
};

export default function RoomCard({ room }: RoomCardProps) {
  // Add error handling for undefined room
  if (!room) {
    return <div className="neon-card rounded-2xl p-4 text-center text-gray-400">Room data not available</div>;
  }

  const ratingLabel = getRatingLabel(room.rating || 0);
  const normalizeImage = (src?: string) => {
    if (!src) return "/placeholder-room.svg";
    if (src.startsWith("http")) return src;
    return src.startsWith("/") ? src : `/${src}`;
  };
  
  // Calculate pricing - using deterministic values to avoid hydration errors
  const discount = 35; // Fixed discount instead of random
  const originalPrice = Math.round((room.pricePerNight || 0) / (1 - discount / 100));
  const taxes = Math.round((room.pricePerNight || 0) * 0.15);
  const peopleBooked = 150; // Fixed number instead of random
  
  return (
    <div className="group relative neon-card rounded-2xl overflow-hidden hover-lift border-2 border-transparent hover:border-green-500/50 transition-all duration-500 bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm cursor-pointer"
    onClick={() => window.location.href = `/rooms/${room.slug}`}>
        {/* Image Section */}
        <div className="relative aspect-[3/2] overflow-hidden">
          <img 
            src={normalizeImage(room.images?.[0])} 
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder-room.svg";
            }}
            loading="lazy"
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
          
          {/* Price tag */}
          <div className="absolute top-3 left-3">
            <div className="bg-white text-gray-900 rounded-lg shadow px-3 py-1.5 font-bold text-base">
              ₹{room.pricePerNight}
            </div>
          </div>
          
          {/* Rating */}
          <div className="absolute top-3 right-3 bg-white/90 text-gray-900 text-sm font-semibold rounded px-2 py-1 shadow">
            ★ {room.rating}
          </div>

          {/* Multiple images indicator */}
          {room.images && room.images.length > 1 && (
            <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs font-bold border border-white/20">
              +{room.images.length - 1} photos
            </div>
          )}

          {/* Favorite Button */}
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 backdrop-blur-sm text-white p-2 rounded-full transition-all duration-300 hover:scale-110 shadow-lg shadow-green-400/20"
          >
            <span className="text-lg">❤️</span>
          </button>
        </div>

        {/* Content Section */}
        <div className="p-3 bg-gradient-to-b from-gray-800/90 to-gray-900/90">
          {/* Hotel Name and Location */}
          <div className="mb-2">
            <h3 className="text-base font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400 mb-1 group-hover:from-green-300 group-hover:to-cyan-300 transition-all duration-300 line-clamp-1">
              {room.name}
            </h3>
            <div className="flex items-center text-gray-300 text-xs">
              <span className="text-green-400 mr-1">📍</span>
              <span className="line-clamp-1">{room.location}</span>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center mb-2">
            <div className="flex items-center bg-gradient-to-r from-green-500/20 to-cyan-500/20 backdrop-blur-sm px-2 py-1 rounded-md border border-green-500/30">
              {renderStars(room.rating)}
              <span className="ml-1 font-bold text-white text-xs">{room.rating}</span>
              <span className="ml-1 text-gray-300 text-xs">({room.reviewsCount})</span>
            </div>
          </div>

          {/* Amenities */}
          <div className="flex flex-wrap gap-1 mb-2">
            {room.amenities?.slice(0, 2).map((amenity, i) => (
              <div key={i} className="flex items-center bg-white/5 backdrop-blur-sm px-2 py-0.5 rounded text-xs border border-white/10">
                <span className="text-green-400 mr-1 text-xs">✓</span>
                <span className="text-xs text-gray-300">{amenity}</span>
              </div>
            ))}
            {room.amenities && room.amenities.length > 2 && (
              <span className="flex items-center bg-gradient-to-r from-green-500/20 to-cyan-500/20 backdrop-blur-sm px-2 py-0.5 rounded text-xs border border-green-500/30 text-xs font-semibold text-green-400">
                + {room.amenities.length - 2} more
              </span>
            )}
          </div>

          {/* Booking Stats */}
          <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 backdrop-blur-sm border border-red-500/30 rounded-lg px-2 py-1 mb-3">
            <span className="text-red-400 text-xs font-bold">
              🔥 {peopleBooked}+ booked recently
            </span>
          </div>

          {/* Price and Actions */}
          <div className="flex items-end justify-between gap-2">
            {/* Price Section */}
            <div>
              <div className="flex items-baseline mb-1">
                <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
                  ₹{room.pricePerNight}
                </span>
                <span className="text-gray-400 ml-1 text-xs">/night</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-gray-500 line-through text-xs">
                  ₹{originalPrice}
                </span>
                <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-1 py-0.5 rounded text-xs font-bold">
                  {discount}% OFF
                </span>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                window.location.href = `/rooms/${room.slug}`;
              }}
              className="relative overflow-hidden bg-gradient-to-r from-green-500 to-cyan-500 text-white px-3 py-1.5 rounded-lg font-bold hover:from-green-400 hover:to-cyan-400 transition-all duration-300 shadow-lg shadow-green-500/50 hover:shadow-xl hover:shadow-green-500/70 hover:scale-105 text-xs"
            >
              <span className="relative z-10">Book Now</span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>

        {/* Neon Glow Effect on Hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-transparent to-cyan-500/10 blur-2xl"></div>
        </div>
    </div>
  );
}
