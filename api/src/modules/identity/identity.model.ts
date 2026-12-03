import { ObjectId } from "mongodb"

import { db } from "../../config/db.ts"

export const USER_ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const
export type UserRole = (typeof USER_ROLES)[number]

// Better Auth owns this collection; the fields below are the ones the admin
// screens read. Anything else on the document is left untouched.
export type UserRecord = {
  _id: ObjectId
  name: string
  email: string
  role?: UserRole
  image?: string | null
  createdAt?: Date
}

export type UserSummary = {
  id: string
  name: string
  email: string
  role: UserRole
  image: string | null
  createdAt: string | null
}

export const userCollection = db.collection<UserRecord>("user")

export function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.includes(value as UserRole)
}

export function toUserSummary(user: UserRecord): UserSummary {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: isUserRole(user.role) ? user.role : "PASSENGER",
    image: user.image ?? null,
    createdAt: user.createdAt?.toISOString() ?? null,
  }
}
