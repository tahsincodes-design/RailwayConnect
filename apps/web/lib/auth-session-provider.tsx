"use client"

/**
 * auth-session-provider.tsx — Reactive client view of the verified session
 *
 * Layer:    frontend infrastructure (client)
 * Owner:    development/authentication-engineer
 *
 * Responsibility
 *   Hold the navbar's copy of the identity the server verified, keep it in sync
 *   with the server on `router.refresh()`, and expose two explicit actions:
 *
 *     acceptUser(user)  — call after a successful sign-in or sign-up, so the
 *                         header updates immediately instead of waiting for a
 *                         round trip
 *     endSession()      — revoke the session on the API, drop the client copy,
 *                         clear Better Auth's cached session atom, then
 *                         redirect to the public home page
 *
 *   The provider never derives a role from the client. `acceptUser` is only
 *   given the user object returned by a verified auth response.
 *
 * Must not
 *   - persist the session or role in localStorage/sessionStorage
 *   - treat a failed session lookup as authenticated
 *   - decide protected-route access (that is `require-role.ts`)
 *
 * Rules: SEC-008, SEC-011, SEC-013
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import {
  authClient,
  getSession,
  signOut as requestSignOut,
  type AuthUser,
} from "@/lib/auth-client"
import { describeSignOutError } from "@/lib/auth-errors"
import type { NavbarSession, NavbarUser } from "@/lib/navbar-session"

type SessionStatus = "loading" | "authenticated" | "unauthenticated"

type AuthSessionState = {
  status: SessionStatus
  user: NavbarUser | null
}

type AuthSessionValue = AuthSessionState & {
  isSigningOut: boolean
  acceptUser: (user: AuthUser) => void
  refreshSession: () => Promise<void>
  endSession: () => Promise<void>
}

const AuthSessionContext = createContext<AuthSessionValue | null>(null)

function toNavbarUser(user: AuthUser): NavbarUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

function stateFromServer(session: NavbarSession): AuthSessionState {
  switch (session.status) {
    case "authenticated":
      return { status: "authenticated", user: session.user }
    case "unauthenticated":
      return { status: "unauthenticated", user: null }
    case "unavailable":
      // The reply is unknown, not signed in. Show the skeleton while the
      // browser asks the API once more.
      return { status: "loading", user: null }
  }
}

export function AuthSessionProvider({
  initialSession,
  children,
}: {
  initialSession: NavbarSession
  children: ReactNode
}) {
  const router = useRouter()
  const [state, setState] = useState<AuthSessionState>(() =>
    stateFromServer(initialSession)
  )
  const [serverSnapshot, setServerSnapshot] = useState(initialSession)
  const [isSigningOut, setIsSigningOut] = useState(false)

  // `router.refresh()` produces a new server snapshot (sign-in, sign-out, or a
  // role change). Adopt it during render — React's documented "adjust state
  // when a prop changes" pattern — so the header always reflects verified
  // server truth without an effect-driven cascading render.
  if (serverSnapshot !== initialSession) {
    setServerSnapshot(initialSession)
    setState(stateFromServer(initialSession))
  }

  const signingOutRef = useRef(false)
  const retriedRef = useRef(false)

  /**
   * Re-reads the authoritative session from the API. Used for the single
   * client-side retry after a server outage. An error fails closed to the
   * signed-out controls; it is never shown as an authenticated user.
   */
  const refreshSession = useCallback(async () => {
    const session = await getSession()

    if (session.status === "authenticated") {
      setState({
        status: "authenticated",
        user: toNavbarUser(session.user),
      })
      return
    }

    setState({ status: "unauthenticated", user: null })
  }, [])

  // A transient API outage at render time should not leave a signed-in header
  // stuck on the skeleton. Retry exactly once per full page load.
  useEffect(() => {
    if (initialSession.status !== "unavailable" || retriedRef.current) {
      return
    }

    retriedRef.current = true
    void refreshSession()
  }, [initialSession.status, refreshSession])

  const acceptUser = useCallback((user: AuthUser) => {
    setState({ status: "authenticated", user: toNavbarUser(user) })
  }, [])

  const endSession = useCallback(async () => {
    if (signingOutRef.current) {
      return
    }

    signingOutRef.current = true
    setIsSigningOut(true)

    const result = await requestSignOut()

    if (!result.ok) {
      signingOutRef.current = false
      setIsSigningOut(false)

      toast.error("Could not sign out", {
        description: describeSignOutError(result.error),
      })
      return
    }

    // Better Auth caches the session atom in this tab. Invalidate it so any
    // consumer (including future `useSession` callers) refetches as signed out.
    try {
      authClient.$store.notify("$sessionSignal")
    } catch {
      // Cache invalidation is best-effort; revocation already succeeded.
    }

    setState({ status: "unauthenticated", user: null })
    signingOutRef.current = false
    setIsSigningOut(false)

    toast.success("Signed out", {
      description: "Your session has ended on this device.",
    })

    router.replace("/")
    router.refresh()
  }, [router])

  const value = useMemo<AuthSessionValue>(
    () => ({
      ...state,
      isSigningOut,
      acceptUser,
      refreshSession,
      endSession,
    }),
    [state, isSigningOut, acceptUser, refreshSession, endSession]
  )

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  )
}

export function useAuthSession(): AuthSessionValue {
  const value = useContext(AuthSessionContext)

  if (!value) {
    throw new Error("useAuthSession must be used inside AuthSessionProvider.")
  }

  return value
}
