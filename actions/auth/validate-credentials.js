"use server";

import { validateEmail, validatePassword } from "@/lib/validation/auth";

export async function validateCredentialsAction(_previousState, formData) {
  const email = validateEmail(formData.get("email"));
  const password = validatePassword(formData.get("password"));

  const errors = {};
  if (!email.isValid) errors.email = email.message;
  if (!password.isValid) errors.password = password.message;

  return {
    success: false,
    errors,
    values: { email: email.value },
  };
}
