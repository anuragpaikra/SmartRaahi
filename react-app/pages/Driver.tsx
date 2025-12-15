import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Bus, Play, Square, MapPin, Users, Settings, Zap, Star, Shield, Award } from 'lucide-react';
import { database } from '@/firebase/config';
import { ref, set, onDisconnect, update } from 'firebase/database';

// Predefined drivers with unique IDs
const predefinedDrivers = {
  driver1: { route: "Bilaspur Roadies", uid: "BR001", driverName: "Rajesh Kumar" },
  driver2: { route: "Bastar Express", uid: "BE002", driverName: "Suresh Singh" },
  driver3: { route: "Raipur Skyline Express", uid: "RSE003", driverName: "Mahesh Gupta" },
  driver4: { route: "Satpura Travels", uid: "ST004", driverName: "Vikash Sharma" }
};

export default function Driver() {
  const [isTracking, setIsTracking] = useState(false);
  const [driverName, setDriverName] = useState('');
  const [routeName, setRouteName] = useState('');
  const [nextStop, setNextStop] = useState('');
  const [passengerCount, setPassengerCount] = useState(0);
  const [busId, setBusId] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number, speed: number, heading: number} | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load Google Fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    // Load saved data
    const savedDriverName = localStorage.getItem('driverName');
    const savedRouteName = localStorage.getItem('routeName');
    const savedBusId = localStorage.getItem('busId');
    const savedNextStop = localStorage.getItem('nextStop');
    const savedPassengerCount = localStorage.getItem('passengerCount');
    const savedSelectedDriver = localStorage.getItem('selectedDriver');
    
    if (savedDriverName) setDriverName(savedDriverName);
    if (savedRouteName) setRouteName(savedRouteName);
    if (savedBusId) setBusId(savedBusId);
    if (savedNextStop) setNextStop(savedNextStop);

    // Set default next stop if none exists
    if (!savedNextStop) {
      setNextStop('Main Station');
    }
    if (savedPassengerCount) setPassengerCount(parseInt(savedPassengerCount) || 0);
    if (savedSelectedDriver) setSelectedDriver(savedSelectedDriver);

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  const handleDriverSelection = (driverKey: string) => {
    const driver = predefinedDrivers[driverKey as keyof typeof predefinedDrivers];
    if (driver) {
      setSelectedDriver(driverKey);
      setDriverName(driver.driverName);
      setRouteName(driver.route);
      setBusId(driver.uid);
      
      // Save to localStorage
      localStorage.setItem('selectedDriver', driverKey);
      localStorage.setItem('driverName', driver.driverName);
      localStorage.setItem('routeName', driver.route);
      localStorage.setItem('busId', driver.uid);
    }
  };

  const startTracking = () => {
    if (!driverName || !routeName || !busId) {
      alert('Please select a driver or fill in all required information');
      return;
    }

    // Save data to localStorage
    localStorage.setItem('driverName', driverName);
    localStorage.setItem('routeName', routeName);
    localStorage.setItem('busId', busId);

    if (navigator.geolocation) {
      const id = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            speed: position.coords.speed || 0,
            heading: position.coords.heading || 0
          };
          
          setLocation(newLocation);
          
          // Update Firebase with error handling
          try {
            const busRef = ref(database, `buses/${busId}`);
            set(busRef, {
              driverName,
              routeName,
              latitude: newLocation.lat,
              longitude: newLocation.lng,
              speed: Math.round((newLocation.speed || 0) * 3.6), // Convert m/s to km/h
              heading: Math.round(newLocation.heading || 0),
              lastUpdated: Date.now(),
              passengerCount,
              nextStop: nextStop || 'Main Station', // Ensure we always have a next stop
              eta: calculateETA(newLocation.speed || 0)
            });

            // Set up disconnect handler
            onDisconnect(busRef).remove();
          } catch (error) {
            console.error('Error updating Firebase:', error);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Error getting location. Please enable GPS and try again.');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 1000
        }
      );
      
      setWatchId(id);
      setIsTracking(true);
    } else {
      alert('Geolocation is not supported by this browser');
    }
  };

  const stopTracking = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    
    // Remove from Firebase
    if (busId) {
      const busRef = ref(database, `buses/${busId}`);
      set(busRef, null);
    }
    
    setIsTracking(false);
    setLocation(null);
  };

  const calculateETA = (speed: number) => {
    // Simple ETA calculation - in a real app, this would use route data
    if (speed < 1) return 0;
    const avgDistance = 2; // km to next stop
    return (avgDistance / (speed * 3.6)) * 60; // Convert to minutes
  };

  const updatePassengerCount = (delta: number) => {
    const newCount = Math.max(0, passengerCount + delta);
    setPassengerCount(newCount);
    localStorage.setItem('passengerCount', newCount.toString());
    
    if (isTracking && busId) {
      const busRef = ref(database, `buses/${busId}`);
      update(busRef, {
        passengerCount: newCount,
        lastUpdated: Date.now()
      });
    }
  };

  const updateNextStop = (stop: string) => {
    setNextStop(stop);
    localStorage.setItem('nextStop', stop);
    
    if (isTracking && busId) {
      const busRef = ref(database, `buses/${busId}`);
      update(busRef, {
        nextStop: stop,
        lastUpdated: Date.now()
      });
    }
  };

  return (
    <div className="min-h-screen professional-bg relative overflow-hidden" style={{ fontFamily: 'Inter, Poppins, sans-serif' }}>
      {/* Transportation Route Lines */}
      <div className="route-lines">
        <svg>
          <path className="route-path" d="M0,180 Q250,120 500,180 T1000,180" />
          <path className="route-path" d="M0,320 Q350,260 700,320 T1400,320" style={{ animationDelay: '4s' }} />
          <path className="route-path" d="M0,460 Q450,400 900,460 T1800,460" style={{ animationDelay: '8s' }} />
        </svg>
      </div>

      {/* Bus Route Animation Elements */}
      <div className="bus-elements">
        <div className="bus-route-element" style={{ top: '18%', animationDelay: '0s' }}></div>
        <div className="bus-route-element" style={{ top: '32%', animationDelay: '3s' }}></div>
        <div className="bus-route-element" style={{ top: '46%', animationDelay: '6s' }}></div>
        
        <div className="traffic-element" style={{ left: '12%', animationDelay: '1s' }}></div>
        <div className="traffic-element" style={{ left: '28%', animationDelay: '2s' }}></div>
        <div className="traffic-element" style={{ left: '44%', animationDelay: '3s' }}></div>
        <div className="traffic-element" style={{ left: '60%', animationDelay: '4s' }}></div>
        <div className="traffic-element" style={{ left: '76%', animationDelay: '5s' }}></div>
      </div>

      {/* Enhanced Floating Elements for Light Theme */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="floating-geometry top-16 right-16 animate-floatingElements">
          <div className="w-48 h-48 bg-gradient-to-br from-orange-400/12 to-red-500/12 rounded-full blur-2xl animate-morphingGradient"></div>
        </div>
        <div className="floating-geometry bottom-24 left-24 animate-floatingElements delay-700">
          <div className="w-56 h-56 bg-gradient-to-br from-blue-400/12 to-purple-500/12 rounded-full blur-2xl animate-morphingGradient"></div>
        </div>
        <div className="absolute top-1/4 right-1/4 animate-geometricRotation">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500/18 to-cyan-600/18 transform rotate-45"></div>
        </div>
        <div className="absolute bottom-1/3 left-1/3 animate-particleFloat delay-500">
          <div className="w-8 h-8 bg-gradient-to-r from-pink-500/22 to-purple-600/22 rounded-full"></div>
        </div>
      </div>

      {/* Route Markers */}
      <div className="route-markers" style={{ top: '16%', right: '22%', animationDelay: '2s' }}></div>
      <div className="route-markers" style={{ top: '30%', left: '25%', animationDelay: '4s' }}></div>
      <div className="route-markers" style={{ bottom: '40%', right: '35%', animationDelay: '6s' }}></div>

      {/* Bus Stop Markers */}
      <div className="bus-stop-marker" style={{ top: '20%', left: '30%', animationDelay: '0s' }}></div>
      <div className="bus-stop-marker" style={{ top: '35%', right: '28%', animationDelay: '3s' }}></div>
      <div className="bus-stop-marker" style={{ bottom: '30%', left: '32%', animationDelay: '6s' }}></div>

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
                Driver Portal
              </h1>
              <p className="text-gray-600 font-medium">SmartRaahi • Share your location with passengers</p>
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
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-3 hover:bg-gray-100/50 rounded-xl transition-all duration-300 group"
            >
              <Settings className="w-6 h-6 text-gray-700 group-hover:rotate-90 transition-transform duration-300" />
            </button>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-orange-50 to-orange-100 backdrop-blur-sm rounded-xl px-4 py-2 border border-orange-200/50">
              <Star className="w-4 h-4 text-orange-600" />
              <span className="text-orange-800 font-semibold text-sm">SIH 2025</span>
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 p-6 max-w-6xl mx-auto">
        {/* Enhanced Settings Panel for Light Theme */}
        {showSettings && (
          <div className={`premium-card p-8 mb-6 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 professional-heading">Driver Information</h2>
              <div className="bg-gradient-to-r from-green-100 to-green-200 rounded-lg px-3 py-1 border border-green-300/50">
                <span className="text-green-700 text-sm font-medium">Secure Portal</span>
              </div>
            </div>
            {/* Predefined Driver Selection */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center space-x-2 professional-heading">
                <Bus className="w-5 h-5 text-orange-600" />
                <span>Select Your Driver Profile</span>
              </h3>
              <div className="grid md:grid-cols-4 gap-4">
                {Object.entries(predefinedDrivers).map(([key, driver]) => (
                  <button
                    key={key}
                    onClick={() => handleDriverSelection(key)}
                    disabled={isTracking}
                    className={`p-4 rounded-2xl border-2 transition-all duration-300 text-left shadow-lg ${
                      selectedDriver === key
                        ? 'bg-gradient-to-br from-orange-100/80 to-blue-100/80 border-orange-400 shadow-orange-200'
                        : 'bg-white/60 border-gray-200 hover:border-gray-300 hover:bg-white/80'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md ${
                        selectedDriver === key 
                          ? 'bg-gradient-to-br from-orange-500 to-blue-600' 
                          : 'bg-gradient-to-br from-gray-400 to-gray-600'
                      }`}>
                        <Bus className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-gray-800 font-bold text-sm">{driver.uid}</div>
                        <div className="text-gray-600 text-xs">{driver.driverName}</div>
                      </div>
                    </div>
                    <div className="text-gray-700 text-sm font-medium">{driver.route}</div>
                    {selectedDriver === key && (
                      <div className="mt-2 flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-green-600 text-xs font-medium">Selected</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Manual Input Fields */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 professional-heading">Driver Information</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Driver Name *
                  </label>
                  <input
                    type="text"
                    value={driverName}
                    onChange={(e) => {
                      setDriverName(e.target.value);
                      localStorage.setItem('driverName', e.target.value);
                      setSelectedDriver(''); // Clear selection when manually editing
                    }}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:border-orange-400 focus:bg-white transition-all duration-300"
                    placeholder="Your name"
                    disabled={isTracking}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Route Name *
                  </label>
                  <input
                    type="text"
                    value={routeName}
                    onChange={(e) => {
                      const newRoute = e.target.value;
                      setRouteName(newRoute);
                      localStorage.setItem('routeName', newRoute);
                      setSelectedDriver(''); // Clear selection when manually editing
                      
                      // Update Firebase if tracking is active
                      if (isTracking && busId) {
                        const busRef = ref(database, `buses/${busId}`);
                        update(busRef, {
                          routeName: newRoute,
                          lastUpdated: Date.now()
                        });
                      }
                    }}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:border-orange-400 focus:bg-white transition-all duration-300"
                    placeholder="e.g., Route 42"
                    disabled={isTracking}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Bus ID *
                  </label>
                  <input
                    type="text"
                    value={busId}
                    onChange={(e) => {
                      const newBusId = e.target.value;
                      setBusId(newBusId);
                      localStorage.setItem('busId', newBusId);
                      setSelectedDriver(''); // Clear selection when manually editing
                    }}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:border-orange-400 focus:bg-white transition-all duration-300"
                    placeholder="e.g., PB001"
                    disabled={isTracking}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Status Card for Light Theme */}
        <div className={`premium-card p-8 mb-6 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-6">
              <div className={`relative p-4 rounded-3xl shadow-2xl transition-all duration-500 ${isTracking ? 'bg-gradient-to-br from-green-500 to-emerald-600 animate-pulse' : 'bg-gradient-to-br from-gray-400 to-gray-600'}`}>
                <Bus className="w-12 h-12 text-white" />
                {isTracking && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center animate-bounce">
                    <Zap className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-2 professional-heading">
                  {isTracking ? 'Tracking Active' : 'Tracking Stopped'}
                </h2>
                <p className="text-gray-600 text-lg professional-body">
                  {isTracking ? 'Your location is being shared with passengers' : 'Start tracking to share location with Punjab network'}
                </p>
                {isTracking && (
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-600 text-sm font-medium">Live broadcasting</span>
                  </div>
                )}
              </div>
            </div>
            
            <button
              onClick={isTracking ? stopTracking : startTracking}
              className={`flex items-center space-x-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 shadow-2xl transform hover:scale-105 ${
                isTracking 
                  ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white' 
                  : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white'
              }`}
            >
              {isTracking ? <Square className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              <span>{isTracking ? 'Stop Tracking' : 'Start Tracking'}</span>
            </button>
          </div>

          {location && (
            <div className="grid md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-4 border border-blue-200/50 shadow-lg">
                <div className="text-blue-600 mb-2 font-medium">Latitude</div>
                <div className="text-gray-800 font-mono text-lg">{location.lat.toFixed(6)}</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl p-4 border border-green-200/50 shadow-lg">
                <div className="text-green-600 mb-2 font-medium">Longitude</div>
                <div className="text-gray-800 font-mono text-lg">{location.lng.toFixed(6)}</div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-red-100 rounded-2xl p-4 border border-orange-200/50 shadow-lg">
                <div className="text-orange-600 mb-2 font-medium">Speed</div>
                <div className="text-gray-800 font-mono text-lg">{Math.round((location.speed || 0) * 3.6)} km/h</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl p-4 border border-purple-200/50 shadow-lg">
                <div className="text-purple-600 mb-2 font-medium">Heading</div>
                <div className="text-gray-800 font-mono text-lg">{Math.round(location.heading || 0)}°</div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Quick Controls for Light Theme */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Enhanced Passenger Count */}
          <div className={`premium-card p-8 transition-all duration-500 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3 professional-heading">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span>Passenger Count</span>
            </h3>
            
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => updatePassengerCount(-1)}
                className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 rounded-2xl text-white text-2xl font-bold transition-all duration-300 shadow-lg transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!isTracking}
              >
                -
              </button>
              
              <div className="text-center">
                <div className="text-6xl font-black text-gray-800 mb-2">
                  {passengerCount}
                </div>
                <div className="text-gray-600 font-medium">passengers</div>
              </div>
              
              <button
                onClick={() => updatePassengerCount(1)}
                className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 rounded-2xl text-white text-2xl font-bold transition-all duration-300 shadow-lg transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!isTracking}
              >
                +
              </button>
            </div>

            {isTracking && (
              <div className="bg-gradient-to-r from-green-100 to-green-200 rounded-xl p-3 border border-green-300/50">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-green-700 text-sm font-medium">Live updating passenger count</span>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Next Stop */}
          <div className={`premium-card p-8 transition-all duration-500 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center space-x-3 professional-heading">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <span>Next Stop</span>
            </h3>
            
            <input
              type="text"
              value={nextStop}
              onChange={(e) => updateNextStop(e.target.value)}
              className="w-full px-4 py-3 mb-4 bg-white/80 border-2 border-gray-200 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:border-orange-400 focus:bg-white transition-all duration-300 disabled:opacity-50"
              placeholder="Enter next stop name"
              disabled={!isTracking}
            />
            
            <div className="grid grid-cols-2 gap-3">
              {['Main Station', 'City Center', 'University', 'Hospital', 'Mall Road', 'Bus Stand', 'Railway Station', 'Airport'].map((stop) => (
                <button
                  key={stop}
                  onClick={() => updateNextStop(stop)}
                  className="px-3 py-2 bg-white/80 hover:bg-white border border-gray-200 hover:border-gray-300 rounded-xl text-sm text-gray-700 hover:text-gray-800 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  disabled={!isTracking}
                >
                  {stop}
                </button>
              ))}
            </div>

            {isTracking && nextStop && (
              <div className="mt-4 bg-gradient-to-r from-orange-100 to-orange-200 rounded-xl p-3 border border-orange-300/50">
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  <span className="text-orange-700 text-sm font-medium">Next stop: {nextStop}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Punjab Government Footer */}
        <div className={`mt-8 bg-gradient-to-r from-orange-50 to-green-100 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 transition-all duration-500 delay-400 shadow-lg ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <img 
                src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_7071.png" 
                alt="Government of Punjab"
                className="w-12 h-12 rounded-full border-2 border-blue-200/50"
              />
              <div>
                <h3 className="text-gray-800 font-bold text-lg professional-heading">Government of Punjab Transport Department</h3>
                <p className="text-gray-600 professional-body">Smart India Hackathon 2025 • SmartRaahi Initiative</p>
              </div>
              <div className="flex items-center space-x-2 bg-gradient-to-r from-orange-100 to-orange-200 rounded-lg px-3 py-2 border border-orange-300/50">
                <Award className="w-5 h-5 text-orange-600" />
                <span className="text-orange-800 font-semibold">SIH 2025</span>
              </div>
            </div>
            <div className="stealth-badge rounded-xl px-4 py-3 flex items-center space-x-3">
              <img 
                src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_0940.png" 
                alt="Stealth Codex"
                className="w-8 h-8 rounded opacity-90"
              />
              <div className="text-center">
                <div className="stealth-text text-sm font-semibold">Coded by</div>
                <div className="stealth-text text-sm font-bold tracking-wider">STEALTH CODEX</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
