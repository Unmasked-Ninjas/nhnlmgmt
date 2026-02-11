import React, { useEffect, useState } from "react";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Alert from "../../common/Alert/Alert";

const LowStockAlert = () => {
  const [lowStockItems, setLowStockItems] = useState([]);

  useEffect(() => {
    setLowStockItems([
      { id: 1, item: "Bed Sheets", current: 15, minimum: 30, deficit: 15 },
      { id: 2, item: "Soap Bars", current: 25, minimum: 50, deficit: 25 },
    ]);
  }, []);

  return (
    <Layout>
      <Card title="Low Stock Alerts">
        {lowStockItems.length === 0 ? (
          <Alert type="success" message="All items are adequately stocked!" />
        ) : (
          <div>
            <Alert
              type="warning"
              message={`${lowStockItems.length} items are running low on stock!`}
            />

            <div className="mt-4 space-y-3">
              {lowStockItems.map((item) => (
                <div key={item.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold">{item.item}</h4>
                      <p className="text-sm text-gray-600">
                        Current: {item.current} | Minimum: {item.minimum}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-red-600 font-bold">
                        Need: {item.deficit} more
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </Layout>
  );
};

export default LowStockAlert;
