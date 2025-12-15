import { useEffect, useState } from 'react';
import { Bus, Users, MapPin, Clock, Zap, Shield, Star, Award } from 'lucide-react';
import { Link } from 'react-router';

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load Google Fonts
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  return (
    <div className="min-h-screen professional-bg relative overflow-hidden" style={{ fontFamily: 'Inter, Poppins, sans-serif' }}>
      {/* Transportation Route Lines */}
      <div className="route-lines">
        <svg>
          <path className="route-path" d="M0,200 Q200,100 400,200 T800,200" />
          <path className="route-path" d="M0,400 Q300,300 600,400 T1200,400" style={{ animationDelay: '5s' }} />
          <path className="route-path" d="M0,600 Q400,500 800,600 T1600,600" style={{ animationDelay: '10s' }} />
        </svg>
      </div>

      {/* Bus Route Animation Elements */}
      <div className="bus-elements">
        {/* Animated Buses */}
        <div className="bus-route-element" style={{ top: '20%', animationDelay: '0s' }}></div>
        <div className="bus-route-element" style={{ top: '40%', animationDelay: '3s' }}></div>
        <div className="bus-route-element" style={{ top: '60%', animationDelay: '6s' }}></div>
        
        {/* Traffic Flow Elements */}
        <div className="traffic-element" style={{ left: '10%', animationDelay: '1s' }}></div>
        <div className="traffic-element" style={{ left: '30%', animationDelay: '2s' }}></div>
        <div className="traffic-element" style={{ left: '50%', animationDelay: '3s' }}></div>
        <div className="traffic-element" style={{ left: '70%', animationDelay: '4s' }}></div>
        <div className="traffic-element" style={{ left: '90%', animationDelay: '5s' }}></div>
      </div>

      {/* Bus Stop Markers */}
      <div className="bus-stop-marker" style={{ top: '15%', left: '20%', animationDelay: '0s' }}></div>
      <div className="bus-stop-marker" style={{ top: '35%', right: '25%', animationDelay: '2s' }}></div>
      <div className="bus-stop-marker" style={{ bottom: '25%', left: '30%', animationDelay: '4s' }}></div>
      <div className="bus-stop-marker" style={{ top: '60%', right: '20%', animationDelay: '6s' }}></div>

      {/* Route Markers */}
      <div className="route-markers" style={{ top: '10%', right: '15%', animationDelay: '1s' }}></div>
      <div className="route-markers" style={{ top: '25%', left: '25%', animationDelay: '3s' }}></div>
      <div className="route-markers" style={{ bottom: '30%', right: '30%', animationDelay: '5s' }}></div>

      {/* Enhanced Floating Geometric Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Primary floating orbs */}
        <div className="floating-geometry top-20 left-20 animate-floatingElements">
          <div className="w-64 h-64 bg-gradient-to-br from-blue-400/15 to-indigo-500/15 rounded-full blur-2xl animate-morphingGradient"></div>
        </div>
        <div className="floating-geometry bottom-32 right-32 animate-floatingElements delay-1000">
          <div className="w-80 h-80 bg-gradient-to-br from-orange-400/12 to-amber-500/12 rounded-full blur-3xl animate-morphingGradient"></div>
        </div>
        <div className="floating-geometry top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-floatingElements delay-500">
          <div className="w-72 h-72 bg-gradient-to-br from-green-400/15 to-emerald-500/15 rounded-full blur-2xl animate-morphingGradient"></div>
        </div>
        
        {/* Transportation themed geometric shapes */}
        <div className="absolute top-32 right-48 animate-geometricRotation">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500/20 to-indigo-600/20 transform rotate-45"></div>
        </div>
        <div className="absolute bottom-48 left-48 animate-geometricRotation delay-300">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500/25 to-amber-600/25 rounded-full"></div>
        </div>
        <div className="absolute top-1/3 right-24 animate-geometricRotation delay-700">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500/18 to-emerald-600/18 transform rotate-12"></div>
        </div>
        <div className="absolute top-2/3 left-24 animate-particleFloat">
          <div className="w-6 h-6 bg-gradient-to-r from-purple-500/30 to-violet-600/30 rounded-full"></div>
        </div>
        <div className="absolute top-1/4 left-1/3 animate-particleFloat delay-1000">
          <div className="w-10 h-10 bg-gradient-to-r from-red-500/20 to-pink-600/20 transform rotate-45"></div>
        </div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Enhanced Header */}
        <header className="p-6 backdrop-blur-sm border-b border-gray-200/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <img 
                  src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_7071.png" 
                  alt="Government of Punjab"
                  className="w-16 h-16 rounded-full border-2 border-blue-200/30 shadow-2xl animate-pulse"
                />
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-orange-400 to-green-400 rounded-full flex items-center justify-center">
                  <Star className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold professional-heading text-punjab-gradient">
                  SmartRaahi
                </h1>
                <p className="text-gray-600 text-sm font-medium">Government of Punjab • Smart India Hackathon 2025</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="stealth-badge rounded-xl px-4 py-2 flex items-center space-x-3">
                <img 
                  src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_0940.png" 
                  alt="Stealth Codex"
                  className="w-8 h-8 rounded opacity-90"
                />
                <div className="text-center">
                  <div className="stealth-text text-xs font-semibold">Team</div>
                  <div className="stealth-text text-sm font-bold tracking-wider">STEALTH CODEX</div>
                </div>
              </div>
              <div className="flex items-center space-x-2 bg-gradient-to-r from-orange-50 to-orange-100 backdrop-blur-sm rounded-xl px-4 py-2 border border-orange-200/50 shadow-lg">
                <Award className="w-5 h-5 text-orange-600" />
                <span className="text-orange-800 font-semibold">SIH 2025</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
          <div className={`text-center mb-12 transition-all duration-1500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
            <div className="mb-8">
              <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-green-50 to-emerald-100 backdrop-blur-sm rounded-full px-6 py-3 border border-green-200/50 mb-6 shadow-lg">
                <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-green-800 font-semibold">Real-Time Tracking Active</span>
              </div>
            </div>
            
            <h2 className="text-5xl md:text-8xl font-black mb-6 leading-tight professional-heading">
              <span className="text-punjab-gradient animate-gradientShift">
                Smart
              </span>
              <br />
              <span className="text-premium-gradient">
                Raahi
              </span>
            </h2>
            
            <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-3xl leading-relaxed font-medium">
              Revolutionary real-time bus tracking system for Punjab's public transport network
              <br />
              <span className="text-lg text-gray-600">Smart companion for your journey - Government of Punjab initiative</span>
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mb-8">
              <div className="text-center bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200/30 shadow-lg">
                <div className="text-3xl font-bold text-blue-600">24/7</div>
                <div className="text-blue-500 text-sm font-medium">Live Tracking</div>
              </div>
              <div className="text-center bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200/30 shadow-lg">
                <div className="text-3xl font-bold text-green-600">Punjab</div>
                <div className="text-green-500 text-sm font-medium">State Wide</div>
              </div>
              <div className="text-center bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200/30 shadow-lg">
                <div className="text-3xl font-bold text-orange-600">SIH</div>
                <div className="text-orange-500 text-sm font-medium">2025 Project</div>
              </div>
            </div>
          </div>

          {/* Enhanced Mode selection cards */}
          <div className={`grid md:grid-cols-2 gap-12 w-full max-w-6xl transition-all duration-1500 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
            {/* Passenger Card */}
            <Link to="/passenger" className="group">
              <div className="relative premium-card bg-gradient-to-br from-blue-50/80 to-indigo-100/80 p-10 text-center hover:border-blue-300 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/15 overflow-hidden interactive-element">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100/40 to-indigo-200/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Floating icon background */}
                <div className="absolute top-4 right-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                  <Users className="w-32 h-32 text-blue-400" />
                </div>
                
                <div className="relative z-10">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-2xl">
                    <Users className="w-12 h-12 text-white" />
                  </div>
                  
                  <h3 className="text-3xl font-bold text-gray-800 mb-6 group-hover:text-blue-700 transition-colors duration-300 professional-heading">
                    I'm a Passenger
                  </h3>
                  
                  <p className="text-gray-600 mb-8 text-lg leading-relaxed professional-body">
                    Track your bus with precision GPS and get accurate arrival predictions
                  </p>
                  
                  <div className="space-y-4 text-left mb-8">
                    <div className="flex items-center space-x-4 text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="font-medium">Live GPS tracking of all Punjab buses</span>
                    </div>
                    <div className="flex items-center space-x-4 text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Clock className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="font-medium">AI-powered ETA predictions</span>
                    </div>
                    <div className="flex items-center space-x-4 text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Zap className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="font-medium">Real-time route updates</span>
                    </div>
                  </div>
                  
                  <div className="professional-button bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl font-bold py-4 px-8 group-hover:from-blue-400 group-hover:to-blue-500 transition-all duration-300 shadow-lg group-hover:shadow-xl">
                    Track My Bus
                  </div>
                </div>
              </div>
            </Link>

            {/* Driver Card */}
            <Link to="/driver" className="group">
              <div className="relative premium-card bg-gradient-to-br from-orange-50/80 to-red-100/80 p-10 text-center hover:border-orange-300 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/15 overflow-hidden interactive-element">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-100/40 to-red-200/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Floating icon background */}
                <div className="absolute top-4 right-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                  <Bus className="w-32 h-32 text-orange-400" />
                </div>
                
                <div className="relative z-10">
                  <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-2xl">
                    <Bus className="w-12 h-12 text-white" />
                  </div>
                  
                  <h3 className="text-3xl font-bold text-gray-800 mb-6 group-hover:text-orange-700 transition-colors duration-300 professional-heading">
                    I'm a Driver
                  </h3>
                  
                  <p className="text-gray-600 mb-8 text-lg leading-relaxed professional-body">
                    Share your location and route information with the Punjab transport network
                  </p>
                  
                  <div className="space-y-4 text-left mb-8">
                    <div className="flex items-center space-x-4 text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-orange-600" />
                      </div>
                      <span className="font-medium">Share live location with passengers</span>
                    </div>
                    <div className="flex items-center space-x-4 text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Shield className="w-5 h-5 text-orange-600" />
                      </div>
                      <span className="font-medium">Secure government portal</span>
                    </div>
                    <div className="flex items-center space-x-4 text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Zap className="w-5 h-5 text-orange-600" />
                      </div>
                      <span className="font-medium">Easy route management</span>
                    </div>
                  </div>
                  
                  <div className="professional-button bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl font-bold py-4 px-8 group-hover:from-orange-400 group-hover:to-orange-500 transition-all duration-300 shadow-lg group-hover:shadow-xl">
                    Start Tracking
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Enhanced Features Section */}
          <div className={`mt-20 text-center transition-all duration-1500 delay-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-8 max-w-4xl shadow-xl">
              <h3 className="text-2xl font-bold text-gray-800 mb-4 professional-heading">Powered by Firebase Realtime Database</h3>
              <p className="text-gray-600 text-lg mb-6 professional-body">
                Built for Smart India Hackathon 2025 • Government of Punjab Initiative
              </p>
              <div className="flex items-center justify-center space-x-8 text-sm">
                <div className="flex items-center space-x-2 text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">Real-time Updates</span>
                </div>
                <div className="flex items-center space-x-2 text-blue-600">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">GPS Tracking</span>
                </div>
                <div className="flex items-center space-x-2 text-orange-600">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">Government Certified</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stealth Codex Branding */}
          <div className={`mt-12 transition-all duration-1500 delay-1200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}>
            <div className="flex items-center justify-center">
              <div className="stealth-badge rounded-2xl px-8 py-4 flex items-center space-x-4 shadow-2xl">
                <img 
                  src="https://mocha-cdn.com/019963e9-49be-7be6-9f1e-6080f2fa8f22/image.png_0940.png" 
                  alt="Stealth Codex"
                  className="w-12 h-12 rounded-xl opacity-90"
                />
                <div className="text-center">
                  <div className="stealth-text font-bold text-lg">Coded by</div>
                  <div className="stealth-text font-black text-xl tracking-wider">STEALTH CODEX</div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
