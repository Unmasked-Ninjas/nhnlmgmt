import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Input from "../../common/Input/Input";
import Button from "../../common/Button/Button";
import MenuItems from "./MenuItems";

const KOTForm = () => {
  const navigate = useNavigate();
  const [roomNumber, setRoomNumber] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // API call to create KOT
    navigate("/kot");
  };

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/kot")}>
          ← Back to KOT List
        </Button>
      </div>

      <Card title="New Kitchen Order Ticket">
        <form onSubmit={handleSubmit}>
          <Input
            label="Room Number"
            type="text"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            placeholder="Enter room number"
            required
          />

          <MenuItems
            selectedItems={selectedItems}
            setSelectedItems={setSelectedItems}
          />

          <div className="mt-6 flex space-x-4">
            <Button type="submit">Create KOT</Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/kot")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </Layout>
  );
};

export default KOTForm;
