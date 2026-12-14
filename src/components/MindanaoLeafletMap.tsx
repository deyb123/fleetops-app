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

    // Draw Mindanao trip routes for selected units
    trips.forEach((trip) => {
      if (!selectedUnits.includes(trip.unitNumber) || !trip.routePoints?.length) return;
      const unit = gpsUnits.find((u) => u.unitNumber === trip.unitNumber);
      const color = unit?.colorHex || '#D99B26';

      L.polyline(trip.routePoints, {
        color,
        weight: 4,
        opacity: 0.85,
        dashArray: trip.status === 'Scheduled' ? '6, 6' : undefined,
      })
        .bindPopup(
          `<div style="font-family: sans-serif; font-size: 12px;">
            <strong>${trip.id} · ${trip.unitNumber}</strong><br/>
            ${trip.origin} &rarr; ${trip.destination}<br/>
            <span style="color:#666;">${trip.corridor} (${trip.distanceKm} km)</span>
          </div>`
        )
        .addTo(layerGroup);
    });

    // Draw GPS unit markers
    gpsUnits.forEach((unit) => {
      const [lat, lng] = unit.endPoint;
      if (typeof lat !== 'number' || typeof lng !== 'number') return;
      const isSelected = selectedUnits.includes(unit.unitNumber);

      const marker = L.circleMarker([lat, lng], {
        radius: isSelected ? 10 : 7,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: unit.colorHex,
        fillOpacity: 1,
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
