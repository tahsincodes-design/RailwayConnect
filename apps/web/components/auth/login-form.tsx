"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { AuthField } from "@/components/auth/auth-field"
import { AuthFormAlert } from "@/components/auth/auth-form-alert"
import { AuthSubmitButton } from "@/components/auth/auth-submit-button"
import { PasswordField } from "@/components/auth/password-field"
import { FieldGroup } from "@/components/ui/field"
import { signIn } from "@/lib/auth-client"
import { describeSignInError } from "@/lib/auth-errors"
import { resolvePostSignInPath } from "@/lib/auth-redirects"
import { useAuthSession } from "@/lib/auth-session-provider"
import { loginSchema, type LoginValues } from "@/lib/auth-validation"

type LoginFormProps = {
  returnTo: string | null
}

export function LoginForm({ returnTo }: LoginFormProps) {
  const router = useRouter()
  const { acceptUser } = useAuthSession()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  })

  // A failed attempt leaves a form-level notice. Typing a correction should
  // dismiss it immediately instead of leaving a stale error on screen.
  function handleFieldChange() {
    setFormError((current) => (current === null ? current : null))
  }

  async function onSubmit(values: LoginValues) {
    setFormError(null)

    const result = await signIn({
      email: values.email,
      password: values.password,
    })

    if (!result.ok) {
      if (result.error.code === "VALIDATION_FAILED" && result.error.details) {
        for (const detail of result.error.details) {
          if (detail.field === "email" || detail.field === "password") {
            setError(detail.field, {
              type: "server",
              message: detail.issue,
            })
          }
        }
      }

      const message = describeSignInError(result.error)
      setFormError(message)
      toast.error("Sign-in failed", { description: message })
      return
    }

    // The role comes from the authenticated session response, never from the
    // form. A valid return path wins; otherwise use the role landing route.
    const destination = resolvePostSignInPath(result.data.role, returnTo)

    // Update the header immediately; `router.refresh()` then reconciles the
    // server snapshot with the newly issued session cookie.
    acceptUser(result.data)

    toast.success("Signed in successfully")
    router.replace(destination)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="gap-5">
        <AuthField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          disabled={isSubmitting}
          registration={register("email", { onChange: handleFieldChange })}
          error={errors.email?.message}
        />

        <PasswordField
          {...register("password", { onChange: handleFieldChange })}
          id="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          disabled={isSubmitting}
          error={errors.password?.message}
          className="h-12 rounded-xl border-hairline bg-surface px-3.5 text-[0.95rem] text-ink shadow-none focus-visible:border-emerald focus-visible:ring-4 focus-visible:ring-emerald/12 disabled:bg-surface-secondary/60"
        />

        {formError ? <AuthFormAlert message={formError} /> : null}

        <AuthSubmitButton pending={isSubmitting} pendingLabel="Signing in...">
          Sign in
        </AuthSubmitButton>
      </FieldGroup>
    </form>
  )
}
