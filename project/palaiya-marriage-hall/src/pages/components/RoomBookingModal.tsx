import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import type { Room } from "./Rooms";
import { API_END_POINTS } from "../../config/appURLConfig";

interface RoomBookingModalProps {
  open: boolean;
  room: Room | null;
  onClose: () => void;
  onSuccess?: () => void;
}

interface RoomBookingFormData {
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  check_in: string;
  check_out: string;
  guest_count: string;
  special_requests: string;
}

interface RoomBookingFormErrors {
  customer_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  check_in?: string;
  check_out?: string;
  guest_count?: string;
}

const initialForm: RoomBookingFormData = {
  customer_name: "",
  email: "",
  phone: "",
  address: "",
  check_in: "",
  check_out: "",
  guest_count: "1",
  special_requests: "",
};

const getLocalDateTime = (): string => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const RoomBookingModal: React.FC<RoomBookingModalProps> = ({
  open,
  room,
  onClose,
  onSuccess,
}) => {
  const [form, setForm] = useState<RoomBookingFormData>(initialForm);

  const [errors, setErrors] = useState<RoomBookingFormErrors>({});

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initialForm);
      setErrors({});
      setError("");
      setSuccess("");
    }
  }, [open, room?.id]);
  const handleSafeClose = () => {
    if (submitting) return;
    onClose();
  };
  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
      ...(name === "check_in" ? { check_out: undefined } : {}),
    }));

    setError("");
    setSuccess("");
  };

  const validateForm = (): boolean => {
    const newErrors: RoomBookingFormErrors = {};

    const name = form.customer_name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();

    if (!name) {
      newErrors.customer_name = "Full name is required.";
    } else if (name.length < 3 || name.length > 150) {
      newErrors.customer_name = "Name must contain 3 to 150 characters.";
    } else if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(name)) {
      newErrors.customer_name = "Please enter a valid name.";
    }

    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (
      email.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (!phone) {
      newErrors.phone = "Phone number is required.";
    } else if (
      !/^[0-9+()\-\s]+$/.test(phone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      newErrors.phone = "Please enter a valid phone number.";
    }

    if (!address) {
      newErrors.address = "Full address is required.";
    } else if (address.length < 5 || address.length > 2000) {
      newErrors.address = "Address must contain 5 to 2000 characters.";
    }

    const checkIn = new Date(form.check_in).getTime();
    const checkOut = new Date(form.check_out).getTime();

    if (!form.check_in) {
      newErrors.check_in = "Check-in date and time are required.";
    } else if (!Number.isFinite(checkIn) || checkIn <= Date.now()) {
      newErrors.check_in = "Check-in must be in the future.";
    }

    if (!form.check_out) {
      newErrors.check_out = "Check-out date and time are required.";
    } else if (
      !Number.isFinite(checkOut) ||
      !Number.isFinite(checkIn) ||
      checkOut <= checkIn
    ) {
      newErrors.check_out = "Check-out must be after check-in.";
    }

    const guests = Number(form.guest_count);
    const capacity = Number(room?.capacity);

    if (!form.guest_count.trim()) {
      newErrors.guest_count = "Number of guests is required.";
    } else if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      !Number.isFinite(capacity) ||
      guests > capacity
    ) {
      newErrors.guest_count = `Enter a whole number between 1 and ${capacity}.`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!room || !validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(API_END_POINTS.roomBookings, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          room_id: room.id,
          customer_name: form.customer_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          check_in: form.check_in.replace("T", " ") + ":00",
          check_out: form.check_out.replace("T", " ") + ":00",
          guest_count: Number(form.guest_count),
          special_requests: form.special_requests.trim(),
        }),
      });

      const text = await response.text();

      let result: {
        success?: boolean;
        code?: string;
        message?: string;
        data?: {
          booking_reference?: string;
          customer_id?: string;
        };
      };

      try {
        result = JSON.parse(text);
      } catch {
        throw new Error(
          `The booking API returned an invalid response (HTTP ${response.status}).`,
        );
      }

      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "Unable to submit your booking.");
      }

      setSuccess(
        result.message ||
          "Your booking request has been submitted successfully.",
      );
      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while submitting your booking.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!room) {
    return null;
  }

  const price = Number(room.price);
  const localDateTime = getLocalDateTime();

  return (
    <Dialog
      open={open}
      onClose={handleSafeClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      slotProps={{
        paper: {
          sx: {
            width: "100%",
            maxWidth: 620,
            mx: 2,
            borderRadius: 3,
            overflow: "hidden",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          bgcolor: "#6d3b24",
          color: "#fff",
          px: { xs: 2, sm: 3 },
          py: 1.5,
          pr: 7,
          position: "relative",
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          Room Booking
        </Typography>

        <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5 }}>
          Enter your details to request a reservation.
        </Typography>

        <IconButton
          aria-label="Close booking modal"
          onClick={onClose}
          disabled={submitting}
          sx={{
            position: "absolute",
            right: 12,
            top: 12,
            color: "#fff",
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2, sm: 2.5 }, mt: 1 }}>
        <Box
          sx={{
            p: 1.5,
            mb: 1.5,
            borderRadius: 2,
            bgcolor: "#faf7f2",
            border: "1px solid #eadfd5",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 800,
                  color: "#6d3b24",
                  lineHeight: 1.4,
                }}
              >
                {room.room_name}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Code: {room.room_code} |{" "}
                {room.capacity_label || `${room.capacity} Guests`}
              </Typography>
            </Box>

            <Box sx={{ textAlign: { xs: "left", sm: "right" }, flexShrink: 0 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  color: "#b28b21",
                  lineHeight: 1.3,
                }}
              >
                ₹{Number.isFinite(price) ? price.toLocaleString("en-IN") : "0"}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                / {room.price_unit}
              </Typography>
            </Box>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Box
          component="form"
          id="room-booking-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <Typography
            variant="subtitle1"
            color="#6d3b24"
            sx={{ fontWeight: 800, mb: 1 }}
          >
            Customer Details
          </Typography>

          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                label="Full Name"
                name="customer_name"
                value={form.customer_name}
                onChange={handleChange}
                error={Boolean(errors.customer_name)}
                helperText={errors.customer_name || " "}
                autoComplete="name"
                disabled={submitting || Boolean(success)}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                label="Phone Number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                error={Boolean(errors.phone)}
                helperText={errors.phone || " "}
                autoComplete="tel"
                disabled={submitting || Boolean(success)}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                type="email"
                label="Email Address"
                name="email"
                value={form.email}
                onChange={handleChange}
                error={Boolean(errors.email)}
                helperText={errors.email || " "}
                autoComplete="email"
                disabled={submitting || Boolean(success)}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                size="small"
                type="number"
                label="Number of Guests"
                name="guest_count"
                value={form.guest_count}
                onChange={handleChange}
                error={Boolean(errors.guest_count)}
                helperText={errors.guest_count || " "}
                slotProps={{
                  htmlInput: {
                    min: 1,
                    max: room.capacity,
                    step: 1,
                  },
                }}
                disabled={submitting || Boolean(success)}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                required
                multiline
                minRows={2}
                maxRows={3}
                label="Full Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                error={Boolean(errors.address)}
                helperText={errors.address || " "}
                autoComplete="street-address"
                disabled={submitting || Boolean(success)}
              />
            </Grid>
          </Grid>

          <Typography
            variant="subtitle1"
            color="#6d3b24"
            sx={{ fontWeight: 800, mt: 1, mb: 2 }}
          >
            Booking Details
          </Typography>

          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                type="datetime-local"
                label="Check-in Date & Time"
                name="check_in"
                value={form.check_in}
                onChange={handleChange}
                error={Boolean(errors.check_in)}
                helperText={errors.check_in || " "}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: {
                    min: localDateTime,
                  },
                }}
                disabled={submitting || Boolean(success)}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                required
                type="datetime-local"
                label="Check-out Date & Time"
                name="check_out"
                value={form.check_out}
                onChange={handleChange}
                error={Boolean(errors.check_out)}
                helperText={errors.check_out || " "}
                slotProps={{
                  inputLabel: { shrink: true },
                  htmlInput: {
                    min: form.check_in || localDateTime,
                  },
                }}
                disabled={submitting || Boolean(success)}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                multiline
                minRows={2}
                maxRows={3}
                label="Special Requests (Optional)"
                name="special_requests"
                value={form.special_requests}
                onChange={handleChange}
                placeholder="Additional requirements or preferences"
                disabled={submitting || Boolean(success)}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2, sm: 2.5 },
          pb: 1.5,
          pt: 0.5,
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Button
          onClick={onClose}
          disabled={submitting}
          sx={{ color: "#6d3b24" }}
        >
          Cancel
        </Button>

        {!success && (
          <Button
            type="submit"
            form="room-booking-form"
            variant="contained"
            disabled={submitting}
            sx={{
              bgcolor: "#6d3b24",
              color: "#fff",
              fontWeight: 700,
              px: 3,
              py: 1.2,
              borderRadius: 5,
              "&:hover": { bgcolor: "#522b1a" },
            }}
          >
            {submitting ? (
              <>
                <CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />
                Submitting...
              </>
            ) : (
              "Submit Booking"
            )}
          </Button>
        )}

        {success && (
          <Button
            variant="contained"
            onClick={onClose}
            sx={{
              bgcolor: "#6d3b24",
              "&:hover": { bgcolor: "#522b1a" },
            }}
          >
            Done
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default RoomBookingModal;
