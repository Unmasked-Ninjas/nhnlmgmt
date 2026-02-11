import React from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";

const RoomCard = ({ room }) => {
  const navigate = useNavigate();

  const statusColors = {
    available: "bg-green-100 text-green-800",
    occupied: "bg-red-100 text-red-800",
    maintenance: "bg-yellow-100 text-yellow-800",
  };

  return (
    <Card>
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              Room {room.number}
            </h3>
            <p className="text-gray-600">{room.type}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[room.status]}`}
          >
            {room.status}
          </span>
        </div>

        <div className="mb-4">
          <p className="text-2xl font-bold text-blue-600">
            ₹{room.price}/night
          </p>
        </div>

        <div className="mt-auto flex space-x-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/rooms/${room.id}`)}
            className="flex-1"
          >
            View Details
          </Button>
          <Button
            onClick={() => navigate(`/rooms/edit/${room.id}`)}
            className="flex-1"
          >
            Edit
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default RoomCard;
