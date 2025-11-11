# Property Rental API - Endpoint Documentation

## Base URL

```
http://localhost:8000/api/
```

## Table of Contents

- [Properties](#properties)
- [Map/GeoJSON](#mapgeojson)
- [Availability](#availability)
- [Price Calculation](#price-calculation)
- [Nearby Properties](#nearby-properties)
- [Amenities](#amenities)
- [Filtering Options](#filtering-options)

---

## Properties

### List Properties

Get a paginated list of properties with optional filtering.

**Endpoint:** `GET /api/properties/`

**Query Parameters:**

- `page` - Page number (default: 1)
- `page_size` - Items per page (default: 20)
- `property_type` - Filter by property type (Apartment, House, Villa, Cottage, Condo, Loft, Penthouse, Townhouse, Bungalow, Studio)
- `city` - Filter by city (case-insensitive contains)
- `country` - Filter by country (case-insensitive contains)
- `min_price` - Minimum base price per night
- `max_price` - Maximum base price per night
- `bedrooms` - Exact number of bedrooms
- `min_bedrooms` - Minimum number of bedrooms
- `max_bedrooms` - Maximum number of bedrooms
- `bathrooms` - Exact number of bathrooms
- `min_bathrooms` - Minimum number of bathrooms
- `max_bathrooms` - Maximum number of bathrooms
- `min_guests` - Minimum guest capacity
- `amenities` - Comma-separated list of amenities (e.g., "WiFi,Pool,Parking")
- `check_in` - Check-in date (YYYY-MM-DD) for availability filtering
- `check_out` - Check-out date (YYYY-MM-DD) for availability filtering
- `latitude` - Latitude for location-based search
- `longitude` - Longitude for location-based search
- `radius` - Search radius in kilometers (default: 10)
- `search` - General search across name, description, city, country, address
- `ordering` - Sort by field (base_price_per_night, bedrooms, bathrooms, created_at, distance)

**Example Requests:**

```bash
# Get all properties
GET /api/properties/

# Filter by city and price range
GET /api/properties/?city=London&min_price=200&max_price=800

# Filter by property type and amenities
GET /api/properties/?property_type=Apartment&amenities=WiFi,Pool

# Filter by bedrooms and bathrooms
GET /api/properties/?min_bedrooms=2&min_bathrooms=2

# Search by location (5km radius around London center)
GET /api/properties/?latitude=51.5074&longitude=-0.1278&radius=5

# Check availability for date range
GET /api/properties/?check_in=2025-12-20&check_out=2025-12-25

# Combined filters with date-based pricing
GET /api/properties/?city=Berlin&check_in=2025-12-20&check_out=2025-12-25&min_bedrooms=2
```

**Response:**

```json
{
  "count": 100,
  "next": "http://localhost:8000/api/properties/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Loft in Berlin",
      "description": "Beautiful loft...",
      "property_type": "Loft",
      "address": "123 Main St",
      "city": "Berlin",
      "country": "Germany",
      "latitude": 52.52,
      "longitude": 13.405,
      "bedrooms": 1,
      "bathrooms": "1.4",
      "max_guests": 3,
      "base_price_per_night": "409.72",
      "currency": "USD",
      "amenities": ["WiFi", "Kitchen", "Heating"],
      "primary_image": "https://picsum.photos/seed/100/800/600",
      "image_count": 5,
      "distance": null,
      "calculated_price": 2048.6,
      "is_available": true,
      "created_at": "2025-11-11T20:56:31.000000Z",
      "updated_at": "2025-11-11T20:56:31.000000Z"
    }
  ]
}
```

**Notes:**

- `calculated_price` - Total price for date range (if check_in/check_out provided), otherwise base price
- `is_available` - Boolean availability status (if check_in/check_out provided), otherwise null
- `distance` - Distance in km from reference point (if latitude/longitude provided), otherwise null

---

### Get Property Details

Get detailed information about a specific property.

**Endpoint:** `GET /api/properties/{id}/`

**Example Request:**

```bash
GET /api/properties/1/
```

**Response:**

```json
{
  "id": 1,
  "name": "Loft in Berlin",
  "description": "Beautiful loft in the heart of Berlin...",
  "property_type": "Loft",
  "address": "123 Main St",
  "city": "Berlin",
  "country": "Germany",
  "latitude": 52.52,
  "longitude": 13.405,
  "bedrooms": 1,
  "bathrooms": "1.4",
  "max_guests": 3,
  "base_price_per_night": "409.72",
  "currency": "USD",
  "amenities": [
    {
      "id": 1,
      "amenity": "WiFi"
    },
    {
      "id": 2,
      "amenity": "Kitchen"
    }
  ],
  "images": [
    {
      "id": 1,
      "image_url": "https://picsum.photos/seed/100/800/600",
      "is_primary": true
    },
    {
      "id": 2,
      "image_url": "https://picsum.photos/seed/101/800/600",
      "is_primary": false
    }
  ],
  "pricing_rules": [
    {
      "id": 1,
      "start_date": "2025-12-15",
      "end_date": "2026-01-05",
      "price_multiplier": "1.50"
    }
  ],
  "unavailable_dates": [
    {
      "check_in": "2025-12-09",
      "check_out": "2025-12-15"
    }
  ],
  "created_at": "2025-11-11T20:56:31.000000Z",
  "updated_at": "2025-11-11T20:56:31.000000Z"
}
```

---

## Map/GeoJSON

### Get Properties as GeoJSON

Get properties in GeoJSON format for map display. Supports all the same filters as the list endpoint.

**Endpoint:** `GET /api/properties/map/`

**Query Parameters:** Same as list endpoint

**Example Request:**

```bash
# Get all Berlin properties as GeoJSON
GET /api/properties/map/?city=Berlin

# With filters
GET /api/properties/map/?city=London&min_price=300&amenities=WiFi
```

**Response:**

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "id": 1,
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [13.405, 52.52]
      },
      "properties": {
        "name": "Loft in Berlin",
        "property_type": "Loft",
        "city": "Berlin",
        "country": "Germany",
        "bedrooms": 1,
        "bathrooms": "1.4",
        "max_guests": 3,
        "base_price_per_night": "409.72",
        "currency": "USD",
        "primary_image": "https://picsum.photos/seed/100/800/600",
        "amenities": ["WiFi", "Kitchen", "Heating"],
        "calculated_price": 409.72
      }
    }
  ]
}
```

---

## Availability

### Check Property Availability

Check if a property is available for a specific date range.

**Endpoint:** `GET /api/properties/{id}/availability/`

**Query Parameters:**

- `check_in` (required) - Check-in date (YYYY-MM-DD)
- `check_out` (required) - Check-out date (YYYY-MM-DD)

**Example Request:**

```bash
GET /api/properties/1/availability/?check_in=2025-12-20&check_out=2025-12-25
```

**Response:**

```json
{
  "property_id": 1,
  "property_name": "Loft in Berlin",
  "check_in": "2025-12-20",
  "check_out": "2025-12-25",
  "is_available": true,
  "unavailable_dates": [
    {
      "check_in": "2025-12-09",
      "check_out": "2025-12-15"
    }
  ],
  "message": "Property is available"
}
```

---

## Price Calculation

### Calculate Total Price

Calculate the total price for a date range including seasonal pricing.

**Endpoint:** `GET /api/properties/{id}/calculate_price/`

**Query Parameters:**

- `check_in` (required) - Check-in date (YYYY-MM-DD)
- `check_out` (required) - Check-out date (YYYY-MM-DD)

**Example Request:**

```bash
GET /api/properties/1/calculate_price/?check_in=2025-12-20&check_out=2025-12-25
```

**Response:**

```json
{
  "property_id": 1,
  "property_name": "Loft in Berlin",
  "check_in": "2025-12-20",
  "check_out": "2025-12-25",
  "nights": 5,
  "base_price_per_night": 409.72,
  "total_price": 2048.6,
  "average_price_per_night": 409.72,
  "currency": "USD",
  "daily_breakdown": [
    {
      "date": "2025-12-20",
      "price": 409.72,
      "multiplier": 1.0,
      "season": "Standard rate"
    },
    {
      "date": "2025-12-21",
      "price": 614.58,
      "multiplier": 1.5,
      "season": "Special rate (1.5x)"
    }
  ]
}
```

---

## Nearby Properties

### Find Nearby Properties

Find properties near a specific location.

**Endpoint:** `GET /api/properties/nearby/`

**Query Parameters:**

- `latitude` (required) - Latitude of reference point
- `longitude` (required) - Longitude of reference point
- `radius` - Search radius in kilometers (default: 10)
- `limit` - Maximum number of results (default: 20)

**Example Request:**

```bash
# Find properties within 5km of London center
GET /api/properties/nearby/?latitude=51.5074&longitude=-0.1278&radius=5&limit=10
```

**Response:**

```json
{
  "reference_point": {
    "latitude": 51.5074,
    "longitude": -0.1278
  },
  "radius_km": 5.0,
  "count": 3,
  "properties": [
    {
      "id": 86,
      "name": "House in London",
      "description": "...",
      "property_type": "House",
      "address": "7209 Michael Neck",
      "city": "London",
      "country": "UK",
      "latitude": 51.499,
      "longitude": -0.1028,
      "bedrooms": 1,
      "bathrooms": "1.5",
      "max_guests": 3,
      "base_price_per_night": "210.33",
      "currency": "USD",
      "amenities": ["Coffee Maker", "Dryer", "Elevator"],
      "primary_image": "https://picsum.photos/seed/8600/800/600",
      "image_count": 6,
      "distance": 1.97,
      "calculated_price": 210.33,
      "is_available": null
    }
  ]
}
```

---

## Amenities

### Get Unique Amenities

Get a list of all unique amenities across all properties. Useful for building filter UI.

**Endpoint:** `GET /api/amenities/unique/`

**Example Request:**

```bash
GET /api/amenities/unique/
```

**Response:**

```json
{
  "count": 20,
  "amenities": [
    "Air Conditioning",
    "Balcony",
    "Coffee Maker",
    "Dishwasher",
    "Dryer",
    "Elevator",
    "Fireplace",
    "Garden",
    "Gym",
    "Heating",
    "Kitchen",
    "Microwave",
    "Parking",
    "Pet Friendly",
    "Pool",
    "Security",
    "Smoking Allowed",
    "TV",
    "Washer",
    "WiFi"
  ]
}
```

---

## Filtering Options

### Property Types

Available values for `property_type` filter:

- `Apartment`
- `House`
- `Villa`
- `Cottage`
- `Condo`
- `Loft`
- `Penthouse`
- `Townhouse`
- `Bungalow`
- `Studio`

### Ordering Options

Available values for `ordering` parameter:

- `base_price_per_night` - Sort by price (ascending)
- `-base_price_per_night` - Sort by price (descending)
- `bedrooms` - Sort by number of bedrooms (ascending)
- `-bedrooms` - Sort by number of bedrooms (descending)
- `bathrooms` - Sort by number of bathrooms (ascending)
- `-bathrooms` - Sort by number of bathrooms (descending)
- `created_at` - Sort by creation date (ascending)
- `-created_at` - Sort by creation date (descending)
- `distance` - Sort by distance (only when lat/lon provided)

---

## Complete Example Use Cases

### 1. Search Page with Filters

```bash
# User searches for apartments in London with WiFi and Pool,
# 2+ bedrooms, available Dec 20-25, 2025
GET /api/properties/?property_type=Apartment&city=London&amenities=WiFi,Pool&min_bedrooms=2&check_in=2025-12-20&check_out=2025-12-25&ordering=-base_price_per_night
```

### 2. Map View with Location Filter

```bash
# Show properties on map within 10km of a location
GET /api/properties/map/?latitude=51.5074&longitude=-0.1278&radius=10
```

### 3. Property Detail Page

```bash
# Get full property details
GET /api/properties/1/

# Check availability for specific dates
GET /api/properties/1/availability/?check_in=2025-12-20&check_out=2025-12-25

# Calculate total price
GET /api/properties/1/calculate_price/?check_in=2025-12-20&check_out=2025-12-25
```

### 4. Build Filter UI

```bash
# Get all available amenities for filter dropdown
GET /api/amenities/unique/
```

---

## Error Responses

### 400 Bad Request

```json
{
  "error": "Both check_in and check_out dates are required (YYYY-MM-DD)"
}
```

### 404 Not Found

```json
{
  "detail": "Not found."
}
```

### Validation Error

```json
{
  "property_type": ["Select a valid choice. invalid is not one of the available choices."]
}
```

---

## Notes

- All dates must be in `YYYY-MM-DD` format
- Coordinates use WGS84 (SRID 4326) - longitude, latitude order
- Distances are calculated using PostGIS geography type for accuracy
- Prices include seasonal multipliers when applicable
- Availability checks exclude properties with overlapping confirmed bookings
- The API returns paginated results by default (20 items per page)
