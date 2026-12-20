export function validateObjectId(value) {
  return /^[a-f\d]{24}$/i.test(String(value || ""));
}

export function validateRequiredText(value, { min = 1, max = 200 } = {}) {
  const text = String(value ?? "").trim();
  return {
    isValid: text.length >= min && text.length <= max,
    value: text,
  };
}

export function validatePrice(value) {
  const price = Number(value);
  return Number.isFinite(price) && price >= 0;
}
