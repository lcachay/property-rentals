"use client";

import { Property } from "@/types/property";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardMedia, Typography, Chip, Box, Stack, Divider } from "@mui/material";
import {
  Bed as BedIcon,
  Bathtub as BathtubIcon,
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Place as PlaceIcon,
} from "@mui/icons-material";

interface PropertyCardProps {
  property: Property;
  showDistance?: boolean;
}

export default function PropertyCard({ property, showDistance = false }: PropertyCardProps) {
  const {
    id,
    name,
    property_type,
    city,
    country,
    bedrooms,
    bathrooms,
    max_guests,
    base_price_per_night,
    calculated_price,
    primary_image,
    amenities,
    distance,
    is_available,
    currency,
  } = property;

  // Use calculated_price if available (when dates are selected), otherwise use base price
  const displayPrice = calculated_price > 0 ? calculated_price : parseFloat(base_price_per_night);
  const isDateRange = calculated_price !== parseFloat(base_price_per_night);

  return (
    <Link href={`/properties/${id}`} style={{ textDecoration: "none" }}>
      <Card
        component='article'
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          cursor: "pointer",
          "&:hover": {
            transform: "translateY(-4px)",
          },
        }}
        role='button'
        aria-label={`View details for ${name}`}
      >
        <Box sx={{ position: "relative" }}>
          <CardMedia
            component='div'
            sx={{
              height: 240,
              position: "relative",
              bgcolor: "grey.200",
            }}
          >
            {primary_image ? (
              <Image
                src={primary_image}
                alt={name}
                fill
                style={{ objectFit: "cover" }}
                sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
              />
            ) : (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "text.secondary",
                }}
              >
                No image available
              </Box>
            )}
          </CardMedia>

          <Box sx={{ position: "absolute", top: 8, right: 8 }}>
            {is_available === false && <Chip icon={<CancelIcon />} label='Not Available' color='error' size='small' />}
            {is_available === true && (
              <Chip icon={<CheckCircleIcon />} label='Available' color='success' size='small' />
            )}
          </Box>

          {showDistance && distance !== null && (
            <Box sx={{ position: "absolute", top: 8, left: 8 }}>
              <Chip icon={<PlaceIcon />} label={`${distance.toFixed(1)} km`} color='primary' size='small' />
            </Box>
          )}
        </Box>

        <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
          <Typography
            variant='h6'
            component='h3'
            gutterBottom
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {name}
          </Typography>

          <Typography variant='body2' color='text.secondary' gutterBottom>
            {city}, {country}
          </Typography>

          <Stack direction='row' spacing={2} alignItems='center' sx={{ my: 1.5 }} aria-label='Property features'>
            <Stack direction='row' spacing={0.5} alignItems='center'>
              <BedIcon fontSize='small' color='action' />
              <Typography variant='body2' color='text.secondary'>
                {bedrooms}
              </Typography>
            </Stack>
            <Stack direction='row' spacing={0.5} alignItems='center'>
              <BathtubIcon fontSize='small' color='action' />
              <Typography variant='body2' color='text.secondary'>
                {bathrooms}
              </Typography>
            </Stack>
            <Stack direction='row' spacing={0.5} alignItems='center'>
              <PeopleIcon fontSize='small' color='action' />
              <Typography variant='body2' color='text.secondary'>
                {max_guests}
              </Typography>
            </Stack>
          </Stack>

          <Stack direction='row' spacing={1} flexWrap='wrap' sx={{ my: 1.5, flexGrow: 1 }} useFlexGap>
            {amenities.slice(0, 3).map((amenity, index) => (
              <Chip key={index} label={amenity} size='small' variant='outlined' />
            ))}
            {amenities.length > 3 && (
              <Typography variant='caption' color='text.secondary' sx={{ alignSelf: "center" }}>
                +{amenities.length - 3} more
              </Typography>
            )}
          </Stack>

          <Divider sx={{ my: 1.5 }} />

          <Stack direction='row' justifyContent='space-between' alignItems='center'>
            <Box>
              <Typography variant='h6' component='span' color='primary' sx={{ fontWeight: "bold" }}>
                {currency} {displayPrice.toFixed(0)}
              </Typography>
              <Typography variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                {isDateRange ? "total" : "/ night"}
              </Typography>
            </Box>
            <Chip
              label={property_type.replace("_", " ")}
              size='small'
              variant='filled'
              sx={{ textTransform: "capitalize" }}
            />
          </Stack>
        </CardContent>
      </Card>
    </Link>
  );
}
