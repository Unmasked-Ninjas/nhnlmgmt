import api from "./api";

export const roomService = {
  getAllRooms: async (params = {}) => {
    return await api.get("/rooms", { params });
  },

  getRoomById: async (id) => {
    return await api.get(`/rooms/${id}`);
  },

  createRoom: async (roomData) => {
    return await api.post("/rooms", roomData);
  },

  updateRoom: async (id, roomData) => {
    return await api.put(`/rooms/${id}`, roomData);
  },

  deleteRoom: async (id) => {
    return await api.delete(`/rooms/${id}`);
  },

  getRoomAvailability: async (check_in, check_out) => {
    return await api.get("/rooms/availability", {
      params: { check_in, check_out },
    });
  },
};
