import React, { useState } from "react";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";

const PaymentForm = ({ onSubmit, amount, disabled = false }) => {
  const [paymentData, setPaymentData] = useState({
    paymentMethod: "cash",
    transactionId: "",
  });

  const handleChange = (e) => {
    setPaymentData({ ...paymentData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(paymentData);
  };

  return (
    <Card title="Payment">
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Total Amount
          </label>
          <div className="text-3xl font-bold text-indigo-600">
            ₹{amount ? amount.toLocaleString("en-IN") : "0"}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method <span className="text-red-500">*</span>
          </label>
          <select
            name="paymentMethod"
            value={paymentData.paymentMethod}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          >
            <option value="cash">Cash</option>
            <option value="card">Credit/Debit Card</option>
            <option value="upi">UPI</option>
            <option value="netbanking">Net Banking</option>
          </select>
        </div>

        {paymentData.paymentMethod !== "cash" && (
          <Input
            label="Transaction ID"
            type="text"
            name="transactionId"
            value={paymentData.transactionId}
            onChange={handleChange}
            placeholder="Enter transaction ID"
            required
          />
        )}

        <div className="mt-6">
          <Button
            type="submit"
            disabled={disabled}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
          >
            {disabled ? "Processing..." : "Complete Checkout"}
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default PaymentForm;
