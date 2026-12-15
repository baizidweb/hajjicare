import test from "node:test";
import assert from "node:assert/strict";

import { getClientIp } from "../lib/request-ip.js";

function headers(values = {}) {
  return {
    get(name) {
      return values[name] ?? null;
    },
  };
}

test("request IP prefers the normalized reverse-proxy header", () => {
  assert.equal(
    getClientIp(headers({
      "x-real-ip": "203.0.113.10",
      "x-forwarded-for": "198.51.100.20, 10.0.0.1",
    })),
    "203.0.113.10"
  );
});

test("request IP falls back to the first forwarded address", () => {
  assert.equal(
    getClientIp(headers({
      "x-forwarded-for": "198.51.100.20, 10.0.0.1",
    })),
    "198.51.100.20"
  );
});

test("request IP has a deterministic fallback when no proxy header exists", () => {
  assert.equal(getClientIp(headers()), "unknown");
});
