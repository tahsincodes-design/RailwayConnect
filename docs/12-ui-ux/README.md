# UI/UX Architecture

- **Status:** Approved (structure) / **Proposed** (visual identity)
- **Last updated:** 2026-12-06
- **Phase:** H — UI/UX planning
- **Related:** [`wireframes.md`](wireframes.md), [`page-api-map.md`](page-api-map.md), [`../02-software-requirements-specification.md`](../02-software-requirements-specification.md)

> No frontend code exists. No Figma file exists. This document specifies the
> system; [`wireframes.md`](wireframes.md) provides structured low-fidelity
> layouts. High-fidelity visual design is an **external pending task** and is not
> claimed as complete.
>
> `AGENTS.md` §12.3 forbids finalising colours, typography, or branding before
> design approval. Everything visual below is **proposed**.

---

## 1. Brand identity proposal

| Element | Proposal | Status |
| --- | --- | --- |
| Name | RailConnect | Approved |
| Descriptor | Simulated railway booking | Approved |
| Tagline | "Plan the journey. Not the paperwork." | Proposed |
| Tone | Calm, precise, plainly honest about being a simulation | Proposed |
| Logo | Wordmark "RailConnect" with a simple track-and-node glyph | Proposed |
| Official marks | **None.** No Bangladesh Railway logo, name, or colour | Required |
| Disclaimer | Persistent, visible on every public page | Required |

**Mandatory disclaimer copy** (exact wording to be reviewed before launch):

> RailConnect is an independent educational project. It is not affiliated with
> Bangladesh Railway and does not sell official tickets. All journeys, fares, and
> payments are simulated.

`NFR-LEGAL-001`, `NFR-LEGAL-002`, `RISK-012`.

---

## 2. Colour palette (proposed)

Semantic tokens only. Components never use raw hex values.

| Token | Value | Use | Contrast on white |
| --- | --- | --- | --- |
| `--color-bg` | `#FFFFFF` | Page background | — |
| `--color-surface` | `#F6F7F9` | Cards, panels | — |
| `--color-border` | `#D8DDE5` | Dividers, inputs | 1.5:1 (non-text) |
| `--color-text` | `#14181F` | Primary text | 16.9:1 |
| `--color-text-muted` | `#5A6472` | Secondary text | 5.6:1 |
| `--color-primary` | `#0B5D6B` | Primary action | 7.4:1 |
| `--color-primary-hover` | `#084A55` | Hover | 9.1:1 |
| `--color-success` | `#1B6B3A` | Confirmed | 6.4:1 |
| `--color-warning` | `#8A5A00` | Hold expiring | 5.9:1 |
| `--color-danger` | `#A32020` | Errors, cancel | 7.1:1 |
| `--color-info` | `#1F4E8C` | Informational | 7.9:1 |

**Rules.** Text meets 4.5:1 at body size and 3:1 at large size. Status is never
conveyed by colour alone — every status has a label and an icon. Dark mode is
**not** in the MVP.

---

## 3. Typography (proposed)

| Token | Value |
| --- | --- |
| `--font-sans` | `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| `--font-mono` | `ui-monospace, "Cascadia Code", Consolas, monospace` |
| `--text-xs` | `0.75rem / 1rem` |
| `--text-sm` | `0.875rem / 1.25rem` |
| `--text-base` | `1rem / 1.5rem` |
| `--text-lg` | `1.125rem / 1.75rem` |
| `--text-xl` | `1.25rem / 1.75rem` |
| `--text-2xl` | `1.5rem / 2rem` |
| `--text-3xl` | `1.875rem / 2.25rem` |

Bengali support is deferred (`OQ-011`), but the token structure does not assume a
Latin-only font stack. PNRs and seat labels use `--font-mono` for legibility.

---

## 4. Spacing and layout

| Token | Value |
| --- | --- |
| `--space-1` … `--space-12` | `0.25rem` steps (4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 px) |
| `--radius-sm` | `6px` |
| `--radius-md` | `10px` |
| `--radius-lg` | `16px` |
| `--shadow-sm` | `0 1px 2px rgb(0 0 0 / 0.06)` |
| `--shadow-md` | `0 4px 12px rgb(0 0 0 / 0.08)` |
| `--container` | `72rem` |
| `--measure` | `68ch` |

Spacing is applied through Tailwind theme tokens, not arbitrary values.

---

## 5. Responsive breakpoints

| Name | Min width | Primary layout |
| --- | --- | --- |
| `base` | 0 | Single column, bottom navigation on mobile |
| `sm` | 640px | Two-column form rows |
| `md` | 768px | Sidebar appears for dashboards |
| `lg` | 1024px | Seat map with legend rail |
| `xl` | 1280px | Wider results grid |

Mobile-first. The seat map has a **table/list alternative** at every breakpoint
(`RISK-006`).

---

## 6. Component guidelines

### 6.1 Button variants

| Variant | Use | Rules |
| --- | --- | --- |
| `primary` | One per view; the main action | Never two primaries side by side |
| `secondary` | Alternative action | Outline |
| `ghost` | Tertiary, in-table actions | No border |
| `danger` | Destructive, irreversible | Requires a confirmation dialog |
| `link` | Navigation styled as text | Underlined on hover and focus |

All buttons: minimum 44×44 px touch target, visible focus ring, `disabled` state
with an accessible reason, and a loading state that keeps the width stable.

### 6.2 Form patterns

- Label above the field, always visible; placeholders are not labels.
- Error text below the field, linked with `aria-describedby`.
- Errors are announced on submit and on blur, not on every keystroke.
- Server errors map to fields when possible; otherwise a form-level alert.
- React Hook Form with a Zod resolver; the same schema shape as the API.
- Destructive actions require a typed confirmation only for irreversible admin
  operations, not for a normal passenger cancellation (a dialog is enough).

### 6.3 Navigation patterns

| Pattern | Where |
| --- | --- |
| Top bar with logo, search, account menu | Public and passenger |
| Sidebar | Operator and administrator dashboards |
| Bottom tab bar (mobile) | Passenger: Search, Bookings, Tickets, Profile |
| Breadcrumbs | Catalog administration and booking detail |
| Skip link | First focusable element on every page |

### 6.4 Data display

- Tables become stacked cards below `md`.
- Money is right-aligned, tabular figures, `৳` prefix.
- Times show `Asia/Dhaka` with an explicit date when the journey crosses midnight.
- Status badges combine icon, label, and colour.

---

## 7. Accessibility requirements

Target: **WCAG 2.2 AA**.

| Requirement | Implementation |
| --- | --- |
| Keyboard | Every action reachable; logical tab order; no traps |
| Focus | Visible ring, never removed without a replacement |
| Screen reader | Semantic landmarks, labelled controls, live regions for async results |
| Contrast | 4.5:1 text, 3:1 large text and UI boundaries |
| Motion | `prefers-reduced-motion` honoured; no essential animation |
| Forms | Programmatic labels, error association, no colour-only errors |
| Seat map | Keyboard-selectable seats plus a table alternative |
| Timeouts | Hold countdown announced; no silent expiry without a warning |
| Zoom | Usable at 200 % without loss of function |
| Language | `lang="en"`; structured for a future `bn` |

---

## 8. Information architecture

```text
Public
├─ Home
├─ Search results
├─ Trip detail
└─ Auth (login, register, reset — reset deferred)

Passenger
├─ Seat selection → passenger details → summary → payment → confirmation
├─ Bookings (list, detail, cancel)
├─ Tickets (list, view)
└─ Profile

Railway Operator
├─ Dashboard
├─ Stations
├─ Trains → coaches → seats
├─ Routes
├─ Trips → schedule, publish, manifest
└─ Ticket verification

Administrator
├─ Dashboard
├─ Users and roles
├─ Bookings oversight
├─ Payments and refunds
├─ Configuration
└─ Audit log
```

---

## 9. Sitemap and frontend route map

| Page | Route | Access |
| --- | --- | --- |
| Home | `/` | Public |
| Search results | `/search?from=&to=&date=` | Public |
| Trip detail | `/trips/[id]` | Public |
| Login | `/login` | Public |
| Register | `/register` | Public |
| Forgot password | `/forgot-password` | Public (deferred) |
| Seat selection | `/book/[tripId]/seats` | Passenger |
| Passenger details | `/book/[tripId]/passengers` | Passenger |
| Booking summary | `/book/[tripId]/summary` | Passenger |
| Payment | `/book/[tripId]/payment` | Passenger |
| Confirmation | `/bookings/[id]/confirmation` | Passenger |
| Digital ticket | `/bookings/[id]/ticket` | Passenger |
| Dashboard | `/dashboard` | Passenger |
| Booking history | `/dashboard/bookings` | Passenger |
| Booking detail | `/dashboard/bookings/[id]` | Passenger |
| Profile | `/dashboard/profile` | Passenger |
| Operator dashboard | `/operator` | Operator |
| Train management | `/operator/trains` | Operator |
| Station management | `/operator/stations` | Operator |
| Route management | `/operator/routes` | Operator |
| Trip scheduling | `/operator/trips` | Operator |
| Trip manifest | `/operator/trips/[id]/manifest` | Operator |
| Ticket verification | `/operator/verify` | Operator |
| Admin dashboard | `/admin` | Administrator |
| User management | `/admin/users` | Administrator |
| Booking oversight | `/admin/bookings` | Administrator |
| Payments and refunds | `/admin/payments` | Administrator |
| Configuration | `/admin/config` | Administrator |
| Audit log | `/admin/audit` | Administrator |
| Not found | `/not-found` | Public |
| Error | `/error` | Public |

**Total: 30 routes, 23 of which have wireframe specifications.**

Route protection is enforced by the API. The frontend may redirect early for
usability, but a redirect is not a security control (`SEC-006`).

---

## 10. Page inventory

| ID | Page | Primary API calls |
| --- | --- | --- |
| `P-01` | Home | `GET /stations`, `GET /search/trips` (preview) |
| `P-02` | Search results | `GET /search/trips` |
| `P-03` | Trip detail | `GET /trips/{id}`, `GET /trips/{id}/seat-map` |
| `P-04` | Login | `POST /auth/login` |
| `P-05` | Register | `POST /auth/register` |
| `P-06` | Seat selection | `GET /trips/{id}/seat-map`, `POST /holds` |
| `P-07` | Passenger details | `GET /holds/{id}` |
| `P-08` | Booking summary | `GET /holds/{id}`, `POST /bookings` |
| `P-09` | Payment | `POST /bookings/{id}/payment` |
| `P-10` | Confirmation | `GET /bookings/{id}` |
| `P-11` | Digital ticket | `GET /bookings/{id}/ticket` |
| `P-12` | Passenger dashboard | `GET /bookings?status=` |
| `P-13` | Booking history | `GET /bookings` |
| `P-14` | Booking detail | `GET /bookings/{id}`, `POST /bookings/{id}/cancel` |
| `P-15` | Profile | `GET/PATCH /users/me` |
| `P-16` | Operator dashboard | `GET /admin/dashboard` |
| `P-17` | Train management | `GET /trips`, `POST/PATCH /admin/trains` |
| `P-18` | Station management | `GET /stations`, `POST/PATCH /admin/stations` |
| `P-19` | Route management | `POST/PATCH /admin/routes` |
| `P-20` | Trip scheduling | `POST /admin/trips`, `POST /admin/trips/{id}/publish` |
| `P-21` | Admin dashboard | `GET /admin/dashboard`, `GET /admin/analytics/summary` |
| `P-22` | User management | `GET /admin/users`, `PATCH /admin/users/{id}/role` |
| `P-23` | Payment and refund management | `GET /admin/refunds`, `POST /admin/payments/{id}/refund` |

Full mapping with every call, trigger, and error state:
[`page-api-map.md`](page-api-map.md).

---

## 11. Component inventory

| Group | Components |
| --- | --- |
| Primitives | Button, Input, Select, Checkbox, Radio, Textarea, Label, FieldError |
| Feedback | Alert, Toast, Badge, Spinner, Skeleton, Progress, EmptyState |
| Navigation | TopBar, Sidebar, BottomTabs, Breadcrumbs, Pagination, SkipLink |
| Overlay | Dialog, ConfirmDialog, Sheet, Popover, Tooltip |
| Data | Table, DataTable, Card, StatCard, DefinitionList, Tabs |
| Domain | StationCombobox, DatePicker, TripCard, FareTable, SeatMap, SeatLegend, HoldCountdown, PnrDisplay, StatusBadge, TicketCard, QrPlaceholder, ManifestTable, RefundSummary, AuditTable, RoleSelect, ConfigForm |
| Layout | PageHeader, Container, Grid, Section, Footer, Disclaimer |

Every component is owned in-repo (shadcn/ui primitives customised, not
re-exported wholesale). Icons from Lucide React only.

---

## 12. State design

### 12.1 Loading

| Context | Treatment |
| --- | --- |
| Page navigation | Server-rendered shell plus `loading.tsx` skeleton |
| Search results | 3 skeleton cards, not a full-page spinner |
| Seat map | Skeleton coach with a "checking availability" label |
| Payment | Button spinner plus an explicit "do not close this window" note |
| Mutations | Button-level spinner; the form stays visible |

### 12.2 Empty

| Context | Message | Action |
| --- | --- | --- |
| No search results | "No trains match this journey." | Suggest adjacent dates and nearby stations |
| No bookings | "You have not booked a journey yet." | Link to search |
| No notifications | "Nothing new." | — |
| No audit entries | "No records match these filters." | Clear filters |

### 12.3 Error

| Context | Treatment |
| --- | --- |
| Field validation | Inline, linked to the field |
| `401` | Redirect to login with a return path |
| `403` / `404` | Generic "not available" page; never confirms another user's resource |
| `409 SEAT_UNAVAILABLE` | Inline on the seat map, with the taken seats highlighted and a reselect action |
| `409 HOLD_EXPIRED` | Modal explaining expiry, with "start again" |
| `429` | Inline notice with the retry time |
| `503` | Banner "temporarily unavailable", retry action |
| `500` | Error page with a request id the user can quote |

### 12.4 Success

| Context | Treatment |
| --- | --- |
| Hold created | Countdown starts, "seats held for 10:00" |
| Booking created | Summary plus a clear "pay now" primary action |
| Payment confirmed | Confirmation page with PNR, seat, and a ticket link |
| Cancellation | Refund summary with the tier and amount |
| Admin change | Toast plus the updated row |

### 12.5 Confirmation dialogs

| Action | Dialog |
| --- | --- |
| Cancel booking | Yes — shows the refund tier before confirming |
| Release hold | Yes — small, because seats are lost |
| Change a user's role | Yes — requires a reason |
| Disable a user | Yes — requires a reason |
| Cancel a trip | Yes — double confirmation, because it affects many bookings |
| Refund | Yes — shows the amount |

---

## 13. Mobile navigation

```text
┌─────────────────────────────────┐
│ ☰  RailConnect          [Account]│
├─────────────────────────────────┤
│                                 │
│         page content            │
│                                 │
├─────────────────────────────────┤
│  Search   Bookings  Tickets  Me │
└─────────────────────────────────┘
```

- Bottom tabs for the four passenger destinations.
- The operator and admin dashboards use a collapsible sidebar instead, because
  their task count is higher and they are desktop-first.
- The hold countdown stays visible in a sticky bar during checkout.

---

## 14. Dashboard layout architecture

```text
┌──────────┬──────────────────────────────────────┐
│ Sidebar  │ PageHeader (title, actions)          │
│          ├──────────────────────────────────────┤
│ Overview │ StatCards                            │
│ Users    ├──────────────────────────────────────┤
│ Bookings │ Primary table or chart               │
│ Payments │                                      │
│ Config   │                                      │
│ Audit    │                                      │
└──────────┴──────────────────────────────────────┘
```

- Sidebar is server-rendered and role-filtered, but the API enforces access.
- StatCards are summary-only; no passenger-level data on the dashboard.
- Tables use cursor pagination and preserve filters in the URL.

---

## 15. Pending external design tasks

| Task | Status | Owner |
| --- | --- | --- |
| High-fidelity visual design | **Not started** | Human designer or owner |
| Logo asset production | **Not started** | Owner |
| Final colour and type approval | **Not started** | Owner |
| Bengali localisation review | Deferred (`OQ-011`) | Owner |
| Usability testing with 5 participants | **Not started** | Owner |
| Accessibility audit with a screen reader | **Not started** | Owner |

These are recorded so the readiness report does not overstate UI completeness.
