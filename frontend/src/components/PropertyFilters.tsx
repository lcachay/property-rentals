"use client";

import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Slider,
  Chip,
  Stack,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormGroup,
  FormControlLabel,
  Checkbox,
  SelectChangeEvent,
} from "@mui/material";
import { ExpandMore as ExpandMoreIcon, FilterList as FilterListIcon, Clear as ClearIcon } from "@mui/icons-material";

export interface PropertyFilters {
  propertyTypes: string[];
  minPrice: number;
  maxPrice: number;
  bedrooms: number | null;
  bathrooms: number | null;
  maxGuests: number | null;
  amenities: string[];
  country: string;
  city: string;
}

interface PropertyFiltersProps {
  onFilterChange: (filters: PropertyFilters) => void;
  availableAmenities?: string[];
  availableCountries?: string[];
  availableCities?: string[];
}

const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "condo", label: "Condo" },
  { value: "villa", label: "Villa" },
  { value: "cottage", label: "Cottage" },
  { value: "studio", label: "Studio" },
];

const DEFAULT_FILTERS: PropertyFilters = {
  propertyTypes: [],
  minPrice: 0,
  maxPrice: 10000,
  bedrooms: null,
  bathrooms: null,
  maxGuests: null,
  amenities: [],
  country: "",
  city: "",
};

export default function PropertyFiltersComponent({
  onFilterChange,
  availableAmenities = [],
  availableCountries = [],
  availableCities = [],
}: PropertyFiltersProps) {
  const [filters, setFilters] = useState<PropertyFilters>(DEFAULT_FILTERS);
  const [priceRange, setPriceRange] = useState<number[]>([0, 10000]);

  const handlePropertyTypeChange = (type: string) => {
    const newTypes = filters.propertyTypes.includes(type)
      ? filters.propertyTypes.filter((t) => t !== type)
      : [...filters.propertyTypes, type];

    const newFilters = { ...filters, propertyTypes: newTypes };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handlePriceChange = (_event: Event, newValue: number | number[]) => {
    const value = newValue as number[];
    setPriceRange(value);
    const newFilters = { ...filters, minPrice: value[0], maxPrice: value[1] };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleAmenityChange = (amenity: string) => {
    const newAmenities = filters.amenities.includes(amenity)
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];

    const newFilters = { ...filters, amenities: newAmenities };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleSelectChange = (field: keyof PropertyFilters) => (event: SelectChangeEvent<any>) => {
    const value = event.target.value;
    const newFilters = {
      ...filters,
      [field]:
        value === "" ? (field === "bedrooms" || field === "bathrooms" || field === "maxGuests" ? null : "") : value,
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPriceRange([0, 10000]);
    onFilterChange(DEFAULT_FILTERS);
  };

  const hasActiveFilters =
    filters.propertyTypes.length > 0 ||
    filters.minPrice > 0 ||
    filters.maxPrice < 10000 ||
    filters.bedrooms !== null ||
    filters.bathrooms !== null ||
    filters.maxGuests !== null ||
    filters.amenities.length > 0 ||
    filters.country !== "" ||
    filters.city !== "";

  return (
    <Paper elevation={2} sx={{ p: 3, maxHeight: "calc(100vh - 100px)", overflowY: "auto" }}>
      <Stack spacing={2}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Stack direction='row' spacing={1} alignItems='center'>
            <FilterListIcon color='primary' />
            <Typography variant='h6' fontWeight={600}>
              Filters
            </Typography>
          </Stack>
          {hasActiveFilters && (
            <Button size='small' startIcon={<ClearIcon />} onClick={handleClearFilters} color='secondary'>
              Clear All
            </Button>
          )}
        </Box>

        {/* Property Type */}
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant='subtitle2' fontWeight={600}>
              Property Type
              {filters.propertyTypes.length > 0 && (
                <Chip label={filters.propertyTypes.length} size='small' color='primary' sx={{ ml: 1, height: 20 }} />
              )}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <FormGroup>
              {PROPERTY_TYPES.map((type) => (
                <FormControlLabel
                  key={type.value}
                  control={
                    <Checkbox
                      checked={filters.propertyTypes.includes(type.value)}
                      onChange={() => handlePropertyTypeChange(type.value)}
                      size='small'
                    />
                  }
                  label={type.label}
                />
              ))}
            </FormGroup>
          </AccordionDetails>
        </Accordion>

        {/* Price Range */}
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant='subtitle2' fontWeight={600}>
              Price Range (per night)
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              <Slider
                value={priceRange}
                onChange={handlePriceChange}
                valueLabelDisplay='auto'
                min={0}
                max={10000}
                step={50}
                marks={[
                  { value: 0, label: "$0" },
                  { value: 5000, label: "$5000" },
                  { value: 10000, label: "$10000" },
                ]}
              />
              <Stack direction='row' spacing={2}>
                <TextField
                  label='Min'
                  type='number'
                  size='small'
                  value={priceRange[0]}
                  InputProps={{ startAdornment: "$" }}
                  disabled
                  fullWidth
                />
                <TextField
                  label='Max'
                  type='number'
                  size='small'
                  value={priceRange[1]}
                  InputProps={{ startAdornment: "$" }}
                  disabled
                  fullWidth
                />
              </Stack>
            </Stack>
          </AccordionDetails>
        </Accordion>

        {/* Rooms & Guests */}
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant='subtitle2' fontWeight={600}>
              Rooms & Guests
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              <FormControl fullWidth size='small'>
                <InputLabel>Bedrooms</InputLabel>
                <Select value={filters.bedrooms ?? ""} onChange={handleSelectChange("bedrooms")} label='Bedrooms'>
                  <MenuItem value=''>Any</MenuItem>
                  <MenuItem value={1}>1+</MenuItem>
                  <MenuItem value={2}>2+</MenuItem>
                  <MenuItem value={3}>3+</MenuItem>
                  <MenuItem value={4}>4+</MenuItem>
                  <MenuItem value={5}>5+</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth size='small'>
                <InputLabel>Bathrooms</InputLabel>
                <Select value={filters.bathrooms ?? ""} onChange={handleSelectChange("bathrooms")} label='Bathrooms'>
                  <MenuItem value=''>Any</MenuItem>
                  <MenuItem value={1}>1+</MenuItem>
                  <MenuItem value={2}>2+</MenuItem>
                  <MenuItem value={3}>3+</MenuItem>
                  <MenuItem value={4}>4+</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth size='small'>
                <InputLabel>Max Guests</InputLabel>
                <Select value={filters.maxGuests ?? ""} onChange={handleSelectChange("maxGuests")} label='Max Guests'>
                  <MenuItem value=''>Any</MenuItem>
                  <MenuItem value={2}>2+</MenuItem>
                  <MenuItem value={4}>4+</MenuItem>
                  <MenuItem value={6}>6+</MenuItem>
                  <MenuItem value={8}>8+</MenuItem>
                  <MenuItem value={10}>10+</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </AccordionDetails>
        </Accordion>

        {/* Location */}
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant='subtitle2' fontWeight={600}>
              Location
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              <FormControl fullWidth size='small'>
                <InputLabel>Country</InputLabel>
                <Select value={filters.country} onChange={handleSelectChange("country")} label='Country'>
                  <MenuItem value=''>All Countries</MenuItem>
                  {availableCountries.map((country) => (
                    <MenuItem key={country} value={country}>
                      {country}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size='small'>
                <InputLabel>City</InputLabel>
                <Select
                  value={filters.city}
                  onChange={handleSelectChange("city")}
                  label='City'
                  disabled={!filters.country}
                >
                  <MenuItem value=''>All Cities</MenuItem>
                  {availableCities.map((city) => (
                    <MenuItem key={city} value={city}>
                      {city}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </AccordionDetails>
        </Accordion>

        {/* Amenities */}
        {availableAmenities.length > 0 && (
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant='subtitle2' fontWeight={600}>
                Amenities
                {filters.amenities.length > 0 && (
                  <Chip label={filters.amenities.length} size='small' color='primary' sx={{ ml: 1, height: 20 }} />
                )}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <FormGroup>
                {availableAmenities.slice(0, 10).map((amenity) => (
                  <FormControlLabel
                    key={amenity}
                    control={
                      <Checkbox
                        checked={filters.amenities.includes(amenity)}
                        onChange={() => handleAmenityChange(amenity)}
                        size='small'
                      />
                    }
                    label={amenity}
                  />
                ))}
              </FormGroup>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <Box sx={{ pt: 2 }}>
            <Typography variant='caption' color='text.secondary' gutterBottom>
              Active Filters:
            </Typography>
            <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap sx={{ mt: 1 }}>
              {filters.propertyTypes.map((type) => (
                <Chip
                  key={type}
                  label={type}
                  size='small'
                  onDelete={() => handlePropertyTypeChange(type)}
                  color='primary'
                  variant='outlined'
                />
              ))}
              {filters.bedrooms && (
                <Chip
                  label={`${filters.bedrooms}+ beds`}
                  size='small'
                  onDelete={() => {
                    const newFilters = { ...filters, bedrooms: null };
                    setFilters(newFilters);
                    onFilterChange(newFilters);
                  }}
                  color='primary'
                  variant='outlined'
                />
              )}
              {filters.bathrooms && (
                <Chip
                  label={`${filters.bathrooms}+ baths`}
                  size='small'
                  onDelete={() => {
                    const newFilters = { ...filters, bathrooms: null };
                    setFilters(newFilters);
                    onFilterChange(newFilters);
                  }}
                  color='primary'
                  variant='outlined'
                />
              )}
              {filters.country && (
                <Chip
                  label={filters.country}
                  size='small'
                  onDelete={() => {
                    const newFilters = { ...filters, country: "", city: "" };
                    setFilters(newFilters);
                    onFilterChange(newFilters);
                  }}
                  color='primary'
                  variant='outlined'
                />
              )}
              {filters.amenities.map((amenity) => (
                <Chip
                  key={amenity}
                  label={amenity}
                  size='small'
                  onDelete={() => handleAmenityChange(amenity)}
                  color='primary'
                  variant='outlined'
                />
              ))}
            </Stack>
          </Box>
        )}
      </Stack>
    </Paper>
  );
}
