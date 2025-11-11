"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  Alert,
  AlertTitle,
  Chip,
  CircularProgress,
  Divider,
} from "@mui/material";
import {
  Event as EventIcon,
  AttachMoney as AttachMoneyIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  CalendarMonth as CalendarMonthIcon,
} from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterLuxon } from "@mui/x-date-pickers/AdapterLuxon";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { StaticDatePicker } from "@mui/x-date-pickers/StaticDatePicker";
import { DateTime } from "luxon";
import { propertyAPI } from "@/services/api";
import { PriceCalculation, AvailabilityResponse } from "@/types/property";

interface BookingCalendarProps {
  propertyId: number;
  basePrice: number;
  currency: string;
  unavailableDates?: Array<{ check_in: string; check_out: string }>;
  pricingRules?: Array<{ start_date: string; end_date: string; price_multiplier: string }>;
  variant?: "static" | "compact";
}

export default function BookingCalendar({
  propertyId,
  basePrice,
  currency,
  unavailableDates = [],
  pricingRules = [],
  variant = "static",
}: BookingCalendarProps) {
  const [checkIn, setCheckIn] = useState<DateTime | null>(null);
  const [checkOut, setCheckOut] = useState<DateTime | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [priceCalculation, setPriceCalculation] = useState<PriceCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset availability when dates change
  useEffect(() => {
    setIsAvailable(null);
    setPriceCalculation(null);
    setError(null);
  }, [checkIn, checkOut]);

  // Helper to convert any date to start of day for comparison (returns JS Date)
  const toStartOfDay = (date: Date | DateTime): Date => {
    if (!date) return new Date();
    
    if ((date as any).isLuxonDateTime) {
      return (date as DateTime).startOf("day").toJSDate();
    }
    
    // It's a vanilla JS Date
    const d = new Date(date.valueOf());
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // Helper to convert any date to end of day for comparison (returns JS Date)
  const toEndOfDay = (date: Date | DateTime): Date => {
    if (!date) return new Date();
    
    if ((date as any).isLuxonDateTime) {
      return (date as DateTime).endOf("day").toJSDate();
    }
    
    // It's a vanilla JS Date
    const d = new Date(date.valueOf());
    d.setHours(23, 59, 59, 999);
    return d;
  };

  const isDateUnavailable = (date: Date | DateTime): boolean => {
    const dateStart = toStartOfDay(date);
    return unavailableDates.some(({ check_in, check_out }) => {
      const start = toStartOfDay(new Date(check_in));
      const end = toEndOfDay(new Date(check_out));
      return dateStart >= start && dateStart <= end;
    });
  };

  const shouldDisableDate = (date: Date | DateTime): boolean => {
    const today = toStartOfDay(new Date());
    const dateToCheck = toStartOfDay(date);
    
    // Disable past dates
    if (dateToCheck < today) {
      return true;
    }

    // Disable already booked dates
    return isDateUnavailable(date);
  };

  const handleCheckAvailability = async () => {
    if (!checkIn || !checkOut) {
      setError("Please select both check-in and check-out dates");
      return;
    }

    // Compare using milliseconds to avoid any Luxon comparison issues
    if (checkOut.toMillis() < checkIn.toMillis()) {
      setError("Check-out date must be after check-in date");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Format dates as ISO strings (YYYY-MM-DD) - Luxon DateTime objects
      const checkInISO = checkIn.toISODate();
      const checkOutISO = checkOut.toISODate();

      const [availabilityResponse, priceResponse] = await Promise.all([
        propertyAPI.checkAvailability(propertyId, checkInISO!, checkOutISO!),
        propertyAPI.calculatePrice(propertyId, checkInISO!, checkOutISO!),
      ]);

      setIsAvailable(availabilityResponse.is_available);
      setPriceCalculation(priceResponse);
    } catch (err) {
      console.error("Error checking availability:", err);
      setError("Failed to check availability. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const numberOfNights = checkIn && checkOut ? Math.floor(checkOut.diff(checkIn, "days").days) : 0;

  if (variant === "compact") {
    return (
      <LocalizationProvider dateAdapter={AdapterLuxon}>
        <Paper elevation={2} sx={{ p: 3 }}>
          <Stack spacing={3}>
            <Box>
              <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
                <CalendarMonthIcon color='primary' />
                <Typography variant='h6' fontWeight={600}>
                  Select Dates
                </Typography>
              </Stack>
              <Typography variant='body2' color='text.secondary'>
                Choose your check-in and check-out dates
              </Typography>
            </Box>

            <Stack spacing={2}>
              <DatePicker
                label='Check-in Date'
                value={checkIn}
                onChange={(newValue) => setCheckIn(newValue)}
                shouldDisableDate={shouldDisableDate}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    helperText: "Select your arrival date",
                  },
                }}
              />

              <DatePicker
                label='Check-out Date'
                value={checkOut}
                onChange={(newValue) => setCheckOut(newValue)}
                shouldDisableDate={shouldDisableDate}
                minDate={checkIn ?? undefined}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    helperText: "Select your departure date",
                  },
                }}
              />
            </Stack>

            {numberOfNights > 0 && (
              <Alert severity='info' icon={<EventIcon />}>
                <Typography variant='body2'>
                  {numberOfNights} night{numberOfNights !== 1 ? "s" : ""}
                </Typography>
              </Alert>
            )}

            {error && <Alert severity='error'>{error}</Alert>}

            {isAvailable !== null && (
              <Alert
                severity={isAvailable ? "success" : "error"}
                icon={isAvailable ? <CheckCircleIcon /> : <CancelIcon />}
              >
                <AlertTitle>{isAvailable ? "Available" : "Not Available"}</AlertTitle>
                {isAvailable
                  ? "This property is available for your selected dates!"
                  : "Sorry, this property is not available for the selected dates."}
              </Alert>
            )}

            {priceCalculation && isAvailable && (
              <Paper variant='outlined' sx={{ p: 2, bgcolor: "rgba(25, 118, 210, 0.08)" }}>
                <Stack spacing={1}>
                  <Typography variant='caption' color='text.secondary'>
                    Price Breakdown
                  </Typography>
                  <Stack direction='row' justifyContent='space-between'>
                    <Typography variant='body2'>
                      {currency} {priceCalculation.base_price_per_night.toFixed(2)} × {numberOfNights} night
                      {numberOfNights !== 1 ? "s" : ""}
                    </Typography>
                    <Typography variant='body2' fontWeight={500}>
                      {currency} {parseFloat(priceCalculation.total_price).toFixed(2)}
                    </Typography>
                  </Stack>
                  {priceCalculation.daily_breakdown &&
                    priceCalculation.daily_breakdown.some((d: any) => d.multiplier !== 1.0) && (
                      <Stack direction='row' justifyContent='space-between'>
                        <Typography variant='body2' color='warning.main'>
                          Seasonal pricing applied
                        </Typography>
                      </Stack>
                    )}
                  <Divider />
                  <Stack direction='row' justifyContent='space-between' alignItems='center'>
                    <Typography variant='h6' fontWeight={700}>
                      Total
                    </Typography>
                    <Stack direction='row' spacing={0.5} alignItems='baseline'>
                      <AttachMoneyIcon color='primary' fontSize='small' />
                      <Typography variant='h5' color='primary' fontWeight={700}>
                        {currency} {parseFloat(priceCalculation.total_price).toFixed(2)}
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
              </Paper>
            )}

            <Button
              variant='contained'
              size='large'
              fullWidth
              onClick={handleCheckAvailability}
              disabled={!checkIn || !checkOut || loading}
              startIcon={loading ? <CircularProgress size={20} /> : <EventIcon />}
            >
              {loading ? "Checking..." : "Check Availability & Price"}
            </Button>
          </Stack>
        </Paper>
      </LocalizationProvider>
    );
  }

  // Static calendar variant
  return (
    <LocalizationProvider dateAdapter={AdapterLuxon}>
      <Paper elevation={2} sx={{ p: 3 }}>
        <Stack spacing={3}>
          <Box>
            <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
              <CalendarMonthIcon color='primary' />
              <Typography variant='h5' fontWeight={600}>
                Booking Calendar
              </Typography>
            </Stack>
            <Typography variant='body2' color='text.secondary'>
              Select your check-in and check-out dates. Unavailable dates are disabled.
            </Typography>
          </Box>

          {/* Legend */}
          <Stack direction='row' spacing={2} flexWrap='wrap' useFlexGap>
            <Chip label='Selected' size='small' sx={{ bgcolor: "primary.main", color: "white" }} />
            <Chip label='Available' size='small' variant='outlined' />
            <Chip label='Unavailable' size='small' sx={{ bgcolor: "rgba(211, 47, 47, 0.12)", color: "error.dark" }} />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant='subtitle2' gutterBottom fontWeight={600}>
                Check-in Date
              </Typography>
              <StaticDatePicker
                value={checkIn}
                onChange={(newValue) => setCheckIn(newValue)}
                shouldDisableDate={shouldDisableDate}
                slotProps={{
                  actionBar: { actions: ["clear", "today"] },
                }}
              />
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant='subtitle2' gutterBottom fontWeight={600}>
                Check-out Date
              </Typography>
              <StaticDatePicker
                value={checkOut}
                onChange={(newValue) => setCheckOut(newValue)}
                shouldDisableDate={shouldDisableDate}
                minDate={checkIn ?? undefined}
                slotProps={{
                  actionBar: { actions: ["clear", "today"] },
                }}
              />
            </Box>
          </Stack>

          {numberOfNights > 0 && (
            <Alert severity='info' icon={<EventIcon />}>
              <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap'>
                <Typography variant='body2'>
                  <strong>{numberOfNights}</strong> night{numberOfNights !== 1 ? "s" : ""}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {checkIn?.toFormat("LLL d, yyyy")} → {checkOut?.toFormat("LLL d, yyyy")}
                </Typography>
              </Stack>
            </Alert>
          )}

          {error && <Alert severity='error'>{error}</Alert>}

          {isAvailable !== null && (
            <Alert
              severity={isAvailable ? "success" : "error"}
              icon={isAvailable ? <CheckCircleIcon /> : <CancelIcon />}
            >
              <AlertTitle>{isAvailable ? "Available" : "Not Available"}</AlertTitle>
              {isAvailable
                ? "This property is available for your selected dates!"
                : "Sorry, this property is not available for the selected dates."}
            </Alert>
          )}

          {priceCalculation && isAvailable && (
            <Paper variant='outlined' sx={{ p: 3, bgcolor: "rgba(25, 118, 210, 0.08)" }}>
              <Stack spacing={2}>
                <Typography variant='h6' fontWeight={600}>
                  Price Breakdown
                </Typography>
                <Stack spacing={1.5}>
                  <Stack direction='row' justifyContent='space-between'>
                    <Typography variant='body1'>
                      {currency} {priceCalculation.base_price_per_night.toFixed(2)} × {numberOfNights} night
                      {numberOfNights !== 1 ? "s" : ""}
                    </Typography>
                    <Typography variant='body1' fontWeight={500}>
                      {currency} {parseFloat(priceCalculation.total_price).toFixed(2)}
                    </Typography>
                  </Stack>
                  {priceCalculation.daily_breakdown &&
                    priceCalculation.daily_breakdown.some((d: any) => d.multiplier !== 1.0) && (
                      <Alert severity='warning' sx={{ py: 0.5 }}>
                        <Typography variant='caption'>Seasonal pricing applies to your dates</Typography>
                      </Alert>
                    )}
                  <Divider />
                  <Stack direction='row' justifyContent='space-between' alignItems='center'>
                    <Typography variant='h5' fontWeight={700}>
                      Total Price
                    </Typography>
                    <Stack direction='row' spacing={0.5} alignItems='baseline'>
                      <AttachMoneyIcon color='primary' />
                      <Typography variant='h4' color='primary' fontWeight={700}>
                        {currency} {parseFloat(priceCalculation.total_price).toFixed(2)}
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
              </Stack>
            </Paper>
          )}

          <Button
            variant='contained'
            size='large'
            fullWidth
            onClick={handleCheckAvailability}
            disabled={!checkIn || !checkOut || loading}
            startIcon={loading ? <CircularProgress size={20} /> : <EventIcon />}
          >
            {loading ? "Checking Availability..." : "Check Availability & Calculate Price"}
          </Button>
        </Stack>
      </Paper>
    </LocalizationProvider>
  );
}
