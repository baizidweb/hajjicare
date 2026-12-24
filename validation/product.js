import { validatePrice, validateRequiredText } from "@/lib/validation/common";

export function validateProductInput(input = {}) {
  const name = validateRequiredText(input.name, { min: 2, max: 160 });
  const price = Number(input.price);
  const stock = Number(input.stock ?? 0);

  const errors = {};
  if (!name.isValid) errors.name = "Product name must be 2–160 characters.";
  if (!validatePrice(price)) errors.price = "Enter a valid non-negative price.";
  if (!Number.isInteger(stock) || stock < 0)
    errors.stock = "Stock must be a non-negative whole number.";

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: { ...input, name: name.value, price, stock },
  };
}
