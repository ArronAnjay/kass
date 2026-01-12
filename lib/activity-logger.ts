import { collection, addDoc, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"

export type ActivityType =
  | "student_create"
  | "student_update"
  | "student_delete"
  | "cash_create"
  | "cash_update"
  | "cash_delete"
  | "payment_create"
  | "expense_create"
  | "expense_update"
  | "expense_delete"
  | "expense_approve"

export interface ActivityLog {
  type: ActivityType
  description: string
  details: string
  userId: string
  userEmail: string
  timestamp: Timestamp
  changedFields?: Record<string, { old: any; new: any }>
}

export const logActivity = async (
  type: ActivityType,
  description: string,
  details: string,
  userId: string,
  userEmail: string,
  changedFields?: Record<string, { old: any; new: any }>,
) => {
  try {
    await addDoc(collection(db, "activityLog"), {
      type,
      description,
      details,
      userId,
      userEmail,
      timestamp: Timestamp.now(),
      changedFields: changedFields || null,
    })
  } catch (error) {
    console.error("Error logging activity:", error)
  }
}
