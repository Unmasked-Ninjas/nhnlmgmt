import React, { useState, useEffect } from "react";
import Button from "../../common/Button/Button";

const MenuItems = ({ selectedItems, setSelectedItems }) => {
  const [menuItems] = useState([
    { id: 1, name: "Chicken Biryani", price: 300, category: "Main Course" },
    {
      id: 2,
      name: "Paneer Butter Masala",
      price: 250,
      category: "Main Course",
    },
    { id: 3, name: "Veg Fried Rice", price: 180, category: "Rice" },
    { id: 4, name: "Cold Coffee", price: 120, category: "Beverages" },
  ]);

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

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">Menu Items</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className="border rounded-lg p-4 flex justify-between items-center"
          >
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-gray-600">{item.category}</p>
              <p className="text-blue-600 font-bold">₹{item.price}</p>
            </div>
            <Button size="sm" onClick={() => addItem(item)}>
              Add
            </Button>
          </div>
        ))}
      </div>

      {selectedItems.length > 0 && (
        <div className="border-t pt-4">
          <h4 className="font-semibold mb-3">Selected Items</h4>
          {selectedItems.map((item) => (
            <div
              key={item.id}
              className="flex justify-between items-center mb-2"
            >
              <span>{item.name}</span>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="px-2 py-1 bg-gray-200 rounded"
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="px-2 py-1 bg-gray-200 rounded"
                >
                  +
                </button>
                <span className="font-medium">
                  ₹{item.price * item.quantity}
                </span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
          <div className="border-t mt-3 pt-3 flex justify-between font-bold">
            <span>Total:</span>
            <span>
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
