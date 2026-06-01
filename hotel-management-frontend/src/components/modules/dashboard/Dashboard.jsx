import React, { useEffect, useState } from "react";
import Layout from "../../layout/Layout";
import StatsCard from "./StatsCard";
import RecentActivity from "./RecentActivity";
import Loader from "../../common/Loader/Loader";
import Modal from "../../common/Modal/Modal";
import Table from "../../common/Table/Table";
import { useAuth } from "../../../hooks/useAuth";
import { dashboardService } from "../../../services/dashboardService";
import { roomService } from "../../../services/roomService";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOccupiedRoomsModal, setShowOccupiedRoomsModal] = useState(false);
  const [occupiedRooms, setOccupiedRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardService.getDashboardStats();
      setStats(response.data);
      setRecentActivities(response.data.recentActivities || []);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOccupiedRooms = async () => {
    setLoadingRooms(true);
    try {
      const response = await roomService.getAllRooms();
      const occupied = response.data.filter(
        (room) => room.status === "occupied",
      );
      setOccupiedRooms(occupied);
      setShowOccupiedRoomsModal(true);
    } catch (error) {
      console.error("Error fetching occupied rooms:", error);
    } finally {
      setLoadingRooms(false);
    }
  };

  const roomColumns = [
    {
      header: "Room Number",
      field: "room_number",
    },
    {
      header: "Type",
      field: "room_type",
    },
    {
      header: "Floor",
      field: "floor",
    },
    {
      header: "Capacity",
      field: "capacity",
    },
    {
      header: "Price",
      accessor: (row) => `₹${row.price}`,
    },
  ];

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading dashboard..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Welcome to Hotel Management System</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <StatsCard
          title="Occupied Rooms"
          value={stats.occupiedRooms}
          icon="🛏️"
          color="green"
          onClick={fetchOccupiedRooms}
        />
        <StatsCard
          title="Available Rooms"
          value={stats.availableRooms}
          icon="✅"
          color="yellow"
        />
        <StatsCard
          title="Today's Check-ins"
          value={stats.todayCheckIns}
          icon="📥"
          color="purple"
        />
        <StatsCard
          title="Today's Check-outs"
          value={stats.todayCheckOuts}
          icon="📤"
          color="red"
        />
        {isAdmin && (
          <StatsCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString()}`}
            icon="💰"
            color="green"
          />
        )}
      </div>

      <RecentActivity activities={recentActivities} />

      {/* Occupied Rooms Modal */}
      <Modal
        isOpen={showOccupiedRoomsModal}
        onClose={() => setShowOccupiedRoomsModal(false)}
        title="Occupied Rooms"
        size="xl"
      >
        {loadingRooms ? (
          <Loader text="Loading rooms..." />
        ) : (
          <div>
            <p className="text-gray-600 mb-4">
              Total Occupied Rooms: {occupiedRooms.length}
            </p>
            <Table columns={roomColumns} data={occupiedRooms} />
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default Dashboard;
