import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Table from "../../common/Table/Table";
import Button from "../../common/Button/Button";
import SearchBar from "../../common/SearchBar/SearchBar";
import Loader from "../../common/Loader/Loader";
import Alert from "../../common/Alert/Alert";
import Modal from "../../common/Modal/Modal";
import { bookingService } from "../../../services/bookingService";

// SVG Icons
const EditIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
    />
  </svg>
);

const TrashIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);

const PlusIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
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
);

const FilterIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
    />
  </svg>
);

const BookingList = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    booking: null,
  });
  const [deleting, setDeleting] = useState(false);
  const [dateFilter, setDateFilter] = useState("all");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    start: "",
    end: "",
  });
  const [showCustomDateModal, setShowCustomDateModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showFilterMenu &&
        !event.target.closest(".filter-dropdown-container")
      ) {
        setShowFilterMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showFilterMenu]);

  useEffect(() => {
    let filtered = bookings.filter(
      (booking) =>
        booking.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.room_number &&
          booking.room_number.toLowerCase().includes(searchTerm.toLowerCase())),
    );

    // Apply date filter
    if (dateFilter !== "all") {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      filtered = filtered.filter((booking) => {
        const checkInDate = new Date(booking.check_in);
        const bookingDay = new Date(
          checkInDate.getFullYear(),
          checkInDate.getMonth(),
          checkInDate.getDate(),
        );

        switch (dateFilter) {
          case "yesterday": {
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            return bookingDay.getTime() === yesterday.getTime();
          }
          case "last7days": {
            const sevenDaysAgo = new Date(today);
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            return bookingDay >= sevenDaysAgo && bookingDay <= today;
          }
          case "custom": {
            if (customDateRange.start && customDateRange.end) {
              const start = new Date(customDateRange.start);
              const end = new Date(customDateRange.end);
              return bookingDay >= start && bookingDay <= end;
            }
            return true;
          }
          default:
            return true;
        }
      });
    }

    setFilteredBookings(filtered);
  }, [searchTerm, bookings, dateFilter, customDateRange]);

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

  const formatDateTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDateOnly = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCheckIn = (row) => {
    // For checked-in or checked-out bookings, show actual check-in time
    if (
      (row.status === "checked-in" || row.status === "checked-out") &&
      row.actual_check_in
    ) {
      return formatDateTime(row.actual_check_in);
    }
    // For other statuses, just show the scheduled date
    return formatDateOnly(row.check_in);
  };

  const formatCheckOut = (row) => {
    // For checked-out bookings, show actual check-out time if available
    if (row.status === "checked-out" && row.actual_check_out) {
      return formatDateTime(row.actual_check_out);
    }
    // For other statuses, just show the scheduled date
    return formatDateOnly(row.check_out);
  };

  const handleEdit = (e, bookingId) => {
    e.stopPropagation();
    navigate(`/bookings/edit/${bookingId}`);
  };

  const handleDelete = (e, booking) => {
    e.stopPropagation();

    // Prevent deletion of checked-in or checked-out bookings
    if (booking.status === "checked-in" || booking.status === "checked-out") {
      setError(
        "Cannot delete bookings that are checked-in or checked-out. Please cancel instead.",
      );
      setTimeout(() => setError(""), 5000);
      return;
    }

    setDeleteModal({ isOpen: true, booking });
  };

  const confirmDelete = async () => {
    if (!deleteModal.booking) return;

    setDeleting(true);
    try {
      await bookingService.deleteBooking(deleteModal.booking.id);
      setSuccess("Booking deleted successfully");
      setTimeout(() => setSuccess(""), 3000);
      setDeleteModal({ isOpen: false, booking: null });
      fetchBookings(); // Refresh the list
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete booking");
      setTimeout(() => setError(""), 5000);
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, booking: null });
  };

  const handleFilterChange = (filter) => {
    if (filter === "custom") {
      setShowCustomDateModal(true);
      setShowFilterMenu(false);
    } else {
      setDateFilter(filter);
      setShowFilterMenu(false);
    }
  };

  const applyCustomDateFilter = () => {
    if (customDateRange.start && customDateRange.end) {
      setDateFilter("custom");
      setShowCustomDateModal(false);
    }
  };

  const groupBookingsByDate = (bookings) => {
    const grouped = {};
    bookings.forEach((booking) => {
      const date = new Date(booking.check_in);
      const dateKey = date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(booking);
    });
    return grouped;
  };

  const groupedBookings = groupBookingsByDate(filteredBookings);

  const columns = [
    { header: "Booking ID", field: "booking_id" },
    { header: "Guest Name", field: "guest_name" },
    { header: "Room", field: "room_number" },
    {
      header: "Check-in",
      accessor: (row) => formatCheckIn(row),
    },
    {
      header: "Check-out",
      accessor: (row) => formatCheckOut(row),
    },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-2 py-1 rounded text-sm ${
            row.status === "confirmed"
              ? "bg-blue-100 text-blue-800"
              : row.status === "checked-in"
                ? "bg-green-100 text-green-800"
                : row.status === "checked-out"
                  ? "bg-purple-100 text-purple-800"
                  : row.status === "cancelled"
                    ? "bg-red-100 text-red-800"
                    : "bg-yellow-100 text-yellow-800"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: (row) => (
        <div className="flex gap-2 justify-center">
          <button
            onClick={(e) => handleEdit(e, row.id)}
            className="text-blue-600 hover:text-blue-800 transition-colors p-1"
            title="Edit booking"
          >
            <EditIcon className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => handleDelete(e, row)}
            disabled={
              row.status === "checked-in" || row.status === "checked-out"
            }
            className={`transition-colors p-1 ${
              row.status === "checked-in" || row.status === "checked-out"
                ? "text-gray-300 cursor-not-allowed"
                : "text-red-600 hover:text-red-800"
            }`}
            title={
              row.status === "checked-in" || row.status === "checked-out"
                ? "Cannot delete checked-in or checked-out bookings"
                : "Delete booking"
            }
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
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
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Bookings</h1>

          {/* Filter Button */}
          <div className="relative filter-dropdown-container">
            <button
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FilterIcon className="w-4 h-4" />
              Filter
              {dateFilter !== "all" && (
                <span className="ml-1 px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs font-semibold">
                  Active
                </span>
              )}
            </button>

            {/* Filter Dropdown */}
            {showFilterMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                <div className="py-1">
                  <button
                    onClick={() => handleFilterChange("all")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                      dateFilter === "all"
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-gray-700"
                    }`}
                  >
                    All Bookings
                  </button>
                  <button
                    onClick={() => handleFilterChange("yesterday")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                      dateFilter === "yesterday"
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-gray-700"
                    }`}
                  >
                    Yesterday
                  </button>
                  <button
                    onClick={() => handleFilterChange("last7days")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                      dateFilter === "last7days"
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-gray-700"
                    }`}
                  >
                    Last 7 Days
                  </button>
                  <hr className="my-1" />
                  <button
                    onClick={() => handleFilterChange("custom")}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                      dateFilter === "custom"
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "text-gray-700"
                    }`}
                  >
                    Custom Date Range
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center Aligned New Booking Button */}
        <div className="flex justify-center mb-6">
          <button
            onClick={() => navigate("/bookings/new")}
            className="inline-flex items-center gap-3 px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-slate-700 to-slate-800 rounded-xl hover:from-slate-800 hover:to-slate-900 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <PlusIcon className="w-6 h-6" />
            New Booking
          </button>
        </div>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by guest name or room number..."
        />
      </div>

      {/* Grouped Bookings */}
      {Object.keys(groupedBookings).length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">No bookings found</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedBookings).map(([date, dateBookings]) => (
            <div
              key={date}
              className="bg-white rounded-lg shadow-md overflow-hidden"
            >
              {/* Date Header */}
              <div className="bg-gradient-to-r from-slate-50 to-gray-50 px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">{date}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  {dateBookings.length}{" "}
                  {dateBookings.length === 1 ? "booking" : "bookings"}
                </p>
              </div>

              {/* Bookings Table */}
              <Table
                columns={columns}
                data={dateBookings}
                onRowClick={(row) => navigate(`/bookings/${row.id}`)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Pagination Info */}
      {filteredBookings.length > 0 && (
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Showing{" "}
            <span className="font-semibold text-gray-900">
              {filteredBookings.length}
            </span>{" "}
            out of{" "}
            <span className="font-semibold text-gray-900">
              {bookings.length}
            </span>{" "}
            total bookings
          </p>
        </div>
      )}

      {/* Custom Date Range Modal */}
      <Modal
        isOpen={showCustomDateModal}
        onClose={() => setShowCustomDateModal(false)}
        title="Custom Date Range"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={customDateRange.start}
              onChange={(e) =>
                setCustomDateRange({
                  ...customDateRange,
                  start: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={customDateRange.end}
              onChange={(e) =>
                setCustomDateRange({ ...customDateRange, end: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowCustomDateModal(false)}
            >
              Cancel
            </Button>
            <Button onClick={applyCustomDateFilter}>Apply Filter</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={cancelDelete}
        title="Delete Booking"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            Are you sure you want to delete this booking?
          </p>

          {deleteModal.booking && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-600">Booking ID:</span>
                <span className="text-gray-800">
                  {deleteModal.booking.booking_id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-600">Guest:</span>
                <span className="text-gray-800">
                  {deleteModal.booking.guest_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-600">Room:</span>
                <span className="text-gray-800">
                  {deleteModal.booking.room_number}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-600">Check-in:</span>
                <span className="text-gray-800">
                  {formatDateTime(deleteModal.booking.check_in)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-600">Check-out:</span>
                <span className="text-gray-800">
                  {formatDateTime(deleteModal.booking.check_out)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-gray-600">Status:</span>
                <span className="text-gray-800 capitalize">
                  {deleteModal.booking.status}
                </span>
              </div>
            </div>
          )}

          <p className="text-sm text-gray-600">This action cannot be undone.</p>

          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={cancelDelete}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Booking"}
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
};

export default BookingList;
