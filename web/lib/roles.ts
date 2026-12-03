export const ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const

export type UserRole = (typeof ROLES)[number]

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

export function roleOf(user: unknown): UserRole {
  if (user && typeof user === "object" && "role" in user) {
    const role = (user as { role?: unknown }).role
    return isUserRole(role) ? role : "PASSENGER"
  }
  return "PASSENGER"
}

export function isStaffRole(role: UserRole) {
  return role === "OPERATOR" || role === "ADMIN"
}

// SCR-013 to SCR-017: staff areas are shared by Admin and Operator, except
// user/role management, which is Admin only (BINV-016).
export function canAccessDashboard(pathname: string, role: UserRole) {
  if (pathname === "/dashboard/users" || pathname.startsWith("/dashboard/users/")) {
    return role === "ADMIN"
  }

  return isStaffRole(role)
}
