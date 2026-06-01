import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import RoomCard from "./RoomCard";
import SearchBar from "../../common/SearchBar/SearchBar";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";
import { roomService } from "../../../services/roomService";
import { useAuth } from "../../../hooks/useAuth";

const RoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    let filtered = rooms.filter((room) => {
      const term = searchTerm.toLowerCase();

      return (
        room.room_number?.toLowerCase().includes(term) ||
        room.room_type?.toLowerCase().includes(term)
      );
    });

    // Trigger transition animation
    if (selectedFloor !== null) {
      setIsTransitioning(true);
      setTimeout(() => setIsTransitioning(false), 100);
    }

    // Sort by floor if a floor is selected
    if (selectedFloor) {
      filtered = [
        ...filtered.filter((room) => {
          // Check if floor field matches OR if room number starts with the floor number
          return (
            room.floor === selectedFloor.toString() ||
            room.room_number?.toString().startsWith(selectedFloor.toString())
          );
        }),
        ...filtered.filter((room) => {
          // Rooms that don't match the selected floor
          return !(
            room.floor === selectedFloor.toString() ||
            room.room_number?.toString().startsWith(selectedFloor.toString())
          );
        }),
      ];
    }

    setFilteredRooms(filtered);
  }, [searchTerm, rooms, selectedFloor]);

  const fetchRooms = async () => {
    try {
      const rooms = await roomService.getAllRooms();
      console.log("Fetched rooms:", rooms.data);
      setRooms(rooms.data);
    } catch (error) {
      console.error("Error fetching rooms:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading rooms..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Rooms</h1>
          {isAdmin && (
            <button
              onClick={() => navigate("/rooms/add")}
              className="inline-flex items-center gap-3 px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-slate-700 to-slate-800 rounded-xl hover:from-slate-800 hover:to-slate-900 shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add New Room
            </button>
          )}
        </div>

        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by room number or type..."
        />

        {/* Floor Filter Buttons */}
        <div className="mt-6">
          <p className="text-sm font-semibold text-slate-700 mb-3">
            Filter by Floor:
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setSelectedFloor(selectedFloor === 1 ? null : 1)}
              className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                selectedFloor === 1
                  ? "bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-lg ring-2 ring-slate-400 ring-offset-2"
                  : "bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-500 hover:shadow-md"
              }`}
            >
              1st Floor
            </button>
            <button
              onClick={() => setSelectedFloor(selectedFloor === 2 ? null : 2)}
              className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                selectedFloor === 2
                  ? "bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-lg ring-2 ring-slate-400 ring-offset-2"
                  : "bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-500 hover:shadow-md"
              }`}
            >
              2nd Floor
            </button>
            <button
              onClick={() => setSelectedFloor(selectedFloor === 3 ? null : 3)}
              className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                selectedFloor === 3
                  ? "bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-lg ring-2 ring-slate-400 ring-offset-2"
                  : "bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-500 hover:shadow-md"
              }`}
            >
              3rd Floor
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredRooms.map((room, index) => {
          const isSelectedFloor =
            selectedFloor &&
            (room.floor === selectedFloor.toString() ||
              room.room_number
                ?.toString()
                .startsWith(selectedFloor.toString()));

          return (
            <div
              key={room.id}
              className={`transform transition-all duration-700 ease-out ${
                isTransitioning
                  ? "opacity-0 scale-95 -translate-y-4"
                  : "opacity-100 scale-100 translate-y-0"
              }`}
              style={{
                transitionDelay: `${index * 60}ms`,
              }}
            >
              <div
                className={`h-full transition-all duration-500 ease-out ${
                  isSelectedFloor
                    ? "hover:scale-105 shadow-xl ring-2 ring-slate-400 ring-opacity-60"
                    : "hover:scale-105 opacity-75 hover:opacity-100"
                }`}
              >
                <RoomCard room={room} />
              </div>
            </div>
          );
        })}
      </div>

      {filteredRooms.length === 0 && (
        <p className="text-center text-gray-500 py-10">No rooms found</p>
      )}
    </Layout>
  );
};

export default RoomList;
