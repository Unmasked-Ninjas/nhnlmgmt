import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";
import Alert from "../../common/Alert/Alert";
import { kotService } from "../../../services/kotService";

const KOTDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [kot, setKot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchKOTDetails();
  }, [id]);

  const fetchKOTDetails = async () => {
    try {
      const response = await kotService.getKOTById(id);
      setKot(response.data || response);
    } catch (err) {
      console.error("Error fetching KOT details:", err);
      setError("Failed to load KOT details");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      setError("");
      setSuccess("");
      await kotService.updateKOTStatus(id, status);
      setSuccess(`KOT status updated to ${status}`);
      fetchKOTDetails();
    } catch (err) {
      setError(err.message || "Failed to update status");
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

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading KOT details..." />
      </Layout>
    );
  }

  if (!kot) {
    return (
      <Layout>
        <div className="text-center py-10">
          <p className="text-gray-600">KOT not found</p>
          <Button onClick={() => navigate("/kot")} className="mt-4">
            Back to KOT List
          </Button>
        </div>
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

      <Card title={`KOT ${kot.kot_number}`}>
        <div className="mb-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <p className="text-gray-600 text-sm">Room Number</p>
              <p className="font-semibold text-lg">{kot.room_number || "-"}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Guest Type</p>
              <p className="font-semibold text-lg">
                {kot.guest_type === "walkin" ? "Walk-in" : "Booking"}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Guest Name</p>
              <p className="font-semibold text-lg">{kot.guest_name || "-"}</p>
            </div>

            <div>
              <p className="text-gray-600 text-sm">Status</p>
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-medium uppercase mt-1 ${getStatusColor(kot.status)}`}
              >
                {kot.status}
              </span>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Created At</p>
              <p className="font-medium">{formatDate(kot.created_at)}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Total Amount</p>
              <p className="font-bold text-emerald-600 text-xl">
                ₹{parseFloat(kot.total_amount || 0).toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Created By</p>
              <p className="font-medium">{kot.created_by_name || "-"}</p>
            </div>
          </div>
        </div>

        <h3 className="text-lg font-semibold mb-4 mt-6">Order Items</h3>
        {kot.items && kot.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full mb-4">
              <thead className="bg-gray-50">
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-700">Item</th>
                  <th className="text-center py-3 px-4 text-gray-700">
                    Quantity
                  </th>
                  <th className="text-right py-3 px-4 text-gray-700">Price</th>
                  <th className="text-right py-3 px-4 text-gray-700">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                {kot.items.map((item, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{item.item_name}</td>
                    <td className="text-center py-3 px-4">{item.quantity}</td>
                    <td className="text-right py-3 px-4">
                      ₹{parseFloat(item.price).toLocaleString("en-IN")}
                    </td>
                    <td className="text-right py-3 px-4 font-medium">
                      ₹{parseFloat(item.subtotal).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr className="border-t-2 border-gray-300">
                  <td
                    colSpan="3"
                    className="text-right font-bold py-3 px-4 text-gray-800"
                  >
                    Total:
                  </td>
                  <td className="text-right font-bold py-3 px-4 text-emerald-600 text-lg">
                    ₹{parseFloat(kot.total_amount || 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 py-4">No items found</p>
        )}

        {kot.status !== "completed" && kot.status !== "cancelled" && (
          <div className="flex space-x-4 mt-6">
            {kot.status === "pending" && (
              <Button
                onClick={() => updateStatus("preparing")}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                Mark as Preparing
              </Button>
            )}
            {kot.status === "preparing" && (
              <Button
                onClick={() => updateStatus("completed")}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
              >
                Mark as Completed
              </Button>
            )}
            <Button
              onClick={() => updateStatus("cancelled")}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
            >
              Cancel KOT
            </Button>
          </div>
        )}
      </Card>
    </Layout>
  );
};

export default KOTDetails;
