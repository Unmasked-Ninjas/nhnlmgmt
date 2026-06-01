import api from "./api";

export const bookingService = {
  getAllBookings: async () => {
    return await api.get("/bookings");
  },

  getBookingById: async (id) => {
    return await api.get(`/bookings/${id}`);
  },

  createBooking: async (bookingData) => {
    return await api.post("/bookings", bookingData);
  },

  updateBooking: async (id, bookingData) => {
    return await api.put(`/bookings/${id}`, bookingData);
  },

  cancelBooking: async (id) => {
    return await api.patch(`/bookings/${id}/cancel`);
  },

  checkIn: async (id) => {
    return await api.patch(`/bookings/${id}/checkin`);
  },

  checkOut: async (id) => {
    return await api.patch(`/bookings/${id}/checkout`);
  },

  deleteBooking: async (id) => {
    return await api.delete(`/bookings/${id}`);
  },
};
