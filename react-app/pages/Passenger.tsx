import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Bus, MapPin, Clock, Users, Loader2, Navigation, Zap, Star } from 'lucide-react';
import { database } from '@/firebase/config';
import { ref, onValue, off } from 'firebase/database';
import BusMap from '@/react-app/components/BusMap';

interface BusData {
  id: string;
  driverName: string;
  routeName: string;
  latitude: number;
  longitude: number;
  speed: number;
  heading: number;
  lastUpdated: number;
  passengerCount: number;
  nextStop: string;
  eta: number;
}

export default function Passenger() {
  const [buses, setBuses] = useState<BusData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBus, setSelectedBus] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load Google Fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }

    // Listen for bus updates with error handling
    try {
      const busesRef = ref(database, 'buses');
      const unsubscribe = onValue(busesRef, (snapshot) => {
        try {
          const data = snapshot.val();
          if (data) {
            const busArray = Object.entries(data).map(([id, bus]: [string, any]) => ({
              id,
              ...bus
            }));
            setBuses(busArray);
          } else {
            setBuses([]);
          }
          setLoading(false);
        } catch (error) {
          console.error('Error processing bus data:', error);
          setBuses([]);
          setLoading(false);
        }
      }, (error) => {
        console.error('Firebase connection error:', error);
        setBuses([]);
        setLoading(false);
      });

      return () => {
        try {
          off(busesRef, 'value', unsubscribe);
        } catch (error) {
          console.error('Error cleaning up Firebase listener:', error);
        }
      };
    } catch (error) {
      console.error('Error setting up Firebase listener:', error);
      setLoading(false);
    }
  }, []);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const formatETA = (eta: number) => {
    if (eta < 1) return 'Arriving now';
    if (eta < 60) return `${Math.round(eta)} min`;
    const hours = Math.floor(eta / 60);
    const minutes = Math.round(eta % 60);
    return `${hours}h ${minutes}m`;
  };

  const getStatusColor = (lastUpdated: number) => {
    const timeDiff = Date.now() - lastUpdated;
    if (timeDiff < 30000) return 'bg-green-500'; // Active (less than 30 seconds)
    if (timeDiff < 300000) return 'bg-yellow-500'; // Warning (less than 5 minutes)
    return 'bg-red-500'; // Offline
  };

  return (
    <div className="min-h-screen professional-bg relative overflow-hidden" style={{ fontFamily: 'Inter, Poppins, sans-serif' }}>
      {/* Transportation Route Lines */}
      <div className="route-lines">
        <svg>
          <path className="route-path" d="M0,150 Q200,100 400,150 T800,150" />
          <path className="route-path" d="M0,300 Q300,250 600,300 T1200,300" style={{ animationDelay: '3s' }} />
          <path className="route-path" d="M0,450 Q400,400 800,450 T1600,450" style={{ animationDelay: '6s' }} />
        </svg>
      </div>

      {/* Bus Route Animation Elements */}
      <div className="bus-elements">
        <div className="bus-route-element" style={{ top: '15%', animationDelay: '0s' }}></div>
        <div className="bus-route-element" style={{ top: '30%', animationDelay: '2s' }}></div>
        <div className="bus-route-element" style={{ top: '45%', animationDelay: '4s' }}></div>
        
        <div className="traffic-element" style={{ left: '15%', animationDelay: '1s' }}></div>
        <div className="traffic-element" style={{ left: '35%', animationDelay: '2s' }}></div>
        <div className="traffic-element" style={{ left: '55%', animationDelay: '3s' }}></div>
        <div className="traffic-element" style={{ left: '75%', animationDelay: '4s' }}></div>
      </div>

      {/* Enhanced Floating Elements for Light Theme */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="floating-geometry top-20 left-20 animate-floatingElements">
          <div className="w-52 h-52 bg-gradient-to-br from-blue-400/10 to-indigo-500/10 rounded-full blur-2xl animate-morphingGradient"></div>
        </div>
        <div className="floating-geometry bottom-20 right-20 animate-floatingElements delay-1000">
          <div className="w-64 h-64 bg-gradient-to-br from-orange-400/8 to-amber-500/8 rounded-full blur-2xl animate-morphingGradient"></div>
        </div>
        <div className="absolute top-1/3 right-1/3 animate-geometricRotation">
          <div className="w-12 h-12 bg-gradient-to-r from-green-500/15 to-emerald-600/15 transform rotate-45"></div>
        </div>
        <div className="absolute bottom-1/4 left-1/4 animate-particleFloat delay-300">
          <div className="w-6 h-6 bg-gradient-to-r from-purple-500/20 to-violet-600/20 rounded-full"></div>
        </div>
      </div>

      {/* Route Markers */}
      <div className="route-markers" style={{ top: '12%', right: '18%', animationDelay: '1s' }}></div>
      <div className="route-markers" style={{ top: '28%', left: '22%', animationDelay: '3s' }}></div>
      <div className="route-markers" style={{ bottom: '35%', right: '28%', animationDelay: '5s' }}></div>

      {/* Bus Stop Markers */}
      <div className="bus-stop-marker" style={{ top: '18%', left: '25%', animationDelay: '0s' }}></div>
      <div className="bus-stop-marker" style={{ top: '32%', right: '30%', animationDelay: '2s' }}></div>
      <div className="bus-stop-marker" style={{ bottom: '28%', left: '35%', animationDelay: '4s' }}></div>

      {/* Enhanced Header for Light Theme */}
      <header className="relative z-10 p-6 border-b border-gray-200/30 backdrop-blur-sm bg-white/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/" className="p-3 hover:bg-gray-100/50 rounded-xl transition-all duration-300 group">
              <ArrowLeft className="w-6 h-6 text-gray-700 group-hover:scale-110 transition-transform duration-300" />
            </Link>
            <img 
              src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_7071.png" 
              alt="Government of Punjab"
              className="w-12 h-12 rounded-full border-2 border-blue-200/50 shadow-lg"
            />
            <div>
              <h1 className="text-2xl font-bold professional-heading text-punjab-gradient">
                Track Buses
              </h1>
              <p className="text-gray-600 font-medium">SmartRaahi • Live locations and ETAs</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="stealth-badge rounded-xl px-3 py-2 flex items-center space-x-2">
              <img 
                src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_0940.png" 
                alt="Stealth Codex"
                className="w-6 h-6 rounded opacity-90"
              />
              <div className="text-center">
                <div className="stealth-text text-xs font-semibold">Team</div>
                <div className="stealth-text text-xs font-bold tracking-wider">STEALTH CODEX</div>
              </div>
            </div>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-green-50 to-green-100 backdrop-blur-sm rounded-xl px-4 py-2 border border-green-200/50">
              <Navigation className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-800 font-medium">
                {userLocation ? 'Location enabled' : 'Getting location...'}
              </span>
            </div>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-orange-50 to-orange-100 backdrop-blur-sm rounded-xl px-4 py-2 border border-orange-200/50">
              <Star className="w-4 h-4 text-orange-600" />
              <span className="text-orange-800 font-semibold text-sm">SIH 2025</span>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 flex flex-col lg:flex-row h-[calc(100vh-120px)]">
        {/* Enhanced Bus List for Light Theme */}
        <div className="lg:w-1/3 p-6 overflow-y-auto bg-white/20 backdrop-blur-sm border-r border-gray-200/30">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 professional-heading">Active Buses</h2>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-green-100 to-green-200 rounded-lg px-3 py-1 border border-green-300/50">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-700 text-sm font-medium">Live</span>
            </div>
          </div>
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                <div className="absolute inset-0 w-12 h-12 border-4 border-blue-200/30 rounded-full"></div>
              </div>
              <p className="text-gray-600 mt-4 font-medium">Loading buses...</p>
            </div>
          ) : buses.length === 0 ? (
            <div className={`text-center py-16 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse shadow-xl">
                <Bus className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2 professional-heading">No Active Buses</h3>
              <p className="text-gray-600 professional-body">Waiting for drivers to start tracking...</p>
              <div className="mt-6 bg-gradient-to-r from-orange-50 to-orange-100 backdrop-blur-sm rounded-xl p-4 border border-orange-200/50">
                <p className="text-orange-700 text-sm font-medium">
                  🚌 SmartRaahi buses will appear here when drivers start sharing their location
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {buses.map((bus, index) => {
                const distance = userLocation ? calculateDistance(
                  userLocation.lat, userLocation.lng,
                  bus.latitude, bus.longitude
                ) : 0;

                return (
                  <div
                    key={bus.id}
                    className={`premium-card p-6 cursor-pointer transition-all duration-500 hover:scale-105 interactive-element ${
                      selectedBus === bus.id ? 'border-blue-400 bg-white/60 shadow-2xl shadow-blue-500/15' : 'hover:bg-white/50 hover:border-gray-300'
                    } ${mounted ? `opacity-100 translate-y-0 delay-${index * 100}` : 'opacity-0 translate-y-10'}`}
                    onClick={() => setSelectedBus(selectedBus === bus.id ? null : bus.id)}
                    style={{ transitionDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                            <Bus className="w-6 h-6 text-white" />
                          </div>
                          <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full ${getStatusColor(bus.lastUpdated)} border-2 border-white animate-pulse`}></div>
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800 text-lg professional-heading">{bus.routeName}</h3>
                          <p className="text-gray-600 professional-body">Driver: {bus.driverName}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1 rounded-xl font-bold text-lg shadow-lg">
                          {formatETA(bus.eta)}
                        </div>
                        {userLocation && (
                          <div className="text-sm text-gray-500 mt-1">
                            📍 {distance.toFixed(1)} km away
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-3 text-gray-600 bg-gray-50/80 rounded-lg p-3">
                        <MapPin className="w-4 h-4 text-orange-500" />
                        <span>Next: {bus.nextStop || 'Not set'}</span>
                      </div>
                      <div className="flex items-center space-x-3 text-gray-600 bg-gray-50/80 rounded-lg p-3">
                        <Users className="w-4 h-4 text-green-500" />
                        <span>{bus.passengerCount} passengers</span>
                      </div>
                      <div className="flex items-center space-x-3 text-gray-600 bg-gray-50/80 rounded-lg p-3">
                        <Zap className="w-4 h-4 text-blue-500" />
                        <span>{bus.speed} km/h</span>
                      </div>
                      <div className="flex items-center space-x-3 text-gray-600 bg-gray-50/80 rounded-lg p-3">
                        <Clock className="w-4 h-4 text-purple-500" />
                        <span>Live tracking</span>
                      </div>
                    </div>

                    {selectedBus === bus.id && (
                      <div className="mt-6 pt-4 border-t border-gray-200 animate-fadeIn">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-100 rounded-xl p-4 border border-blue-200/50">
                          <h4 className="text-gray-800 font-semibold mb-3 professional-heading">Live Details</h4>
                          <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                            <div>📍 Lat: {bus.latitude.toFixed(6)}</div>
                            <div>📍 Lng: {bus.longitude.toFixed(6)}</div>
                            <div>🧭 Heading: {bus.heading}°</div>
                            <div>🕒 Updated: {new Date(bus.lastUpdated).toLocaleTimeString()}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Enhanced Map */}
        <div className="lg:w-2/3 p-6">
          <div className="h-full premium-card overflow-hidden shadow-2xl relative">
            <div className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur-sm rounded-xl p-3 border border-gray-200/50 shadow-lg">
              <div className="flex items-center space-x-2">
                <img 
                  src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_7071.png" 
                  alt="Government of Punjab"
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-gray-800 font-semibold text-sm">SmartRaahi Network</span>
              </div>
            </div>
            <div className="absolute bottom-4 right-4 z-10 stealth-badge rounded-lg px-3 py-2 flex items-center space-x-2">
              <img 
                src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_0940.png" 
                alt="Stealth Codex"
                className="w-6 h-6 rounded opacity-80"
              />
              <div className="text-center">
                <div className="stealth-text text-xs font-semibold">Coded by</div>
                <div className="stealth-text text-xs font-bold tracking-wide">STEALTH CODEX</div>
              </div>
            </div>
            <BusMap buses={buses} userLocation={userLocation} selectedBus={selectedBus} />
          </div>
        </div>
      </div>
    </div>
  );
}
