const ROLE_PERMISSIONS = {
  user: [
    "store:read",
    "cart:manage",
    "order:create",
    "order:read:own",
    "review:create",
  ],
  delivery: ["order:read:assigned", "order:update:delivery"],
  staff: ["order:read", "order:update", "customer:read"],
  manager: [
    "order:manage",
    "product:manage",
    "inventory:manage",
    "customer:read",
    "report:read",
  ],
  admin: ["*"],
};

export function hasPermission(role, permission) {
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.includes("*") || permissions.includes(permission);
}

export function getRolePermissions(role) {
  return [...(ROLE_PERMISSIONS[role] || [])];
}
