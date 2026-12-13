"use client"

/**
 * register-form.tsx — Passenger registration form
 *
 * Layer:    presentation (client leaf)
 * Owner:    development/frontend-engineer
 *
 * Responsibility
 *   Validate the passenger registration form with React Hook Form and Zod,
 *   submit only { name, email, password } to POST /api/v1/auth/register, and
 *   reflect the real backend outcome. The API creates the account and the
 *   PASSENGER profile; this component never sends a role.
 *
 * Must not
 *   - send confirmPassword, role, status, price, or ownership fields
 *   - treat a redirect or a toast as proof that a session exists
 *   - store a token, password, or session in localStorage
 *
 * Rules: SEC-005, SEC-008, SEC-011, SEC-013, BR-AUTH-001
 * Contract: docs/10-api/README.md §3 (API-AUTH-01)
 */

import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { AuthField } from "@/components/auth/auth-field"
import { AuthFormAlert } from "@/components/auth/auth-form-alert"
import { AuthSubmitButton } from "@/components/auth/auth-submit-button"
import { PasswordField } from "@/components/auth/password-field"
import { FieldGroup } from "@/components/ui/field"
import { getSession, signUp, type AuthError } from "@/lib/auth-client"
import { resolvePostSignInPath } from "@/lib/auth-redirects"
import { useAuthSession } from "@/lib/auth-session-provider"
import {
  getPasswordStrength,
  registerFormSchema,
  type PasswordStrength,
  type RegisterFormValues,
} from "@/lib/register-schema"
import { cn } from "@/lib/utils"

const PASSWORD_INPUT_CLASSES =
  "h-12 rounded-xl border-hairline bg-surface px-3.5 text-[0.95rem] text-ink shadow-none focus-visible:border-emerald focus-visible:ring-4 focus-visible:ring-emerald/12 disabled:bg-surface-secondary/60"

type FieldName = "name" | "email" | "password"

function isFieldName(value: string): value is FieldName {
  return value === "name" || value === "email" || value === "password"
}

function messageForError(error: AuthError): string {
  switch (error.code) {
    case "DUPLICATE":
      return "That email cannot be used. Try another email or sign in."
    case "RATE_LIMITED":
      return "Too many attempts. Try again later."
    case "FORBIDDEN":
      return "This site is not permitted to create accounts."
    case "DEPENDENCY_UNAVAILABLE":
      return "Registration is temporarily unavailable. Try again shortly."
    case "NETWORK_ERROR":
      return "We could not reach the registration service. Check your connection and try again."
    case "VALIDATION_FAILED":
      return "Check the highlighted fields and try again."
    default:
      return "Your account could not be created. Please try again."
  }
}

type RegisterFormProps = {
  returnTo?: string | null
}

export function RegisterForm({ returnTo = null }: RegisterFormProps) {
  const router = useRouter()
  const { acceptUser } = useAuthSession()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    setError,
    setFocus,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })

  const password = useWatch({ control, name: "password" }) ?? ""
  const strength = getPasswordStrength(password)

  function applyServerError(error: AuthError) {
    switch (error.code) {
      case "DUPLICATE": {
        const message = "That email cannot be used."
        setError("email", { type: "server", message })
        setFocus("email")
        setFormError(messageForError(error))
        toast.error("Could not create account", { description: message })
        return
      }
      case "VALIDATION_FAILED": {
        let firstInvalidField: FieldName | null = null

        for (const detail of error.details ?? []) {
          if (!isFieldName(detail.field)) {
            continue
          }

          setError(detail.field, {
            type: "server",
            message: detail.issue,
          })

          firstInvalidField ??= detail.field
        }

        if (firstInvalidField) {
          setFocus(firstInvalidField)
        }

        const message = messageForError(error)
        setFormError(message)
        toast.error("Check your details", {
          description: "Some fields need attention.",
        })
        return
      }
      default: {
        const message = messageForError(error)
        setFormError(message)
        toast.error("Could not create account", { description: message })
      }
    }
  }

  async function onSubmit(values: RegisterFormValues) {
    setFormError(null)
    clearErrors()

    const result = await signUp({
      name: values.name,
      email: values.email,
      password: values.password,
    })

    if (!result.ok) {
      applyServerError(result.error)
      return
    }

    // The API issues an HttpOnly session cookie because autoSignIn is enabled.
    // Confirm it through the documented session endpoint before redirecting.
    const session = await getSession()

    if (session.status === "authenticated") {
      acceptUser(session.user)

      toast.success("Account created", {
        description: `Welcome aboard, ${session.user.name}. Your passenger account is ready.`,
      })
      router.replace(resolvePostSignInPath(session.user.role, returnTo))
      router.refresh()
      return
    }

    toast.success("Account created", {
      description: "Sign in to continue to your passenger dashboard.",
    })

    const loginPath = returnTo
      ? `/login?returnTo=${encodeURIComponent(returnTo)}`
      : "/login"

    router.replace(loginPath)
    router.refresh()
  }

  return (
    <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-5">
        <AuthField
          id="register-name"
          label="Full name"
          autoComplete="name"
          placeholder="Ayesha Rahman"
          disabled={isSubmitting}
          registration={register("name")}
          error={errors.name?.message}
        />

        <AuthField
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          disabled={isSubmitting}
          registration={register("email")}
          error={errors.email?.message}
        />

        <PasswordField
          {...register("password")}
          id="register-password"
          label="Password"
          description="Use 12 or more characters. A mix of letters, numbers, and symbols makes it stronger."
          autoComplete="new-password"
          placeholder="Create a strong password"
          error={errors.password?.message}
          footer={
            password.length > 0 ? (
              <PasswordStrength strength={strength} />
            ) : null
          }
          disabled={isSubmitting}
          className={PASSWORD_INPUT_CLASSES}
        />

        <PasswordField
          {...register("confirmPassword")}
          id="register-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          disabled={isSubmitting}
          className={PASSWORD_INPUT_CLASSES}
        />

        {formError ? (
          <AuthFormAlert title="Could not create account" message={formError} />
        ) : null}

        <AuthSubmitButton
          pending={isSubmitting}
          pendingLabel="Creating account..."
        >
          Create account
        </AuthSubmitButton>
      </FieldGroup>
    </form>
  )
}

function PasswordStrength({ strength }: { strength: PasswordStrength }) {
  const tone =
    strength.score <= 1
      ? "text-destructive"
      : strength.score === 2
        ? "text-ink-muted"
        : "text-action"

  const barTone =
    strength.score <= 1
      ? "bg-destructive"
      : strength.score === 2
        ? "bg-gold"
        : "bg-action"

  return (
    <div className="mt-2.5 space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-ink-muted">Password strength</span>
        <span
          role="status"
          aria-live="polite"
          className={cn("text-xs font-semibold", tone)}
        >
          {strength.label}
        </span>
      </div>

      <div aria-hidden="true" className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={cn(
              "h-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
              step <= strength.score ? barTone : "bg-hairline"
            )}
          />
        ))}
      </div>
    </div>
  )
}
