import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Table from "../../common/Table/Table";
import Button from "../../common/Button/Button";
import SearchBar from "../../common/SearchBar/SearchBar";
import Loader from "../../common/Loader/Loader";
import Alert from "../../common/Alert/Alert";
import Modal from "../../common/Modal/Modal";
import { kotService } from "../../../services/kotService";

const KOTList = () => {
  const [kots, setKots] = useState([]);
  const [filteredKots, setFilteredKots] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [guestTypeFilter, setGuestTypeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, kot: null });
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchKOTs();
  }, []);

  useEffect(() => {
    const filtered = kots.filter((kot) => {
      const term = searchTerm.toLowerCase();
      const guestType = kot.guest_type || "booking";
      const matchesType =
        guestTypeFilter === "all" || guestType === guestTypeFilter;
      const matchesSearch =
        kot.kot_number?.toLowerCase().includes(term) ||
        kot.room_number?.toLowerCase().includes(term) ||
        kot.guest_name?.toLowerCase().includes(term) ||
        kot.status?.toLowerCase().includes(term);

      return matchesType && matchesSearch;
    });
    setFilteredKots(filtered);
  }, [searchTerm, guestTypeFilter, kots]);

  const fetchKOTs = async () => {
    try {
      const response = await kotService.getAllKOTs();
      const kotsData = response.data || [];
      setKots(kotsData);
      setFilteredKots(kotsData);
    } catch (error) {
      console.error("Error fetching KOTs:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      preparing: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleEdit = (e, kotId) => {
    e.stopPropagation();
    navigate(`/kot/edit/${kotId}`);
  };

  const handleDelete = (e, kot) => {
    e.stopPropagation();

    // Prevent deletion of completed KOTs
    if (kot.status === "completed") {
      setError("Cannot delete completed KOTs");
      return;
    }

    setDeleteModal({ isOpen: true, kot });
  };

  const confirmDelete = async () => {
    if (!deleteModal.kot) return;

    setDeleting(true);
    try {
      await kotService.deleteKOT(deleteModal.kot.id);
      setSuccess("KOT deleted successfully");
      setDeleteModal({ isOpen: false, kot: null });
      fetchKOTs(); // Refresh the list
    } catch (err) {
      setError(err.message || "Failed to delete KOT");
      setDeleteModal({ isOpen: false, kot: null });
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, kot: null });
  };

  const columns = [
    { header: "KOT Number", field: "kot_number" },
    {
      header: "Guest Type",
      accessor: (row) => (row.guest_type === "walkin" ? "Walk-in" : "Booking"),
    },
    {
      header: "Room",
      accessor: (row) => row.room_number || "-",
    },
    {
      header: "Guest",
      accessor: (row) => row.guest_name || "-",
    },
    {
      header: "Total",
      accessor: (row) =>
        `₹${parseFloat(row.total_amount || 0).toLocaleString("en-IN")}`,
    },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium uppercase ${getStatusColor(row.status)}`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: "Created At",
      accessor: (row) => formatDate(row.created_at),
    },
    {
      header: "Created By",
      accessor: (row) => row.created_by_name || "-",
    },
    {
      header: "Actions",
      accessor: (row) => (
        <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={(e) => handleEdit(e, row.id)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit KOT"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </button>
          <button
            onClick={(e) => handleDelete(e, row)}
            disabled={row.status === "completed"}
            className={`p-2 rounded-lg transition-colors ${
              row.status === "completed"
                ? "text-gray-400 cursor-not-allowed"
                : "text-red-600 hover:bg-red-50"
            }`}
            title={
              row.status === "completed"
                ? "Cannot delete completed KOT"
                : "Delete KOT"
            }
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading KOTs..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Kitchen Order Tickets (KOT)
          </h1>
          <button
            onClick={() => navigate("/kot/new")}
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
            New KOT
          </button>
        </div>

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

        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by KOT number, room, guest, or status..."
        />
        <div className="mt-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Guest Type
          </label>
          <select
            value={guestTypeFilter}
            onChange={(e) => setGuestTypeFilter(e.target.value)}
            className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">All</option>
            <option value="booking">Booking</option>
            <option value="walkin">Walk-in</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        {filteredKots.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {searchTerm
              ? "No KOTs found matching your search"
              : "No KOTs available. Create your first KOT!"}
          </div>
        ) : (
          <Table
            columns={columns}
            data={filteredKots}
            onRowClick={(row) => navigate(`/kot/${row.id}`)}
          />
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={cancelDelete}
        title="Confirm Delete"
        size="md"
      >
        {deleteModal.kot && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 font-medium">
                Are you sure you want to delete this KOT?
              </p>
              <p className="text-red-600 text-sm mt-1">
                This action cannot be undone.
              </p>
            </div>

            <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-800">KOT Details:</h4>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-600">KOT Number</p>
                  <p className="font-semibold text-gray-800">
                    {deleteModal.kot.kot_number}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Room</p>
                  <p className="font-semibold text-gray-800">
                    {deleteModal.kot.room_number || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Guest</p>
                  <p className="font-semibold text-gray-800">
                    {deleteModal.kot.guest_name || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Total Amount</p>
                  <p className="font-semibold text-emerald-600">
                    ₹
                    {parseFloat(
                      deleteModal.kot.total_amount || 0,
                    ).toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Status</p>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs font-medium uppercase ${getStatusColor(deleteModal.kot.status)}`}
                  >
                    {deleteModal.kot.status}
                  </span>
                </div>
                <div>
                  <p className="text-gray-600">Created At</p>
                  <p className="font-medium text-gray-800">
                    {formatDate(deleteModal.kot.created_at)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
              >
                {deleting ? "Deleting..." : "Yes, Delete KOT"}
              </Button>
              <Button
                onClick={cancelDelete}
                disabled={deleting}
                variant="secondary"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default KOTList;
