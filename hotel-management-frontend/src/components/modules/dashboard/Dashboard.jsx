import React, { useEffect, useState } from "react";
import Layout from "../../layout/Layout";
import StatsCard from "./StatsCard";
import RecentActivity from "./RecentActivity";
import Loader from "../../common/Loader/Loader";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        // API call to fetch stats
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setStats({
          totalRooms: 50,
          occupiedRooms: 35,
          availableRooms: 15,
          todayCheckIns: 5,
          todayCheckOuts: 3,
          totalRevenue: 125000,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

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
          title="Total Rooms"
          value={stats.totalRooms}
          icon="🏨"
          color="blue"
        />
        <StatsCard
          title="Occupied Rooms"
          value={stats.occupiedRooms}
          icon="🛏️"
          color="green"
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
        <StatsCard
          title="Total Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          icon="💰"
          color="green"
        />
      </div>

      <RecentActivity />
    </Layout>
  );
};

export default Dashboard;
