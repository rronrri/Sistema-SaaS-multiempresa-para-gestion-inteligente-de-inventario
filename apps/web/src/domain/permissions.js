export const roles = ["OWNER", "ADMIN", "MANAGER", "OPERATOR", "VIEWER"];
export const assignableRoles = ["ADMIN", "MANAGER", "OPERATOR", "VIEWER"];

const rolePermissions = {
  OWNER: ["tenant:create", "catalog:write", "inventory:write", "audit:read"],
  ADMIN: ["tenant:admin", "catalog:write", "inventory:write", "audit:read"],
  MANAGER: ["catalog:write", "inventory:write"],
  OPERATOR: ["inventory:write"],
  VIEWER: []
};

export function can(role, permission) {
  return rolePermissions[role]?.includes(permission) ?? false;
}
