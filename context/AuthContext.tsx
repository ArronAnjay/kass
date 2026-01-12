"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  type User,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  type FirebaseError,
} from "firebase/auth"
import { auth } from "@/lib/firebase"
import { doc, getDoc, collection, addDoc, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"

interface UserData {
  id: string
  email: string
  name: string
  role: "admin" | "teacher" | "student"
}

interface AuthContextType {
  user: User | null
  userData: UserData | null
  loading: boolean
  error: string | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string, role: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const firebaseConfigured = process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID

    if (!firebaseConfigured) {
      setError("Firebase configuration is missing. Please set up your environment variables.")
      setLoading(false)
      return
    }

    try {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          setUser(user)
          // Fetch additional user data from Firestore
          try {
            const docRef = doc(db, "users", user.uid)
            const docSnap = await getDoc(docRef)
            if (docSnap.exists()) {
              setUserData({ id: user.uid, ...docSnap.data() } as UserData)
            }
          } catch (error) {
            console.error("Error fetching user data:", error)
          }
        } else {
          setUser(null)
          setUserData(null)
        }
        setLoading(false)
      })

      return () => unsubscribe()
    } catch (err) {
      const firebaseErr = err as FirebaseError
      setError(`Firebase initialization error: ${firebaseErr.message}`)
      setLoading(false)
    }
  }, [])

  const saveLoginHistory = async (userId: string, email: string) => {
    try {
      await addDoc(collection(db, "loginHistory"), {
        userId,
        email,
        loginTime: Timestamp.now(),
        timestamp: new Date().toISOString(),
      })
    } catch (error) {
      console.error("Error saving login history:", error)
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      setError(null)
      await signInWithEmailAndPassword(auth, email, password)
      const user = auth.currentUser
      if (user) {
        await saveLoginHistory(user.uid, email)
      }
    } catch (error) {
      const firebaseErr = error as FirebaseError
      let errorMessage = "Login failed"

      if (firebaseErr.code === "auth/user-not-found") {
        errorMessage = "User not found. Please check your email."
      } else if (firebaseErr.code === "auth/wrong-password") {
        errorMessage = "Incorrect password. Please try again."
      } else if (firebaseErr.code === "auth/invalid-email") {
        errorMessage = "Invalid email format."
      } else if (firebaseErr.code === "auth/user-disabled") {
        errorMessage = "This user account has been disabled."
      } else if (firebaseErr.code === "auth/too-many-requests") {
        errorMessage = "Too many login attempts. Please try again later."
      } else if (firebaseErr.code === "auth/api-key-not-valid") {
        errorMessage = "Firebase configuration error. Please check your environment variables."
      }

      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  const signUp = async (email: string, password: string, name: string, role: string) => {
    try {
      setError(null)
      const result = await createUserWithEmailAndPassword(auth, email, password)
      console.log("User created:", result.user.uid)
    } catch (error) {
      const firebaseErr = error as FirebaseError
      let errorMessage = "Sign up failed"

      if (firebaseErr.code === "auth/email-already-in-use") {
        errorMessage = "Email already in use."
      } else if (firebaseErr.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Use at least 6 characters."
      } else if (firebaseErr.code === "auth/invalid-email") {
        errorMessage = "Invalid email format."
      }

      setError(errorMessage)
      throw new Error(errorMessage)
    }
  }

  const logout = async () => {
    try {
      setError(null)
      await signOut(auth)
    } catch (error) {
      const firebaseErr = error as FirebaseError
      setError(`Logout failed: ${firebaseErr.message}`)
      throw new Error("Logout failed")
    }
  }

  return (
    <AuthContext.Provider value={{ user, userData, loading, error, signIn, signUp, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
