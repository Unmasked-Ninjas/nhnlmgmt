import React from "react";
import Card from "../../common/Card/Card";

const StatsCard = ({ title, value, icon, color = "blue", onClick }) => {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    yellow: "bg-yellow-100 text-yellow-600",
    red: "bg-red-100 text-red-600",
    purple: "bg-purple-100 text-purple-600",
  };

  return (
    <div onClick={onClick} className={onClick ? "cursor-pointer" : ""}>
      <Card>
        <div className="flex items-center">
          <div className={`p-4 rounded-full ${colorClasses[color]}`}>
            <span className="text-3xl">{icon}</span>
          </div>
          <div className="ml-4">
            <p className="text-gray-600 text-sm">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default StatsCard;
