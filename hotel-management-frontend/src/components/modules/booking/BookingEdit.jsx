import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import Alert from "../../common/Alert/Alert";
import Loader from "../../common/Loader/Loader";
import { bookingService } from "../../../services/bookingService";
import { roomService } from "../../../services/roomService";

const BookingEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [booking, setBooking] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    guest_name: "",
    guest_phone: "",
    guest_id_type: "",
    guest_id_number: "",
    room_id: "",
    check_in: "",
    check_out: "",
    number_of_guests: 1,
    special_requests: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  useEffect(() => {
    // Fetch available rooms after booking details are loaded
    if (booking) {
      fetchAvailableRooms();
    }
  }, [booking]);

  const fetchBookingDetails = async () => {
    try {
      const response = await bookingService.getBookingById(id);
      const bookingData = response.data || response;
      setBooking(bookingData);

      // Format dates for input fields (remove time and keep only date)
      const formatDateForInput = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toISOString().split("T")[0];
      };

      setFormData({
        guest_name: bookingData.guest_name || "",
        guest_phone: bookingData.guest_phone || "",
        guest_id_type: bookingData.guest_id_type || "",
        guest_id_number: bookingData.guest_id_number || "",
        room_id: bookingData.room_id || "",
        check_in: formatDateForInput(bookingData.check_in),
        check_out: formatDateForInput(bookingData.check_out),
        number_of_guests: bookingData.number_of_guests || 1,
        special_requests: bookingData.special_requests || "",
      });
    } catch (err) {
      console.error("Error fetching booking details:", err);
      setError("Failed to load booking details");
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableRooms = async () => {
    try {
      const response = await roomService.getAllRooms({ status: "available" });
      let roomsData = Array.isArray(response) ? response : response.data || [];

      // Also include the currently booked room if it's not in the available list
      if (booking && booking.room_id) {
        const currentRoomExists = roomsData.some(
          (room) => room.id === booking.room_id,
        );
        if (!currentRoomExists && booking.room_number) {
          // Add current room to the list
          roomsData = [
            {
              id: booking.room_id,
              room_number: booking.room_number,
              room_type: booking.room_type || "N/A",
              price: booking.room_price || 0,
              status: "occupied",
            },
            ...roomsData,
          ];
        }
      }

      setRooms(roomsData);
    } catch (err) {
      console.error("Error fetching rooms:", err);
      setRooms([]);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await bookingService.updateBooking(id, formData);
      setSuccess("Booking updated successfully!");
      setTimeout(() => navigate("/bookings"), 2000);
    } catch (err) {
      setError(err.message || "Failed to update booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading booking..." />
      </Layout>
    );
  }

  if (!booking) {
    return (
      <Layout>
        <div className="text-center py-10">
          <p className="text-gray-600">Booking not found</p>
          <Button onClick={() => navigate("/bookings")} className="mt-4">
            Back to Bookings
          </Button>
        </div>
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

      <Card title={`Edit Booking ${booking.booking_id}`}>
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            Current Status:{" "}
            <span className="font-semibold capitalize">{booking.status}</span>
          </p>
        </div>

        {error && (
          <Alert type="error" message={error} onClose={() => setError("")} />
        )}
        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() => setSuccess("")}
          />
        )}

        <form onSubmit={handleSubmit}>
          <h3 className="text-lg font-semibold mb-4">Guest Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Input
              label="Guest Name"
              type="text"
              name="guest_name"
              value={formData.guest_name}
              onChange={handleChange}
              required
            />
            <Input
              label="Phone"
              type="tel"
              name="guest_phone"
              value={formData.guest_phone}
              onChange={handleChange}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ID Type <span className="text-red-500">*</span>
              </label>
              <select
                name="guest_id_type"
                value={formData.guest_id_type}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select ID Type</option>
                <option value="passport">Passport Number</option>
                <option value="license">License Number</option>
                <option value="nagarikta">
                  Nagarikta Number (Citizenship)
                </option>
                <option value="rastriya_parichaya">
                  Rastriya Parichaya Number (National ID)
                </option>
              </select>
            </div>
            <Input
              label="ID Number"
              type="text"
              name="guest_id_number"
              value={formData.guest_id_number}
              onChange={handleChange}
              placeholder="Enter ID number"
              required
            />
          </div>

          <h3 className="text-lg font-semibold mb-4">Booking Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Room
              </label>
              <select
                name="room_id"
                value={formData.room_id}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select a room</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    Room {room.room_number} - {room.room_type} (₹{room.price}
                    /night) - {room.status}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Number of Guests"
              type="number"
              name="number_of_guests"
              value={formData.number_of_guests}
              onChange={handleChange}
              min="1"
              required
            />
            <Input
              label="Check-in Date"
              type="date"
              name="check_in"
              value={formData.check_in}
              onChange={handleChange}
              required
            />
            <Input
              label="Check-out Date"
              type="date"
              name="check_out"
              value={formData.check_out}
              onChange={handleChange}
              min={formData.check_in || new Date().toISOString().split("T")[0]}
              required
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Requests
            </label>
            <textarea
              name="special_requests"
              value={formData.special_requests}
              onChange={handleChange}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Any special requests..."
            />
          </div>

          <div className="mt-6 flex space-x-4">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Updating..." : "Update Booking"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/bookings")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </Layout>
  );
};

export default BookingEdit;
