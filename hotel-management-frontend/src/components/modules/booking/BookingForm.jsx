import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import Alert from "../../common/Alert/Alert";
import Modal from "../../common/Modal/Modal";
import { bookingService } from "../../../services/bookingService";
import { roomService } from "../../../services/roomService";

/* ─── Room Type Badge ─────────────────────────────────────────────────── */
const RoomTypeBadge = ({ type }) => {
  const colors = {
    single: "bg-sky-50 text-sky-700 border-sky-200",
    double: "bg-violet-50 text-violet-700 border-violet-200",
    suite: "bg-amber-50 text-amber-700 border-amber-200",
    deluxe: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  const cls =
    colors[type?.toLowerCase()] || "bg-gray-50 text-gray-600 border-gray-200";
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${cls}`}
    >
      {type}
    </span>
  );
};

/* ─── Room Selection Modal ────────────────────────────────────────────── */
const RoomSelectModal = ({ rooms, onSelect, onClose }) => {
  const [search, setSearch] = useState("");

  const filtered = rooms.filter(
    (r) =>
      r.room_number?.toString().includes(search) ||
      r.room_type?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Select a Room
            </h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {rooms.length} available
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="px-6 py-3 border-b border-gray-100">
          <input
            type="text"
            placeholder="Search by room number or type…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            autoFocus
          />
        </div>

        {/* Room List */}
        <div className="overflow-y-auto flex-1 px-4 py-3 space-y-2">
          {filtered.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">
              No rooms match your search.
            </p>
          ) : (
            filtered.map((room) => (
              <button
                key={room.id}
                onClick={() => onSelect(room)}
                className="w-full text-left flex items-center justify-between px-4 py-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all group"
              >
                <div className="flex items-center gap-3">
                  {/* Room Number Pill */}
                  <span className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 group-hover:bg-blue-100 text-gray-700 group-hover:text-blue-700 font-bold text-sm transition-colors">
                    {room.room_number}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800">
                        Room {room.room_number}
                      </span>
                      <RoomTypeBadge type={room.room_type} />
                    </div>
                    {room.capacity && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        Up to {room.capacity} guests
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-gray-800">
                    ₹{room.price}
                  </span>
                  <span className="text-xs text-gray-400 block">/night</span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Main Component ──────────────────────────────────────────────────── */
const BookingForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const preSelectedRoom = location.state?.selectedRoom;

  const [rooms, setRooms] = useState([]);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(preSelectedRoom || null);
  const [formData, setFormData] = useState({
    guest_name: "",
    guest_phone: "",
    guest_id_type: "",
    guest_id_number: "",
    room_id: preSelectedRoom?.id || "",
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

  const handleRoomSelect = (room) => {
    setSelectedRoom(room);
    setFormData({ ...formData, room_id: room.id });
    setShowRoomModal(false);
  };

  const setTodayAsCheckIn = () => {
    const today = new Date().toISOString().split("T")[0];
    setFormData({ ...formData, check_in: today });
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
      {showRoomModal && (
        <RoomSelectModal
          rooms={rooms}
          onSelect={handleRoomSelect}
          onClose={() => setShowRoomModal(false)}
        />
      )}

      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/bookings")}>
          ← Back to Bookings
        </Button>
      </div>

      <Card title="New Booking">
        {preSelectedRoom && (
          <div className="mb-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
            <p className="text-sm text-indigo-800">
              📍 Pre-selected:{" "}
              <span className="font-semibold">
                Room {preSelectedRoom.room_number}
              </span>{" "}
              - {preSelectedRoom.room_type}
            </p>
          </div>
        )}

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
          {/* ── Guest Info ── */}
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

          {/* ── Booking Details ── */}
          <h3 className="text-lg font-semibold mb-4">Booking Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Room Selector */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Room{" "}
                {preSelectedRoom && (
                  <span className="text-indigo-600">(Pre-selected)</span>
                )}
                <span className="text-red-500"> *</span>
              </label>

              {selectedRoom ? (
                /* Selected Room Display */
                <div className="flex items-center justify-between px-4 py-3 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 flex items-center justify-center rounded-lg bg-white border border-gray-200 font-bold text-sm text-gray-700">
                      {selectedRoom.room_number}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-800">
                          Room {selectedRoom.room_number}
                        </span>
                        <RoomTypeBadge type={selectedRoom.room_type} />
                      </div>
                      <p className="text-xs text-gray-400">
                        ₹{selectedRoom.price}/night
                      </p>
                    </div>
                  </div>
                  {!preSelectedRoom && (
                    <button
                      type="button"
                      onClick={() => setShowRoomModal(true)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Change
                    </button>
                  )}
                </div>
              ) : (
                /* Empty State / Select Trigger */
                <button
                  type="button"
                  onClick={() => setShowRoomModal(true)}
                  className="w-full flex items-center justify-between px-4 py-3 border border-dashed border-gray-300 rounded-lg text-sm text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/30 transition-all"
                >
                  <span>Click to browse and select a room</span>
                  <span className="text-lg leading-none">›</span>
                </button>
              )}

              {/* Hidden input to satisfy form required */}
              <input
                type="hidden"
                name="room_id"
                value={formData.room_id}
                required
              />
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

            {/* spacer on desktop so dates align to full row */}
            <div className="hidden md:block" />

            {/* Check-in Date with Today Button */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Check-in Date <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  name="check_in"
                  value={formData.check_in}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={setTodayAsCheckIn}
                  className="px-3 py-2 text-xs font-medium text-blue-600 border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap"
                >
                  Today
                </button>
              </div>
            </div>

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
