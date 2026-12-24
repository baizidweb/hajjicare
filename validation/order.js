export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export function isValidOrderStatus(status) {
  return ORDER_STATUSES.includes(status);
}
