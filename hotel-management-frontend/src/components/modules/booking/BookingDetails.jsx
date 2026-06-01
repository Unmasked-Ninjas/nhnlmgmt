import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";
import Alert from "../../common/Alert/Alert";
import Modal from "../../common/Modal/Modal";
import { bookingService } from "../../../services/bookingService";
import { billingService } from "../../../services/billingService";

/* ── Google Fonts: inject once ─────────────────────────────────────────── */
if (!document.getElementById("booking-fonts")) {
  const link = document.createElement("link");
  link.id = "booking-fonts";
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap";
  document.head.appendChild(link);
}

/* ── SVG Icons ─────────────────────────────────────────────────────────── */
const DocumentIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);
const CheckIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M5 13l4 4L19 7"
    />
  </svg>
);
const XIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);
const ArrowLeftIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M10 19l-7-7m0 0l7-7m-7 7h18"
    />
  </svg>
);

/* ── Date formatter ────────────────────────────────────────────────────── */
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const day = date.getDate();
  const ordinal = (d) => {
    if (d > 3 && d < 21) return "th";
    switch (d % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  if (hours === 0 && minutes === 0 && seconds === 0) {
    return `${day}${ordinal(day)} ${month} ${year}`;
  }
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
  return `${day}${ordinal(day)} ${month} ${year}, ${displayHours}:${formattedMinutes} ${ampm}`;
};

/* ── Status badge ──────────────────────────────────────────────────────── */
const StatusBadge = ({ status }) => {
  const map = {
    confirmed: "bg-sky-50   text-sky-700   border-sky-200   ring-sky-100",
    "checked-in":
      "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-100",
    "checked-out":
      "bg-slate-100 text-slate-600 border-slate-200 ring-slate-100",
    cancelled: "bg-rose-50  text-rose-700   border-rose-200   ring-rose-100",
  };
  const cls =
    map[status] ?? "bg-amber-50 text-amber-700 border-amber-200 ring-amber-100";
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide border ${cls}`}
      style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.04em" }}
    >
      {status}
    </span>
  );
};

/* ── Field row ─────────────────────────────────────────────────────────── */
const Field = ({ label, children }) => (
  <div className="flex flex-col gap-1.5">
    <span
      className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {label}
    </span>
    <span
      className="text-base font-medium text-slate-800 leading-snug"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {children}
    </span>
  </div>
);

/* ── Section heading ───────────────────────────────────────────────────── */
const SectionHeading = ({ children }) => (
  <h2
    className="text-lg font-semibold text-slate-900 pb-3 mb-5 border-b border-slate-100"
    style={{ fontFamily: "'DM Sans', sans-serif" }}
  >
    {children}
  </h2>
);

/* ── Action button ─────────────────────────────────────────────────────── */
const ActionBtn = ({ onClick, color, icon: Icon, children }) => {
  const colors = {
    emerald:
      "bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-300 text-white",
    rose: "bg-rose-600    hover:bg-rose-700    focus:ring-rose-300    text-white",
    indigo:
      "bg-indigo-600  hover:bg-indigo-700  focus:ring-indigo-300  text-white",
  };
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl shadow-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 ${colors[color]}`}
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
};

/* ── Main component ────────────────────────────────────────────────────── */
const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [loadingInvoice, setLoadingInvoice] = useState(false);

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const response = await bookingService.getBookingById(id);
      const bookingData = response.data || response;
      setBooking(bookingData);
    } catch (err) {
      setError(err.message || "Failed to load booking details");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      await bookingService.checkIn(booking.id);
      setMessage("Guest checked in successfully!");
      fetchBookingDetails();
    } catch (err) {
      setError(err.message || "Check-in failed");
    }
  };

  const handleCancel = async () => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        await bookingService.cancelBooking(booking.id);
        setMessage("Booking cancelled successfully!");
        setTimeout(() => navigate("/bookings"), 2000);
      } catch (err) {
        setError(err.message || "Cancellation failed");
      }
    }
  };

  const handleViewInvoice = async () => {
    setShowInvoiceModal(true);
    setLoadingInvoice(true);
    try {
      const response = await billingService.getCheckoutInvoice(booking.id);
      setInvoice(response.data);
    } catch (err) {
      setError(err.message || "Failed to load invoice");
      setShowInvoiceModal(false);
    } finally {
      setLoadingInvoice(false);
    }
  };

  const formatInvoiceDate = (dateString) => {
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
        <Loader size="lg" text="Loading booking details..." />
      </Layout>
    );
  }
  if (error && !booking) {
    return (
      <Layout>
        <Alert type="error" message={error} />
        <Button
          variant="outline"
          onClick={() => navigate("/bookings")}
          className="mt-4"
        >
          ← Back to Bookings
        </Button>
      </Layout>
    );
  }
  if (!booking) {
    return (
      <Layout>
        <Alert type="error" message="Booking not found" />
        <Button
          variant="outline"
          onClick={() => navigate("/bookings")}
          className="mt-4"
        >
          ← Back to Bookings
        </Button>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* ── Back navigation ── */}
      <div className="mb-7">
        <button
          onClick={() => navigate("/bookings")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors duration-150 group"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-150" />
          Back to Bookings
        </button>
      </div>

      {/* ── Alerts ── */}
      {message && (
        <div className="mb-5">
          <Alert type="success" message={message} />
        </div>
      )}
      {error && (
        <div className="mb-5">
          <Alert type="error" message={error} onClose={() => setError("")} />
        </div>
      )}

      {/* ── Main card ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.08)] overflow-hidden">
        {/* Card header */}
        <div className="px-8 py-7 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 mb-1"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              Booking Reference
            </p>
            <h1
              className="text-3xl font-normal text-slate-900 tracking-tight"
              style={{ fontFamily: "'DM Serif Display', serif" }}
            >
              {booking.booking_id}
            </h1>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        {/* Card body */}
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Guest Information */}
            <div>
              <SectionHeading>Guest Information</SectionHeading>
              <div className="space-y-5">
                <Field label="Full Name">{booking.guest_name}</Field>
                <Field label="Phone">{booking.guest_phone}</Field>
                <Field label="ID Type">
                  {booking.guest_id_type === "passport" && "Passport"}
                  {booking.guest_id_type === "license" && "Driver's License"}
                  {booking.guest_id_type === "nagarikta" &&
                    "Nagarikta (Citizenship)"}
                  {booking.guest_id_type === "rastriya_parichaya" &&
                    "Rastriya Parichaya (National ID)"}
                  {!booking.guest_id_type && "N/A"}
                </Field>
              </div>
            </div>

            {/* Booking Details */}
            <div>
              <SectionHeading>Stay Details</SectionHeading>
              <div className="space-y-5">
                <Field label="Room">
                  {booking.room_number || "N/A"}
                  {booking.room_type && (
                    <span className="ml-2 text-slate-400 font-normal">
                      · {booking.room_type}
                    </span>
                  )}
                </Field>

                {/* Check-in Info */}
                <div>
                  <Field label="Scheduled Check-in">
                    {formatDate(booking.check_in)}
                  </Field>
                  {booking.status !== "confirmed" &&
                    booking.status !== "cancelled" &&
                    booking.actual_check_in && (
                      <div className="mt-2 pl-3 border-l-2 border-emerald-300">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-600">
                          Actual Check-in
                        </p>
                        <p
                          className="text-sm font-medium text-emerald-700 mt-0.5"
                          style={{ fontFamily: "'DM Sans', sans-serif" }}
                        >
                          {formatDate(booking.actual_check_in)}
                        </p>
                      </div>
                    )}
                </div>

                {/* Check-out Info */}
                <div>
                  <Field label="Scheduled Check-out">
                    {formatDate(booking.check_out)}
                  </Field>
                  {booking.status === "checked-out" &&
                    booking.actual_check_out && (
                      <div className="mt-2 pl-3 border-l-2 border-slate-300">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                          Actual Check-out
                        </p>
                        <p
                          className="text-sm font-medium text-slate-700 mt-0.5"
                          style={{ fontFamily: "'DM Sans', sans-serif" }}
                        >
                          {formatDate(booking.actual_check_out)}
                        </p>
                      </div>
                    )}
                </div>

                <Field label="Guests">{booking.number_of_guests}</Field>
              </div>
            </div>
          </div>

          {/* Special Requests */}
          {booking.special_requests && (
            <div className="mt-10 pt-8 border-t border-slate-100">
              <SectionHeading>Special Requests</SectionHeading>
              <p
                className="text-base text-slate-600 leading-relaxed bg-slate-50 border border-slate-100 rounded-xl px-5 py-4"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                {booking.special_requests}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="mt-10 pt-7 border-t border-slate-100 flex flex-wrap gap-3">
            {booking.status === "confirmed" && (
              <ActionBtn
                onClick={handleCheckIn}
                color="emerald"
                icon={CheckIcon}
              >
                Check In
              </ActionBtn>
            )}
            {(booking.status === "confirmed" ||
              booking.status === "pending") && (
              <ActionBtn onClick={handleCancel} color="rose" icon={XIcon}>
                Cancel Booking
              </ActionBtn>
            )}
            {booking.status === "checked-out" && (
              <ActionBtn
                onClick={handleViewInvoice}
                color="indigo"
                icon={DocumentIcon}
              >
                View Invoice
              </ActionBtn>
            )}
          </div>
        </div>
      </div>

      {/* ── Invoice Modal ── */}
      <Modal
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        title="Checkout Invoice"
        size="lg"
      >
        {loadingInvoice ? (
          <div className="py-10 text-center">
            <Loader size="md" text="Loading invoice…" />
          </div>
        ) : invoice ? (
          <div
            className="space-y-5"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            {/* Booking ID pill */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-400 mb-1">
                Booking ID
              </p>
              <p
                className="text-lg font-semibold text-indigo-700"
                style={{ fontFamily: "'DM Serif Display', serif" }}
              >
                {invoice.booking.booking_id}
              </p>
            </div>

            {/* Guest / Room */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Guest Name">{invoice.booking.guest_name}</Field>
              <Field label="Room Number">{invoice.booking.room_number}</Field>
            </div>
            <Field label="Room Type">{invoice.booking.room_type}</Field>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Check-in">
                {formatInvoiceDate(invoice.booking.check_in)}
              </Field>
              <Field label="Scheduled Check-out">
                {formatInvoiceDate(invoice.booking.check_out)}
              </Field>
            </div>

            {/* Actual checkout banner */}
            {invoice.booking.actual_checkout &&
              isExtendedStay(
                invoice.booking.actual_checkout,
                invoice.booking.check_out,
              ) && (
                <div className="bg-sky-50 border border-sky-100 rounded-xl px-4 py-3">
                  <p className="text-sky-800 text-sm font-semibold">
                    Actual Checkout:{" "}
                    {formatInvoiceDate(invoice.booking.actual_checkout)}
                  </p>
                  <p className="text-sky-600 text-xs mt-0.5">
                    Extended stay from scheduled checkout
                  </p>
                </div>
              )}

            {/* Nights */}
            <div>
              <Field label="Number of Nights">
                <span className="text-base">
                  {invoice.booking.nights}{" "}
                  {invoice.booking.nights === 1 ? "night" : "nights"}
                </span>
              </Field>
              {invoice.booking.checkout_after_noon && (
                <div className="mt-2 bg-sky-50 border border-sky-100 rounded-xl px-4 py-3">
                  <p className="text-sky-800 text-sm font-semibold">
                    ℹ Checkout After Noon
                  </p>
                  <p className="text-sky-700 text-xs mt-1">
                    Checkout time: {invoice.booking.checkout_time} (after 12:00
                    PM)
                  </p>
                </div>
              )}
            </div>

            {/* Charges */}
            <div className="border-t border-slate-100 pt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-4">
                Charges Breakdown
              </p>
              <div className="space-y-2.5">
                <div className="flex justify-between text-sm text-slate-700">
                  <span>
                    Room Charges ({invoice.booking.nights}{" "}
                    {invoice.booking.nights === 1 ? "night" : "nights"})
                  </span>
                  <span className="font-medium">
                    ₹{invoice.charges.room_charges.toLocaleString("en-IN")}
                  </span>
                </div>

                {invoice.kot_summary && invoice.kot_summary.length > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm text-slate-700">
                      <span>
                        Food & Beverages ({invoice.kot_summary.length} KOT
                        {invoice.kot_summary.length > 1 ? "s" : ""})
                      </span>
                      <span className="font-medium">
                        ₹{invoice.charges.kot_charges.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="ml-4 space-y-0.5">
                      {invoice.kot_summary.map((kot, i) => (
                        <div
                          key={i}
                          className="flex justify-between text-xs text-slate-400"
                        >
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

                <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-2">
                  <span className="text-sm font-semibold text-slate-900">
                    Total Amount
                  </span>
                  <span
                    className="text-xl font-semibold text-indigo-600"
                    style={{ fontFamily: "'DM Serif Display', serif" }}
                  >
                    ₹{invoice.charges.total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {invoice.kot_line_items && invoice.kot_line_items.length > 0 && (
              <div className="border-t border-slate-100 pt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 mb-4">
                  Itemized Orders
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="text-left py-2 px-3 text-slate-600">
                          KOT
                        </th>
                        <th className="text-left py-2 px-3 text-slate-600">
                          Item
                        </th>
                        <th className="text-right py-2 px-3 text-slate-600">
                          Qty
                        </th>
                        <th className="text-right py-2 px-3 text-slate-600">
                          Price
                        </th>
                        <th className="text-right py-2 px-3 text-slate-600">
                          Subtotal
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.kot_line_items.map((item, index) => (
                        <tr key={index} className="border-b border-slate-100">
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

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowInvoiceModal(false)}
                className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors duration-150"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div
            className="py-10 text-center text-sm text-slate-400"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            Invoice not available
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default BookingDetails;
