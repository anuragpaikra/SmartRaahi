import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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

interface BusMapProps {
  buses: BusData[];
  userLocation: {lat: number, lng: number} | null;
  selectedBus: string | null;
}

export default function BusMap({ buses, userLocation, selectedBus }: BusMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapRef.current) {
      // Initialize map with custom styling
      mapRef.current = L.map('map', {
        center: [30.7333, 76.7794], // Default to Chandigarh, Punjab
        zoom: 13,
        zoomControl: true,
        attributionControl: false,
      });

      // Add custom attribution
      L.control.attribution({
        prefix: 'Punjab Transport Government | SIH 2025'
      }).addTo(mapRef.current);

      // Add tile layer with custom styling
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors | Punjab Transport Dept.'
      }).addTo(mapRef.current);

      // Add custom CSS for map styling
      const mapElement = document.getElementById('map');
      if (mapElement) {
        mapElement.style.filter = 'hue-rotate(15deg) saturate(1.2) brightness(0.9)';
      }
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapRef.current!.removeLayer(marker);
    });
    markersRef.current.clear();

    // Add user location marker with enhanced design
    if (userLocation) {
      if (userMarkerRef.current) {
        mapRef.current.removeLayer(userMarkerRef.current);
      }
      
      const userIcon = L.divIcon({
        html: `
          <div style="
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
            border: 4px solid white;
            box-shadow: 0 0 20px rgba(59, 130, 246, 0.6), 0 0 40px rgba(59, 130, 246, 0.3);
            animation: pulse 2s infinite;
            position: relative;
          ">
            <div style="
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              width: 8px;
              height: 8px;
              background: white;
              border-radius: 50%;
            "></div>
          </div>
          <style>
            @keyframes pulse {
              0% { transform: scale(1); }
              50% { transform: scale(1.2); }
              100% { transform: scale(1); }
            }
          </style>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: userIcon
      }).addTo(mapRef.current);

      userMarkerRef.current.bindPopup(`
        <div style="color: black; font-weight: bold; font-family: 'Poppins', sans-serif; padding: 8px;">
          <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <img src="https://mocha-cdn.com/01996391-073b-75e4-89a0-91bd25ef3a33/punjab-transport-logo.png" 
                 style="width: 20px; height: 20px; border-radius: 50%; margin-right: 8px;">
            <strong>Your Location</strong>
          </div>
          <div style="font-size: 12px; color: #666;">Punjab Transport Network</div>
        </div>
      `);
    }

    // Add bus markers with enhanced Punjab-themed design
    buses.forEach((bus) => {
      const isSelected = selectedBus === bus.id;
      const timeDiff = Date.now() - bus.lastUpdated;
      const isActive = timeDiff < 30000;
      
      // Punjab-themed colors
      const color = isActive ? (isSelected ? '#10b981' : '#f97316') : '#ef4444'; // Green for selected, Orange for active, Red for inactive
      const size = isSelected ? 36 : 28;
      
      const busIcon = L.divIcon({
        html: `
          <div style="
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: linear-gradient(135deg, ${color}, ${color}dd);
            border: 3px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3), 0 0 15px ${color}40;
            transform: rotate(${bus.heading}deg);
            animation: ${isActive ? 'busAnimation 3s infinite' : 'none'};
            position: relative;
          ">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M12 2L2 7v10c0 5.55 3.84 10 9 11 1.16-2 3-8 3-11V7l-10-5z"/>
            </svg>
            ${isSelected ? `
              <div style="
                position: absolute;
                top: -8px;
                right: -8px;
                width: 12px;
                height: 12px;
                background: #fbbf24;
                border-radius: 50%;
                border: 2px solid white;
                animation: pulse 1.5s infinite;
              "></div>
            ` : ''}
          </div>
          <style>
            @keyframes busAnimation {
              0%, 100% { transform: rotate(${bus.heading}deg) scale(1); }
              50% { transform: rotate(${bus.heading}deg) scale(1.1); }
            }
            @keyframes pulse {
              0% { transform: scale(1); opacity: 1; }
              50% { transform: scale(1.3); opacity: 0.7; }
              100% { transform: scale(1); opacity: 1; }
            }
          </style>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([bus.latitude, bus.longitude], {
        icon: busIcon
      }).addTo(mapRef.current!);

      const formatETA = (eta: number) => {
        if (eta < 1) return 'Arriving now';
        if (eta < 60) return `${Math.round(eta)} min`;
        const hours = Math.floor(eta / 60);
        const minutes = Math.round(eta % 60);
        return `${hours}h ${minutes}m`;
      };

      const statusBadge = isActive ? 
        `<span style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: bold;">🟢 LIVE</span>` :
        `<span style="background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: bold;">🔴 OFFLINE</span>`;

      marker.bindPopup(`
        <div style="color: black; min-width: 250px; font-family: 'Poppins', sans-serif;">
          <div style="display: flex; align-items: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 2px solid #f3f4f6;">
            <img src="https://mocha-cdn.com/01996391-073b-75e4-89a0-91bd25ef3a33/punjab-transport-logo.png" 
                 style="width: 24px; height: 24px; border-radius: 50%; margin-right: 8px; border: 2px solid #e5e7eb;">
            <div style="flex: 1;">
              <div style="font-weight: bold; font-size: 18px; color: #1f2937;">
                ${bus.routeName}
              </div>
              <div style="font-size: 12px; color: #6b7280;">Punjab Transport</div>
            </div>
            ${statusBadge}
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;">
            <div style="background: linear-gradient(135deg, #dbeafe, #bfdbfe); padding: 8px; border-radius: 8px; border-left: 3px solid #3b82f6;">
              <div style="font-size: 11px; color: #1e40af; font-weight: 600;">DRIVER</div>
              <div style="font-weight: bold; color: #1f2937;">${bus.driverName}</div>
            </div>
            <div style="background: linear-gradient(135deg, #dcfce7, #bbf7d0); padding: 8px; border-radius: 8px; border-left: 3px solid #10b981;">
              <div style="font-size: 11px; color: #047857; font-weight: 600;">ETA</div>
              <div style="font-weight: bold; color: #1f2937;">${formatETA(bus.eta)}</div>
            </div>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;">
            <div style="background: linear-gradient(135deg, #fed7aa, #fdba74); padding: 8px; border-radius: 8px; border-left: 3px solid #f97316;">
              <div style="font-size: 11px; color: #c2410c; font-weight: 600;">NEXT STOP</div>
              <div style="font-weight: bold; color: #1f2937; font-size: 12px;">${bus.nextStop}</div>
            </div>
            <div style="background: linear-gradient(135deg, #e0e7ff, #c7d2fe); padding: 8px; border-radius: 8px; border-left: 3px solid #6366f1;">
              <div style="font-size: 11px; color: #4338ca; font-weight: 600;">PASSENGERS</div>
              <div style="font-weight: bold; color: #1f2937;">${bus.passengerCount}</div>
            </div>
          </div>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
            <div style="background: #f9fafb; padding: 6px; border-radius: 6px; text-align: center;">
              <div style="font-size: 10px; color: #6b7280;">SPEED</div>
              <div style="font-weight: bold; color: #1f2937;">${bus.speed} km/h</div>
            </div>
            <div style="background: #f9fafb; padding: 6px; border-radius: 6px; text-align: center;">
              <div style="font-size: 10px; color: #6b7280;">HEADING</div>
              <div style="font-weight: bold; color: #1f2937;">${bus.heading}°</div>
            </div>
          </div>
          
          <div style="text-align: center; font-size: 11px; color: #9ca3af; margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb;">
            🕒 Updated: ${new Date(bus.lastUpdated).toLocaleTimeString()} | SIH 2025
          </div>
        </div>
      `);

      markersRef.current.set(bus.id, marker);
    });

    // Auto-fit map bounds with padding
    if (buses.length > 0 || userLocation) {
      const group = new L.FeatureGroup();
      
      buses.forEach(bus => {
        const marker = markersRef.current.get(bus.id);
        if (marker) group.addLayer(marker);
      });
      
      if (userMarkerRef.current) {
        group.addLayer(userMarkerRef.current);
      }
      
      if (group.getLayers().length > 0) {
        mapRef.current.fitBounds(group.getBounds(), { 
          padding: [30, 30],
          maxZoom: 15 
        });
      }
    }
  }, [buses, userLocation, selectedBus]);

  return (
    <div className="h-full w-full relative">
      <div id="map" className="h-full w-full rounded-xl"></div>
      
      {buses.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-black/60 to-black/40 backdrop-blur-sm rounded-xl">
          <div className="text-white text-center p-8 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 max-w-md">
            <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 10 9 11 1.16-2 3-8 3-11V7l-10-5z"/>
              </svg>
            </div>
            <div className="flex items-center justify-center space-x-2 mb-4">
              <img 
                src="https://mocha-cdn.com/01996391-073b-75e4-89a0-91bd25ef3a33/punjab-transport-logo.png" 
                alt="Punjab Transport"
                className="w-8 h-8 rounded-full border-2 border-white/30"
              />
              <h3 className="text-xl font-bold">No Active Buses</h3>
            </div>
            <p className="text-blue-200 mb-4">Waiting for Punjab Transport drivers to start tracking...</p>
            <div className="bg-orange-500/20 rounded-lg p-3 border border-orange-400/30">
              <p className="text-orange-200 text-sm">🚌 Buses will appear here when drivers go live</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
