import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import PublicRoute from "./PublicRoute";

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
import BookingDetails from "../components/modules/booking/BookingDetails";
import RoomAvailability from "../components/modules/booking/RoomAvailability";
import CheckInOut from "../components/modules/booking/CheckInOut";

// KOT
import KOTList from "../components/modules/kot/KOTList";
import KOTForm from "../components/modules/kot/KOTForm";
import KOTDetails from "../components/modules/kot/KOTDetails";

// Inventory
import InventoryList from "../components/modules/inventory/InventoryList";
import AddInventory from "../components/modules/inventory/AddInventory";
import StockManagement from "../components/modules/inventory/StockManagement";
import LowStockAlert from "../components/modules/inventory/LowStockAlert";

// Billing
import BillingList from "../components/modules/billing/BillingList";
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
          <PrivateRoute>
            <AddRoom />
          </PrivateRoute>
        }
      />
      <Route
        path="/rooms/edit/:id"
        element={
          <PrivateRoute>
            <EditRoom />
          </PrivateRoute>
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

      {/* Billing */}
      <Route
        path="/billing"
        element={
          <PrivateRoute>
            <BillingList />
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
        path="/billing/checkout"
        element={
          <PrivateRoute>
            <CheckoutSummary />
          </PrivateRoute>
        }
      />

      {/* Users */}
      <Route
        path="/users"
        element={
          <PrivateRoute>
            <UserList />
          </PrivateRoute>
        }
      />
      <Route
        path="/users/add"
        element={
          <PrivateRoute>
            <AddUser />
          </PrivateRoute>
        }
      />
      <Route
        path="/users/:id"
        element={
          <PrivateRoute>
            <UserProfile />
          </PrivateRoute>
        }
      />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
