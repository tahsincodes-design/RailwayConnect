"use client"

/**
 * use-auth-session.ts — Client-side session loading state
 *
 * Wraps the centralized `getSession` operation so client components get a
 * single loading/authenticated/unauthenticated/error state and an explicit
 * refetch after sign-in or sign-out. It never stores session data in
 * localStorage or a global store.
 *
 * UI pages are intentionally not part of this milestone.
 */

import { useCallback, useEffect, useState } from "react"

import { getSession, type AuthError, type AuthSession } from "@/lib/auth-client"

export type AuthSessionState = AuthSession | { status: "loading" }

export type UseAuthSessionResult = {
  session: AuthSessionState
  isLoading: boolean
  refetch: () => void
}

function unexpectedError(): AuthError {
  return {
    status: 0,
    code: "UNKNOWN",
    message: "The session could not be loaded.",
  }
}

export function useAuthSession(): UseAuthSessionResult {
  const [session, setSession] = useState<AuthSessionState>({
    status: "loading",
  })
  const [requestKey, setRequestKey] = useState(0)

  useEffect(() => {
    let active = true

    getSession()
      .then((next) => {
        if (active) {
          setSession(next)
        }
      })
      .catch(() => {
        if (active) {
          setSession({ status: "error", error: unexpectedError() })
        }
      })

    return () => {
      active = false
    }
  }, [requestKey])

  const refetch = useCallback(() => {
    setSession({ status: "loading" })
    setRequestKey((key) => key + 1)
  }, [])

  return {
    session,
    isLoading: session.status === "loading",
    refetch,
  }
}
