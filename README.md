# Creators.app — Login & Bookings Flow (PurpleMerit Assignment)

Production-structured Next.js (App Router), React, TypeScript, and Tailwind CSS implementation of the **Creator Registration & Login** and **1:1 Call Bookings Management** flows from the assignment Figma design.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling & Design System:** Tailwind CSS v4 + CSS custom properties mapped 1:1 from Figma tokens (`Geist`, `Inter`, `Manrope`, `Figtree`, `DM Sans`, `Urbanist`)
- **API & Persistence:** Next.js Route Handlers (`src/app/api/**`) with HTTP-only session cookies and typed client service layer (`src/services/api.ts`)
- **Testing & CI:** Vitest + Testing Library + GitHub Actions CI + multi-stage `Dockerfile`

---

## Implemented Flows & Figma Coverage

### 1. Creator Registration & Login (`/`, `/auth`, `/onboarding/profile`, `/onboarding/website`)
- **Landing Entry (`/`):** Lo-Fi landing page with navigation into Sign In / Join as a Creator.
- **Auth Entry (`3a`):** Frosted backdrop + centered auth card with **Email / Mobile Number** toggle, inline validation errors, and Google/Apple social sign-in.
- **Account-Existence Branching (per Figma Dev Notes):**
  - **Existing account** → skips Profile Completion (`3f`) and Website Builder (`3g`) and routes straight to `/bookings`.
  - **New account** → walks through Password Creation (`3c`) or OTP Verification (`3e`) → Profile Completion (`3f`) → Website Preview & Customizer (`3g`) → `/bookings` (`C0` first-time intro).
- **Email Login (`3b`) & Recovery (`3b-recovery-1`, `3b-recovery-2`):** Show/hide password toggle, incorrect password error, forgot password request, and inbox resend state.
- **Email Signup (`3c`):** Weak password validation and strength guidance.
- **OTP Verification (`3e`):** 6-digit input with keyboard/paste support, resend timer, and incorrect-code error state.
- **Profile Completion (`3f`):** First/last name, username validation (`creators.app/<handle>`), reserved/taken username error, file type & size checks, and interactive **Crop Photo** modal.
- **Website Preview & Customizer (`3g`):** Live desktop browser preview (`creators.app/<handle>`) updating in real time across 4 color themes (`Purple`, `Charcoal`, `Orange`, `Red`) and 4 Google Fonts (`Geist`, `Figtree`, `DM Sans`, `Urbanist`).

### 2. Bookings Management (`/bookings`)
- **Persistent App Shell:** `266px` sidebar (`YOUR WEBSITE` pill, `OVERVIEW` / `MAIN` / `MORE` nav, `Brands & Work` badge, Account menu with Sign out), responsive mobile drawer, and bottom-right floating booking link bar.
- **First-Time Onboarding (`C0 alt`):** Hero card with request preview + 3-step setup checklist.
- **Calls Hub (`C1`, `C48`, `C50`):** Top KPI cards, `Brands` / `Fans` audience toggle, `Past calls` view, `Needs your response` request cards (slot conflict warning, expiry badge), `Upcoming` list with `⋯` More menu (`C49` Cancel call + `10m window` / `Live` previews), `Next call` card, AI banner, and booking link card.
- **View Details Side Panel (`C23`):** `500px` slide-over drawer with payment escrow/refund notice, fan message, and sticky `Decline` / `Accept`.
- **Decline Flow (`C36` & `C32`):** Reason chips, optional note (`0 / 300` counter), send-booking-link checkbox, automatic refund notice, and bottom confirmation toast with working `Undo`.
- **Global Call Notifications (`C51` & `C51b`):** Floating top-right `STARTS IN 10 MIN` and `LIVE NOW` alerts + interactive call lobby modal.
- **Manage Availability (`C5`, `C25`–`C27`, `C40`–`C41`):**
  - Weekly hours Mon–Sun with inline `+ Add hours` editor (`"In use"` disabled slot detection)
  - `Copy` hours popover (`"Same hours"` / `"Turns it on"` hints)
  - `Add time off` calendar range modal with live **Affected calls** warning
  - Booking rules (`Break`, `Notice`, `Book up to`, `Reset to recommended`) & Barter collaborations card
  - Unsaved changes guard modal (`C41`) when navigating away or switching to `Pricing` with dirty edits

---

## Testing the Demo Flows

1. **Existing Creator (straight to `/bookings`):**
   - Email: `karinadang.design@gmail.com` · Password: `Password123!`
   - Or Phone: `+91 98765 43210` · OTP: `123456`
2. **New Creator (full onboarding `3a → 3c/3e → 3f → 3g → C0`):**
   - Enter any unused email (e.g. `maya@example.com`) or phone number (`123456` for OTP).
   - Try username `taken` on `3f` to preview the **Username Taken** error state.

---

## Project Structure

```text
src/
├── app/
│   ├── api/                 # Next.js API Route Handlers (auth, profile, website, bookings)
│   ├── auth/                # Login & signup flow
│   ├── bookings/            # Protected creator bookings dashboard
│   ├── onboarding/
│   │   ├── profile/         # 3f Profile completion + avatar crop
│   │   └── website/         # 3g Live website preview + customizer
│   └── page.tsx             # Lo-Fi landing page
├── components/ui/           # Reusable accessible UI primitives
├── features/
│   ├── auth/components/     # Auth screens & modals
│   ├── onboarding/          # Website preview & customizer
│   └── bookings/components/ # Dashboard shell, calls hub, drawer, decline, availability
├── lib/                     # Store, session helper, validators, tokens/assets
├── services/                # Typed client API wrapper
└── types/                   # Shared TypeScript domain interfaces
```

---

## Local Setup & Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm test           # vitest run
npm run build      # production build
```

### Deployment (Vercel or Docker)
- **Vercel:** Connect `Abhishek-Abhiii/purplemerit-booking` in Vercel and deploy with default Next.js settings (no external database env vars required).
- **Docker:**
  ```bash
  docker build -t purplemerit-booking .
  docker run -p 3000:3000 purplemerit-booking
  ```
