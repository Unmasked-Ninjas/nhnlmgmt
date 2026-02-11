import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import RoomCard from "./RoomCard";
import SearchBar from "../../common/SearchBar/SearchBar";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";

const RoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    const filtered = rooms.filter(
      (room) =>
        room.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        room.type.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    setFilteredRooms(filtered);
  }, [searchTerm, rooms]);

  const fetchRooms = async () => {
    try {
      // API call to fetch rooms
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setRooms([
        {
          id: 1,
          number: "101",
          type: "Single",
          status: "available",
          price: 2000,
        },
        {
          id: 2,
          number: "102",
          type: "Double",
          status: "occupied",
          price: 3500,
        },
        {
          id: 3,
          number: "201",
          type: "Suite",
          status: "available",
          price: 5000,
        },
        {
          id: 4,
          number: "202",
          type: "Deluxe",
          status: "maintenance",
          price: 4000,
        },
      ]);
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
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-800">Rooms</h1>
          <Button onClick={() => navigate("/rooms/add")}>Add New Room</Button>
        </div>
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by room number or type..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>

      {filteredRooms.length === 0 && (
        <p className="text-center text-gray-500 py-10">No rooms found</p>
      )}
    </Layout>
  );
};

export default RoomList;
