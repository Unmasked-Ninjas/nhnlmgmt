import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";

const InvoiceGeneration = () => {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    setInvoice({
      invoiceNumber: "INV001",
      date: "2026-02-11",
      guestName: "John Doe",
      roomNumber: "101",
      checkIn: "2026-02-08",
      checkOut: "2026-02-11",
      roomCharges: 12000,
      serviceCharges: 1500,
      tax: 2025,
      total: 15525,
    });
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (!invoice) return null;

  return (
    <Layout>
      <Card title="Invoice">
        <div className="print:p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold">Hotel Management System</h2>
              <p className="text-gray-600">123 Hotel Street, City</p>
            </div>
            <div className="text-right">
              <p className="font-bold">Invoice: {invoice.invoiceNumber}</p>
              <p className="text-gray-600">Date: {invoice.date}</p>
            </div>
          </div>

          <div className="border-t border-b py-4 mb-6">
            <h3 className="font-semibold mb-2">Bill To:</h3>
            <p>{invoice.guestName}</p>
            <p>Room: {invoice.roomNumber}</p>
            <p>Check-in: {invoice.checkIn}</p>
            <p>Check-out: {invoice.checkOut}</p>
          </div>

          <table className="w-full mb-6">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Description</th>
                <th className="text-right py-2">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2">Room Charges</td>
                <td className="text-right py-2">
                  ₹{invoice.roomCharges.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-2">Service Charges</td>
                <td className="text-right py-2">
                  ₹{invoice.serviceCharges.toLocaleString()}
                </td>
              </tr>
              <tr className="border-b">
                <td className="py-2">Tax (15%)</td>
                <td className="text-right py-2">
                  ₹{invoice.tax.toLocaleString()}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td className="py-4 font-bold text-lg">Total</td>
                <td className="py-4 font-bold text-lg text-right">
                  ₹{invoice.total.toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>

          <div className="print:hidden flex space-x-4">
            <Button onClick={handlePrint}>Print Invoice</Button>
            <Button variant="outline">Send Email</Button>
          </div>
        </div>
      </Card>
    </Layout>
  );
};

export default InvoiceGeneration;
