import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { NavbarUser } from "@/lib/navbar-session"
import { cn } from "@/lib/utils"

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  return initials || "R"
}

export function UserAvatar({
  user,
  className,
}: {
  user: NavbarUser
  className?: string
}) {
  return (
    <Avatar className={cn("size-8 border border-hairline", className)}>
      {user.image ? (
        <AvatarImage src={user.image} alt="" className="object-cover" />
      ) : null}
      <AvatarFallback className="bg-primary text-[0.7rem] font-semibold tracking-wide text-canvas">
        {getInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  )
}
