export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
};

export const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

export const validateRequired = (value) => {
  return value !== null && value !== undefined && value !== "";
};

export const validateNumber = (value) => {
  return !isNaN(value) && value !== "";
};

export const validateDate = (date) => {
  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj);
};

export const validateDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return end > start;
};

export const getValidationErrors = (formData, rules) => {
  const errors = {};

  Object.keys(rules).forEach((field) => {
    const value = formData[field];
    const rule = rules[field];

    if (rule.required && !validateRequired(value)) {
      errors[field] = `${field} is required`;
    } else if (rule.email && !validateEmail(value)) {
      errors[field] = "Invalid email format";
    } else if (rule.phone && !validatePhone(value)) {
      errors[field] = "Invalid phone number";
    } else if (rule.password && !validatePassword(value)) {
      errors[field] =
        "Password must be at least 8 characters with uppercase, lowercase, and number";
    } else if (rule.min && value.length < rule.min) {
      errors[field] = `Minimum ${rule.min} characters required`;
    } else if (rule.max && value.length > rule.max) {
      errors[field] = `Maximum ${rule.max} characters allowed`;
    }
  });

  return errors;
};
