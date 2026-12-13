import type { ReactNode } from "react"

/**
 * Auth pages own their own split composition (`AuthSplitLayout`) because the
 * form panel is the page, not a nested card. This layout only groups the
 * routes so shared auth conventions have one home.
 */
export default function AuthenticationLayout({
  children,
}: {
  children: ReactNode
}) {
  return children
}
