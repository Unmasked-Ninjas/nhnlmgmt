import React from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import PaymentForm from "./PaymentForm";

const CheckoutSummary = () => {
  const navigate = useNavigate();

  const bookingData = {
    guestName: "John Doe",
    roomNumber: "101",
    checkIn: "2026-02-08",
    checkOut: "2026-02-11",
    nights: 3,
    roomCharges: 12000,
    services: 1500,
    tax: 2025,
    total: 15525,
  };

  const handlePayment = (paymentData) => {
    console.log("Payment processed:", paymentData);
    alert("Payment successful! Checkout completed.");
    navigate("/dashboard");
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Checkout Summary">
          <div className="space-y-4">
            <div>
              <p className="text-gray-600">Guest Name</p>
              <p className="font-medium">{bookingData.guestName}</p>
            </div>
            <div>
              <p className="text-gray-600">Room Number</p>
              <p className="font-medium">{bookingData.roomNumber}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600">Check-in</p>
                <p className="font-medium">{bookingData.checkIn}</p>
              </div>
              <div>
                <p className="text-gray-600">Check-out</p>
                <p className="font-medium">{bookingData.checkOut}</p>
              </div>
            </div>
            <div>
              <p className="text-gray-600">Number of Nights</p>
              <p className="font-medium">{bookingData.nights}</p>
            </div>

            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between mb-2">
                <span>Room Charges</span>
                <span>₹{bookingData.roomCharges.toLocaleString()}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Services</span>
                <span>₹{bookingData.services.toLocaleString()}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>Tax</span>
                <span>₹{bookingData.tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span>₹{bookingData.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </Card>

        <PaymentForm onSubmit={handlePayment} />
      </div>
    </Layout>
  );
};

export default CheckoutSummary;
