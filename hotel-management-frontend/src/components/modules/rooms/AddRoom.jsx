import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import Alert from "../../common/Alert/Alert";

const AddRoom = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    number: "",
    type: "",
    price: "",
    floor: "",
    capacity: "",
    amenities: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // API call to create room
      await new Promise((resolve) => setTimeout(resolve, 1000));
      navigate("/rooms");
    } catch (err) {
      setError("Failed to create room. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/rooms")}>
          ← Back to Rooms
        </Button>
      </div>

      <Card title="Add New Room">
        {error && (
          <Alert type="error" message={error} onClose={() => setError("")} />
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Room Number"
              type="text"
              name="number"
              value={formData.number}
              onChange={handleChange}
              placeholder="e.g., 101"
              required
            />
            <Input
              label="Room Type"
              type="text"
              name="type"
              value={formData.type}
              onChange={handleChange}
              placeholder="e.g., Deluxe, Suite"
              required
            />
            <Input
              label="Price per Night"
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="e.g., 3000"
              required
            />
            <Input
              label="Floor"
              type="text"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              placeholder="e.g., 1st Floor"
              required
            />
            <Input
              label="Capacity"
              type="number"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              placeholder="Number of persons"
              required
            />
            <Input
              label="Amenities"
              type="text"
              name="amenities"
              value={formData.amenities}
              onChange={handleChange}
              placeholder="Comma separated (AC, TV, WiFi)"
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Room description..."
            />
          </div>

          <div className="mt-6 flex space-x-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Room"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/rooms")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </Layout>
  );
};

export default AddRoom;
