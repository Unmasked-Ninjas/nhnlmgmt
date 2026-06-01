import React, { useState, useEffect } from "react";
import Button from "../../common/Button/Button";
import { kotService } from "../../../services/kotService";
import Loader from "../../common/Loader/Loader";

const MenuItems = ({ selectedItems, setSelectedItems }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await kotService.getMenuItems();
      const itemsData = response.data || [];
      setMenuItems(itemsData);
    } catch (err) {
      console.error("Error fetching menu items:", err);
      setError("Failed to load menu items");
    } finally {
      setLoading(false);
    }
  };

  const addItem = (item) => {
    const existingItem = selectedItems.find((i) => i.id === item.id);
    if (existingItem) {
      setSelectedItems(
        selectedItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
        ),
      );
    } else {
      setSelectedItems([...selectedItems, { ...item, quantity: 1 }]);
    }
  };

  const removeItem = (itemId) => {
    setSelectedItems(selectedItems.filter((i) => i.id !== itemId));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity === 0) {
      removeItem(itemId);
    } else {
      setSelectedItems(
        selectedItems.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
      );
    }
  };

  if (loading) {
    return (
      <div className="mt-6">
        <Loader size="sm" text="Loading menu items..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">Menu Items</h3>

      {menuItems.length === 0 ? (
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-gray-600">No menu items available.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {menuItems.map((item) => (
            <div
              key={item.id}
              className="border border-gray-200 rounded-lg p-4 flex justify-between items-center hover:shadow-md transition-shadow"
            >
              <div>
                <p className="font-medium text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-500">{item.category}</p>
                <p className="text-emerald-600 font-bold mt-1">₹{item.price}</p>
              </div>
              <Button
                size="sm"
                onClick={() => addItem(item)}
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800"
              >
                Add
              </Button>
            </div>
          ))}
        </div>
      )}

      {selectedItems.length > 0 && (
        <div className="border-t border-gray-200 pt-4 mt-4">
          <h4 className="font-semibold mb-3 text-gray-800">Selected Items</h4>
          {selectedItems.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center mb-3 pb-3 border-b border-gray-100 last:border-0"
            >
              <span className="font-medium text-gray-700">{item.name}</span>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                >
                  −
                </button>
                <span className="w-8 text-center font-medium">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                >
                  +
                </button>
                <span className="font-semibold text-emerald-600 min-w-[80px] text-right">
                  ₹{item.price * item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-red-600 hover:text-red-800 w-8 h-8 flex items-center justify-center transition-colors"
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
          <div className="border-t-2 border-emerald-600 mt-4 pt-4 flex justify-between font-bold text-lg">
            <span className="text-gray-800">Total:</span>
            <span className="text-emerald-600">
              ₹
              {selectedItems.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0,
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuItems;
