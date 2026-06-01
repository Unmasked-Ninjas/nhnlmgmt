import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";

const Sidebar = () => {
  const location = useLocation();
  const { isAdmin } = useAuth();

  const menuItems = [
    { path: "/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/rooms", label: "Rooms", icon: "🛏️" },
    { path: "/bookings", label: "Bookings", icon: "📅" },
    { path: "/kot", label: "KOT", icon: "🍽️" },
    { path: "/inventory", label: "Inventory", icon: "📦" },
    { path: "/billing", label: "Checkout", icon: "💰" },
    { path: "/users", label: "Users", icon: "👥", adminOnly: true },
  ];

  return (
    <aside className="w-64 bg-gray-800 min-h-screen text-white">
      <div className="p-4">
        <h2 className="text-xl font-bold mb-6">Menu</h2>
        <nav>
          <ul className="space-y-2">
            {menuItems
              .filter((item) => !item.adminOnly || isAdmin)
              .map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                      location.pathname === item.path
                        ? "bg-blue-600 text-white"
                        : "text-gray-300 hover:bg-gray-700"
                    }`}
                  >
                    <span className="mr-3 text-xl">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
