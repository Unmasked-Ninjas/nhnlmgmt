import api from "./api";

export const billingService = {
  getAllBills: async () => {
    return await api.get("/billing");
  },

  getBillById: async (id) => {
    return await api.get(`/billing/${id}`);
  },

  createBill: async (billData) => {
    return await api.post("/billing", billData);
  },

  generateInvoice: async (bookingId) => {
    return await api.post(`/billing/invoice/${bookingId}`);
  },

  processPayment: async (billId, paymentData) => {
    return await api.post(`/billing/${billId}/payment`, paymentData);
  },

  getInvoice: async (invoiceId) => {
    return await api.get(`/billing/invoice/${invoiceId}`);
  },
};
