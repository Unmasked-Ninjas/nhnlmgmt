import api from "./api";

export const inventoryService = {
  getAllItems: async () => {
    return await api.get("/inventory");
  },

  getItemById: async (id) => {
    return await api.get(`/inventory/${id}`);
  },

  createItem: async (itemData) => {
    return await api.post("/inventory", itemData);
  },

  updateItem: async (id, itemData) => {
    return await api.put(`/inventory/${id}`, itemData);
  },

  deleteItem: async (id) => {
    return await api.delete(`/inventory/${id}`);
  },

  updateStock: async (id, quantity, action) => {
    return await api.patch(`/inventory/${id}/stock`, { quantity, action });
  },

  getLowStockItems: async () => {
    return await api.get("/inventory/low-stock");
  },
};
