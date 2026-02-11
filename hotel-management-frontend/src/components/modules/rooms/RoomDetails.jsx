import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";

const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoomDetails();
  }, [id]);

  const fetchRoomDetails = async () => {
    try {
      // API call to fetch room details
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setRoom({
        id: id,
        number: "101",
        type: "Deluxe",
        status: "available",
        price: 4000,
        floor: "1st Floor",
        capacity: 2,
        amenities: ["AC", "TV", "WiFi", "Mini Bar", "Balcony"],
        description:
          "Spacious deluxe room with modern amenities and beautiful city view.",
      });
    } catch (error) {
      console.error("Error fetching room details:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading room details..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/rooms")}>
          ← Back to Rooms
        </Button>
      </div>

      <Card title={`Room ${room.number}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Room Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-gray-600">Type</p>
                <p className="font-medium">{room.type}</p>
              </div>
              <div>
                <p className="text-gray-600">Status</p>
                <p className="font-medium capitalize">{room.status}</p>
              </div>
              <div>
                <p className="text-gray-600">Price</p>
                <p className="font-medium text-blue-600">₹{room.price}/night</p>
              </div>
              <div>
                <p className="text-gray-600">Floor</p>
                <p className="font-medium">{room.floor}</p>
              </div>
              <div>
                <p className="text-gray-600">Capacity</p>
                <p className="font-medium">{room.capacity} persons</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {room.amenities.map((amenity, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {amenity}
                </span>
              ))}
            </div>

            <h3 className="text-lg font-semibold mt-6 mb-2">Description</h3>
            <p className="text-gray-700">{room.description}</p>
          </div>
        </div>

        <div className="mt-6 flex space-x-4">
          <Button onClick={() => navigate(`/rooms/edit/${room.id}`)}>
            Edit Room
          </Button>
          <Button
            variant="success"
            onClick={() => navigate(`/bookings/new?room=${room.id}`)}
          >
            Book Now
          </Button>
        </div>
      </Card>
    </Layout>
  );
};

export default RoomDetails;
