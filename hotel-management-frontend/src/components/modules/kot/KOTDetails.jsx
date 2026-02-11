import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";

const KOTDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [kot, setKot] = useState(null);

  useEffect(() => {
    setKot({
      kotNumber: "KOT001",
      roomNumber: "101",
      items: [
        { name: "Chicken Biryani", quantity: 2, price: 300 },
        { name: "Paneer Butter Masala", quantity: 1, price: 250 },
      ],
      total: 850,
      status: "pending",
      createdAt: "2026-02-11 14:30",
    });
  }, [id]);

  if (!kot) return null;

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/kot")}>
          ← Back to KOT List
        </Button>
      </div>

      <Card title={`KOT ${kot.kotNumber}`}>
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600">Room Number</p>
              <p className="font-medium">{kot.roomNumber}</p>
            </div>
            <div>
              <p className="text-gray-600">Status</p>
              <p className="font-medium capitalize">{kot.status}</p>
            </div>
            <div>
              <p className="text-gray-600">Created At</p>
              <p className="font-medium">{kot.createdAt}</p>
            </div>
          </div>
        </div>

        <h3 className="text-lg font-semibold mb-4">Order Items</h3>
        <table className="w-full mb-4">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">Item</th>
              <th className="text-center py-2">Quantity</th>
              <th className="text-right py-2">Price</th>
              <th className="text-right py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {kot.items.map((item, index) => (
              <tr key={index} className="border-b">
                <td className="py-2">{item.name}</td>
                <td className="text-center py-2">{item.quantity}</td>
                <td className="text-right py-2">₹{item.price}</td>
                <td className="text-right py-2">
                  ₹{item.quantity * item.price}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="3" className="text-right font-semibold py-2">
                Total:
              </td>
              <td className="text-right font-semibold py-2">₹{kot.total}</td>
            </tr>
          </tfoot>
        </table>

        <div className="flex space-x-4">
          <Button variant="success">Mark as Completed</Button>
          <Button variant="danger">Cancel KOT</Button>
        </div>
      </Card>
    </Layout>
  );
};

export default KOTDetails;
