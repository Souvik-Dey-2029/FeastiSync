'use client';

import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

interface RoutePoint {
  label: string;
  lat: number;
  lng: number;
}

export function RouteMap({ points }: { points: RoutePoint[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current || points.length === 0) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
      },
      center: [points[0].lng, points[0].lat],
      zoom: 11,
    });

    map.on('load', () => {
      if (points.length >= 2) {
        map.addSource('route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: points.map((p) => [p.lng, p.lat]),
            },
          },
        });
        map.addLayer({
          id: 'route-line',
          type: 'line',
          source: 'route',
          paint: {
            'line-color': '#0B1F33',
            'line-width': 4,
          },
        });
      }

      const bounds = new maplibregl.LngLatBounds();
      points.forEach((p) => {
        new maplibregl.Marker({ color: '#69C9DF' })
          .setLngLat([p.lng, p.lat])
          .setPopup(new maplibregl.Popup().setText(p.label))
          .addTo(map);
        bounds.extend([p.lng, p.lat]);
      });
      if (points.length > 1) {
        map.fitBounds(bounds, { padding: 48, maxZoom: 13 });
      }
    });

    return () => {
      map.remove();
    };
  }, [points]);

  return (
    <div
      ref={containerRef}
      className="h-72 w-full overflow-hidden rounded-card border border-glacier/30 bg-frost/30"
      aria-label="Route visualization map"
    />
  );
}
