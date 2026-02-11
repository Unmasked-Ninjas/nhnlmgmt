import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";
import Alert from "../../common/Alert/Alert";
import { bookingService } from "../../../services/bookingService";

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const response = await bookingService.getBookingById(id);
      const bookingData = response.data || response;
      setBooking(bookingData);
    } catch (err) {
      setError(err.message || "Failed to load booking details");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      await bookingService.checkIn(booking.id);
      setMessage("Guest checked in successfully!");
      fetchBookingDetails();
    } catch (err) {
      setError(err.message || "Check-in failed");
    }
  };

  const handleCancel = async () => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        await bookingService.cancelBooking(booking.id);
        setMessage("Booking cancelled successfully!");
        setTimeout(() => navigate("/bookings"), 2000);
      } catch (err) {
        setError(err.message || "Cancellation failed");
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading booking details..." />
      </Layout>
    );
  }

  if (error && !booking) {
    return (
      <Layout>
        <Alert type="error" message={error} />
        <Button
          variant="outline"
          onClick={() => navigate("/bookings")}
          className="mt-4"
        >
          ← Back to Bookings
        </Button>
      </Layout>
    );
  }

  if (!booking) {
    return (
      <Layout>
        <Alert type="error" message="Booking not found" />
        <Button
          variant="outline"
          onClick={() => navigate("/bookings")}
          className="mt-4"
        >
          ← Back to Bookings
        </Button>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/bookings")}>
          ← Back to Bookings
        </Button>
      </div>

      {message && <Alert type="success" message={message} className="mb-4" />}
      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError("")}
          className="mb-4"
        />
      )}

      <Card title={`Booking ${booking.booking_id}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Guest Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-gray-600">Name</p>
                <p className="font-medium">{booking.guest_name}</p>
              </div>
              <div>
                <p className="text-gray-600">Email</p>
                <p className="font-medium">{booking.guest_email || "N/A"}</p>
              </div>
              <div>
                <p className="text-gray-600">Phone</p>
                <p className="font-medium">{booking.guest_phone}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Booking Details</h3>
            <div className="space-y-3">
              <div>
                <p className="text-gray-600">Room</p>
                <p className="font-medium">
                  {booking.room_number || "N/A"}{" "}
                  {booking.room_type && `- ${booking.room_type}`}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Check-in</p>
                <p className="font-medium">{booking.check_in}</p>
              </div>
              <div>
                <p className="text-gray-600">Check-out</p>
                <p className="font-medium">{booking.check_out}</p>
              </div>
              <div>
                <p className="text-gray-600">Number of Guests</p>
                <p className="font-medium">{booking.number_of_guests}</p>
              </div>
              <div>
                <p className="text-gray-600">Total Amount</p>
                <p className="font-medium text-blue-600">
                  ₹
                  {booking.total_amount
                    ? booking.total_amount.toLocaleString()
                    : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Status</p>
                <p className="font-medium capitalize">{booking.status}</p>
              </div>
            </div>
          </div>
        </div>

        {booking.special_requests && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Special Requests</h3>
            <p className="text-gray-700">{booking.special_requests}</p>
          </div>
        )}

        <div className="mt-6 flex space-x-4">
          {booking.status === "confirmed" && (
            <Button variant="success" onClick={handleCheckIn}>
              Check In
            </Button>
          )}
          {(booking.status === "confirmed" || booking.status === "pending") && (
            <Button variant="danger" onClick={handleCancel}>
              Cancel Booking
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => navigate(`/billing/invoice/${booking.id}`)}
          >
            View Invoice
          </Button>
        </div>
      </Card>
    </Layout>
  );
};

export default BookingDetails;
