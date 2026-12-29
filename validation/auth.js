const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function validateEmail(value) {
  const email = String(value ?? "").trim().toLowerCase();

  return {
    isValid: EMAIL_PATTERN.test(email) && email.length <= 254,
    value: email,
  };
}

export function validateRegistrationInput(input = {}) {
  const name = String(input.name ?? "").trim();
  const email = validateEmail(input.email);
  const password = String(input.password ?? "");
  const confirmPassword = String(input.confirmPassword ?? "");
  const errors = {};

  if (name.length < 2 || name.length > 80) {
    errors.name = "Enter your name (2–80 characters).";
  }

  if (!email.isValid) {
    errors.email = "Enter a valid email address.";
  }

  if (password.length < 10 || password.length > 128) {
    errors.password = "Password must be 10–128 characters.";
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: { name, email: email.value, password, confirmPassword },
  };
}

export function validateLoginInput(input = {}) {
  const email = validateEmail(input.email);
  const password = String(input.password ?? "");
  const errors = {};

  if (!email.isValid) {
    errors.email = "Enter a valid email address.";
  }

  if (!password || password.length > 128) {
    errors.password = "Enter your password.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: { email: email.value, password },
  };
}
