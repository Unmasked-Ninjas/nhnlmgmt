import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import Alert from "../../common/Alert/Alert";
import MenuItems from "./MenuItems";
import { kotService } from "../../../services/kotService";
import Loader from "../../common/Loader/Loader";

const KOTForm = () => {
  const navigate = useNavigate();
  const [occupiedRooms, setOccupiedRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [guestType, setGuestType] = useState("booking");
  const [walkinName, setWalkinName] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchOccupiedRooms();
  }, []);

  const fetchOccupiedRooms = async () => {
    try {
      const response = await kotService.getOccupiedRooms();
      const roomsData = response.data || [];
      setOccupiedRooms(roomsData);
    } catch (err) {
      console.error("Error fetching occupied rooms:", err);
      setError("Failed to load occupied rooms");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (selectedItems.length === 0) {
      setError("Please select at least one menu item");
      return;
    }

    if (guestType === "booking" && !selectedRoomId) {
      setError("Please select a room for booking guests");
      return;
    }

    setSubmitting(true);

    try {
      const kotData = {
        room_id: guestType === "booking" ? selectedRoomId : null,
        guest_type: guestType,
        walkin_name: guestType === "walkin" ? walkinName : null,
        items: selectedItems,
      };

      const response = await kotService.createKOT(kotData);
      const kotResult = response.data || response;
      setSuccess(
        `KOT created successfully! KOT Number: ${kotResult.kot_number}`,
      );
      setTimeout(() => navigate("/kot"), 2000);
    } catch (err) {
      setError(err.message || "Failed to create KOT. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/kot")}>
          ← Back to KOT List
        </Button>
      </div>

      <Card title="New Kitchen Order Ticket">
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
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Guest Type <span className="text-red-500">*</span>
            </label>
            <select
              value={guestType}
              onChange={(e) => {
                setGuestType(e.target.value);
                setSelectedRoomId("");
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            >
              <option value="booking">Booking Guest</option>
              <option value="walkin">Walk-in Guest</option>
            </select>
          </div>

          {guestType === "walkin" && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Walk-in Name
              </label>
              <input
                type="text"
                value={walkinName}
                onChange={(e) => setWalkinName(e.target.value)}
                placeholder="Optional guest name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          {guestType === "booking" && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Room <span className="text-red-500">*</span>
              </label>
              {occupiedRooms.length === 0 ? (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800">
                    No occupied rooms available. Please check in guests first.
                  </p>
                </div>
              ) : (
                <select
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="">Select an occupied room</option>
                  {occupiedRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      Room {room.room_number} - {room.room_type}
                      {room.guest_name && ` (Guest: ${room.guest_name})`}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <MenuItems
            selectedItems={selectedItems}
            setSelectedItems={setSelectedItems}
          />

          <div className="mt-6 flex space-x-4">
            <Button
              type="submit"
              disabled={
                submitting ||
                (guestType === "booking" && occupiedRooms.length === 0)
              }
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800"
            >
              {submitting ? "Creating..." : "Create KOT"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/kot")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </Layout>
  );
};

export default KOTForm;
