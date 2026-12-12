import { getServerUser } from "@/lib/auth-server"

export type NavbarUser = {
  name: string
  email: string
  image?: string | null
}

export type NavbarSession = {
  user: NavbarUser | null
}

/**
 * Session integration point for the navbar.
 *
 * The server resolves the principal from the Express auth API using the
 * incoming HttpOnly cookies. An unauthenticated or unavailable session renders
 * the signed-out header; the navbar never treats an error as a valid user.
 */
export async function getNavbarSession(): Promise<NavbarSession> {
  const user = await getServerUser()

  if (!user) {
    return { user: null }
  }

  return {
    user: {
      name: user.name,
      email: user.email,
    },
  }
}
