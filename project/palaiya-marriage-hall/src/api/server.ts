import "dotenv/config";
import express from "express";
import cors from "cors";
import customerRoutes from "./routes/customer.routes";
import bookingRoutes from "./routes/booking.routes";
import adminRoutes from "./routes/admin.routes";
import adminDashboardRoutes from "./routes/adminDashboard.routes";
import adminBookingsRoutes from "./routes/adminBookings.routes";
import mailHistoryRoutes from "./routes/mailHistory.routes";
import roomRoutes from "./routes/roomRoutes";
import roomBookingRoutes from "./routes/roomBooking.routes";
import adminRoomDashboardRoutes from "./routes/adminRoomDashboard.routes";
import adminRoomBookingRoutes from "./routes/adminRoomBooking.routes";

const app = express();

app.use(cors());
app.use(express.json());

// Check whether the API server is running.
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Palaiya Marriage Hall API is running",
  });
});

// Connect the routes to the application.
app.use("/api/customers", customerRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/bookings", adminBookingsRoutes);
app.use("/api/admin/mail-history", mailHistoryRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/room-bookings", roomBookingRoutes);
app.use("/api/admin/room-bookings/dashboard", adminRoomDashboardRoutes);
app.use("/api/admin/room/bookings", adminRoomBookingRoutes);

const PORT = process.env.PORT || 5000;
const serverStartTime = new Date();

// Start the API server and display the server URL.
app.listen(PORT, () => {
  console.log("====================================");
  console.log("Palaiya Marriage Hall API Started");
  console.log("Server URL: http://localhost:" + PORT);
  console.log("Start Date:", serverStartTime.toLocaleDateString());
  console.log("Start Time:", serverStartTime.toLocaleTimeString());
  console.log("Full Date and Time:", serverStartTime.toLocaleString());
  console.log("====================================");
});
