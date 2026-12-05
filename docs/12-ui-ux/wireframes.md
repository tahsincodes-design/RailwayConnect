# Wireframe Specifications

- **Status:** Approved
- **Last updated:** 2026-12-06
- **Phase:** H — Low-fidelity wireframes
- **Related:** [`README.md`](README.md), [`page-api-map.md`](page-api-map.md)

> Low-fidelity, structured layouts. Not high-fidelity designs and not a Figma
> file. Boxes are regions, not pixel-accurate mockups. Every page states its
> responsive behaviour, its states, and its accessibility notes.

Legend: `[ ]` button, `( )` input, `▾` select, `▣` image/placeholder, `◉` status
badge, `…` truncation.

---

## 1. `P-01` — Home

```text
┌──────────────────────────────────────────────────────────┐
│ RailConnect      Search   Bookings   [Sign in]           │
│ ⚠ Simulated service. Not affiliated with Bangladesh Railway│
├──────────────────────────────────────────────────────────┤
│                                                          │
│   Travel across Bangladesh, one stop at a time.          │
│   Plan a simulated journey and see how booking works.    │
│                                                          │
│   (From station ▾) (To station ▾) (Date) [Search]        │
│                                                          │
├──────────────────────────────────────────────────────────┤
│   Popular routes                                         │
│   ┌────────────┐ ┌────────────┐ ┌────────────┐          │
│   │ Dhaka →    │ │ Dhaka →    │ │ Sylhet →   │          │
│   │ Chattogram │ │ Sylhet     │ │ Dhaka      │          │
│   └────────────┘ └────────────┘ └────────────┘          │
├──────────────────────────────────────────────────────────┤
│   How it works: search → hold → book → pay → ticket      │
│   Footer: About · Disclaimer · GitHub                    │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Single column; popular routes become a horizontal scroll list.
**States.** Loading skeleton for route cards; error banner if stations fail.
**A11y.** The disclaimer is the first text after the header, not hidden in the
footer. Search is a real `<form>` with labelled controls.
**API.** `GET /stations`, optional preview `GET /search/trips`.

---

## 2. `P-04` — Login

```text
┌──────────────────────────────────────┐
│              RailConnect             │
├──────────────────────────────────────┤
│  Sign in                             │
│                                      │
│  Email                               │
│  (                              )    │
│  Password                            │
│  (                              ) 👁 │
│                                      │
│  [ Sign in ]                         │
│                                      │
│  ⚠ Email and password are not shown  │
│    as separate errors (no enumeration)│
│                                      │
│  New here? [Create an account]       │
│  [Forgot password]  (deferred)       │
└──────────────────────────────────────┘
```

**Responsive.** Centred card, max 24rem; full width below `sm`.
**States.** Submitting (button spinner, fields disabled), `401` generic alert,
`429` with retry time.
**A11y.** Single `h1`; error alert is `role="alert"`; password toggle has a label.

---

## 3. `P-05` — Registration

```text
┌──────────────────────────────────────┐
│  Create your passenger account       │
│                                      │
│  Full name        (              )   │
│  Email            (              )   │
│  Password         (              ) 👁 │
│    • at least 12 characters          │
│  Confirm password (              )   │
│                                      │
│  [ Create account ]                  │
│                                      │
│  By continuing you accept that this  │
│  is a simulation and no ticket is    │
│  issued.                             │
└──────────────────────────────────────┘
```

**Responsive.** Single column.
**States.** Field errors inline; `409` shown as "That email cannot be used",
which does not confirm whether the account exists.
**A11y.** Password guidance is associated with the field, not a floating tooltip.
**Note.** No role selector exists on this page (`BR-AUTH-001`).

---

## 4. `P-02` — Train search results

```text
┌──────────────────────────────────────────────────────────┐
│ Dhaka → Chattogram · 20 Dec 2026      [Modify search]    │
├──────────────────────────────────────────────────────────┤
│ Filters: (Class ▾)  Sort: (Departure ▾)  12 results      │
├──────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────┐ │
│ │ 06:30 → 12:10   Subarna Express   5h 40m            │ │
│ │ Snigdha  ৳650   24 seats   [Select]                  │ │
│ │ Shovon   ৳380   61 seats                             │ │
│ └──────────────────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ 14:00 → 20:05   Chattala Express  6h 05m            │ │
│ │ Snigdha  ৳690    6 seats   ◉ Few seats left          │ │
│ │                                    [Select]          │ │
│ └──────────────────────────────────────────────────────┘ │
│                        [Load more]                       │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Cards stack; the filter bar collapses into a sheet below `md`.
**States.** Empty: "No trains match this journey" plus adjacent dates. Error:
banner with retry. Loading: 3 skeleton cards.
**A11y.** Each card is a list item with an accessible name that includes times and
fare. "Few seats left" is text, not colour alone.
**API.** `GET /search/trips`.

---

## 5. `P-03` — Trip detail

```text
┌──────────────────────────────────────────────────────────┐
│ ← Back to results                                        │
│ Subarna Express · 20 Dec 2026                            │
├──────────────────────────────────────────────────────────┤
│ 06:30  Dhaka                                             │
│   │                                                      │
│ 08:05  Cumilla        · 1h 35m                           │
│   │                                                      │
│ 10:20  Feni           · 2h 15m                           │
│   │                                                      │
│ 12:10  Chattogram     · 1h 50m                           │
├──────────────────────────────────────────────────────────┤
│ Fares                                                    │
│ Shovon   ৳380  61 available   [Select]                   │
│ Snigdha  ৳650  24 available   [Select]                   │
│ AC Seat  ৳980   8 available   [Select]                   │
├──────────────────────────────────────────────────────────┤
│ ◉ Simulated timetable. Not an official schedule.         │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Timeline stays vertical; fare rows become cards below `sm`.
**States.** `404` for a draft or cancelled trip.
**A11y.** The stop timeline is an ordered list; durations are read as text.
**API.** `GET /trips/{id}`.

---

## 6. `P-06` — Seat selection

```text
┌──────────────────────────────────────────────────────────┐
│ Dhaka → Chattogram · Snigdha · 20 Dec                    │
│ Seats held for 09:58  ██████████░░  (countdown)          │
├──────────────────────────────────────────────────────────┤
│ Legend:  □ free   ■ taken   ▣ selected   ♿ accessible   │
│                                                          │
│  Coach KA                                                │
│   A  □ □ ■ □ □ □                                         │
│   B  □ ■ ■ □ □ □                                         │
│   C  ♿ □ □ □ □ □                                        │
│                                                          │
│  [ Show list view ]                                      │
├──────────────────────────────────────────────────────────┤
│ Selected: 12A, 12B        Total ৳1,300                   │
│ [ Continue to passenger details ]                        │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** The grid scrolls horizontally below `sm`; the list view is the
default on very small screens.
**States.** `409 SEAT_UNAVAILABLE` highlights taken seats and offers reselect.
Hold countdown warns at 2 minutes.
**A11y.** Every seat is a `<button>` with `aria-pressed` and a label such as
"Seat 12A, available". The list view is a real table with checkboxes.
**API.** `GET /trips/{id}/seat-map`, `POST /holds`.

---

## 7. `P-07` — Passenger information

```text
┌──────────────────────────────────────────────────────────┐
│ Passenger details              Hold expires in 08:42     │
├──────────────────────────────────────────────────────────┤
│ Passenger 1 (Seat 12A)                                   │
│   Full name (                        )                   │
│   Age       (      )   Type (Adult ▾)                    │
│                                                          │
│ Passenger 2 (Seat 12B)                                   │
│   Full name (                        )                   │
│   Age       (      )   Type (Adult ▾)                    │
│                                                          │
│ Contact (optional) (                 )                    │
│                                                          │
│ [ Back ]                         [ Continue ]            │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** One passenger per card; the count matches the seats exactly.
**States.** `422` count mismatch; field-level validation.
**A11y.** Each passenger is a `fieldset` with a `legend`. Only name, age, type,
and optional contact are collected (`OQ-008`).
**API.** `GET /holds/{id}`.

---

## 8. `P-08` — Booking summary

```text
┌──────────────────────────────────────────────────────────┐
│ Review your booking                                      │
├──────────────────────────────────────────────────────────┤
│ Journey   Dhaka → Chattogram · 20 Dec · 06:30            │
│ Train     Subarna Express · Snigdha                      │
│ Seats     12A Ayesha Rahman (Adult)   ৳650               │
│           12B Rahim Rahman  (Child)   ৳325               │
│                                          ─────           │
│                              Total       ৳975            │
├──────────────────────────────────────────────────────────┤
│ ☑ I understand this is a simulated booking.              │
│                                                          │
│ [ Back ]                    [ Create booking ]           │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Definition list becomes stacked rows.
**States.** `409 HOLD_EXPIRED` modal with "start again". `409` idempotency
mismatch is not shown to the user as a technical error; it retries safely.
**A11y.** The total is in a `<dl>`; the checkbox is required and labelled.
**API.** `GET /holds/{id}`, `POST /bookings`.

---

## 9. `P-09` — Payment

```text
┌──────────────────────────────────────────────────────────┐
│ Payment                                                  │
│ Booking PNR: 7K2M9QP        Amount ৳975                  │
├──────────────────────────────────────────────────────────┤
│ ◉ Sandbox payment. No real money is charged.             │
│                                                          │
│ [ Pay ৳975 in sandbox ]                                  │
│                                                          │
│ Seats are held until 14:32. After that the booking       │
│ expires and the seats are released.                      │
│                                                          │
│ Do not close this window while payment is processing.    │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Single column.
**States.** Processing (spinner, button disabled), `503` with retry, failure with
"try again before the hold expires".
**A11y.** The processing state is announced via `aria-live="polite"`.
**API.** `POST /bookings/{id}/payment`.

---

## 10. `P-10` — Booking confirmation

```text
┌──────────────────────────────────────────────────────────┐
│ ✓ Booking confirmed                                      │
├──────────────────────────────────────────────────────────┤
│ PNR            7K2M9QP                                   │
│ Journey        Dhaka → Chattogram · 20 Dec · 06:30       │
│ Seats          12A, 12B                                  │
│ Paid           ৳975                                      │
│                                                          │
│ [ View ticket ]   [ Go to my bookings ]                  │
│                                                          │
│ A confirmation has been recorded in your account.        │
│ Email delivery is not enabled in this simulation.        │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Single column, centred.
**States.** If the webhook has not arrived yet, show "Payment is being confirmed"
and poll politely, never a false success.
**A11y.** Success is announced; the PNR is selectable text.
**API.** `GET /bookings/{id}`.

---

## 11. `P-11` — Digital ticket

```text
┌──────────────────────────────────────────────────────────┐
│ ← Back                                    [Print]        │
├──────────────────────────────────────────────────────────┤
│  RailConnect · SIMULATED TICKET                          │
│  ─────────────────────────────────────                   │
│  PNR        7K2M9QP                                      │
│  Passenger  Ayesha Rahman                                │
│  Journey    Dhaka → Chattogram                           │
│  Date       20 Dec 2026 · 06:30                          │
│  Coach/Seat KA / 12A · Snigdha                           │
│  Fare       ৳650                                         │
│  ─────────────────────────────────────                   │
│  ┌──────────┐                                            │
│  │ ▣ QR     │  Token: 7K2M…                            │
│  │          │  Scan at boarding (simulated)              │
│  └──────────┘                                            │
│  ⚠ Not a valid ticket for travel. Educational use only.  │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Print stylesheet hides navigation and expands the card.
**States.** `409` if the booking is not confirmed; `VOID` overlay if cancelled.
**A11y.** The QR has a text fallback with the PNR and token.
**API.** `GET /bookings/{id}/ticket`.

---

## 12. `P-12` — Passenger dashboard

```text
┌──────────────────────────────────────────────────────────┐
│ Welcome back, Ayesha          [Search journeys]          │
├──────────────────────────────────────────────────────────┤
│ ┌─ Upcoming ──────────────┐ ┌─ Recent ────────────────┐ │
│ │ 20 Dec · Dhaka → CTG    │ │ 02 Dec · Sylhet → Dhaka │ │
│ │ PNR 7K2M9QP  ◉ Confirmed│ │ PNR 4P8X2LM ◉ Completed │ │
│ │ [View ticket]           │ │ [View booking]          │ │
│ └─────────────────────────┘ └─────────────────────────┘ │
├──────────────────────────────────────────────────────────┤
│ Pending payment (1)                                      │
│ 18 Dec · Dhaka → Sylhet  PNR 9Q1Z…  ◉ Expires in 04:12   │
│ [Complete payment]  [Cancel]                             │
├──────────────────────────────────────────────────────────┤
│ Notifications (2 unread)                                 │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Cards stack; bottom tabs on mobile.
**States.** Empty: "No journeys yet" with a search link.
**A11y.** Countdowns are announced once per minute, not every second.
**API.** `GET /bookings?status=`, `GET /users/me/notifications`.

---

## 13. `P-13` — Booking history

```text
┌──────────────────────────────────────────────────────────┐
│ My bookings                                              │
│ Status: (All ▾)   From (date)  To (date)                 │
├──────────────────────────────────────────────────────────┤
│ PNR      Journey              Date      Status    Action │
│ 7K2M9QP  Dhaka → CTG          20 Dec    Confirmed [View] │
│ 4P8X2LM  Sylhet → Dhaka       02 Dec    Completed [View] │
│ 9Q1Z4RT  Dhaka → Sylhet       18 Dec    Expired   [View] │
│                                                          │
│                        [Load more]                       │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Table becomes stacked cards below `md`.
**States.** Empty state; `429` notice.
**A11y.** Sortable headers use `aria-sort`.
**API.** `GET /bookings`.

---

## 14. `P-14` — Booking detail

```text
┌──────────────────────────────────────────────────────────┐
│ ← Bookings                                               │
│ PNR 7K2M9QP                            ◉ Confirmed       │
├──────────────────────────────────────────────────────────┤
│ Journey    Dhaka → Chattogram · 20 Dec · 06:30           │
│ Train      Subarna Express · Snigdha                     │
│ Seats      12A Ayesha Rahman · 12B Rahim Rahman          │
│ Total      ৳975                                          │
├──────────────────────────────────────────────────────────┤
│ Payments                                                 │
│ 06 Dec 14:20  ৳975  ◉ Succeeded                          │
├──────────────────────────────────────────────────────────┤
│ [View ticket]   [Cancel booking]                         │
│                                                          │
│ Cancelling now would refund 100% (৳975).                 │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Single column.
**States.** Cancel disabled with a reason after the cutoff. Confirmation dialog
shows the refund tier before committing.
**A11y.** Disabled actions explain why in text.
**API.** `GET /bookings/{id}`, `POST /bookings/{id}/cancel`.

---

## 15. `P-15` — Passenger profile

```text
┌──────────────────────────────────────────────────────────┐
│ My profile                                               │
├──────────────────────────────────────────────────────────┤
│ Full name  ( Ayesha Rahman            )                  │
│ Email      ayesha@example.test  (read-only)              │
│ Phone      ( +8801700000000           )                  │
│ Role       Passenger (read-only)                         │
│                                                          │
│ [Save changes]                                           │
├──────────────────────────────────────────────────────────┤
│ Password                                                 │
│ [Change password]  (deferred until email is available)   │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Single column.
**States.** `409` on email conflict; success toast.
**A11y.** Read-only fields are text, not disabled inputs, so screen readers do not
announce them as editable.
**API.** `GET/PATCH /users/me`.

---

## 16. `P-16` — Operator dashboard

```text
┌──────────┬───────────────────────────────────────────────┐
│ Overview │ Operator dashboard                            │
│ Stations ├───────────────────────────────────────────────┤
│ Trains   │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │
│ Routes   │ │Trips   │ │Seats   │ │Holds   │ │Tickets │  │
│ Trips    │ │today 12│ │sold 840│ │active 6│ │verified│  │
│ Verify   │ └────────┘ └────────┘ └────────┘ └────────┘  │
│          ├───────────────────────────────────────────────┤
│          │ Today's trips                                 │
│          │ 06:30 Subarna    ◉ Published   142/180        │
│          │ 14:00 Chattala   ◉ Published    98/160        │
│          │ [Manage trips]                                │
└──────────┴───────────────────────────────────────────────┘
```

**Responsive.** Sidebar collapses to a drawer below `md`.
**States.** Empty day: "No trips scheduled today" with a schedule action.
**A11y.** Stat cards are a definition list, not a table of divs.
**API.** `GET /admin/dashboard`.

---

## 17. `P-17` — Train management

```text
┌──────────────────────────────────────────────────────────┐
│ Trains                              [+ New train]        │
├──────────────────────────────────────────────────────────┤
│ Number  Name              Coaches  Status    Actions     │
│ 701     Subarna Express   6        Active    [Edit]      │
│ 702     Chattala Express  6        Active    [Edit]      │
│ 703     Jayantika         5        Inactive  [Edit]      │
├──────────────────────────────────────────────────────────┤
│ Edit train 701                                           │
│ Name ( Subarna Express )   Active [✓]                    │
│ Coaches: KA · KB · KC · KD · KE · KF                     │
│ [+ Add coach]                                            │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Table to cards; the edit panel becomes a sheet.
**States.** `409` on duplicate train number; `409` when deactivating a train with
future trips.
**A11y.** Inline edit form is labelled and focus moves to the first field.
**API.** `GET /trips`, `POST/PATCH /admin/trains`, `POST /admin/trains/{id}/coaches`.

---

## 18. `P-18` — Station management

```text
┌──────────────────────────────────────────────────────────┐
│ Stations                            [+ New station]      │
├──────────────────────────────────────────────────────────┤
│ Code  Name            Active   Used by   Actions         │
│ DHKA  Dhaka           ✓        4 routes  [Edit]          │
│ CTG   Chattogram      ✓        3 routes  [Edit]          │
│ SYLT  Sylhet          ✓        1 route   [Edit]          │
├──────────────────────────────────────────────────────────┤
│ Deactivating a station hides it from new searches.       │
│ Existing trips keep their stops.                         │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Table to cards.
**States.** `409` on duplicate code; deactivate confirmation.
**A11y.** The "Used by" count links to the referencing routes.
**API.** `GET /stations`, `POST/PATCH /admin/stations`.

---

## 19. `P-19` — Route management

```text
┌──────────────────────────────────────────────────────────┐
│ Route: Dhaka → Chattogram        Version 3   [New version]│
├──────────────────────────────────────────────────────────┤
│ #  Station       Arrive   Depart   Day offset            │
│ 1  Dhaka         —        06:30    0                     │
│ 2  Cumilla       08:05     08:10    0                    │
│ 3  Feni          10:20     10:25    0                    │
│ 4  Chattogram    12:10     —        0                    │
├──────────────────────────────────────────────────────────┤
│ [+ Add stop]   [Reorder]   [Remove]                      │
│                                                          │
│ ⚠ This route is used by 2 published trips. Saving will   │
│   create version 4 and leave existing trips unchanged.   │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Table scrolls horizontally; reorder is keyboard-accessible.
**States.** `422` for duplicate station, invalid sequence, or non-monotonic times.
**A11y.** Reorder controls are buttons with labels, not drag-only.
**API.** `POST/PATCH /admin/routes`.

---

## 20. `P-20` — Trip scheduling

```text
┌──────────────────────────────────────────────────────────┐
│ Schedule a trip                                          │
├──────────────────────────────────────────────────────────┤
│ Train  (Subarna Express ▾)   Route (Dhaka → CTG ▾)       │
│ Date   ( 20 Dec 2026 )       Departure ( 06:30 )         │
│                                                          │
│ Configuration check                                      │
│ ✓ 6 coaches    ✓ 180 seats    ✓ fares for 3 classes      │
│                                                          │
│ [Save draft]   [Publish trip]                            │
├──────────────────────────────────────────────────────────┤
│ Upcoming trips                                           │
│ 20 Dec 06:30  ◉ Published  [Manifest] [Cancel]           │
│ 21 Dec 06:30  ◉ Draft      [Publish]                     │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Form stacks; the configuration checklist is a list.
**States.** `409` duplicate train+date; `422` incomplete configuration. Publishing
is atomic, so a failure leaves the trip in draft.
**A11y.** The publish action warns that inventory will be generated.
**API.** `POST /admin/trips`, `POST /admin/trips/{id}/publish`.

---

## 21. `P-21` — Administrator dashboard

```text
┌──────────┬───────────────────────────────────────────────┐
│ Overview │ Administrator dashboard                       │
│ Users    ├───────────────────────────────────────────────┤
│ Bookings │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐  │
│ Payments │ │Users   │ │Bookings│ │Revenue │ │Refunds │  │
│ Config   │ │ 1,204  │ │ 3,880  │ │৳412k   │ │ 12 open│  │
│ Audit    │ └────────┘ └────────┘ └────────┘ └────────┘  │
│          ├───────────────────────────────────────────────┤
│          │ Needs attention                               │
│          │ • 3 payments in PAYMENT_REVIEW  [Review]      │
│          │ • 2 failed refunds              [Review]      │
│          │ • 1 trip cancelled with bookings [Review]     │
│          ├───────────────────────────────────────────────┤
│          │ Recent privileged actions                     │
│          │ 14:02 role.changed by admin@…  [View audit]   │
└──────────┴───────────────────────────────────────────────┘
```

**Responsive.** Sidebar drawer below `md`.
**States.** No attention items: "Nothing needs attention."
**A11y.** Alerts are links to filtered views, not dead text.
**API.** `GET /admin/dashboard`, `GET /admin/analytics/summary`.

---

## 22. `P-22` — User management

```text
┌──────────────────────────────────────────────────────────┐
│ Users                    Search (            )           │
│ Role: (All ▾)   Status: (All ▾)                          │
├──────────────────────────────────────────────────────────┤
│ Name           Email              Role      Status       │
│ Ayesha Rahman  ayesha@…           Passenger Active       │
│ Karim Ali      karim@…            Operator  Active       │
│ Nusrat Jahan   nusrat@…           Admin     Active       │
│                                                          │
│ Selected: Karim Ali                                      │
│ Role (Railway Operator ▾)   [Apply role change]          │
│ Reason (                                      ) required │
│                                                          │
│ ⚠ You cannot demote or disable the last administrator.   │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Table to cards; the action panel becomes a sheet.
**States.** `409` last-admin guard with an explanation.
**A11y.** The reason field is required and explained before submission.
**API.** `GET /admin/users`, `PATCH /admin/users/{id}/role`,
`PATCH /admin/users/{id}/status`.

---

## 23. `P-23` — Payment and refund management

```text
┌──────────────────────────────────────────────────────────┐
│ Payments and refunds                                     │
│ Status: (All ▾)   From (date)   To (date)                │
├──────────────────────────────────────────────────────────┤
│ PNR      Amount   Payment      Refund      Action        │
│ 7K2M9QP  ৳975     Succeeded    —           [Refund]      │
│ 4P8X2LM  ৳650     Succeeded    Refunded    [View]        │
│ 9Q1Z4RT  ৳380     Failed       —           [View]        │
├──────────────────────────────────────────────────────────┤
│ Refund 7K2M9QP                                           │
│ Captured ৳975   Tier 100%   Amount ( 975 )               │
│ Reason ( passenger request                    ) required │
│ [Confirm refund]                                         │
│                                                          │
│ ⚠ Sandbox refund. No real money moves.                   │
└──────────────────────────────────────────────────────────┘
```

**Responsive.** Table to cards.
**States.** `422` when a successful refund already exists; `409` when the payment
is not captured.
**A11y.** The refund amount is pre-filled but editable, with a max of the captured
amount.
**API.** `GET /admin/refunds`, `POST /admin/payments/{id}/refund`.

---

## 24. Cross-page requirements

| Requirement | Applies to |
| --- | --- |
| Disclaimer visible | Every public page (`NFR-LEGAL-001`) |
| Skip link | Every page |
| Visible focus | Every interactive element |
| No colour-only status | Every badge and alert |
| Loading, empty, error, success | Every data page |
| 44 px touch targets | Every action on mobile |
| `prefers-reduced-motion` | Every transition |
| No passenger data on operator dashboards | `P-16`, `P-21` |
| Ownership enforced by the API, not the route guard | All passenger pages |
