import api from "./api";

export const billingService = {
  // Get all occupied rooms for checkout
  getOccupiedRoomsForCheckout: async () => {
    return await api.get("/billing/occupied-rooms");
  },

  // Get walk-in KOTs for checkout
  getWalkinKotsForCheckout: async () => {
    return await api.get("/billing/walkin-kots");
  },

  // Get checkout invoice for a booking
  getCheckoutInvoice: async (bookingId) => {
    return await api.get(`/billing/invoice/${bookingId}`);
  },

  // Get checkout invoice for a walk-in KOT
  getWalkinCheckoutInvoice: async (kotId) => {
    return await api.get(`/billing/walkin-invoice/${kotId}`);
  },

  // Process checkout
  processCheckout: async (checkoutData) => {
    return await api.post("/billing/checkout", checkoutData);
  },

  // Process checkout for walk-in KOTs
  processWalkinCheckout: async (checkoutData) => {
    return await api.post("/billing/walkin-checkout", checkoutData);
  },
};
