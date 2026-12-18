// backend route API configuration
const API_HOST = process.env.REACT_APP_HOST || "http://localhost:5000";
const API_PREFIX = process.env.REACT_APP_API_PREFIX || "/api";

export const API_URL = `${API_HOST}${API_PREFIX}`;

export const API_END_POINTS = {
  // user side home
  // room get
  rooms: `${API_URL}/rooms`,
  //mahal booking
  bookings: `${API_URL}/bookings`,
  //room booking
  roomBookings: `${API_URL}/room-bookings`,

  // admin side
  // customers get
  customers: `${API_URL}/customers`,

  // admin login
  adminLogin: `${API_URL}/admin/login`,
  // dashboard get
  adminDashboard: `${API_URL}/admin/dashboard`,
  // bookings get
  adminBookings: `${API_URL}/admin/bookings`,
  // mail-history get
  adminMailHistory: `${API_URL}/admin/mail-history`,
  //room booking dashboard get
  adminRoomDashboard: `${API_URL}/admin/room-bookings/dashboard`,
  // bookings get
  adminRoomBookings: `${API_URL}/admin/room/bookings`,
} as const;

// frontend WEB route configuration
export const WEB_END_POINTS = {
  home: "/",

  admin: "/admin",
  adminLogin: "/admin/login",
  adminDashboard: "/admin/dashboard",
  adminBookings: "/admin/bookings",
  adminMailHistory: "/admin/mail-history",
  adminCustomers: "/admin/customers",
  adminRoomDashboard: "/admin/room-bookings/dashboard",
  adminRoomBookings: "/admin/room-bookings",
} as const;
