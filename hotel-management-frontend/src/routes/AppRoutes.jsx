import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import PublicRoute from "./PublicRoute";
import AdminRoute from "./AdminRoute";

// Auth
import Login from "../components/modules/auth/Login";
import Register from "../components/modules/auth/Register";
import ForgotPassword from "../components/modules/auth/ForgotPassword";

// Dashboard
import Dashboard from "../components/modules/dashboard/Dashboard";

// Rooms
import RoomList from "../components/modules/rooms/RoomList";
import RoomDetails from "../components/modules/rooms/RoomDetails";
import AddRoom from "../components/modules/rooms/AddRoom";
import EditRoom from "../components/modules/rooms/EditRoom";

// Bookings
import BookingList from "../components/modules/booking/BookingList";
import BookingForm from "../components/modules/booking/BookingForm";
import BookingEdit from "../components/modules/booking/BookingEdit";
import BookingDetails from "../components/modules/booking/BookingDetails";
import RoomAvailability from "../components/modules/booking/RoomAvailability";
import CheckInOut from "../components/modules/booking/CheckInOut";

// KOT
import KOTList from "../components/modules/kot/KOTList";
import KOTForm from "../components/modules/kot/KOTForm";
import KOTEdit from "../components/modules/kot/KOTEdit";
import KOTDetails from "../components/modules/kot/KOTDetails";

// Inventory
import InventoryList from "../components/modules/inventory/InventoryList";
import AddInventory from "../components/modules/inventory/AddInventory";
import StockManagement from "../components/modules/inventory/StockManagement";
import LowStockAlert from "../components/modules/inventory/LowStockAlert";

// Billing
import CheckoutList from "../components/modules/billing/CheckoutList";
import InvoiceGeneration from "../components/modules/billing/InvoiceGeneration";
import CheckoutSummary from "../components/modules/billing/CheckoutSummary";

// Users
import UserList from "../components/modules/users/UserList";
import AddUser from "../components/modules/users/AddUser";
import UserProfile from "../components/modules/users/UserProfile";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />

      {/* Private Routes */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      {/* Rooms */}
      <Route
        path="/rooms"
        element={
          <PrivateRoute>
            <RoomList />
          </PrivateRoute>
        }
      />
      <Route
        path="/rooms/:id"
        element={
          <PrivateRoute>
            <RoomDetails />
          </PrivateRoute>
        }
      />
      <Route
        path="/rooms/add"
        element={
          <AdminRoute>
            <AddRoom />
          </AdminRoute>
        }
      />
      <Route
        path="/rooms/edit/:id"
        element={
          <AdminRoute>
            <EditRoom />
          </AdminRoute>
        }
      />

      {/* Bookings */}
      <Route
        path="/bookings"
        element={
          <PrivateRoute>
            <BookingList />
          </PrivateRoute>
        }
      />
      <Route
        path="/bookings/new"
        element={
          <PrivateRoute>
            <BookingForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/bookings/edit/:id"
        element={
          <PrivateRoute>
            <BookingEdit />
          </PrivateRoute>
        }
      />
      <Route
        path="/bookings/:id"
        element={
          <PrivateRoute>
            <BookingDetails />
          </PrivateRoute>
        }
      />
      <Route
        path="/bookings/availability"
        element={
          <PrivateRoute>
            <RoomAvailability />
          </PrivateRoute>
        }
      />
      <Route
        path="/bookings/checkinout"
        element={
          <PrivateRoute>
            <CheckInOut />
          </PrivateRoute>
        }
      />

      {/* KOT */}
      <Route
        path="/kot"
        element={
          <PrivateRoute>
            <KOTList />
          </PrivateRoute>
        }
      />
      <Route
        path="/kot/new"
        element={
          <PrivateRoute>
            <KOTForm />
          </PrivateRoute>
        }
      />
      <Route
        path="/kot/edit/:id"
        element={
          <PrivateRoute>
            <KOTEdit />
          </PrivateRoute>
        }
      />
      <Route
        path="/kot/:id"
        element={
          <PrivateRoute>
            <KOTDetails />
          </PrivateRoute>
        }
      />

      {/* Inventory */}
      <Route
        path="/inventory"
        element={
          <PrivateRoute>
            <InventoryList />
          </PrivateRoute>
        }
      />
      <Route
        path="/inventory/add"
        element={
          <PrivateRoute>
            <AddInventory />
          </PrivateRoute>
        }
      />
      <Route
        path="/inventory/stock"
        element={
          <PrivateRoute>
            <StockManagement />
          </PrivateRoute>
        }
      />
      <Route
        path="/inventory/alerts"
        element={
          <PrivateRoute>
            <LowStockAlert />
          </PrivateRoute>
        }
      />

      {/* Billing / Checkout */}
      <Route
        path="/billing"
        element={
          <PrivateRoute>
            <CheckoutList />
          </PrivateRoute>
        }
      />
      <Route
        path="/billing/invoice/:id"
        element={
          <PrivateRoute>
            <InvoiceGeneration />
          </PrivateRoute>
        }
      />
      <Route
        path="/billing/checkout/:type/:id"
        element={
          <PrivateRoute>
            <CheckoutSummary />
          </PrivateRoute>
        }
      />

      {/* Users - Admin Only */}
      <Route
        path="/users"
        element={
          <AdminRoute>
            <UserList />
          </AdminRoute>
        }
      />
      <Route
        path="/users/add"
        element={
          <AdminRoute>
            <AddUser />
          </AdminRoute>
        }
      />
      <Route
        path="/users/:id"
        element={
          <AdminRoute>
            <UserProfile />
          </AdminRoute>
        }
      />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
