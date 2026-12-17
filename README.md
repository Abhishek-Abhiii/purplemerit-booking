# Creators.app — Login & Bookings Flow (PurpleMerit Assignment)

A production-structured **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS** implementation of the **Creator Registration / Login** and **1:1 Call Bookings Management** flows designed in Figma.

Built with a reusable primitive component library, centralized Figma design tokens, typed API service layer, Next.js Route Handlers with HTTP-only session cookies, unit/component tests, Docker support, and GitHub Actions CI.

**Live Demo:** https://purplemerit-booking.vercel.app  
**GitHub Repository:** https://github.com/Abhishek-Abhiii/purplemerit-booking

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js `^16.5.2` (App Router & Route Handlers) |
| **UI Library** | React `^19.3.1`, React DOM `^19.3.1` |
| **Language** | TypeScript `^5.7.3` (`tsc --noEmit`) |
| **Styling & Typography** | Tailwind CSS `^4.3.5` (`@tailwindcss/postcss`), Figma CSS custom properties (`src/styles/tokens.css`), `next/font/google` (`Geist`, `Inter`, `Manrope`, `Figtree`, `DM Sans`, `Urbanist`) |
| **API & Session** | Next.js Route Handlers (`src/app/api/**`), HTTP-only cookie (`creators_session`), typed client wrapper (`src/services/api.ts`), server-side in-memory store (`src/lib/store.ts`) |
| **Testing & Linting** | Vitest `^5.1.2`, React Testing Library `^16.3.3`, `@testing-library/jest-dom`, `jsdom`, ESLint `^9.18.0` (`eslint-config-next`) |
| **DevOps & Deployment** | Multi-stage `Dockerfile` (`node:22-alpine`), GitHub Actions CI (`.github/workflows/ci.yml`), Vercel-ready |

---

## Demo Walkthrough & Test Credentials

Because this is a self-contained assignment build (no external database setup required to run or review), state lives in an in-memory store (`src/lib/store.ts`) seeded with sample creator accounts and booking data.

### 1. Existing Creator (Skips Onboarding → `/bookings`)
- **Email Login:** `karinadang.design@gmail.com` · Password: `Password123!`
  *(Secondary seeded account: `aanya@creators.app` · Password: `Password123!`)*
- **Phone + OTP Login:** `+91 98765 43210` · OTP: `123456`
- **Social Sign-In:** Click **Continue with Google** or **Continue with Apple** on `/auth`

### 2. New Creator (Full Onboarding `3a → 3c/3e → 3f → 3g → C0`)
- Enter any unregistered email (e.g. `maya@example.com`) to trigger password creation (`3c`), or any unregistered phone number with OTP `123456` (`3e`).
- **Profile Completion (`3f`):** Upload a photo to open the **Crop Photo** modal, enter your name, and pick a handle (`creators.app/<handle>`).
  - *Error state preview:* Enter a reserved username such as `taken`, `admin`, `support`, `creators`, or `aanya` to see the inline **Username Taken** validation error.
- **Website Preview & Customizer (`3g`):** Preview your desktop creator page live while switching between 4 color themes (`Purple`, `Charcoal`, `Orange`, `Red`) and 4 fonts (`Geist`, `Figtree`, `DM Sans`, `Urbanist`).
- **Bookings First-Time Setup (`C0`):** Finishes onboarding inside `/bookings` with the setup hero & 3-step checklist before entering the Calls Hub.

---

## Implemented Flows & Figma Coverage

### 1. Registration, Login & Onboarding (`/`, `/auth`, `/onboarding/profile`, `/onboarding/website`)
- **Lo-Fi Landing (`/`):** Entry landing page routing into Creator Sign In / Sign Up.
- **Auth Entry (`3a`):** Frosted glass backdrop + centered card with **Email / Mobile Number** switcher, inline format validation, and Google/Apple social login.
- **Account-Existence Branching:**
  - **Existing user** → authenticates and routes directly to `/bookings` (skipping `3f` and `3g`).
  - **New user** → branches to Password Creation (`3c`) or OTP Verification (`3e`) → Profile Completion (`3f`) → Website Customizer (`3g`) → `/bookings` (`C0`).
- **Email Login (`3b`) & Password Recovery (`3b-recovery-1`, `3b-recovery-2`):** Show/hide password toggle, invalid password feedback, forgot-password flow, and email resend state.
- **Email Signup (`3c`):** Password strength & validation rules.
- **OTP Verification (`3e`):** 6-digit split OTP input with keyboard navigation, clipboard paste support, resend timer, and invalid-code error handling.
- **Profile Completion (`3f`):** Name & handle validation, avatar file type/size validation, and interactive **Crop Photo** modal (`AvatarCropModal`).
- **Website Preview & Customizer (`3g`):** Real-time desktop browser preview reflecting color palette and font selections across API persistence.

### 2. Bookings Management Workspace (`/bookings`)
- **Persistent Dashboard Shell:** `266px` sidebar (`YOUR WEBSITE` pill, `OVERVIEW` / `MAIN` / `MORE` navigation, `Brands & Work` badge, Account menu with Sign out), responsive mobile drawer, and bottom-right floating booking link bar.
- **First-Time Onboarding (`C0 alt`):** Welcome hero card with sample request preview and 3-step checklist.
- **Calls Hub (`C1`, `C48`, `C50`):**
  - Top KPI summary cards and `Brands` / `Fans` audience filter toggle
  - `Upcoming` vs `Past calls` view
  - `Needs your response` request cards with expiry timer and slot-conflict alerts
  - `Upcoming` schedule list with `⋯` More menu (`C49` Cancel call + `10m window` / `Live` state previews), `Next call` card, AI banner, and shareable booking link card
- **Request Details Drawer (`C23`):** `500px` slide-over drawer displaying escrow/refund policy notice, requester message, and sticky `Decline` / `Accept` actions.
- **Decline Request Flow (`C36` & `C32`):** Reason selection chips, optional note with `0 / 300` character counter, send-booking-link checkbox, automatic refund notice, and confirmation toast with working **Undo**.
- **Global Call Notifications (`C51` & `C51b`):** Floating top-right `STARTS IN 10 MIN` and `LIVE NOW` notifications with interactive call lobby modal.
- **Availability Manager (`C5`, `C25`–`C27`, `C40`–`C41`):**
  - Weekly hours (`Monday`–`Sunday`) with day toggles and inline `+ Add hours` editor (`"In use"` slot conflict detection)
  - **Copy hours** popover (`"Same hours"` / `"Turns it on"` indicators)
  - **Add time off** date-range modal with live **Affected calls** warning
  - Booking rules (`Break`, `Notice`, `Book up to`, `Reset to recommended`) and Barter collaborations card
  - **Unsaved changes guard modal (`C41`)** when switching tabs or navigating away with dirty edits

---

## Routes & API Endpoints

### Pages (App Router)
| Route | Description |
| --- | --- |
| `/` | Lo-Fi landing page |
| `/auth` | Auth entry (`3a`), login (`3b`), signup (`3c`), recovery (`3b-recovery`), OTP (`3e`) |
| `/onboarding/profile` | Profile completion & avatar crop (`3f`) |
| `/onboarding/website` | Live website preview & theme customizer (`3g`) |
| `/bookings` | Protected creator bookings dashboard (`C0`, Calls Hub, Availability) |

### API Route Handlers (`src/app/api`)
| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/check-identifier` | `POST` | Checks email/phone format and whether the creator already exists |
| `/api/auth/login` | `POST` | Email + password sign-in; sets `creators_session` cookie |
| `/api/auth/signup` | `POST` | Creates new email/password account and initializes onboarding state |
| `/api/auth/forgot-password` | `POST` | Simulates password reset link delivery |
| `/api/auth/otp` | `POST` | Verifies 6-digit OTP (`123456`) or Google/Apple social shortcut |
| `/api/auth/session` | `GET`, `DELETE` | Reads current authenticated user or clears session cookie on logout |
| `/api/profile` | `POST` | Validates/updates first name, last name, unique handle, and avatar |
| `/api/website` | `PATCH` | Persists theme color/font and marks onboarding complete |
| `/api/bookings` | `GET`, `PATCH` | Fetches or mutates bookings state (accept, decline, undo, cancel, availability, overrides) |

---

## Project Structure

```text
public/
└── assets/                  # Local SVG icons and PNG images exported from Figma
src/
├── app/
│   ├── api/                 # Next.js API Route Handlers (auth, profile, website, bookings)
│   ├── auth/                # Auth flow page
│   ├── bookings/            # Protected bookings workspace page
│   ├── onboarding/
│   │   ├── profile/         # 3f Profile completion + avatar crop
│   │   └── website/         # 3g Live website preview + customizer
│   ├── globals.css          # Tailwind v4 setup + global theme rules
│   ├── layout.tsx           # Root layout & next/font/google variables
│   └── page.tsx             # Landing page
├── components/
│   └── ui/                  # 13 reusable UI primitives (Avatar, Badge, Button, Card, Checkbox,
│                            # Input/PasswordInput, Modal, Popover, Select, SideDrawer, Tabs,
│                            # Textarea, Toast)
├── features/
│   ├── auth/components/     # LandingPageView, AuthShell, AuthFlowClient, AuthEntryStep,
│   │                        # EmailLoginStep, EmailSignupStep, PasswordRecoveryStep,
│   │                        # OtpVerificationStep, EmailChip, ProfileCompletionClient, AvatarCropModal
│   ├── onboarding/components/ # WebsitePreviewClient
│   ├── bookings/components/ # DashboardShell, BookingsWorkspaceClient, BookingsOnboardingHero,
│   │                        # CallsHubView, RequestDetailsDrawer, DeclineRequestModal,
│   │                        # CallNotificationWidget, AvailabilityManagerView,
│   │                        # CopyHoursPopover, AddTimeOffModal, UnsavedChangesModal
│   └── __tests__/           # Component & flow tests
├── lib/
│   ├── __tests__/           # Unit tests for validators & in-memory store
│   ├── assets.ts            # Typed asset path registry
│   ├── cn.ts                # Classname helper
│   ├── session.ts           # HTTP-only cookie session helpers
│   ├── store.ts             # In-memory seed data & state management
│   └── validators.ts        # Email, phone, password, username, and file validators
├── services/
│   └── api.ts               # Typed fetch wrapper (authApi, bookingsApi)
├── styles/
│   └── tokens.css           # Figma color, spacing, radius, and typography tokens
├── test/
│   └── setup.ts             # Vitest + jsdom + jest-dom setup
└── types/
    ├── auth.ts              # CreatorUser & auth response interfaces
    └── booking.ts           # Bookings, requests, availability & override interfaces
```

---

## Architecture & Engineering Notes

- **Reusable UI Layer:** All interactive elements (`Modal`, `SideDrawer`, `Popover`, `Toast`, `Tabs`, `Select`, `Input`, `PasswordInput`, `Button`, etc.) live in `src/components/ui/` with `aria-*` attributes, keyboard `Escape` handling, and consistent token-driven styles.
- **Design Token Parity:** Colors, radii, shadows, and typography rules from Figma are centralized in `src/styles/tokens.css` rather than scattered hardcoded values.
- **Data Persistence Note:** For zero-config local evaluation and deployment, data is stored in `globalThis.__purplemeritStore` inside Node.js memory. In serverless deployments (such as Vercel), cold starts reset in-memory state back to the seeded demo state; replacing `src/lib/store.ts` with Prisma/PostgreSQL or Drizzle is isolated behind `src/app/api/**` and `src/services/api.ts`.

---

## Local Setup & Verification

```bash
# 1. Install dependencies
npm install

# 2. Start development server (http://localhost:3000)
npm run dev

# 3. Verification checks (also enforced in GitHub Actions CI)
npm run typecheck   # TypeScript type checking
npm run lint        # ESLint (next/core-web-vitals + typescript)
npm test            # Vitest + React Testing Library suite
npm run build       # Production Next.js build
```

---

## Deployment

- **Live URL (Vercel Production):** https://purplemerit-booking.vercel.app

### Docker
```bash
docker build -t purplemerit-booking .
docker run -p 3000:3000 purplemerit-booking
```
