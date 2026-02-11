import React, { useState } from "react";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";
import { roomService } from "../../../services/roomService";

const RoomAvailability = () => {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [availableRooms, setAvailableRooms] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!checkIn || !checkOut) {
      alert("Please select both check-in and check-out dates");
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const response = await roomService.getRoomAvailability(checkIn, checkOut);
      // Handle backend response structure: {success: true, data: [...], count: ...}
      const roomsData = Array.isArray(response)
        ? response
        : response.data || [];
      setAvailableRooms(roomsData);
    } catch (error) {
      console.error("Error checking availability:", error);
      setAvailableRooms([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Card title="Check Room Availability">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Input
            label="Check-in Date"
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            required
          />
          <Input
            label="Check-out Date"
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            required
          />
          <div className="flex items-end">
            <Button onClick={handleSearch} className="w-full">
              Search Availability
            </Button>
          </div>
        </div>

        {loading && <Loader text="Checking availability..." />}

        {searched && !loading && (
          <div>
            <h3 className="text-lg font-semibold mb-4">Available Rooms</h3>
            {availableRooms.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No rooms available for selected dates
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableRooms.map((room) => (
                  <div key={room.id} className="border rounded-lg p-4">
                    <h4 className="font-semibold text-lg">
                      Room {room.room_number}
                    </h4>
                    <p className="text-gray-600">{room.room_type}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Capacity: {room.capacity}{" "}
                      {room.capacity === 1 ? "guest" : "guests"}
                    </p>
                    <p className="text-blue-600 font-bold mt-2">
                      ₹{room.price}/night
                    </p>
                    <Button className="w-full mt-3" size="sm">
                      Book Now
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Card>
    </Layout>
  );
};

export default RoomAvailability;
