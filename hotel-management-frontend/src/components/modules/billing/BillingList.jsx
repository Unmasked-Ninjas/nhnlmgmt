import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Table from "../../common/Table/Table";
import Button from "../../common/Button/Button";
import SearchBar from "../../common/SearchBar/SearchBar";

const BillingList = () => {
  const [bills, setBills] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    setBills([
      {
        id: 1,
        invoiceNumber: "INV001",
        guestName: "John Doe",
        roomNumber: "101",
        amount: 12000,
        status: "paid",
      },
      {
        id: 2,
        invoiceNumber: "INV002",
        guestName: "Jane Smith",
        roomNumber: "205",
        amount: 18500,
        status: "pending",
      },
    ]);
  };

  const columns = [
    { header: "Invoice Number", field: "invoiceNumber" },
    { header: "Guest Name", field: "guestName" },
    { header: "Room", field: "roomNumber" },
    { header: "Amount", accessor: (row) => `₹${row.amount.toLocaleString()}` },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-2 py-1 rounded text-sm ${
            row.status === "paid"
              ? "bg-green-100 text-green-800"
              : "bg-yellow-100 text-yellow-800"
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
          <h1 className="text-3xl font-bold text-gray-800">Billing</h1>
        </div>
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search bills..."
        />
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <Table
          columns={columns}
          data={bills}
          onRowClick={(row) => navigate(`/billing/invoice/${row.id}`)}
        />
      </div>
    </Layout>
  );
};

export default BillingList;
