"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { Check, ChevronDown, MapPin } from "lucide-react"

import type { Station } from "@/lib/demo-stations"
import { cn } from "@/lib/utils"

type StationComboboxProps = {
  id: string
  label: string
  placeholder: string
  stations: Station[]
  value: string
  onChange: (code: string) => void
  error?: string
}

export function StationCombobox({
  id,
  label,
  placeholder,
  stations,
  value,
  onChange,
  error,
}: StationComboboxProps) {
  const listboxId = `${id}-listbox`
  const errorId = `${id}-error`
  const containerRef = useRef<HTMLDivElement>(null)
  const selected = stations.find((station) => station.code === value)
  const [query, setQuery] = useState(selected?.name ?? "")
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  // While closed, the field always reflects the committed selection. This keeps
  // external changes (such as the swap button) in sync without an effect.
  const displayValue = open ? query : (selected?.name ?? "")

  useEffect(() => {
    if (!open) {
      return
    }

    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()

    // Show the whole list when the field still holds the selected station's
    // name, so focusing the control does not hide every other option.
    if (!term || query === selected?.name) {
      return stations
    }

    return stations.filter(
      (station) =>
        station.name.toLowerCase().includes(term) ||
        station.code.toLowerCase().includes(term)
    )
  }, [query, selected?.name, stations])

  function selectStation(station: Station) {
    onChange(station.code)
    setQuery(station.name)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      if (!open) {
        setQuery(selected?.name ?? "")
        setOpen(true)
        setActiveIndex(0)
      } else {
        setActiveIndex((index) =>
          filtered.length === 0 ? 0 : Math.min(index + 1, filtered.length - 1)
        )
      }
      return
    }

    if (event.key === "ArrowUp") {
      event.preventDefault()
      if (!open) {
        setQuery(selected?.name ?? "")
        setOpen(true)
        setActiveIndex(Math.max(filtered.length - 1, 0))
      } else {
        setActiveIndex((index) => Math.max(index - 1, 0))
      }
      return
    }

    if (event.key === "Home" && open) {
      event.preventDefault()
      setActiveIndex(0)
      return
    }

    if (event.key === "End" && open) {
      event.preventDefault()
      setActiveIndex(Math.max(filtered.length - 1, 0))
      return
    }

    if (event.key === "Enter" && open && filtered[activeIndex]) {
      event.preventDefault()
      selectStation(filtered[activeIndex])
      return
    }

    if (event.key === "Escape" && open) {
      event.preventDefault()
      setOpen(false)
      setQuery(selected?.name ?? "")
    }
  }

  const activeOptionId =
    open && filtered[activeIndex]
      ? `${listboxId}-option-${activeIndex}`
      : undefined

  return (
    <div ref={containerRef} className="relative min-w-0">
      <label htmlFor={id} className="text-sm font-medium text-primary">
        {label}
      </label>

      <div className="relative mt-1.5">
        <MapPin
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted/70"
        />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={displayValue}
          onChange={(event) => {
            const nextQuery = event.target.value
            setQuery(nextQuery)
            setOpen(true)
            setActiveIndex(0)

            if (nextQuery !== selected?.name) {
              onChange("")
            }
          }}
          onFocus={(event) => {
            setQuery(selected?.name ?? "")
            setOpen(true)
            event.currentTarget.select()
          }}
          onClick={() => {
            setQuery(selected?.name ?? "")
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            if (!containerRef.current?.contains(event.relatedTarget as Node)) {
              setOpen(false)
            }
          }}
          className={cn(
            "h-12 w-full rounded-lg border bg-surface pr-10 pl-10 text-base text-ink transition-[border-color,box-shadow,background-color] duration-200 outline-none placeholder:text-ink-muted/65 sm:text-sm",
            "focus:border-emerald focus:ring-4 focus:ring-emerald/15",
            error
              ? "border-destructive focus:border-destructive focus:ring-destructive/10"
              : "border-hairline hover:border-ink-muted/40"
          )}
        />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-muted transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs leading-snug text-destructive"
        >
          {error}
        </p>
      ) : null}

      {open ? (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-hairline bg-surface p-1.5 shadow-float">
          <ul
            id={listboxId}
            role="listbox"
            aria-label={`${label} stations`}
            className="max-h-60 overflow-auto overscroll-contain"
          >
            {filtered.length > 0 ? (
              filtered.map((station, index) => {
                const isSelected = station.code === value
                const isActive = index === activeIndex

                return (
                  <li
                    key={station.id}
                    id={`${listboxId}-option-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectStation(station)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150",
                      isActive
                        ? "bg-secondary text-primary"
                        : "text-ink hover:bg-secondary/70"
                    )}
                  >
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="truncate font-medium">
                        {station.name}
                      </span>
                      <span className="font-mono text-[0.68rem] tracking-wide text-ink-muted">
                        {station.code}
                      </span>
                    </span>
                    {isSelected ? (
                      <Check
                        aria-hidden="true"
                        className="size-4 shrink-0 text-action"
                      />
                    ) : null}
                  </li>
                )
              })
            ) : (
              <li className="px-3 py-4 text-sm text-ink-muted">
                No stations match “{query.trim()}”.
              </li>
            )}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
