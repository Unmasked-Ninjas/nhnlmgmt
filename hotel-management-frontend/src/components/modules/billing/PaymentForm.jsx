import React, { useState } from "react";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";

const PaymentForm = ({ onSubmit }) => {
  const [paymentData, setPaymentData] = useState({
    amount: "",
    method: "cash",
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
        <Input
          label="Amount"
          type="number"
          name="amount"
          value={paymentData.amount}
          onChange={handleChange}
          required
        />

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <select
            name="method"
            value={paymentData.method}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="cash">Cash</option>
            <option value="card">Credit/Debit Card</option>
            <option value="upi">UPI</option>
            <option value="netbanking">Net Banking</option>
          </select>
        </div>

        {paymentData.method !== "cash" && (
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
          <Button type="submit" variant="success" className="w-full">
            Process Payment
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default PaymentForm;
