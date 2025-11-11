// TypeScript types for the Property API

export interface PropertyAmenity {
  id: number;
  amenity: string;
}

export interface PropertyImage {
  id: number;
  image_url: string;
  is_primary: boolean;
}

export interface PricingRule {
  id: number;
  start_date: string;
  end_date: string;
  price_multiplier: string;
}

export interface UnavailableDate {
  check_in: string;
  check_out: string;
}

export interface Property {
  id: number;
  name: string;
  description: string;
  property_type: string;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: string;
  max_guests: number;
  base_price_per_night: string;
  currency: string;
  amenities: string[];
  primary_image: string | null;
  image_count: number;
  distance: number | null;
  calculated_price: number;
  is_available: boolean | null;
  created_at: string;
  updated_at: string;
}

export interface PropertyDetail {
  id: number;
  name: string;
  description: string;
  property_type: string;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: string;
  max_guests: number;
  base_price_per_night: string;
  currency: string;
  amenities: PropertyAmenity[];
  images: PropertyImage[];
  pricing_rules: PricingRule[];
  unavailable_dates: UnavailableDate[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PropertyFilters {
  property_type?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  min_bedrooms?: number;
  max_bedrooms?: number;
  bathrooms?: number;
  min_bathrooms?: number;
  max_bathrooms?: number;
  min_guests?: number;
  city?: string;
  country?: string;
  amenities?: string;
  check_in?: string;
  check_out?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  search?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface AvailabilityResponse {
  property_id: number;
  property_name: string;
  check_in: string;
  check_out: string;
  is_available: boolean;
  unavailable_dates: UnavailableDate[];
  message: string;
}

export interface DailyPrice {
  date: string;
  price: number;
  multiplier: number;
  season: string;
}

export interface PriceCalculation {
  property_id: number;
  property_name: string;
  check_in: string;
  check_out: string;
  nights: number;
  base_price: string;
  base_price_per_night: number;
  total_price: string;
  total_nights_price: string;
  average_price_per_night: number;
  currency: string;
  daily_breakdown: DailyPrice[];
  seasonal_adjustments?: DailyPrice[];
}

export interface NearbyProperty {
  id: number;
  name: string;
  property_type: string;
  city: string;
  country: string;
  bedrooms: number;
  bathrooms: string;
  max_guests: number;
  base_price_per_night: string;
  currency: string;
  primary_image: string | null;
  amenities: string[];
  calculated_price: number;
}

export interface NearbyResponse {
  reference_point: {
    latitude: number;
    longitude: number;
  };
  radius_km: number;
  count: number;
  properties: Property[];
}

export interface GeoJSONFeature {
  id: number;
  type: string;
  geometry: {
    type: string;
    coordinates: [number, number];
  };
  properties: {
    name: string;
    property_type: string;
    city: string;
    country: string;
    bedrooms: number;
    bathrooms: string;
    max_guests: number;
    base_price_per_night: string;
    currency: string;
    primary_image: string | null;
    amenities: string[];
    calculated_price: number;
  };
}

export interface GeoJSONResponse {
  type: string;
  features: GeoJSONFeature[];
}

export interface UniqueAmenitiesResponse {
  count: number;
  amenities: string[];
}
