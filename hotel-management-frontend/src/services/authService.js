import api from "./api";

export const authService = {
  login: async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      if (response.token) {
        localStorage.setItem("token", response.token);
      }
      return response;
    } catch (error) {
      throw new Error(error.message || "Login failed");
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post("/auth/register", userData);
      if (response.token) {
        localStorage.setItem("token", response.token);
      }
      return response;
    } catch (error) {
      throw new Error(error.message || "Registration failed");
    }
  },

  logout: () => {
    localStorage.removeItem("token");
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get("/auth/me");
      return response.user;
    } catch (error) {
      throw new Error(error.message || "Failed to get user data");
    }
  },

  updatePassword: async (currentPassword, newPassword) => {
    try {
      const response = await api.put("/auth/password", {
        currentPassword,
        newPassword,
      });
      return response;
    } catch (error) {
      throw new Error(error.message || "Failed to update password");
    }
  },
};

export default authService;
