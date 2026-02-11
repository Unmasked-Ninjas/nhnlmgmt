import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import Alert from "../../common/Alert/Alert";
import Loader from "../../common/Loader/Loader";

const EditRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    number: "",
    type: "",
    price: "",
    floor: "",
    capacity: "",
    amenities: "",
    description: "",
    status: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRoomDetails();
  }, [id]);

  const fetchRoomDetails = async () => {
    try {
      // API call to fetch room details
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setFormData({
        number: "101",
        type: "Deluxe",
        price: "4000",
        floor: "1st Floor",
        capacity: "2",
        amenities: "AC, TV, WiFi, Mini Bar",
        description: "Spacious deluxe room",
        status: "available",
      });
    } catch (error) {
      setError("Failed to load room details");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      // API call to update room
      await new Promise((resolve) => setTimeout(resolve, 1000));
      navigate("/rooms");
    } catch (err) {
      setError("Failed to update room. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading room details..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/rooms")}>
          ← Back to Rooms
        </Button>
      </div>

      <Card title="Edit Room">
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
              required
            />
            <Input
              label="Room Type"
              type="text"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            />
            <Input
              label="Price per Night"
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
            />
            <Input
              label="Floor"
              type="text"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              required
            />
            <Input
              label="Capacity"
              type="number"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              required
            />
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
            <Input
              label="Amenities"
              type="text"
              name="amenities"
              value={formData.amenities}
              onChange={handleChange}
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
            />
          </div>

          <div className="mt-6 flex space-x-4">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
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

export default EditRoom;
