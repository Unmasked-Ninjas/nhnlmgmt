import React, { useEffect, useState } from "react";
import Card from "../../common/Card/Card";

const RecentActivity = () => {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    // Fetch recent activities
    const fetchActivities = async () => {
      // API call to fetch activities
      setActivities([
        {
          id: 1,
          type: "booking",
          message: "New booking for Room 101",
          time: "2 minutes ago",
        },
        {
          id: 2,
          type: "checkout",
          message: "Guest checked out from Room 205",
          time: "15 minutes ago",
        },
        {
          id: 3,
          type: "payment",
          message: "Payment received for Booking #1234",
          time: "1 hour ago",
        },
        {
          id: 4,
          type: "kot",
          message: "KOT created for Room 303",
          time: "2 hours ago",
        },
        {
          id: 5,
          type: "inventory",
          message: "Low stock alert: Towels",
          time: "3 hours ago",
        },
      ]);
    };

    fetchActivities();
  }, []);

  return (
    <Card title="Recent Activity">
      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No recent activity</p>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start border-b border-gray-200 pb-3 last:border-0"
            >
              <div className="flex-1">
                <p className="text-gray-800">{activity.message}</p>
                <p className="text-sm text-gray-500">{activity.time}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

export default RecentActivity;
