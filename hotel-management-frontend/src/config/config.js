const config = {
  API_BASE_URL:
    process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api",
  APP_NAME: "Hotel Management System",
  APP_VERSION: "1.0.0",
  ITEMS_PER_PAGE: 10,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  SUPPORTED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/jpg"],
};

export default config;
