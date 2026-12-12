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

// SCR-010 is passenger history; staff can access the same route for SCR-016.
// Staff areas are shared by Admin and Operator, except user/role management.
// Support chat is open to every signed-in role; the API scopes data by role.
export function canAccessDashboard(pathname: string, role: UserRole) {
  if (pathname === "/dashboard/users" || pathname.startsWith("/dashboard/users/")) {
    return role === "ADMIN"
  }

  if (
    pathname === "/dashboard/bookings" ||
    pathname.startsWith("/dashboard/bookings/") ||
    pathname === "/dashboard/chat" ||
    pathname.startsWith("/dashboard/chat/")
  ) {
    return true
  }

  return isStaffRole(role)
}
