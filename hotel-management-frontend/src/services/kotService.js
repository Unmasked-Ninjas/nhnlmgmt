import api from "./api";

export const kotService = {
  getAllKOTs: async () => {
    return await api.get("/kot");
  },

  getKOTById: async (id) => {
    return await api.get(`/kot/${id}`);
  },

  createKOT: async (kotData) => {
    return await api.post("/kot", kotData);
  },

  updateKOTStatus: async (id, status) => {
    return await api.patch(`/kot/${id}/status`, { status });
  },

  deleteKOT: async (id) => {
    return await api.delete(`/kot/${id}`);
  },

  getMenuItems: async () => {
    return await api.get("/kot/menu-items");
  },
};
