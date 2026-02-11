import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import Alert from "../../common/Alert/Alert";
import { bookingService } from "../../../services/bookingService";
import { roomService } from "../../../services/roomService";

const BookingForm = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    room_id: "",
    check_in: "",
    check_out: "",
    number_of_guests: 1,
    special_requests: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAvailableRooms();
  }, []);

  const fetchAvailableRooms = async () => {
    try {
      const response = await roomService.getAllRooms({ status: "available" });
      // Handle backend response structure: {success: true, data: [...], count: ...}
      const roomsData = Array.isArray(response)
        ? response
        : response.data || [];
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
    setLoading(true);

    try {
      const response = await bookingService.createBooking(formData);
      const bookingData = response.data || response;
      setSuccess(
        `Booking created successfully! Booking ID: ${bookingData.booking_id}`,
      );
      setTimeout(() => navigate("/bookings"), 2000);
    } catch (err) {
      setError(err.message || "Failed to create booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/bookings")}>
          ← Back to Bookings
        </Button>
      </div>

      <Card title="New Booking">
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
              label="Email"
              type="email"
              name="guest_email"
              value={formData.guest_email}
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
                    /night)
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
              min={new Date().toISOString().split("T")[0]}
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
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Booking"}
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

export default BookingForm;
