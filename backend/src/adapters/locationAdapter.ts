import {
  LocationClient,
  SearchPlaceIndexForTextCommand,
  CalculateRouteCommand,
} from '@aws-sdk/client-location';
import { GeoLocation } from '@festisync/shared';
import { AppConfig } from '../config';

export class LocationAdapter {
  private client: LocationClient | null = null;

  constructor(private config: AppConfig) {
    if (config.mode === 'aws') {
      this.client = new LocationClient({ region: config.awsRegion });
    }
  }

  async geocode(address: string): Promise<{ location: GeoLocation; source: 'aws-location' | 'local-estimate' }> {
    if (this.client && this.config.locationPlaceIndex) {
      try {
        const res = await this.client.send(
          new SearchPlaceIndexForTextCommand({
            IndexName: this.config.locationPlaceIndex,
            Text: address,
            MaxResults: 1,
          })
        );
        const point = res.Results?.[0]?.Place?.Geometry?.Point;
        if (point && point.length === 2) {
          return {
            location: {
              address: res.Results?.[0]?.Place?.Label || address,
              lng: point[0],
              lat: point[1],
            },
            source: 'aws-location',
          };
        }
      } catch {
        // Fall through to deterministic local geocode
      }
    }

    // Deterministic hash-based coordinates around a metro area for local dev
    let hash = 0;
    for (let i = 0; i < address.length; i++) {
      hash = (hash * 31 + address.charCodeAt(i)) % 10000;
    }
    const lat = 37.72 + (hash % 100) * 0.0015;
    const lng = -122.48 + (Math.floor(hash / 100) % 100) * 0.0015;

    return {
      location: { address, lat, lng },
      source: 'local-estimate',
    };
  }

  async calculateRoute(
    origin: GeoLocation,
    destination: GeoLocation
  ): Promise<{ travelMinutes: number; distanceKm: number; isEstimate: boolean }> {
    const from = origin.lat !== undefined && origin.lng !== undefined ? origin : (await this.geocode(origin.address)).location;
    const to =
      destination.lat !== undefined && destination.lng !== undefined
        ? destination
        : (await this.geocode(destination.address)).location;

    if (this.client && this.config.locationRouteCalculator && from.lng && from.lat && to.lng && to.lat) {
      try {
        const res = await this.client.send(
          new CalculateRouteCommand({
            CalculatorName: this.config.locationRouteCalculator,
            DeparturePosition: [from.lng, from.lat],
            DestinationPosition: [to.lng, to.lat],
            TravelMode: 'Car',
          })
        );
        const summary = res.Summary;
        if (summary?.DurationSeconds !== undefined && summary?.Distance !== undefined) {
          return {
            travelMinutes: Math.max(5, Math.ceil(summary.DurationSeconds / 60)),
            distanceKm: Number(summary.Distance.toFixed(1)),
            isEstimate: false,
          };
        }
      } catch {
        // Fallback to haversine estimate
      }
    }

    const distanceKm = this.haversineKm(from.lat || 37.77, from.lng || -122.42, to.lat || 37.78, to.lng || -122.41);
    const travelMinutes = Math.max(8, Math.ceil((distanceKm / 32) * 60) + 5);
    return {
      travelMinutes,
      distanceKm: Number(distanceKm.toFixed(1)),
      isEstimate: true,
    };
  }

  private haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }
}
