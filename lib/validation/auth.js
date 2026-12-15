const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginInput(data) {
  const errors = {};

  if (!data.email || !EMAIL_PATTERN.test(data.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!data.password) {
    errors.password = "Password is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegisterInput(data) {
  const errors = {};

  if (!data.name || data.name.trim().length < 2) {
    errors.name = "Name must contain at least 2 characters.";
  }

  if (!data.email || !EMAIL_PATTERN.test(data.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!data.password || data.password.length < 8) {
    errors.password = "Password must contain at least 8 characters.";
  } else if (new TextEncoder().encode(data.password).length > 72) {
    // bcrypt only uses the first 72 bytes; reject longer values to avoid collisions.
    errors.password = "Password must not exceed 72 bytes.";
  }

  if (data.password !== data.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
