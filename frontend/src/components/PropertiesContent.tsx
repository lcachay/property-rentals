"use client";

import { useState, useEffect, useMemo } from "react";
import { Property } from "@/types/property";
import { propertyAPI } from "@/services/api";
import PropertyCard from "@/components/PropertyCard";
import PropertyMap from "@/components/PropertyMap";
import LocationSearch from "@/components/LocationSearch";
import PropertyFiltersComponent, { PropertyFilters } from "@/components/PropertyFilters";
import {
  Container,
  Typography,
  Box,
  Alert,
  AlertTitle,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Drawer,
  IconButton,
  useMediaQuery,
  useTheme,
  Fab,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import {
  GridView as GridViewIcon,
  Map as MapIcon,
  FilterList as FilterListIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <div role='tabpanel' hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function PropertiesContent() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [properties, setProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [searchLocation, setSearchLocation] = useState<{ lat: number; lng: number; radius: number } | null>(null);
  const [filters, setFilters] = useState<PropertyFilters>({
    propertyTypes: [],
    minPrice: 0,
    maxPrice: 10000,
    bedrooms: null,
    bathrooms: null,
    maxGuests: null,
    amenities: [],
    country: "",
    city: "",
  });
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  useEffect(() => {
    loadProperties();
  }, []);

  // Apply filters whenever properties or filters change
  useEffect(() => {
    applyFilters();
  }, [properties, filters, searchLocation]);

  // Extract unique values for filter options
  const availableAmenities = useMemo(() => {
    const amenitiesSet = new Set<string>();
    properties.forEach((p) => p.amenities.forEach((a) => amenitiesSet.add(a)));
    return Array.from(amenitiesSet).sort();
  }, [properties]);

  const availableCountries = useMemo(() => {
    const countries = new Set(properties.map((p) => p.country));
    return Array.from(countries).sort();
  }, [properties]);

  const availableCities = useMemo(() => {
    if (!filters.country) return [];
    const cities = new Set(properties.filter((p) => p.country === filters.country).map((p) => p.city));
    return Array.from(cities).sort();
  }, [properties, filters.country]);

  const loadProperties = async () => {
    try {
      setLoading(true);
      const response = await propertyAPI.getProperties({ page: 1 });
      setProperties(response.results);
      setFilteredProperties(response.results);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load properties");
      console.error("Error fetching properties:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSearch = async (latitude: number, longitude: number, radius: number) => {
    try {
      setLoading(true);
      const response = await propertyAPI.getNearbyProperties(latitude, longitude, radius);
      setProperties(response.properties);
      setSearchLocation({ lat: latitude, lng: longitude, radius });
      setError(null);
    } catch (e) {
      setError("Failed to search properties by location");
      console.error("Error searching by location:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = async () => {
    setSearchLocation(null);
    await loadProperties();
  };

  const handleFilterChange = (newFilters: PropertyFilters) => {
    setFilters(newFilters);
  };

  const applyFilters = () => {
    let filtered = [...properties];

    // Property type filter (case-insensitive comparison)
    if (filters.propertyTypes.length > 0) {
      filtered = filtered.filter((p) =>
        filters.propertyTypes.some((type) => type.toLowerCase() === p.property_type.toLowerCase())
      );
    }

    // Price filter
    const minPrice = filters.minPrice;
    const maxPrice = filters.maxPrice;
    filtered = filtered.filter((p) => {
      const price = parseFloat(p.base_price_per_night);
      return price >= minPrice && price <= maxPrice;
    });

    // Bedrooms filter
    if (filters.bedrooms !== null) {
      filtered = filtered.filter((p) => p.bedrooms >= filters.bedrooms!);
    }

    // Bathrooms filter
    if (filters.bathrooms !== null) {
      filtered = filtered.filter((p) => parseFloat(p.bathrooms) >= filters.bathrooms!);
    }

    // Max guests filter
    if (filters.maxGuests !== null) {
      filtered = filtered.filter((p) => p.max_guests >= filters.maxGuests!);
    }

    // Amenities filter (property must have ALL selected amenities)
    if (filters.amenities.length > 0) {
      filtered = filtered.filter((p) => filters.amenities.every((amenity) => p.amenities.includes(amenity)));
    }

    // Country filter
    if (filters.country) {
      filtered = filtered.filter((p) => p.country === filters.country);
    }

    // City filter
    if (filters.city) {
      filtered = filtered.filter((p) => p.city === filters.city);
    }

    setFilteredProperties(filtered);
  };

  const propertyLocations = filteredProperties.map((p) => ({
    id: p.id,
    name: p.name,
    latitude: p.latitude,
    longitude: p.longitude,
    base_price_per_night: p.base_price_per_night,
    currency: p.currency,
    property_type: p.property_type,
  }));

  return (
    <Container maxWidth='xl' sx={{ py: { xs: 4, md: 6 } }}>
      {/* Location Search */}
      <Box sx={{ mb: 4 }}>
        <LocationSearch onSearch={handleLocationSearch} defaultRadius={10} />
        {searchLocation && (
          <Alert severity='info' sx={{ mt: 2 }} onClose={handleClearSearch}>
            Showing properties within {searchLocation.radius}km of ({searchLocation.lat.toFixed(4)},{" "}
            {searchLocation.lng.toFixed(4)})
          </Alert>
        )}
      </Box>

      {/* Error Message */}
      {error && (
        <Alert severity='error' sx={{ mb: 4 }}>
          <AlertTitle>Error</AlertTitle>
          {error}
          <Typography variant='body2' sx={{ mt: 1 }}>
            Make sure the Django backend is running at http://localhost:8000
          </Typography>
        </Alert>
      )}

      {/* Main Content with Filters */}
      <Grid container spacing={3}>
        {/* Filters Sidebar - Desktop */}
        {!isMobile && (
          <Grid size={{ xs: 12, md: 3 }}>
            <Box sx={{ position: "sticky", top: 20, maxHeight: "calc(100vh - 40px)" }}>
              <PropertyFiltersComponent
                onFilterChange={handleFilterChange}
                availableAmenities={availableAmenities}
                availableCountries={availableCountries}
                availableCities={availableCities}
              />
            </Box>
          </Grid>
        )}

        {/* Properties List */}
        <Grid size={{ xs: 12, md: isMobile ? 12 : 9 }}>
          {/* Results Header */}
          <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant='h6' color='text.secondary'>
              {filteredProperties.length} {filteredProperties.length === 1 ? "property" : "properties"} found
            </Typography>
            {isMobile && (
              <IconButton color='primary' onClick={() => setFilterDrawerOpen(true)} sx={{ ml: 2 }}>
                <FilterListIcon />
              </IconButton>
            )}
          </Box>

          {/* Tabs for Grid/Map View */}
          <Paper sx={{ mb: 3 }}>
            <Tabs
              value={tabValue}
              onChange={(_, newValue) => setTabValue(newValue)}
              aria-label='property view tabs'
              centered
            >
              <Tab icon={<GridViewIcon />} label='Grid View' />
              <Tab icon={<MapIcon />} label='Map View' />
            </Tabs>
          </Paper>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* Grid View */}
              <TabPanel value={tabValue} index={0}>
                {filteredProperties.length > 0 ? (
                  <Grid container spacing={3}>
                    {filteredProperties.map((property) => (
                      <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={property.id}>
                        <PropertyCard property={property} showDistance={searchLocation !== null} />
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Paper
                    elevation={0}
                    sx={{
                      textAlign: "center",
                      py: 12,
                      bgcolor: "background.paper",
                    }}
                  >
                    <Typography variant='h6' color='text.secondary'>
                      No properties found matching your criteria.
                    </Typography>
                    <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                      Try adjusting your filters or search location.
                    </Typography>
                  </Paper>
                )}
              </TabPanel>

              {/* Map View */}
              <TabPanel value={tabValue} index={1}>
                {propertyLocations.length > 0 ? (
                  <PropertyMap
                    properties={propertyLocations}
                    center={searchLocation ? [searchLocation.lat, searchLocation.lng] : undefined}
                    zoom={searchLocation ? 12 : 6}
                    height={600}
                    onMarkerClick={(id) => {
                      window.open(`/properties/${id}`, "_blank");
                    }}
                  />
                ) : (
                  <Paper
                    elevation={0}
                    sx={{
                      textAlign: "center",
                      py: 12,
                      bgcolor: "background.paper",
                    }}
                  >
                    <Typography variant='h6' color='text.secondary'>
                      No properties to display on map.
                    </Typography>
                  </Paper>
                )}
              </TabPanel>
            </>
          )}
        </Grid>
      </Grid>

      {/* Mobile Filter Drawer */}
      <Drawer
        anchor='right'
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: "80%",
            maxWidth: 400,
            p: 2,
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2, flexShrink: 0 }}>
          <Typography variant='h6' fontWeight={600}>
            Filters
          </Typography>
          <IconButton onClick={() => setFilterDrawerOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Box sx={{ flexGrow: 1, overflowY: "auto" }}>
          <PropertyFiltersComponent
            onFilterChange={(newFilters) => {
              handleFilterChange(newFilters);
              setFilterDrawerOpen(false);
            }}
            availableAmenities={availableAmenities}
            availableCountries={availableCountries}
            availableCities={availableCities}
          />
        </Box>
      </Drawer>

      {/* Mobile FAB for Filters */}
      {isMobile && (
        <Fab
          color='primary'
          aria-label='filters'
          onClick={() => setFilterDrawerOpen(true)}
          sx={{
            position: "fixed",
            bottom: 16,
            right: 16,
          }}
        >
          <FilterListIcon />
        </Fab>
      )}
    </Container>
  );
}
