import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Table from "../../common/Table/Table";
import Button from "../../common/Button/Button";
import SearchBar from "../../common/SearchBar/SearchBar";

const KOTList = () => {
  const [kots, setKots] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchKOTs();
  }, []);

  const fetchKOTs = async () => {
    setKots([
      {
        id: 1,
        kotNumber: "KOT001",
        roomNumber: "101",
        items: 3,
        total: 850,
        status: "pending",
      },
      {
        id: 2,
        kotNumber: "KOT002",
        roomNumber: "205",
        items: 5,
        total: 1200,
        status: "completed",
      },
    ]);
  };

  const columns = [
    { header: "KOT Number", field: "kotNumber" },
    { header: "Room", field: "roomNumber" },
    { header: "Items", field: "items" },
    { header: "Total", accessor: (row) => `₹${row.total}` },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-2 py-1 rounded text-sm ${
            row.status === "completed"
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
          <h1 className="text-3xl font-bold text-gray-800">
            Kitchen Order Tickets (KOT)
          </h1>
          <Button onClick={() => navigate("/kot/new")}>New KOT</Button>
        </div>
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search KOT..."
        />
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <Table
          columns={columns}
          data={kots}
          onRowClick={(row) => navigate(`/kot/${row.id}`)}
        />
      </div>
    </Layout>
  );
};

export default KOTList;
