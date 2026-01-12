"use client"

import { useEffect, useState } from "react"

export function FirebaseConfigChecker() {
  const [configStatus, setConfigStatus] = useState<{
    apiKey: boolean
    authDomain: boolean
    projectId: boolean
    storageBucket: boolean
    messagingSenderId: boolean
    appId: boolean
  } | null>(null)

  useEffect(() => {
    const status = {
      apiKey: !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: !!process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: !!process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: !!process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: !!process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    }
    setConfigStatus(status)
  }, [])

  if (!configStatus) return null

  const allConfigured = Object.values(configStatus).every(Boolean)

  if (allConfigured) return null

  return (
    <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg p-4 mb-4">
      <h3 className="font-semibold text-amber-900 dark:text-amber-200 mb-2">Missing Firebase Configuration</h3>
      <p className="text-amber-800 dark:text-amber-300 text-sm mb-3">
        The following environment variables are not set:
      </p>
      <ul className="space-y-1 text-sm text-amber-800 dark:text-amber-300">
        {!configStatus.apiKey && <li>✗ NEXT_PUBLIC_FIREBASE_API_KEY</li>}
        {!configStatus.authDomain && <li>✗ NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</li>}
        {!configStatus.projectId && <li>✗ NEXT_PUBLIC_FIREBASE_PROJECT_ID</li>}
        {!configStatus.storageBucket && <li>✗ NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</li>}
        {!configStatus.messagingSenderId && <li>✗ NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID</li>}
        {!configStatus.appId && <li>✗ NEXT_PUBLIC_FIREBASE_APP_ID</li>}
      </ul>
      <p className="text-amber-800 dark:text-amber-300 text-sm mt-3">
        Add these variables in the <strong>Vars</strong> section of the v0 sidebar. See FIREBASE_SETUP.md for detailed
        instructions.
      </p>
    </div>
  )
}
