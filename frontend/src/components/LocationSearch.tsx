"use client";

import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Stack,
  Typography,
  Paper,
  InputAdornment,
  Slider,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  MyLocation as MyLocationIcon,
  Search as SearchIcon,
  TravelExplore as TravelExploreIcon,
  LocationOn as LocationOnIcon,
} from "@mui/icons-material";

interface LocationSearchProps {
  onSearch: (latitude: number, longitude: number, radius: number) => void;
  onGetCurrentLocation?: () => void;
  defaultRadius?: number;
}

export default function LocationSearch({ onSearch, onGetCurrentLocation, defaultRadius = 10 }: LocationSearchProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [radius, setRadius] = useState<number>(defaultRadius);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError("Please enter a location to search");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Use Nominatim OpenStreetMap geocoding service
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );

      const data = await response.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        onSearch(lat, lng, radius);
      } else {
        setError("Location not found. Please try a different search term.");
      }
    } catch (err) {
      setError("Failed to search location. Please try again.");
      console.error("Geocoding error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetCurrentLocation = () => {
    setLoading(true);
    setError(null);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          onSearch(lat, lng, radius);
          setLoading(false);
          if (onGetCurrentLocation) {
            onGetCurrentLocation();
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          setError("Unable to get your location. Please enter a location manually.");
          setLoading(false);
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 3 }}>
      <Stack spacing={3}>
        <Box>
          <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
            <TravelExploreIcon color='primary' />
            <Typography variant='h6' fontWeight={600}>
              Search by Location
            </Typography>
          </Stack>
          <Typography variant='body2' color='text.secondary'>
            Enter a city, country, landmark, or use your current location
          </Typography>
        </Box>

        {error && (
          <Alert severity='error' onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <TextField
          label='Location'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          fullWidth
          placeholder='e.g., New York, Paris, Eiffel Tower, Tokyo Japan'
          disabled={loading}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <LocationOnIcon />
              </InputAdornment>
            ),
          }}
          helperText='Search by city, address, landmark, or point of interest'
        />

        <Box>
          <Typography variant='body2' color='text.secondary' gutterBottom>
            Search Radius: {radius} km
          </Typography>
          <Slider
            value={radius}
            onChange={(_, value) => setRadius(value as number)}
            min={1}
            max={100}
            step={1}
            marks={[
              { value: 1, label: "1km" },
              { value: 50, label: "50km" },
              { value: 100, label: "100km" },
            ]}
            valueLabelDisplay='auto'
            valueLabelFormat={(value) => `${value}km`}
            disabled={loading}
          />
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <Button
            variant='outlined'
            startIcon={loading ? <CircularProgress size={20} /> : <MyLocationIcon />}
            onClick={handleGetCurrentLocation}
            disabled={loading}
            fullWidth
          >
            {loading ? "Getting location..." : "Use My Location"}
          </Button>
          <Button
            variant='contained'
            startIcon={loading ? <CircularProgress size={20} /> : <SearchIcon />}
            onClick={handleSearch}
            disabled={!searchQuery.trim() || loading}
            fullWidth
          >
            {loading ? "Searching..." : "Search"}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
