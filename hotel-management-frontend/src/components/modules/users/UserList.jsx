import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Table from "../../common/Table/Table";
import Button from "../../common/Button/Button";
import SearchBar from "../../common/SearchBar/SearchBar";

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setUsers([
      {
        id: 1,
        name: "Admin User",
        email: "admin@hotel.com",
        role: "admin",
        status: "active",
      },
      {
        id: 2,
        name: "Manager User",
        email: "manager@hotel.com",
        role: "manager",
        status: "active",
      },
      {
        id: 3,
        name: "Staff User",
        email: "staff@hotel.com",
        role: "staff",
        status: "active",
      },
    ]);
  };

  const columns = [
    { header: "Name", field: "name" },
    { header: "Email", field: "email" },
    {
      header: "Role",
      accessor: (row) => <span className="capitalize">{row.role}</span>,
    },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-2 py-1 rounded text-sm ${
            row.status === "active"
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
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
          <h1 className="text-3xl font-bold text-gray-800">Users</h1>
          <Button onClick={() => navigate("/users/add")}>Add New User</Button>
        </div>
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search users..."
        />
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <Table
          columns={columns}
          data={users}
          onRowClick={(row) => navigate(`/users/${row.id}`)}
        />
      </div>
    </Layout>
  );
};

export default UserList;
