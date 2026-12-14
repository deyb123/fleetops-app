import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GpsUnit, Trip } from '../types/fleet';

interface MindanaoLeafletMapProps {
  gpsUnits: GpsUnit[];
  trips: Trip[];
  selectedUnits: string[];
  onSelectUnit?: (unitNumber: string) => void;
  className?: string;
}

const MAIN_DEPOT: [number, number] = [7.0731, 125.6128];

function makeDivIcon(bg: string, border: string, svg: string, size = 30) {
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid ${border};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.35);">${svg}</div>`,
  });
}

const DEPOT_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F5C451" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/></svg>`;
const TRUCK_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`;
const DEST_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`;

export const MindanaoLeafletMap: React.FC<MindanaoLeafletMapProps> = ({
  gpsUnits,
  trips,
  selectedUnits,
  onSelectUnit,
  className = 'w-full h-full',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [7.75, 125.15],
      zoom: 7,
      minZoom: 5,
      maxZoom: 16,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    // Main Depot Marker (Davao City Main Depot)
    L.marker(MAIN_DEPOT, {
      icon: makeDivIcon('#141619', '#F5C451', DEPOT_SVG, 32),
    })
      .bindPopup(
        `<div style="font-family: sans-serif; font-size: 12px;">
          <strong>Davao City Main Depot</strong><br/>
          7.0731° N, 125.6128° E<br/>
          <span style="color:#666;">Primary Mindanao Dispatch Hub</span>
        </div>`
      )
      .addTo(layerGroup);

    // Mindanao trip routes & destination pins
    trips.forEach((trip) => {
      if (!selectedUnits.includes(trip.unitNumber) || !trip.routePoints?.length) return;
      const unit = gpsUnits.find((u) => u.unitNumber === trip.unitNumber);
      const color = unit?.colorHex || '#D99B26';

      L.polyline(trip.routePoints, {
        color,
        weight: 3.5,
        opacity: 0.9,
        dashArray: '8, 6',
      })
        .bindPopup(
          `<div style="font-family: sans-serif; font-size: 12px;">
            <strong>${trip.id} · ${trip.unitNumber}</strong><br/>
            ${trip.origin} &rarr; ${trip.destination}<br/>
            <span style="color:#666;">${trip.corridor} (${trip.distanceKm} km)</span>
          </div>`
        )
        .addTo(layerGroup);

      const destPoint = trip.routePoints[trip.routePoints.length - 1];
      L.marker(destPoint, {
        icon: makeDivIcon('#1C1E24', '#FFFFFF', DEST_SVG, 26),
      })
        .bindPopup(
          `<div style="font-family: sans-serif; font-size: 12px;">
            <strong>Destination: ${trip.destination}</strong><br/>
            ${trip.id} · ${trip.unitNumber}<br/>
            <span style="color:#666;">ETA: ${trip.eta}</span>
          </div>`
        )
        .addTo(layerGroup);
    });

    // Current Truck Location Markers
    gpsUnits.forEach((unit) => {
      const [lat, lng] = unit.endPoint;
      if (typeof lat !== 'number' || typeof lng !== 'number') return;
      const isSelected = selectedUnits.includes(unit.unitNumber);

      const marker = L.marker([lat, lng], {
        icon: makeDivIcon(unit.colorHex, '#FFFFFF', TRUCK_SVG, isSelected ? 32 : 26),
      });

      marker.bindPopup(
        `<div style="font-family: sans-serif; font-size: 12px; min-width: 170px;">
          <div style="font-weight: 700; margin-bottom: 2px;">${unit.unitNumber} · ${unit.plateNumber}</div>
          <div style="color: #444;">Driver: ${unit.driverName}</div>
          <div style="color: #444;">Location: ${unit.location}</div>
          <div style="color: #666; margin-top: 2px;">Status: <strong>${unit.signal}</strong>${
            unit.speedKmh !== null ? ` (${unit.speedKmh} km/h)` : ''
          }</div>
        </div>`
      );

      marker.on('click', () => {
        onSelectUnit?.(unit.unitNumber);
      });

      marker.addTo(layerGroup);
    });
  }, [gpsUnits, trips, selectedUnits, onSelectUnit]);

  return <div ref={containerRef} className={className} style={{ zIndex: 1 }} />;
};
