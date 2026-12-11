import { cn } from "@/lib/utils"

type RailConnectMarkProps = {
  className?: string
  tone?: "brand" | "ivory"
}

export function RailConnectMark({
  className,
  tone = "brand",
}: RailConnectMarkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      fill="none"
      className={cn("size-10", className)}
    >
      <rect
        width="36"
        height="36"
        rx="11"
        className={tone === "ivory" ? "fill-canvas" : "fill-primary"}
      />
      <path
        d="M12 8.5v19M24 8.5v19"
        className={tone === "ivory" ? "stroke-primary" : "stroke-canvas"}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M9.5 13.5h17M9.5 18h17M9.5 22.5h17"
        className="stroke-gold/80"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="2.6" className="fill-gold" />
    </svg>
  )
}
