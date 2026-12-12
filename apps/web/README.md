# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Authentication client

`lib/auth-client.ts` is the single Better Auth entry point for the web app. It
calls the Express API's documented auth endpoints under `/api/v1/auth` and
returns typed results, including the authoritative role from
`GET /auth/session`. Session cookies are HttpOnly and set by the API; the
frontend never stores a token in `localStorage`.

Public, non-secret environment values:

- `NEXT_PUBLIC_AUTH_URL` — absolute origin of the Express API, for example
  `http://localhost:5000`.
- `NEXT_PUBLIC_API_URL` or `NEXT_PUBLIC_API_BASE_URL` — supported fallbacks; only
  their origin is used.

Client usage:

```ts
import { getSession, signIn, signOut, signUp } from "@/lib/auth-client"

const result = await signIn({ email, password })
```

Server-side pages use `lib/auth-server.ts`, which forwards the incoming request
cookies:

```ts
import { getServerSession } from "@/lib/auth-server"

const session = await getServerSession()
```

Never add `BETTER_AUTH_SECRET`, database URLs, or payment secrets to a
`NEXT_PUBLIC_*` variable.
