import test from "node:test";
import assert from "node:assert/strict";

import {
  validateLoginInput,
  validateRegisterInput,
} from "../lib/validation/auth.js";

test("login accepts a valid email and password", () => {
  const result = validateLoginInput({
    email: "customer@example.com",
    password: "correct-horse-battery",
  });

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test("login rejects malformed email and missing password", () => {
  const result = validateLoginInput({
    email: "not-an-email",
    password: "",
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.email);
  assert.ok(result.errors.password);
});

test("registration accepts valid account details", () => {
  const result = validateRegisterInput({
    name: "Hajji Customer",
    email: "customer@example.com",
    password: "secure-password-123",
    confirmPassword: "secure-password-123",
  });

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test("registration rejects short names and mismatched passwords", () => {
  const result = validateRegisterInput({
    name: "A",
    email: "customer@example.com",
    password: "secure-password-123",
    confirmPassword: "different-password",
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.confirmPassword);
});

test("registration rejects bcrypt passwords over 72 UTF-8 bytes", () => {
  const password = "a".repeat(73);
  const result = validateRegisterInput({
    name: "Hajji Customer",
    email: "customer@example.com",
    password,
    confirmPassword: password,
  });

  assert.equal(result.isValid, false);
  assert.match(result.errors.password, /72 bytes/);
});
