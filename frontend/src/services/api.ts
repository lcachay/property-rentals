// API service for fetching properties

import {
  Property,
  PropertyDetail,
  PaginatedResponse,
  PropertyFilters,
  AvailabilityResponse,
  PriceCalculation,
  NearbyResponse,
  GeoJSONResponse,
  UniqueAmenitiesResponse,
} from "@/types/property";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

class PropertyAPI {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_URL;
  }

  private async fetchJSON<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store", // Disable caching for real-time data
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return response.json();
  }

  private buildQueryString(filters?: PropertyFilters): string {
    if (!filters) return "";

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, value.toString());
      }
    });

    const queryString = params.toString();
    return queryString ? `?${queryString}` : "";
  }

  /**
   * Get paginated list of properties with optional filters
   */
  async getProperties(filters?: PropertyFilters): Promise<PaginatedResponse<Property>> {
    const queryString = this.buildQueryString(filters);
    return this.fetchJSON<PaginatedResponse<Property>>(`/properties/${queryString}`);
  }

  /**
   * Get detailed information about a specific property
   */
  async getProperty(id: number): Promise<PropertyDetail> {
    return this.fetchJSON<PropertyDetail>(`/properties/${id}/`);
  }

  /**
   * Get properties as GeoJSON for map display
   */
  async getPropertiesMap(filters?: PropertyFilters): Promise<GeoJSONResponse> {
    const queryString = this.buildQueryString(filters);
    return this.fetchJSON<GeoJSONResponse>(`/properties/map/${queryString}`);
  }

  /**
   * Check availability for a property and date range
   */
  async checkAvailability(id: number, checkIn: string, checkOut: string): Promise<AvailabilityResponse> {
    const params = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
    });
    return this.fetchJSON<AvailabilityResponse>(`/properties/${id}/availability/?${params.toString()}`);
  }

  /**
   * Calculate total price for a property and date range
   */
  async calculatePrice(id: number, checkIn: string, checkOut: string): Promise<PriceCalculation> {
    const params = new URLSearchParams({
      check_in: checkIn,
      check_out: checkOut,
    });
    return this.fetchJSON<PriceCalculation>(`/properties/${id}/calculate_price/?${params.toString()}`);
  }

  /**
   * Find properties near a specific location
   */
  async getNearbyProperties(
    latitude: number,
    longitude: number,
    radius: number = 10,
    limit: number = 20
  ): Promise<NearbyResponse> {
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      radius: radius.toString(),
      limit: limit.toString(),
    });
    return this.fetchJSON<NearbyResponse>(`/properties/nearby/?${params.toString()}`);
  }

  /**
   * Get list of unique amenities for building filter UI
   */
  async getUniqueAmenities(): Promise<UniqueAmenitiesResponse> {
    return this.fetchJSON<UniqueAmenitiesResponse>("/amenities/unique/");
  }

  /**
   * Search properties by text query
   */
  async searchProperties(query: string, filters?: PropertyFilters): Promise<PaginatedResponse<Property>> {
    return this.getProperties({
      ...filters,
      search: query,
    });
  }

  /**
   * Get properties filtered by location and radius
   */
  async searchByLocation(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters?: PropertyFilters
  ): Promise<PaginatedResponse<Property>> {
    return this.getProperties({
      ...filters,
      latitude,
      longitude,
      radius,
    });
  }
}

export const propertyAPI = new PropertyAPI();
