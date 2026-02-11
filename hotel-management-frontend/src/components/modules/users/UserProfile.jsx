import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Button from "../../common/Button/Button";
import Loader from "../../common/Loader/Loader";

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, [id]);

  const fetchUserProfile = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setUser({
        id: id,
        name: "John Smith",
        email: "john@hotel.com",
        phone: "+1234567890",
        role: "manager",
        status: "active",
        joinedDate: "2025-01-15",
        lastLogin: "2026-02-11 09:30 AM",
      });
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading user profile..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="outline" onClick={() => navigate("/users")}>
          ← Back to Users
        </Button>
      </div>

      <Card title="User Profile">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
            <div className="space-y-3">
              <div>
                <p className="text-gray-600">Name</p>
                <p className="font-medium">{user.name}</p>
              </div>
              <div>
                <p className="text-gray-600">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-gray-600">Phone</p>
                <p className="font-medium">{user.phone}</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Account Details</h3>
            <div className="space-y-3">
              <div>
                <p className="text-gray-600">Role</p>
                <p className="font-medium capitalize">{user.role}</p>
              </div>
              <div>
                <p className="text-gray-600">Status</p>
                <p className="font-medium capitalize">{user.status}</p>
              </div>
              <div>
                <p className="text-gray-600">Joined Date</p>
                <p className="font-medium">{user.joinedDate}</p>
              </div>
              <div>
                <p className="text-gray-600">Last Login</p>
                <p className="font-medium">{user.lastLogin}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex space-x-4">
          <Button onClick={() => navigate(`/users/edit/${user.id}`)}>
            Edit Profile
          </Button>
          <Button variant="danger">Deactivate User</Button>
        </div>
      </Card>
    </Layout>
  );
};

export default UserProfile;
