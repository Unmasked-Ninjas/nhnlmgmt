import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Table from "../../common/Table/Table";
import Button from "../../common/Button/Button";
import SearchBar from "../../common/SearchBar/SearchBar";

const InventoryList = () => {
  const [inventory, setInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setInventory([
      {
        id: 1,
        item: "Towels",
        quantity: 50,
        minStock: 20,
        category: "Linen",
        status: "good",
      },
      {
        id: 2,
        item: "Bed Sheets",
        quantity: 15,
        minStock: 30,
        category: "Linen",
        status: "low",
      },
      {
        id: 3,
        item: "Shampoo Bottles",
        quantity: 100,
        minStock: 50,
        category: "Toiletries",
        status: "good",
      },
    ]);
  };

  const columns = [
    { header: "Item", field: "item" },
    { header: "Category", field: "category" },
    { header: "Quantity", field: "quantity" },
    { header: "Min Stock", field: "minStock" },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-2 py-1 rounded text-sm ${
            row.status === "good"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-800">Inventory</h1>
          <div className="flex space-x-2">
            <Button onClick={() => navigate("/inventory/add")}>Add Item</Button>
            <Button
              variant="outline"
              onClick={() => navigate("/inventory/stock")}
            >
              Stock Management
            </Button>
          </div>
        </div>
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search inventory..."
        />
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <Table columns={columns} data={inventory} />
      </div>
    </Layout>
  );
};

export default InventoryList;
