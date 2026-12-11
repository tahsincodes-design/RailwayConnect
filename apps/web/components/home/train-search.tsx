"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftRight, Info, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { StationCombobox } from "@/components/home/station-combobox"
import { DEMO_STATIONS } from "@/lib/demo-stations"
import { addDaysToISODate, getDhakaISODate } from "@/lib/journey-dates"
import { cn } from "@/lib/utils"

// Proposed booking horizon, `OQ-003`. The API remains authoritative.
const BOOKING_HORIZON_DAYS = 60

const TRAVEL_CLASSES = [
  { value: "FIRST_CLASS", label: "First Class" },
  { value: "AC_BERTH", label: "AC Berth" },
  { value: "AC_SEAT", label: "AC Seat" },
  { value: "SNIGDHA", label: "Snigdha" },
  { value: "SHOVON", label: "Shovon" },
] as const

type FormErrors = {
  from?: string
  to?: string
  date?: string
}

const fieldClasses =
  "h-12 w-full rounded-lg border bg-surface text-base text-ink transition-[border-color,box-shadow,background-color] duration-200 outline-none focus:border-emerald focus:ring-4 focus:ring-emerald/15 sm:text-sm"

export function TrainSearch() {
  const router = useRouter()
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [date, setDate] = useState("")
  const [travelClass, setTravelClass] = useState("ANY")
  const [errors, setErrors] = useState<FormErrors>({})
  const [dateWindow, setDateWindow] = useState<{
    min: string
    max: string
  } | null>(null)
  const [swapRotation, setSwapRotation] = useState(0)
  const [announcement, setAnnouncement] = useState("")

  // Resolved on first interaction so the server and browser never disagree
  // about "today" during hydration. Validation recomputes the window anyway.
  function ensureDateWindow() {
    const today = getDhakaISODate()

    if (dateWindow?.min === today) {
      return
    }

    setDateWindow({
      min: today,
      max: addDaysToISODate(today, BOOKING_HORIZON_DAYS),
    })
  }

  function clearError(field: keyof FormErrors) {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current
    )
  }

  function swapStations() {
    setFrom(to)
    setTo(from)
    setErrors((current) => ({ ...current, from: undefined, to: undefined }))
    setSwapRotation((rotation) => rotation + 180)
    setAnnouncement(
      swapRotation === 0
        ? "Departure and arrival stations swapped."
        : "Stations swapped back."
    )
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {}

    if (!from) {
      nextErrors.from = "Choose a departure station."
    }

    if (!to) {
      nextErrors.to = "Choose an arrival station."
    } else if (from === to) {
      nextErrors.to = "Departure and arrival must be different stations."
    }

    if (!date) {
      nextErrors.date = "Choose a journey date."
    } else {
      const today = getDhakaISODate()
      const horizon = addDaysToISODate(today, BOOKING_HORIZON_DAYS)

      if (date < today) {
        nextErrors.date = "Choose today or a later date."
      } else if (date > horizon) {
        nextErrors.date = `Choose a date within the next ${BOOKING_HORIZON_DAYS} days.`
      }
    }

    return nextErrors
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validate()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = (["from", "to", "date"] as const).find(
        (field) => nextErrors[field]
      )

      if (firstInvalid) {
        const targetId =
          firstInvalid === "date" ? "journey-date" : `${firstInvalid}-station`
        document.getElementById(targetId)?.focus()
      }

      return
    }

    const params = new URLSearchParams({ from, to, date })
    if (travelClass !== "ANY") {
      params.set("class", travelClass)
    }

    // `/search` is the approved results route. Its page is not part of this
    // milestone, so this intentionally hands off to that route only.
    router.push(`/search?${params.toString()}`)
  }

  return (
    <div className="relative rounded-2xl border border-hairline/80 bg-surface p-5 shadow-float sm:p-6 lg:p-7">
      <div
        aria-hidden="true"
        className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />

      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <h2
            id="train-search-heading"
            className="font-heading text-lg font-semibold tracking-tight text-primary sm:text-xl"
          >
            Find your train
          </h2>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 text-[0.7rem] font-medium text-primary">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-gold"
            />
            Demo data
          </span>
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          Search a simulated journey across the network.
        </p>
      </div>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start">
          <div className="min-w-0 md:col-start-1 md:row-start-1">
            <StationCombobox
              id="from-station"
              label="From"
              placeholder="Departure station"
              stations={DEMO_STATIONS}
              value={from}
              onChange={(code) => {
                setFrom(code)
                clearError("from")
              }}
              error={errors.from}
            />
          </div>

          <div className="flex justify-center md:col-start-2 md:row-start-1 md:self-end md:pb-0.5">
            <button
              type="button"
              onClick={swapStations}
              aria-label="Swap departure and arrival stations"
              className="flex size-11 items-center justify-center rounded-full border border-hairline bg-surface text-ink-muted shadow-soft transition-[color,border-color,background-color,box-shadow] duration-200 hover:border-emerald/40 hover:bg-secondary hover:text-action focus-visible:ring-2 focus-visible:ring-emerald focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none active:scale-95"
            >
              <ArrowLeftRight
                aria-hidden="true"
                style={{ transform: `rotate(${swapRotation}deg)` }}
                className="size-4 transition-transform duration-500 ease-out"
              />
            </button>
          </div>

          <div className="min-w-0 md:col-start-3 md:row-start-1">
            <StationCombobox
              id="to-station"
              label="To"
              placeholder="Arrival station"
              stations={DEMO_STATIONS}
              value={to}
              onChange={(code) => {
                setTo(code)
                clearError("to")
              }}
              error={errors.to}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-start">
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="journey-date"
                className="text-sm font-medium text-primary"
              >
                Journey date
              </label>
              <span
                id="journey-date-hint"
                className="text-[0.7rem] text-ink-muted"
              >
                Next {BOOKING_HORIZON_DAYS} days
              </span>
            </div>
            <input
              id="journey-date"
              type="date"
              value={date}
              min={dateWindow?.min}
              max={dateWindow?.max}
              onFocus={ensureDateWindow}
              onPointerDown={ensureDateWindow}
              onChange={(event) => {
                setDate(event.target.value)
                clearError("date")
              }}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={
                errors.date
                  ? "journey-date-hint journey-date-error"
                  : "journey-date-hint"
              }
              className={cn(
                fieldClasses,
                "mt-1.5 px-3.5 [color-scheme:light]",
                errors.date
                  ? "border-destructive focus:border-destructive focus:ring-destructive/10"
                  : "border-hairline hover:border-ink-muted/40"
              )}
            />
            {errors.date ? (
              <p
                id="journey-date-error"
                role="alert"
                className="mt-1.5 text-xs leading-snug text-destructive"
              >
                {errors.date}
              </p>
            ) : null}
          </div>

          <div className="min-w-0">
            <label
              htmlFor="seat-class"
              className="text-sm font-medium text-primary"
            >
              Seat class
            </label>
            <div className="relative mt-1.5">
              <select
                id="seat-class"
                value={travelClass}
                onChange={(event) => setTravelClass(event.target.value)}
                className={cn(
                  fieldClasses,
                  "appearance-none border-hairline pr-10 pl-3.5 hover:border-ink-muted/40"
                )}
              >
                <option value="ANY">Any class</option>
                {TRAVEL_CLASSES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-muted"
              >
                <path
                  d="m4 6 4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          <div className="flex min-w-0 sm:col-span-2 lg:col-span-1 lg:self-end">
            <Button
              type="submit"
              className="h-12 w-full gap-2 rounded-lg px-6 text-sm font-medium shadow-soft transition-[background-color,box-shadow,transform] duration-200 hover:shadow-card active:translate-y-px lg:w-auto lg:min-w-44"
            >
              <Search aria-hidden="true" className="size-4" />
              Search trains
            </Button>
          </div>
        </div>
      </form>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-3.5 shrink-0 text-action"
        />
        <span>
          Station options are local demonstration data. Live schedules, fares,
          and seat availability are not connected yet.
        </span>
      </p>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
