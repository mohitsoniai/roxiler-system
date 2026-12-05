const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateName = (value, label = 'Name') => {
  const trimmed = (value || '').trim();
  if (!trimmed) return `${label} is required`;
  if (trimmed.length < 20) {
    return `${label} must be at least 20 characters (currently ${trimmed.length})`;
  }
  if (trimmed.length > 60) {
    return `${label} must not exceed 60 characters`;
  }
  return '';
};

export const validateEmail = (value) => {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Email is required';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
  return '';
};

export const validateAddress = (value) => {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Address is required';
  if (trimmed.length > 400) {
    return `Address must not exceed 400 characters (currently ${trimmed.length})`;
  }
  return '';
};

export const validatePassword = (value, label = 'Password') => {
  if (!value) return `${label} is required`;
  if (value.length < 8 || value.length > 16) {
    return `${label} must be between 8 and 16 characters`;
  }
  if (!/[A-Z]/.test(value)) {
    return `${label} must include at least one uppercase letter`;
  }
  if (!/[^A-Za-z0-9]/.test(value)) {
    return `${label} must include at least one special character`;
  }
  return '';
};

export const validateLoginPassword = (value) => {
  if (!value) return 'Password is required';
  return '';
};

export const validateRating = (value) => {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return 'Rating must be an integer between 1 and 5';
  }
  return '';
};
