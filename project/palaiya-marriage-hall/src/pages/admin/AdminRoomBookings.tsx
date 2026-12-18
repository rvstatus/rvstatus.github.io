import React from "react";

import {
  Box,
  Button,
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

import { Snackbar, Alert } from "@mui/material";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import UndoIcon from "@mui/icons-material/Undo";
import EmailIcon from "@mui/icons-material/Email";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";

import { API_END_POINTS } from "../../config/appURLConfig";

// Room Booking Interface
interface RoomBooking {
  id: number;
  booking_reference: string;
  room_id: number;
  room_code: string;
  customer_id: string;
  customer_name: string;
  mobile: string;
  email: string;
  check_in: string;
  check_out: string;
  guest_count: number;
  checked_in_at: string | null;
  checked_out_at: string | null;
  room_amount: number;
  price_unit: number;
  price_per_unit: number;
  billable_units: number;
  maintenance_amount: number;
  special_discount: number;
  tax_amount: number;
  total_amount: number;
  currency_id: number;
  booking_status: number;
  booking_source: number;
  payment_status: number;
  payment_method: string | null;
  payment_reference: string | null;
  paid_amount: number;
  approved_by: string | null;
  approved_at: string | null;
  special_requests: string | null;
  mail_send_details_id: number | null;
  created_at: string;
}

const AdminRoomBookings: React.FC = () => {
  // Store room booking list.
  const [bookings, setBookings] = React.useState<RoomBooking[]>([]);

  // Store loading states.
  const [loading, setLoading] = React.useState(true);
  const [actionLoading, setActionLoading] = React.useState<number | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [emailLoading, setEmailLoading] = React.useState<number | null>(null);

  // Store snackbar message details.
  const [snackbar, setSnackbar] = React.useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  // Get logged-in admin details.
  const adminData = localStorage.getItem("admin");
  const admin = adminData ? JSON.parse(adminData) : null;

  // Room booking API endpoint.
  const roomBookings = API_END_POINTS.adminRoomBookings;

  // Show success or error message.
  const showMessage = (message: string, severity: "success" | "error") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // Get all room bookings from the API.
  const fetchBookings = async (showRefreshLoader = false) => {
    try {
      // Show loading indicator.
      if (showRefreshLoader) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Send request to get room bookings.
      const response = await fetch(roomBookings);

      // Read response data.
      const result = await response.json();

      // Check API response.
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load room bookings");
      }

      // Update room booking list.
      setBookings(result.data || []);
    } catch (error) {
      console.error("Failed to load room bookings:", error);

      showMessage(
        error instanceof Error ? error.message : "Failed to load room bookings",
        "error",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load bookings when the page opens.
  React.useEffect(() => {
    fetchBookings();
  }, []);

  // Update room booking status.
  const updateBookingStatus = async (
    bookingId: number,
    action: "approve" | "cancel" | "revert",
  ) => {
    try {
      // Show action loading indicator.
      setActionLoading(bookingId);

      // Send booking status update request.
      const response = await fetch(`${roomBookings}/${bookingId}/${action}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          admin_name: admin?.name || "admin",
        }),
      });

      // Read response data.
      const result = await response.json();

      // Check API response.
      if (!response.ok || !result.success) {
        throw new Error(result.message || `Failed to ${action} booking`);
      }

      // Show success message.
      showMessage(
        result.message || `Room booking ${action} successfully`,
        "success",
      );

      // Refresh booking list.
      await fetchBookings(true);
    } catch (error) {
      console.error(`Failed to ${action} booking:`, error);

      showMessage(
        error instanceof Error ? error.message : `Failed to ${action} booking`,
        "error",
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Handle approve booking.
  const handleApprove = (bookingId: number) => {
    updateBookingStatus(bookingId, "approve");
  };

  // Handle cancel booking.
  const handleCancel = (bookingId: number) => {
    updateBookingStatus(bookingId, "cancel");
  };

  // Handle revert booking.
  const handleRevert = (bookingId: number) => {
    updateBookingStatus(bookingId, "revert");
  };

  // Handle refresh button.
  const handleRefresh = () => {
    fetchBookings(true);
  };

  // Get booking status label and colors.
  const getStatus = (status: number) => {
    if (status === 2) {
      return {
        label: "Approved",
        color: "#2e7d32",
        background: "#e8f5e9",
      };
    }

    if (status === 3) {
      return {
        label: "Cancelled",
        color: "#c62828",
        background: "#ffebee",
      };
    }

    return {
      label: "Pending",
      color: "#ed6c02",
      background: "#fff3e0",
    };
  };

  // Get payment status label and colors.
  const getPaymentStatus = (status: number) => {
    if (status === 2) {
      return {
        label: "Paid",
        color: "#2e7d32",
        background: "#e8f5e9",
      };
    }

    return {
      label: "Pending",
      color: "#ed6c02",
      background: "#fff3e0",
    };
  };

  // Format date and time.
  const formatDateTime = (date: string) => {
    if (!date) return "-";

    return new Date(date)
      .toLocaleString("en-CA", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
      .replace(",", "");
  };

  // Format currency.
  const formatAmount = (amount: number, currencyId: number) => {
    const currency =
      currencyId === 2 ? "USD" : currencyId === 3 ? "JPY" : "INR";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(Number(amount || 0));
  };

  // Send room booking email to customer.
  const handleSendEmail = async (bookingId: number, email: string) => {
    // Check customer email.
    if (!email) {
      showMessage("Customer email is not available", "error");
      return;
    }

    try {
      // Show email loading indicator.
      setEmailLoading(bookingId);

      // Send email request to API.
      const response = await fetch(`${roomBookings}/${bookingId}/send-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          admin_name: admin?.name || "admin",
        }),
      });

      // Read response data.
      const result = await response.json();

      // Check whether email was sent.
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to send email");
      }

      // Show success message.
      showMessage(result.message || "Email sent successfully", "success");

      // Refresh booking list.
      await fetchBookings(true);
    } catch (error) {
      console.error("Send room booking email error:", error);

      showMessage(
        error instanceof Error ? error.message : "Failed to send email",
        "error",
      );
    } finally {
      setEmailLoading(null);
    }
  };

  // Close snackbar.
  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({
      ...prev,
      open: false,
    }));
  };

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: {
            xs: "flex-start",
            sm: "center",
          },
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "#333",
            }}
          >
            Room Bookings
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "#777",
              mt: 0.5,
            }}
          >
            Manage all room bookings.
          </Typography>
        </Box>

        {/* Refresh Button */}
        <Button
          variant="outlined"
          startIcon={
            refreshing ? (
              <CircularProgress size={18} sx={{ color: "#6d3b24" }} />
            ) : (
              <RefreshIcon />
            )
          }
          disabled={refreshing || loading}
          onClick={handleRefresh}
          sx={{
            color: "#6d3b24",
            borderColor: "#6d3b24",
            "&:hover": {
              borderColor: "#4e2919",
              backgroundColor: "#f7eee9",
            },
          }}
        >
          Refresh
        </Button>
      </Box>
      {/* Room Booking Card */}
      <Card
        elevation={0}
        sx={{
          border: "1px solid #e5e5e5",
          borderRadius: 3,
        }}
      >
        <CardContent>
          {/* Loading */}
          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                py: 8,
              }}
            >
              <CircularProgress sx={{ color: "#6d3b24" }} />
            </Box>
          ) : bookings.length === 0 ? (
            /* Empty Message */
            <Box
              sx={{
                textAlign: "center",
                py: 8,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: "#555",
                }}
              >
                No room bookings found
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "#777",
                  mt: 1,
                }}
              >
                There are currently no room bookings.
              </Typography>
            </Box>
          ) : (
            /* Booking Table - Next Piece */
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                overflowX: "auto",
                border: "1px solid #eee",
                borderRadius: 2,
              }}
            >
              <Table
                stickyHeader
                sx={{
                  minWidth: 1100,
                  "& .MuiTableCell-root": {
                    borderBottom: "1px solid #eee",
                    px: 1.2,
                    py: 1.3,
                    fontSize: 12,
                    whiteSpace: "nowrap",
                  },
                }}
              >
                <TableHead>
                  <TableRow>
                    {[
                      "Booking Details",
                      "Customer Details",
                      "Room & Stay",
                      "Guests",
                      "Amount",
                      "Payment",
                      "BR Status",
                      "Actions",
                      "Contact",
                    ].map((heading) => (
                      <TableCell
                        key={heading}
                        align="center"
                        sx={{
                          fontWeight: 700,
                          color: "#6d3b24",
                          backgroundColor: "#faf7f5",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {bookings.map((booking) => {
                    const status = getStatus(booking.booking_status);
                    const paymentStatus = getPaymentStatus(
                      booking.payment_status,
                    );

                    const isActionLoading = actionLoading === booking.id;
                    const isEmailLoading = emailLoading === booking.id;

                    return (
                      <TableRow key={booking.id} hover>
                        {/* Booking */}
                        <TableCell>
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 700,
                            }}
                          >
                            {booking.booking_reference}
                          </Typography>
                        </TableCell>

                        {/* Customer */}
                        <TableCell>
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 700,
                            }}
                          >
                            {booking.customer_name}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              color: "text.secondary",
                            }}
                          >
                            {booking.mobile || "-"}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              color: "text.secondary",
                            }}
                          >
                            {booking.email || "-"}
                          </Typography>
                        </TableCell>

                        {/* Room and Stay Details */}
                        <TableCell sx={{ minWidth: 170 }}>
                          {/* Room Code */}
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: "#333",
                            }}
                          >
                            {booking.room_code}
                          </Typography>

                          {/* Check-in Date */}
                          <Typography
                            sx={{
                              fontSize: 12,
                              color: "text.secondary",
                              mt: 0.5,
                              display: "grid",
                              gridTemplateColumns: "30px 8px auto",
                            }}
                          >
                            <strong>In</strong>
                            <strong>:</strong>
                            <span>{formatDateTime(booking.check_in)}</span>
                          </Typography>

                          {/* Check-out Date */}
                          <Typography
                            sx={{
                              fontSize: 12,
                              color: "text.secondary",
                              mt: 0.3,
                              display: "grid",
                              gridTemplateColumns: "30px 8px auto",
                            }}
                          >
                            <strong>Out</strong>
                            <strong>:</strong>
                            <span>{formatDateTime(booking.check_out)}</span>
                          </Typography>
                        </TableCell>

                        {/* Guests */}
                        <TableCell align="center">
                          {booking.guest_count}
                        </TableCell>

                        {/* Amount */}
                        <TableCell align="right">
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 700,
                            }}
                          >
                            {formatAmount(
                              booking.total_amount,
                              booking.currency_id,
                            )}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Paid:{" "}
                            {formatAmount(
                              booking.paid_amount,
                              booking.currency_id,
                            )}
                          </Typography>
                        </TableCell>

                        {/* Payment */}
                        <TableCell align="center">
                          <Chip
                            label={paymentStatus.label}
                            size="small"
                            sx={{
                              color: paymentStatus.color,
                              backgroundColor: paymentStatus.background,
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>

                        {/* Booking Status */}
                        <TableCell align="center">
                          <Chip
                            label={status.label}
                            size="small"
                            sx={{
                              color: status.color,
                              backgroundColor: status.background,
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>

                        {/* Display the booking action buttons. */}
                        <TableCell align="center">
                          {/* Show approve and cancel icons for pending bookings. */}
                          {booking.booking_status === 1 && (
                            <Stack
                              direction="row"
                              spacing={0.5}
                              sx={{
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                            >
                              {/* Approve Booking */}
                              <Tooltip title="Approve Booking">
                                <span>
                                  <IconButton
                                    size="small"
                                    disabled={isActionLoading}
                                    onClick={() => handleApprove(booking.id)}
                                    sx={{ color: "#2e7d32" }}
                                  >
                                    {isActionLoading ? (
                                      <CircularProgress size={18} />
                                    ) : (
                                      <CheckCircleIcon fontSize="small" />
                                    )}
                                  </IconButton>
                                </span>
                              </Tooltip>

                              {/* Cancel Booking */}
                              <Tooltip title="Cancel Booking">
                                <span>
                                  <IconButton
                                    size="small"
                                    disabled={isActionLoading}
                                    onClick={() => handleCancel(booking.id)}
                                    sx={{ color: "#c62828" }}
                                  >
                                    <CancelIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                            </Stack>
                          )}

                          {/* Show revert icon for approved or cancelled bookings. */}
                          {(booking.booking_status === 2 ||
                            booking.booking_status === 3) && (
                            <Stack
                              direction="row"
                              spacing={0.5}
                              sx={{
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                            >
                              {/* Revert Booking */}
                              <Tooltip title="Revert Booking">
                                <span>
                                  <IconButton
                                    size="small"
                                    disabled={isActionLoading}
                                    onClick={() => handleRevert(booking.id)}
                                    sx={{ color: "#6d3b24" }}
                                  >
                                    {isActionLoading ? (
                                      <CircularProgress size={18} />
                                    ) : (
                                      <UndoIcon fontSize="small" />
                                    )}
                                  </IconButton>
                                </span>
                              </Tooltip>
                            </Stack>
                          )}
                        </TableCell>

                        {/* Display the email button and its sending status. */}
                        <TableCell align="center">
                          <Tooltip
                            title={
                              !booking.email
                                ? "Customer email not available"
                                : booking.mail_send_details_id
                                  ? `Email already sent to ${booking.email}`
                                  : `Send email to ${booking.email}`
                            }
                          >
                            <span>
                              <IconButton
                                size="small"
                                disabled={!booking.email || isEmailLoading}
                                onClick={() =>
                                  handleSendEmail(booking.id, booking.email)
                                }
                                sx={{
                                  color: booking.mail_send_details_id
                                    ? "#2e7d32"
                                    : "#6d3b24",
                                  "&:hover": {
                                    backgroundColor:
                                      booking.mail_send_details_id
                                        ? "#e8f5e9"
                                        : "#f7eee9",
                                  },
                                }}
                              >
                                {isEmailLoading ? (
                                  <CircularProgress size={20} />
                                ) : booking.mail_send_details_id ? (
                                  <MarkEmailReadIcon />
                                ) : (
                                  <EmailIcon />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};
export default AdminRoomBookings;
