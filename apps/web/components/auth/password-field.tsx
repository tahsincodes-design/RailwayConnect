"use client"

/**
 * password-field.tsx — Accessible password input with a visibility toggle
 *
 * Layer:    presentation (client leaf)
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   - Render a labelled password input via the shadcn Field primitives.
 *   - Own only the show/hide UI state; validation and submission stay with the
 *     parent form.
 *   - Link the requirement, strength footer, and inline error with
 *     aria-describedby.
 *
 * Must not
 *   - validate, hash, or persist a password
 *   - use colour alone to communicate an error or strength
 */

import { useId, useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type PasswordFieldProps = Omit<React.ComponentProps<"input">, "type"> & {
  label: string
  description?: string
  error?: string
  /** Optional live helper rendered below the input, such as a strength meter. */
  footer?: React.ReactNode
}

export function PasswordField({
  id: idProp,
  label,
  description,
  error,
  footer,
  className,
  disabled,
  ...props
}: PasswordFieldProps) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const [visible, setVisible] = useState(false)

  const descriptionId = description ? `${id}-description` : undefined
  const footerId = footer ? `${id}-footer` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [descriptionId, footerId, errorId]
    .filter(Boolean)
    .join(" ")

  return (
    <Field data-invalid={Boolean(error) || undefined} className="gap-2.5">
      <FieldLabel
        htmlFor={id}
        className="text-sm font-medium text-primary transition-colors duration-200 group-focus-within/field:text-action"
      >
        {label}
      </FieldLabel>

      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          disabled={disabled}
          className={cn(
            "h-11 pr-12 transition-[border-color,box-shadow,background-color] duration-200",
            className
          )}
          {...props}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          disabled={disabled}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-ink-muted transition-colors duration-200 hover:text-action focus-visible:ring-2 focus-visible:ring-emerald/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
        >
          {visible ? (
            <EyeOff aria-hidden="true" className="size-4" />
          ) : (
            <Eye aria-hidden="true" className="size-4" />
          )}
        </button>
      </div>

      {description ? (
        <FieldDescription id={descriptionId} className="text-xs">
          {description}
        </FieldDescription>
      ) : null}

      {footer ? <div id={footerId}>{footer}</div> : null}

      <FieldError id={errorId} className="text-xs leading-snug">
        {error}
      </FieldError>
    </Field>
  )
}
