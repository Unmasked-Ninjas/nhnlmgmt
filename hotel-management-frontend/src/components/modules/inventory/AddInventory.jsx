import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";

const AddInventory = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    item: "",
    category: "",
    quantity: "",
    minStock: "",
    unit: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // API call to add inventory item
    navigate("/inventory");
  };

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/inventory")}>
          ← Back to Inventory
        </Button>
      </div>

      <Card title="Add Inventory Item">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Item Name"
              type="text"
              name="item"
              value={formData.item}
              onChange={handleChange}
              required
            />
            <Input
              label="Category"
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            />
            <Input
              label="Quantity"
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
            />
            <Input
              label="Minimum Stock Level"
              type="number"
              name="minStock"
              value={formData.minStock}
              onChange={handleChange}
              required
            />
            <Input
              label="Unit"
              type="text"
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              placeholder="e.g., pieces, bottles"
              required
            />
          </div>

          <div className="mt-6 flex space-x-4">
            <Button type="submit">Add Item</Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/inventory")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </Layout>
  );
};

export default AddInventory;
