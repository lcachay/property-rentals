"use client";

import { useState, useEffect } from "react";
import { propertyAPI } from "@/services/api";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Carousel from "react-material-ui-carousel";
import PropertyMap from "@/components/PropertyMap";
import BookingCalendar from "@/components/BookingCalendar";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import Grid from "@mui/material/Grid2";
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Stack,
  Divider,
  IconButton,
  AppBar,
  Toolbar,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Bed as BedIcon,
  Bathtub as BathtubIcon,
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
  LocationOn as LocationOnIcon,
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
} from "@mui/icons-material";

interface PropertyPageProps {
  params: {
    id: string;
  };
}

export default function PropertyPage({ params }: PropertyPageProps) {
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    propertyAPI
      .getProperty(parseInt(params.id))
      .then(setProperty)
      .catch((e) => {
        console.error("Error fetching property:", e);
        notFound();
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!property) {
    notFound();
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position='static' color='default' elevation={1} sx={{ bgcolor: "background.paper" }}>
        <Container maxWidth='xl'>
          <Toolbar disableGutters>
            <IconButton component={Link} href='/' edge='start' aria-label='back to properties' sx={{ mr: 2 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant='h6' component='h1' sx={{ flexGrow: 1 }}>
              Property Details
            </Typography>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth='xl' component='main' sx={{ py: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant='h3' component='h2' gutterBottom fontWeight={700}>
            {property.name}
          </Typography>
          <Stack direction='row' spacing={1} alignItems='center'>
            <LocationOnIcon color='action' fontSize='small' />
            <Typography variant='h6' color='text.secondary'>
              {property.address}, {property.city}, {property.country}
            </Typography>
          </Stack>
        </Box>

        {property.images && property.images.length > 0 ? (
          <Paper
            elevation={3}
            sx={{
              mb: 4,
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <Carousel
              autoPlay={false}
              navButtonsAlwaysVisible
              indicators
              animation='slide'
              duration={500}
              sx={{
                height: { xs: 300, sm: 400, md: 500 },
              }}
            >
              {property.images.map((image: any, index: number) => (
                <Box
                  key={image.id}
                  sx={{
                    position: "relative",
                    height: { xs: 300, sm: 400, md: 500 },
                    width: "100%",
                    bgcolor: "grey.200",
                  }}
                >
                  <Image
                    src={image.image_url}
                    alt={`${property.name} - Image ${index + 1}`}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes='100vw'
                    priority={index === 0}
                  />
                  {image.is_primary && (
                    <Chip
                      label='Primary Photo'
                      color='primary'
                      size='small'
                      sx={{
                        position: "absolute",
                        top: 16,
                        left: 16,
                        fontWeight: 600,
                      }}
                    />
                  )}
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 16,
                      right: 16,
                      bgcolor: "rgba(0, 0, 0, 0.6)",
                      color: "white",
                      px: 2,
                      py: 0.5,
                      borderRadius: 1,
                    }}
                  >
                    <Typography variant='caption' fontWeight={500}>
                      {index + 1} / {property.images.length}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Carousel>
          </Paper>
        ) : (
          <Paper
            elevation={0}
            sx={{
              height: 400,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: "grey.200",
              mb: 4,
              borderRadius: 2,
            }}
          >
            <Typography color='text.secondary'>No images available</Typography>
          </Paper>
        )}

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card component='section' aria-label='Property details' sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant='h5' component='h3' gutterBottom fontWeight={600}>
                  Property Details
                </Typography>

                <Stack direction='row' spacing={4} sx={{ my: 3 }} flexWrap='wrap' useFlexGap>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <BedIcon color='action' />
                    <Box>
                      <Typography variant='h6' component='span'>
                        {property.bedrooms}
                      </Typography>
                      <Typography variant='body2' color='text.secondary' component='span' sx={{ ml: 0.5 }}>
                        Bedrooms
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction='row' spacing={1} alignItems='center'>
                    <BathtubIcon color='action' />
                    <Box>
                      <Typography variant='h6' component='span'>
                        {property.bathrooms}
                      </Typography>
                      <Typography variant='body2' color='text.secondary' component='span' sx={{ ml: 0.5 }}>
                        Bathrooms
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction='row' spacing={1} alignItems='center'>
                    <PeopleIcon color='action' />
                    <Box>
                      <Typography variant='h6' component='span'>
                        {property.max_guests}
                      </Typography>
                      <Typography variant='body2' color='text.secondary' component='span' sx={{ ml: 0.5 }}>
                        Guests
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Typography variant='h6' component='h4' gutterBottom fontWeight={600}>
                  Description
                </Typography>
                <Typography variant='body1' color='text.secondary' paragraph>
                  {property.description}
                </Typography>
              </CardContent>
            </Card>

            {property.amenities && property.amenities.length > 0 && (
              <Card component='section' aria-label='Amenities' sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant='h5' component='h3' gutterBottom fontWeight={600}>
                    Amenities
                  </Typography>
                  <Stack direction='row' spacing={2} flexWrap='wrap' useFlexGap>
                    {property.amenities.map((amenity: any) => (
                      <Box key={amenity.id} sx={{ minWidth: { xs: "100%", sm: "45%", md: "30%" } }}>
                        <Stack direction='row' spacing={1} alignItems='center'>
                          <CheckCircleIcon color='success' fontSize='small' />
                          <Typography variant='body2'>{amenity.amenity}</Typography>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}

            <Card component='section' aria-label='Location' sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant='h5' component='h3' gutterBottom fontWeight={600}>
                  Location
                </Typography>
                <Stack spacing={2}>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <LocationOnIcon color='action' />
                    <Typography variant='body1'>{property.address}</Typography>
                  </Stack>
                  <Stack direction='row' spacing={1} alignItems='center'>
                    <LocationOnIcon color='action' />
                    <Typography variant='body1'>
                      {property.city}, {property.country}
                    </Typography>
                  </Stack>
                  {property.latitude && property.longitude && (
                    <>
                      <Typography variant='caption' color='text.secondary'>
                        Coordinates: {property.latitude.toFixed(4)}, {property.longitude.toFixed(4)}
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        <PropertyMap
                          properties={[
                            {
                              id: property.id,
                              name: property.name,
                              latitude: property.latitude,
                              longitude: property.longitude,
                              base_price_per_night: property.base_price_per_night,
                              currency: property.currency,
                              property_type: property.property_type,
                            },
                          ]}
                          center={[property.latitude, property.longitude]}
                          zoom={15}
                          height={300}
                        />
                      </Box>
                    </>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {property.pricing_rules && property.pricing_rules.length > 0 && (
              <Card component='section' aria-label='Seasonal pricing' sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant='h5' component='h3' gutterBottom fontWeight={600}>
                    Seasonal Pricing
                  </Typography>
                  <List>
                    {property.pricing_rules.map((rule: any) => (
                      <ListItem
                        key={rule.id}
                        sx={{
                          bgcolor: "grey.50",
                          borderRadius: 1,
                          mb: 1,
                        }}
                      >
                        <ListItemIcon>
                          <EventIcon color='action' />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant='body1' fontWeight={500}>
                              {new Date(rule.start_date).toLocaleDateString()} -{" "}
                              {new Date(rule.end_date).toLocaleDateString()}
                            </Typography>
                          }
                        />
                        <Chip label={`${parseFloat(rule.price_multiplier)}x`} color='primary' size='small' />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            )}

            <Card component='section' aria-label='Availability overview' sx={{ mb: 3 }}>
              <CardContent>
                <AvailabilityCalendar
                  unavailableDates={property.unavailable_dates || []}
                  pricingRules={property.pricing_rules || []}
                  title='Property Availability'
                />
              </CardContent>
            </Card>

            {property.unavailable_dates && property.unavailable_dates.length > 0 && (
              <Card component='section' aria-label='Booked dates'>
                <CardContent>
                  <Typography variant='h5' component='h3' gutterBottom fontWeight={600}>
                    Booked Dates
                  </Typography>
                  <List>
                    {property.unavailable_dates.slice(0, 5).map((booking: any, index: number) => (
                      <ListItem
                        key={index}
                        sx={{
                          bgcolor: "error.lighter",
                          borderRadius: 1,
                          mb: 1,
                        }}
                      >
                        <ListItemIcon>
                          <EventIcon color='error' />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant='body2'>
                              {new Date(booking.check_in).toLocaleDateString()} -{" "}
                              {new Date(booking.check_out).toLocaleDateString()}
                            </Typography>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                  {property.unavailable_dates.length > 5 && (
                    <Typography
                      variant='caption'
                      color='text.secondary'
                      sx={{ display: "block", textAlign: "center", mt: 2 }}
                    >
                      +{property.unavailable_dates.length - 5} more booked dates
                    </Typography>
                  )}
                </CardContent>
              </Card>
            )}
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={3} sx={{ position: "sticky", top: 16 }}>
              <Card component='aside' aria-label='Booking information'>
                <CardContent>
                  <Stack spacing={3}>
                    <Box>
                      <Stack direction='row' spacing={1} alignItems='baseline'>
                        <AttachMoneyIcon color='primary' />
                        <Typography variant='h4' component='span' color='primary' fontWeight={700}>
                          {property.currency} {parseFloat(property.base_price_per_night).toFixed(0)}
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                          / night
                        </Typography>
                      </Stack>
                    </Box>

                    <Divider />

                    <Stack spacing={2}>
                      <Box>
                        <Typography variant='caption' color='text.secondary'>
                          Property Type
                        </Typography>
                        <Typography variant='body1' sx={{ textTransform: "capitalize" }}>
                          {property.property_type}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant='caption' color='text.secondary'>
                          Total Images
                        </Typography>
                        <Typography variant='body1'>{property.images?.length || 0}</Typography>
                      </Box>
                    </Stack>

                    <Divider />

                    <Box>
                      <Typography variant='caption' color='text.secondary'>
                        Property ID
                      </Typography>
                      <Typography variant='body1' fontFamily='monospace'>
                        #{property.id}
                      </Typography>
                    </Box>

                    <Typography variant='caption' color='text.secondary' sx={{ textAlign: "center" }}>
                      Created: {new Date(property.created_at).toLocaleDateString()}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>

              <BookingCalendar
                propertyId={property.id}
                basePrice={parseFloat(property.base_price_per_night)}
                currency={property.currency}
                unavailableDates={property.unavailable_dates || []}
                pricingRules={property.pricing_rules || []}
                variant='compact'
              />
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
