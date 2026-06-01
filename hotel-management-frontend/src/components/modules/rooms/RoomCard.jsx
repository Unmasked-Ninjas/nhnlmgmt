import React from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import { useAuth } from "../../../hooks/useAuth";

const RoomCard = ({ room }) => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const statusConfig = {
    available: {
      bg: "bg-gradient-to-r from-emerald-500 to-emerald-600",
      text: "text-white",
      label: "AVAILABLE",
    },
    occupied: {
      bg: "bg-gradient-to-r from-rose-500 to-rose-600",
      text: "text-white",
      label: "OCCUPIED",
    },
    maintenance: {
      bg: "bg-gradient-to-r from-amber-500 to-amber-600",
      text: "text-white",
      label: "MAINTENANCE",
    },
    reserved: {
      bg: "bg-gradient-to-r from-violet-500 to-violet-600",
      text: "text-white",
      label: "RESERVED",
    },
  };

  const statusStyle = statusConfig[room.status] || statusConfig.available;

  const handleBookRoom = () => {
    navigate("/bookings/new", { state: { selectedRoom: room } });
  };

  const slateBase =
    "bg-slate-700 hover:bg-slate-800 text-white border border-slate-700";
  const slateOutline =
    "bg-transparent hover:bg-slate-50 text-slate-700 border-2 border-slate-700";

  return (
    <Card>
      <div className="flex flex-col h-full py-2">
        {/* Status Badge - Top */}
        <div className="flex justify-center mb-4">
          <span
            className={`${statusStyle.bg} ${statusStyle.text} px-6 py-2 rounded-full text-base font-bold tracking-wide shadow-md`}
          >
            {statusStyle.label}
          </span>
        </div>

        {/* Room Number - Center */}
        <div className="flex-1 flex flex-col items-center justify-center mb-4">
          <div className="text-center">
            <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">
              Room
            </p>
            <h2 className="text-6xl font-light text-gray-800 tracking-wider">
              {room.room_number}
            </h2>
          </div>
        </div>

        {/* Room Type and Price */}
        <div className="text-center mb-6">
          <p className="text-lg text-gray-600 mb-2">{room.room_type}</p>
          <p className="text-2xl font-bold text-slate-700">
            ₹{room.price}
            <span className="text-sm font-normal text-gray-500">/night</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => navigate(`/rooms/${room.id}`)}
            className={`flex-1 ${slateOutline} font-semibold hover:shadow-md transition-all`}
          >
            View Details
          </Button>
          {room.status === "available" ? (
            <Button
              onClick={handleBookRoom}
              className={`flex-1 ${slateBase} font-semibold shadow-sm hover:shadow-md transition-all`}
            >
              Book Room
            </Button>
          ) : isAdmin ? (
            <Button
              onClick={() => navigate(`/rooms/edit/${room.id}`)}
              className={`flex-1 ${slateBase} font-semibold shadow-sm hover:shadow-md transition-all`}
            >
              Edit
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
};

export default RoomCard;
