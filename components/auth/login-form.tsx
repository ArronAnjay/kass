"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"

export default function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState("")
  const { signIn } = useAuth()
  const router = useRouter()

  const { error: authError } = useAuth()

  useEffect(() => {
    if (authError) {
      // Normalize all Firebase errors to simple message
      if (
        authError.includes("user-not-found") ||
        authError.includes("wrong-password") ||
        authError.includes("Incorrect password") ||
        authError.includes("User not found")
      ) {
        setLocalError("Email atau password salah")
      } else if (authError.includes("Firebase configuration")) {
        setLocalError(authError)
      } else {
        setLocalError("Email atau password salah")
      }
    }
  }, [authError])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLocalError("")
    setLoading(true)

    try {
      // Validate inputs
      if (!email || !password) {
        setError("Email dan password harus diisi")
        setLoading(false)
        return
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Format email tidak valid")
        setLoading(false)
        return
      }

      if (password.length < 6) {
        setError("Password minimal 6 karakter")
        setLoading(false)
        return
      }

      await signIn(email, password)
      router.push("/dashboard")
    } catch (err: any) {
      const errorMsg = err.message || ""
      if (errorMsg.includes("Firebase configuration")) {
        setError(errorMsg)
      } else {
        setError("Email atau password salah")
      }
    } finally {
      setLoading(false)
    }
  }

  const displayError = error || localError

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {displayError && (
        <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg text-sm">
          {displayError}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-white mb-2">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@example.com"
          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-white mb-2">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={loading}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
      >
        {loading ? "Logging in..." : "Masuk"}
      </button>
    </form>
  )
}
