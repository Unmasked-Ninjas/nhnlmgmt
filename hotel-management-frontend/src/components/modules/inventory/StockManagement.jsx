import React, { useState } from "react";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";

const StockManagement = () => {
  const [itemName, setItemName] = useState("");
  const [action, setAction] = useState("add");
  const [quantity, setQuantity] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    // API call to update stock
    alert(`Stock ${action === "add" ? "added" : "removed"} successfully!`);
  };

  return (
    <Layout>
      <Card title="Stock Management">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Action
            </label>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setAction("add")}
                className={`px-4 py-2 rounded-lg ${
                  action === "add"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                Add Stock
              </button>
              <button
                type="button"
                onClick={() => setAction("remove")}
                className={`px-4 py-2 rounded-lg ${
                  action === "remove"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                Remove Stock
              </button>
            </div>
          </div>

          <Input
            label="Item Name"
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Select item"
            required
          />

          <Input
            label="Quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Enter quantity"
            required
          />

          <div className="mt-6">
            <Button type="submit">
              {action === "add" ? "Add Stock" : "Remove Stock"}
            </Button>
          </div>
        </form>
      </Card>
    </Layout>
  );
};

export default StockManagement;
