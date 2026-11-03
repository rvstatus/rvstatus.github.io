import React from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import EventIcon from "@mui/icons-material/Event";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import PeopleIcon from "@mui/icons-material/People";

import { API_END_POINTS } from "../../config/appURLConfig";

interface RoomBooking {
  id: number;
  booking_reference: string;
  room_id: number;
  room_code: string;
  room_name: string;
  customer_id: string;
  customer_name: string;
  mobile: string;
  check_in: string;
  check_out: string;
  guest_count: number;
  price_per_unit: number | string;
  price_unit: number;
  total_amount: number | string;
  paid_amount: number | string;
  booking_status: number;
  payment_status: number;
  created_at: string;
}

interface RoomDashboardData {
  totalBookings: number;
  pendingBookings: number;
  approvedBookings: number;
  cancelledBookings: number;
  totalCustomers: number;
  recentBookings: RoomBooking[];
}

const initialData: RoomDashboardData = {
  totalBookings: 0,
  pendingBookings: 0,
  approvedBookings: 0,
  cancelledBookings: 0,
  totalCustomers: 0,
  recentBookings: [],
};

const RoomBookingDashboard: React.FC = () => {
  const [data, setData] = React.useState<RoomDashboardData>(initialData);

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const fetchDashboard = React.useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_END_POINTS.adminRoomDashboard);

      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error(
          result.message || "Failed to load room booking dashboard.",
        );
      }

      if (!result.data || !Array.isArray(result.data.recentBookings)) {
        throw new Error("Invalid room dashboard response.");
      }

      setData(result.data);
    } catch (err) {
      console.error("Room dashboard error:", err);

      setError(
        err instanceof Error ? err.message : "Unable to load room bookings.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (value: number | string) =>
    Number(value).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const bookingStatus = (status: number) => {
    switch (Number(status)) {
      case 1:
        return {
          label: "Pending",
          color: "#ed6c02",
          background: "#fff3e0",
        };
      case 2:
        return {
          label: "Approved",
          color: "#2e7d32",
          background: "#e8f5e9",
        };
      case 3:
        return {
          label: "Cancelled",
          color: "#c62828",
          background: "#ffebee",
        };
      default:
        return {
          label: "Unknown",
          color: "#616161",
          background: "#eeeeee",
        };
    }
  };

  const paymentStatus = (status: number) =>
    Number(status) === 2
      ? {
          label: "Paid",
          color: "#2e7d32",
          background: "#e8f5e9",
        }
      : {
          label: "Pending",
          color: "#ed6c02",
          background: "#fff3e0",
        };

  const statistics = [
    {
      label: "Total Room Bookings",
      value: data.totalBookings,
      color: "#6d3b24",
      icon: <EventIcon sx={{ fontSize: 42, color: "#8b5a3c" }} />,
    },
    {
      label: "Pending Bookings",
      value: data.pendingBookings,
      color: "#ed6c02",
      icon: <PendingActionsIcon sx={{ fontSize: 42, color: "#ed6c02" }} />,
    },
    {
      label: "Approved Bookings",
      value: data.approvedBookings,
      color: "#2e7d32",
      icon: <CheckCircleIcon sx={{ fontSize: 42, color: "#2e7d32" }} />,
    },
    {
      label: "Cancelled Bookings",
      value: data.cancelledBookings,
      color: "#c62828",
      icon: <CancelIcon sx={{ fontSize: 42, color: "#c62828" }} />,
    },
    {
      label: "Total Customers",
      value: data.totalCustomers,
      color: "#1565c0",
      icon: <PeopleIcon sx={{ fontSize: 42, color: "#1565c0" }} />,
    },
  ];

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#6d3b24" }}>
          Room Booking Dashboard
        </Typography>

        <Typography variant="body2" sx={{ color: "#777", mt: 0.5 }}>
          Monitor room reservations, booking statuses, and payments.
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={<button onClick={() => void fetchDashboard()}>Retry</button>}
        >
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2,
          mb: 4,
        }}
      >
        {statistics.map((item) => (
          <Card
            key={item.label}
            elevation={0}
            sx={{
              border: "1px solid #e5e5e5",
              borderRadius: 3,
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" color="text.secondary">
                    {item.label}
                  </Typography>

                  <Typography
                    variant="h4"
                    sx={{
                      mt: 1,
                      fontWeight: 700,
                      color: item.color,
                    }}
                  >
                    {loading ? "..." : item.value}
                  </Typography>
                </Box>

                {item.icon}
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Card elevation={0} sx={{ border: "1px solid #e5e5e5", borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
            Recent Room Reservations
          </Typography>

          {loading ? (
            <Box sx={{ py: 4, textAlign: "center" }}>
              <CircularProgress sx={{ color: "#6d3b24" }} />
              <Typography sx={{ mt: 1 }} color="text.secondary">
                Loading room bookings...
              </Typography>
            </Box>
          ) : !error && data.recentBookings.length === 0 ? (
            <Typography color="text.secondary">
              No room bookings found.
            </Typography>
          ) : !error ? (
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{ overflowX: "auto" }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#faf7f5" }}>
                    {[
                      "Booking Reference",
                      "Customer",
                      "Room",
                      "Check-in",
                      "Check-out",
                      "Guests",
                      "Total Amount",
                      "Booking Status",
                      "Payment",
                    ].map((heading) => (
                      <TableCell
                        key={heading}
                        sx={{
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {data.recentBookings.map((booking) => {
                    const status = bookingStatus(booking.booking_status);
                    const payment = paymentStatus(booking.payment_status);

                    return (
                      <TableRow key={booking.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {booking.booking_reference}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            #{booking.id}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {booking.customer_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {booking.mobile || "-"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          {booking.room_name}
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              color: "text.secondary",
                            }}
                          >
                            {booking.room_code}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(booking.check_in)}
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(booking.check_out)}
                        </TableCell>

                        <TableCell align="center">
                          {booking.guest_count}
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatAmount(booking.total_amount)}
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={status.label}
                            sx={{
                              color: status.color,
                              backgroundColor: status.background,
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={payment.label}
                            sx={{
                              color: payment.color,
                              backgroundColor: payment.background,
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          ) : null}
        </CardContent>
      </Card>
    </Box>
  );
};

export default RoomBookingDashboard;
