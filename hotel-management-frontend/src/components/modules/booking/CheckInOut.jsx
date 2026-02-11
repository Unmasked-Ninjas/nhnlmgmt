import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import Alert from "../../common/Alert/Alert";
import { bookingService } from "../../../services/bookingService";

const CheckInOut = () => {
  const navigate = useNavigate();
  const [action, setAction] = useState("checkin");
  const [bookingId, setBookingId] = useState("");
  const [bookingData, setBookingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSearch = async () => {
    if (!bookingId) {
      setError("Please enter a booking ID");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await bookingService.getBookingById(bookingId);
      const bookingData = response.data || response;
      setBookingData(bookingData);
    } catch (err) {
      setError(err.message || "Booking not found");
      setBookingData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setLoading(true);
    setError("");
    try {
      await bookingService.checkIn(bookingData.id);
      setMessage("Guest checked in successfully!");
      setTimeout(() => navigate("/bookings"), 2000);
    } catch (err) {
      setError(err.message || "Check-in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    setError("");
    try {
      await bookingService.checkOut(bookingData.id);
      setMessage("Guest checked out successfully!");
      setTimeout(() => navigate("/billing"), 2000);
    } catch (err) {
      setError(err.message || "Check-out failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Card title="Check-in / Check-out">
        {message && <Alert type="success" message={message} />}
        {error && (
          <Alert type="error" message={error} onClose={() => setError("")} />
        )}

        <div className="mb-6">
          <div className="flex space-x-4 mb-4">
            <button
              onClick={() => setAction("checkin")}
              className={`px-4 py-2 rounded-lg ${
                action === "checkin"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              Check-in
            </button>
            <button
              onClick={() => setAction("checkout")}
              className={`px-4 py-2 rounded-lg ${
                action === "checkout"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              Check-out
            </button>
          </div>

          <div className="flex space-x-4">
            <Input
              label="Booking ID"
              type="text"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              placeholder="Enter booking ID"
              className="flex-1"
            />
            <div className="flex items-end">
              <Button onClick={handleSearch} disabled={!bookingId || loading}>
                {loading ? "Searching..." : "Search"}
              </Button>
            </div>
          </div>
        </div>

        {bookingData && (
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Booking Details</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-gray-600">Guest Name</p>
                <p className="font-medium">{bookingData.guest_name}</p>
              </div>
              <div>
                <p className="text-gray-600">Room</p>
                <p className="font-medium">
                  {bookingData.room_number || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Check-in Date</p>
                <p className="font-medium">{bookingData.check_in}</p>
              </div>
              <div>
                <p className="text-gray-600">Check-out Date</p>
                <p className="font-medium">{bookingData.check_out}</p>
              </div>
              <div>
                <p className="text-gray-600">Status</p>
                <p className="font-medium capitalize">{bookingData.status}</p>
              </div>
            </div>

            <Button
              onClick={action === "checkin" ? handleCheckIn : handleCheckOut}
              variant={action === "checkin" ? "success" : "danger"}
              disabled={loading}
            >
              {loading
                ? "Processing..."
                : action === "checkin"
                  ? "Confirm Check-in"
                  : "Confirm Check-out"}
            </Button>
          </div>
        )}
      </Card>
    </Layout>
  );
};

export default CheckInOut;
