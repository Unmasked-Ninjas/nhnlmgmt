import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Table from "../../common/Table/Table";
import Button from "../../common/Button/Button";
import SearchBar from "../../common/SearchBar/SearchBar";
import Loader from "../../common/Loader/Loader";
import { bookingService } from "../../../services/bookingService";

const BookingList = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    const filtered = bookings.filter(
      (booking) =>
        booking.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.room_number &&
          booking.room_number.toLowerCase().includes(searchTerm.toLowerCase())),
    );
    setFilteredBookings(filtered);
  }, [searchTerm, bookings]);

  const fetchBookings = async () => {
    try {
      const response = await bookingService.getAllBookings();
      // Handle backend response structure: {success: true, data: [...], count: ...}
      const bookingsData = Array.isArray(response)
        ? response
        : response.data || [];
      setBookings(bookingsData);
      setFilteredBookings(bookingsData);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setBookings([]);
      setFilteredBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: "Booking ID", field: "booking_id" },
    { header: "Guest Name", field: "guest_name" },
    { header: "Room", field: "room_number" },
    { header: "Check-in", field: "check_in" },
    { header: "Check-out", field: "check_out" },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-2 py-1 rounded text-sm ${
            row.status === "confirmed"
              ? "bg-blue-100 text-blue-800"
              : row.status === "checked-in"
                ? "bg-green-100 text-green-800"
                : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading bookings..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-800">Bookings</h1>
          <Button onClick={() => navigate("/bookings/new")}>New Booking</Button>
        </div>
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by guest name or room number..."
        />
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <Table
          columns={columns}
          data={filteredBookings}
          onRowClick={(row) => navigate(`/bookings/${row.id}`)}
        />
      </div>
    </Layout>
  );
};

export default BookingList;
