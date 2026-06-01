import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";
import Alert from "../../common/Alert/Alert";
import PaymentForm from "./PaymentForm";
import { billingService } from "../../../services/billingService";

const CheckoutSummary = () => {
  const navigate = useNavigate();
  const { type, id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (id && type) {
      fetchInvoice();
    }
  }, [id, type]);

  const fetchInvoice = async () => {
    try {
      let response;
      if (type === "walkin") {
        response = await billingService.getWalkinCheckoutInvoice(id);
      } else {
        response = await billingService.getCheckoutInvoice(id);
      }
      setInvoice(response.data);
    } catch (err) {
      console.error("Error fetching invoice:", err);
      console.error("Error response:", err.response);
      setError("Failed to load invoice details");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (paymentData) => {
    setProcessing(true);
    setError("");
    setSuccess("");

    try {
      const checkoutData = {
        bookingId: type === "booking" ? parseInt(id) : undefined,
        kotId: type === "walkin" ? parseInt(id) : undefined,
        paymentMethod: paymentData.paymentMethod,
        transactionId: paymentData.transactionId,
      };

      if (type === "walkin") {
        await billingService.processWalkinCheckout(checkoutData);
      } else {
        await billingService.processCheckout(checkoutData);
      }
      setSuccess("Checkout successful!");

      setTimeout(() => {
        navigate("/billing");
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to process checkout. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const toLocalDateKey = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  };

  const isExtendedStay = (actualCheckout, scheduledCheckout) => {
    const actualKey = toLocalDateKey(actualCheckout);
    const scheduledKey = toLocalDateKey(scheduledCheckout);
    if (actualKey === null || scheduledKey === null) return false;
    return actualKey > scheduledKey;
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading invoice..." />
      </Layout>
    );
  }

  if (!invoice) {
    return (
      <Layout>
        <div className="text-center py-10">
          <p className="text-gray-600">Invoice not found</p>
          <Button onClick={() => navigate("/billing")} className="mt-4">
            Back to Checkout
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/billing")}>
          ← Back to Checkout List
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Checkout Invoice">
          <div className="space-y-4">
            {invoice.booking && (
              <div className="bg-indigo-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Booking ID</p>
                <p className="font-bold text-lg text-indigo-700">
                  {invoice.booking.booking_id}
                </p>
              </div>
            )}

            {invoice.walkin && (
              <div className="bg-emerald-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">KOT Number</p>
                <p className="font-bold text-lg text-emerald-700">
                  {invoice.walkin.kot_number}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 text-sm">Guest Name</p>
                <p className="font-semibold">
                  {invoice.booking?.guest_name || invoice.walkin?.guest_name}
                </p>
              </div>
              {invoice.booking && (
                <div>
                  <p className="text-gray-600 text-sm">Room Number</p>
                  <p className="font-semibold">{invoice.booking.room_number}</p>
                </div>
              )}
            </div>

            {invoice.booking && (
              <div>
                <p className="text-gray-600 text-sm">Room Type</p>
                <p className="font-medium">{invoice.booking.room_type}</p>
              </div>
            )}

            {invoice.booking ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Check-in</p>
                  <p className="font-medium">
                    {formatDate(invoice.booking.check_in)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Scheduled Check-out</p>
                  <p className="font-medium">
                    {formatDate(invoice.booking.check_out)}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 text-sm">Created At</p>
                <p className="font-medium">
                  {formatDate(invoice.walkin?.created_at)}
                </p>
              </div>
            )}

            {invoice.booking?.actual_checkout &&
              isExtendedStay(
                invoice.booking.actual_checkout,
                invoice.booking.check_out,
              ) && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
                  <p className="text-blue-800 text-sm font-medium">
                    Actual Checkout:{" "}
                    {formatDate(invoice.booking.actual_checkout)}
                  </p>
                  <p className="text-blue-700 text-xs mt-1">
                    Extended stay from scheduled checkout date
                  </p>
                </div>
              )}

            {invoice.booking && (
              <div>
                <p className="text-gray-600 text-sm">Number of Nights</p>
                <p className="font-semibold text-lg">
                  {invoice.booking.nights}{" "}
                  {invoice.booking.nights === 1 ? "night" : "nights"}
                </p>
                {invoice.booking.checkout_after_noon && (
                  <div className="mt-2 bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
                    <p className="text-blue-800 text-sm font-medium">
                      ℹ Checkout After Noon
                    </p>
                    <p className="text-blue-700 text-xs mt-1">
                      Checkout time: {invoice.booking.checkout_time} (After
                      12:00 PM cutoff)
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold text-lg mb-3">Charges Breakdown</h3>

              <div className="space-y-2">
                {invoice.booking && (
                  <div className="flex justify-between">
                    <span className="text-gray-700">
                      Room Charges ({invoice.booking.nights}{" "}
                      {invoice.booking.nights === 1 ? "night" : "nights"})
                    </span>
                    <span className="font-medium">
                      ₹{invoice.charges.room_charges.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {invoice.kot_summary && invoice.kot_summary.length > 0 && (
                  <div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">
                        Food & Beverages ({invoice.kot_summary.length} KOT
                        {invoice.kot_summary.length > 1 ? "s" : ""})
                      </span>
                      <span className="font-medium">
                        ₹{invoice.charges.kot_charges.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="ml-4 mt-1 text-sm text-gray-500">
                      {invoice.kot_summary.map((kot, index) => (
                        <div key={index} className="flex justify-between">
                          <span>{kot.kot_number}</span>
                          <span>
                            ₹
                            {parseFloat(kot.total_amount).toLocaleString(
                              "en-IN",
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between font-bold text-xl border-t-2 pt-3 mt-2 text-indigo-600">
                  <span>Total Amount</span>
                  <span>₹{invoice.charges.total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            {invoice.kot_line_items && invoice.kot_line_items.length > 0 && (
              <div className="border-t pt-4 mt-4">
                <h3 className="font-semibold text-lg mb-3">Itemized Orders</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-2 px-3 text-gray-700">
                          KOT
                        </th>
                        <th className="text-left py-2 px-3 text-gray-700">
                          Item
                        </th>
                        <th className="text-right py-2 px-3 text-gray-700">
                          Qty
                        </th>
                        <th className="text-right py-2 px-3 text-gray-700">
                          Price
                        </th>
                        <th className="text-right py-2 px-3 text-gray-700">
                          Subtotal
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.kot_line_items.map((item, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-2 px-3">{item.kot_number}</td>
                          <td className="py-2 px-3">{item.item_name}</td>
                          <td className="py-2 px-3 text-right">
                            {item.quantity}
                          </td>
                          <td className="py-2 px-3 text-right">
                            ₹
                            {parseFloat(item.price || 0).toLocaleString(
                              "en-IN",
                            )}
                          </td>
                          <td className="py-2 px-3 text-right">
                            ₹
                            {parseFloat(item.subtotal || 0).toLocaleString(
                              "en-IN",
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </Card>

        <PaymentForm
          onSubmit={handlePayment}
          amount={invoice.charges.total}
          disabled={processing}
        />
      </div>
    </Layout>
  );
};

export default CheckoutSummary;
