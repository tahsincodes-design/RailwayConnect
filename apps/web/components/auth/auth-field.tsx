"use client"

import type { ReactNode } from "react"
import type { UseFormRegisterReturn } from "react-hook-form"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type AuthFieldProps = {
  id: string
  label: string
  registration: UseFormRegisterReturn
  type?: React.HTMLInputTypeAttribute
  autoComplete?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  autoCapitalize?: string
  spellCheck?: boolean
  placeholder?: string
  disabled?: boolean
  error?: string
  hint?: string
  endAdornment?: ReactNode
  inputClassName?: string
}

/**
 * Label + control + error wiring shared by every auth form. The field owns the
 * accessible description IDs so a server error and a client error are announced
 * through the same association.
 */
export function AuthField({
  id,
  label,
  registration,
  type = "text",
  autoComplete,
  inputMode,
  autoCapitalize,
  spellCheck,
  placeholder,
  disabled = false,
  error,
  hint,
  endAdornment,
  inputClassName,
}: AuthFieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = error ? errorId : hint ? hintId : undefined

  return (
    <Field data-invalid={Boolean(error)} className="gap-2.5">
      <FieldLabel
        htmlFor={id}
        className="text-sm font-medium text-primary transition-colors duration-200 group-focus-within/field:text-action"
      >
        {label}
      </FieldLabel>

      <div className="relative">
        <Input
          id={id}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          autoCapitalize={autoCapitalize}
          spellCheck={spellCheck}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...registration}
          className={cn(
            "h-12 rounded-xl border-hairline bg-surface px-3.5 text-[0.95rem] text-ink shadow-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-muted/55 focus-visible:border-emerald focus-visible:ring-4 focus-visible:ring-emerald/12 disabled:cursor-not-allowed disabled:bg-surface-secondary/60 disabled:opacity-70",
            endAdornment && "pr-12",
            error &&
              "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/15",
            inputClassName
          )}
        />

        {endAdornment ? (
          <div className="absolute inset-y-0 right-1.5 flex items-center">
            {endAdornment}
          </div>
        ) : null}
      </div>

      {error ? (
        <FieldError id={errorId} className="text-xs leading-snug">
          {error}
        </FieldError>
      ) : hint ? (
        <FieldDescription id={hintId} className="text-xs">
          {hint}
        </FieldDescription>
      ) : null}
    </Field>
  )
}
