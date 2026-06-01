import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../layout/Layout";
import Card from "../../common/Card/Card";
import Loader from "../../common/Loader/Loader";
import Alert from "../../common/Alert/Alert";
import { billingService } from "../../../services/billingService";

const CheckoutList = () => {
  const [occupiedRooms, setOccupiedRooms] = useState([]);
  const [walkinKots, setWalkinKots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchCheckoutData();
  }, []);

  const fetchCheckoutData = async () => {
    try {
      const [roomsResponse, walkinResponse] = await Promise.all([
        billingService.getOccupiedRoomsForCheckout(),
        billingService.getWalkinKotsForCheckout(),
      ]);
      setOccupiedRooms(roomsResponse.data || []);
      setWalkinKots(walkinResponse.data || []);
    } catch (err) {
      console.error("Error fetching occupied rooms:", err);
      setError("Failed to load checkout items");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = (type, id) => {
    navigate(`/billing/checkout/${type}/${id}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <Layout>
        <Loader size="lg" text="Loading occupied rooms..." />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Checkout</h1>
        <p className="text-gray-600 mt-2">
          Select a room to proceed with checkout
        </p>
      </div>

      {error && (
        <Alert type="error" message={error} onClose={() => setError("")} />
      )}

      {occupiedRooms.length === 0 && walkinKots.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500 text-lg">
            No booking or walk-in orders available for checkout
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {occupiedRooms.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Booking Guests
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {occupiedRooms.map((room) => (
                  <Card
                    key={room.booking_id}
                    className="hover:shadow-xl transition-shadow cursor-pointer"
                    onClick={() => handleCheckout("booking", room.booking_id)}
                  >
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-800">
                            Room {room.room_number}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {room.room_type}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Occupied
                        </span>
                      </div>

                      <div className="border-t pt-4">
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs text-gray-500">Guest Name</p>
                            <p className="font-semibold text-gray-800">
                              {room.guest_name}
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <p className="text-xs text-gray-500">Check-in</p>
                              <p className="text-sm font-medium">
                                {formatDate(room.check_in)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Check-out</p>
                              <p className="text-sm font-medium">
                                {formatDate(room.check_out)}
                              </p>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Room Rate</p>
                            <p className="text-lg font-bold text-indigo-600">
                              ₹
                              {parseFloat(room.room_price).toLocaleString(
                                "en-IN",
                              )}
                              / night
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCheckout("booking", room.booking_id);
                        }}
                        className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg font-medium transition-all"
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {walkinKots.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Walk-in Guests
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {walkinKots.map((kot) => (
                  <Card
                    key={kot.kot_id}
                    className="hover:shadow-xl transition-shadow cursor-pointer"
                    onClick={() => handleCheckout("walkin", kot.kot_id)}
                  >
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-800">
                            {kot.kot_number}
                          </h3>
                          <p className="text-sm text-gray-500">Walk-in Order</p>
                        </div>
                        <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded-full">
                          {kot.status}
                        </span>
                      </div>

                      <div className="border-t pt-4">
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs text-gray-500">Guest Name</p>
                            <p className="font-semibold text-gray-800">
                              {kot.walkin_name || "Walk-in"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Total</p>
                            <p className="text-lg font-bold text-emerald-600">
                              ₹
                              {parseFloat(kot.total_amount || 0).toLocaleString(
                                "en-IN",
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCheckout("walkin", kot.kot_id);
                        }}
                        className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white px-4 py-2 rounded-lg font-medium transition-all"
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default CheckoutList;
