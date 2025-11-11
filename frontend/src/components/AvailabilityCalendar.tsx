"use client";

import { Box, Paper, Typography, Stack, Chip, Badge } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterLuxon } from "@mui/x-date-pickers/AdapterLuxon";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers/PickersDay";
import { DateTime } from "luxon";
import {
  EventAvailable as EventAvailableIcon,
  EventBusy as EventBusyIcon,
  TrendingUp as TrendingUpIcon,
} from "@mui/icons-material";

interface AvailabilityCalendarProps {
  unavailableDates?: Array<{ check_in: string; check_out: string }>;
  pricingRules?: Array<{ start_date: string; end_date: string; price_multiplier: string }>;
  title?: string;
}

function ServerDay(
  props: PickersDayProps & {
    isBooked?: boolean;
    hasSeasonalPricing?: boolean;
  }
) {
  const { isBooked, hasSeasonalPricing, day, outsideCurrentMonth, ...other } = props;

  if (isBooked) {
    return (
      <Badge
        key={day.toString()}
        overlap='circular'
        badgeContent={<EventBusyIcon sx={{ fontSize: 12, color: "error.main" }} />}
      >
        <PickersDay
          {...other}
          outsideCurrentMonth={outsideCurrentMonth}
          day={day}
          sx={{
            bgcolor: "rgba(211, 47, 47, 0.12)",
            color: "error.dark",
            fontWeight: 600,
            "&:hover": {
              bgcolor: "error.light",
            },
          }}
        />
      </Badge>
    );
  }

  if (hasSeasonalPricing) {
    return (
      <Badge
        key={day.toString()}
        overlap='circular'
        badgeContent={<TrendingUpIcon sx={{ fontSize: 12, color: "warning.main" }} />}
      >
        <PickersDay
          {...other}
          outsideCurrentMonth={outsideCurrentMonth}
          day={day}
          sx={{
            bgcolor: "rgba(237, 108, 2, 0.12)",
            color: "warning.dark",
            fontWeight: 500,
            "&:hover": {
              bgcolor: "warning.light",
            },
          }}
        />
      </Badge>
    );
  }

  return (
    <PickersDay
      {...other}
      outsideCurrentMonth={outsideCurrentMonth}
      day={day}
      sx={{
        "&.Mui-selected": {
          bgcolor: "primary.main",
        },
      }}
    />
  );
}

export default function AvailabilityCalendar({
  unavailableDates = [],
  pricingRules = [],
  title = "Availability Calendar",
}: AvailabilityCalendarProps) {
  const isDateBooked = (day: DateTime): boolean => {
    const dateStart = day.startOf("day");
    return unavailableDates.some(({ check_in, check_out }) => {
      const start = DateTime.fromISO(check_in).startOf("day");
      const end = DateTime.fromISO(check_out).endOf("day");
      return dateStart >= start && dateStart <= end;
    });
  };

  const hasSeasonalPricing = (day: DateTime): boolean => {
    const dateStart = day.startOf("day");
    return pricingRules.some(({ start_date, end_date }) => {
      const start = DateTime.fromISO(start_date).startOf("day");
      const end = DateTime.fromISO(end_date).endOf("day");
      return dateStart >= start && dateStart <= end;
    });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterLuxon}>
      <Paper elevation={2} sx={{ p: 3 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant='h6' fontWeight={600} gutterBottom>
              {title}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              View booked dates and seasonal pricing at a glance
            </Typography>
          </Box>

          {/* Legend */}
          <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
            <Chip icon={<EventAvailableIcon />} label='Available' size='small' variant='outlined' />
            <Chip
              icon={<EventBusyIcon />}
              label='Booked'
              size='small'
              sx={{ bgcolor: "rgba(211, 47, 47, 0.12)", color: "error.dark" }}
            />
            <Chip
              icon={<TrendingUpIcon />}
              label='Seasonal Price'
              size='small'
              sx={{ bgcolor: "rgba(237, 108, 2, 0.12)", color: "warning.dark" }}
            />
          </Stack>

          <DateCalendar
            slots={{
              day: ServerDay,
            }}
            slotProps={{
              day: (ownerState) =>
                ({
                  isBooked: isDateBooked(ownerState.day),
                  hasSeasonalPricing: !isDateBooked(ownerState.day) && hasSeasonalPricing(ownerState.day),
                } as any),
            }}
          />

          {/* Summary Stats */}
          <Stack direction='row' spacing={2} justifyContent='space-around'>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant='h4' color='error.main' fontWeight={700}>
                {unavailableDates.length}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                Booked Periods
              </Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant='h4' color='warning.main' fontWeight={700}>
                {pricingRules.length}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                Seasonal Rates
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Paper>
    </LocalizationProvider>
  );
}
