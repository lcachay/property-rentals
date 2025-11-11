"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Box, Typography, Chip, Paper } from "@mui/material";
import { Icon, LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icon in Leaflet with Next.js
import L from "leaflet";
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface PropertyLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  base_price_per_night: string;
  currency: string;
  property_type: string;
}

interface PropertyMapProps {
  properties: PropertyLocation[];
  center?: [number, number];
  zoom?: number;
  height?: string | number;
  onMarkerClick?: (propertyId: number) => void;
}

function ChangeView({ center, zoom }: { center: LatLngExpression; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function PropertyMap({ properties, center, zoom = 12, height = 400, onMarkerClick }: PropertyMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Paper
        elevation={0}
        sx={{
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "grey.100",
        }}
      >
        <Typography color='text.secondary'>Loading map...</Typography>
      </Paper>
    );
  }

  // Calculate center if not provided
  const mapCenter: LatLngExpression = center || [
    properties.length > 0 ? properties.reduce((sum, p) => sum + p.latitude, 0) / properties.length : 0,
    properties.length > 0 ? properties.reduce((sum, p) => sum + p.longitude, 0) / properties.length : 0,
  ];

  const customIcon = new Icon({
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  return (
    <Box sx={{ height, width: "100%", borderRadius: 2, overflow: "hidden" }}>
      <MapContainer center={mapCenter} zoom={zoom} style={{ height: "100%", width: "100%" }} scrollWheelZoom={true}>
        <ChangeView center={mapCenter} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        {properties.map((property) => (
          <Marker
            key={property.id}
            position={[property.latitude, property.longitude]}
            icon={customIcon}
            eventHandlers={{
              click: () => {
                if (onMarkerClick) {
                  onMarkerClick(property.id);
                }
              },
            }}
          >
            <Popup>
              <Box sx={{ minWidth: 200 }}>
                <Typography variant='subtitle1' fontWeight={600} gutterBottom>
                  {property.name}
                </Typography>
                <Typography variant='h6' color='primary' gutterBottom>
                  {property.currency} {parseFloat(property.base_price_per_night).toFixed(0)}
                  <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                    / night
                  </Typography>
                </Typography>
                <Chip
                  label={property.property_type.replace("_", " ")}
                  size='small'
                  sx={{ textTransform: "capitalize" }}
                />
              </Box>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Box>
  );
}
