import { ObjectId } from "mongodb"

import {
  toUserSummary,
  userCollection,
  type UserRole,
  type UserSummary,
} from "./identity.model.ts"

const listUsers = async (): Promise<UserSummary[]> => {
  const users = await userCollection.find({}).sort({ createdAt: 1 }).toArray()
  return users.map(toUserSummary)
}

const changeRole = async (
  userId: string,
  role: UserRole
): Promise<UserSummary | null> => {
  if (!ObjectId.isValid(userId)) return null

  const updated = await userCollection.findOneAndUpdate(
    { _id: new ObjectId(userId) },
    { $set: { role, updatedAt: new Date() } },
    { returnDocument: "after" }
  )

  return updated ? toUserSummary(updated) : null
}

export default {
  listUsers,
  changeRole,
}
