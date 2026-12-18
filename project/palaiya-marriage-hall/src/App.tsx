import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import Home from "./pages/Home";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminLayout from "./pages/components/admin/AdminLayout";
import MailHistory from "./pages/admin/MailHistory";
import Customers from "./pages/admin/Customers";
import { WEB_END_POINTS } from "./config/appURLConfig";
import RoomBookingDashboard from "./pages/admin/RoomBookingDashboard";
import AdminRoomBookings from "./pages/admin/AdminRoomBookings";

// admin-auth-changed used for the home screen
export const ADMIN_AUTH_EVENT = "admin-auth-changed";

// notifyAdminAuthChanged used to identify the login and logout properly
export const notifyAdminAuthChanged = () => {
  window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
};

// isAdminAuthenticated is store the localStorage of admin value
export const isAdminAuthenticated = () =>
  Boolean(localStorage.getItem("admin"));

const AppRoutes: React.FC = () => {
  // isAdminAuthenticated set on the isAdminLoggedIn
  const [isAdminLoggedIn, setIsAdminLoggedIn] =
    React.useState(isAdminAuthenticated);
  // useEffect for syncAdminAuth
  React.useEffect(() => {
    const syncAdminAuth = () => {
      setIsAdminLoggedIn(isAdminAuthenticated());
    };

    window.addEventListener(ADMIN_AUTH_EVENT, syncAdminAuth);
    window.addEventListener("storage", syncAdminAuth);

    return () => {
      window.removeEventListener(ADMIN_AUTH_EVENT, syncAdminAuth);
      window.removeEventListener("storage", syncAdminAuth);
    };
  }, []);

  return (
    <Routes>
      <Route path={WEB_END_POINTS.home} element={<Home />} />

      <Route path={WEB_END_POINTS.adminLogin} element={<AdminLogin />} />

      <Route
        path={WEB_END_POINTS.admin}
        element={
          isAdminLoggedIn ? (
            <AdminLayout />
          ) : (
            <Navigate to={WEB_END_POINTS.adminLogin} replace />
          )
        }
      >
        <Route
          index
          element={<Navigate to={WEB_END_POINTS.adminDashboard} replace />}
        />
        <Route
          path={WEB_END_POINTS.adminDashboard}
          element={<AdminDashboard />}
        />
        <Route
          path={WEB_END_POINTS.adminBookings}
          element={<AdminBookings />}
        />
        <Route
          path={WEB_END_POINTS.adminMailHistory}
          element={<MailHistory />}
        />
        <Route path={WEB_END_POINTS.adminCustomers} element={<Customers />} />
        <Route
          path={WEB_END_POINTS.adminRoomDashboard}
          element={<RoomBookingDashboard />}
        />
        <Route
          path={WEB_END_POINTS.adminRoomBookings}
          element={<AdminRoomBookings />}
        />
        <Route path={WEB_END_POINTS.admin} element={<AdminLayout />} />
      </Route>

      <Route path="*" element={<Navigate to={WEB_END_POINTS.home} replace />} />
    </Routes>
  );
};

export default AppRoutes;
