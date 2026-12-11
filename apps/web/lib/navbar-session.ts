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
 * Better Auth is not part of the current frontend milestone. Replace this
 * implementation with the approved server-side session lookup when the
 * authentication milestone lands. The navbar only consumes this shape, so the
 * UI does not need to change.
 */
export async function getNavbarSession(): Promise<NavbarSession> {
  return { user: null }
}
