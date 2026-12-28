---
name: gsc-uiux-foundation
description: Reusable UI/UX foundation standards, design tokens, accessibility, motion, loading, and coding rules for the GSC 2026 (Gadjah Mada Swimming Championship) Next.js application.
---

# GSC 2026 — UI/UX Foundation Skill

Use this skill whenever building, refining, or reviewing UI components, layouts, loading states, notifications, dialogs, or motion in the GSC 2026 application.

## 1. Project Architecture

- **Framework:** Next.js 16.2.6 (App Router) with React 19.2.4, TypeScript 5.9, Tailwind CSS v4.
- **Directory Layout:** All routes live in `app/` (no `src/` directory). Shared UI lives in `components/`, utilities in `lib/`.
- **Application Roles & Route Groups:**
  - Public & Auth: `app/page.tsx`, `app/login/`, `app/register/`, `app/reset-password/`
  - Manager: `app/(manager)/` (`dashboard`, `data-peserta`, `daftar-lomba`, `ringkasan-pembayaran`, `buku-acara`, `hasil-acara`)
  - Admin: `app/admin/` (`dashboard`, `nomor-lomba`, `verif-docs`, `verif-estafet`, `verif-payment`, `buku-acara`, `hasil-acara`, `kelola-wasit`, `pengaturan`)
  - Wasit (Referee): `app/wasit/` (`input-data`, `lihat-data`)
  - Superadmin: `app/superadmin/` (`kelola-admin`, `waktu-pertandingan`)
- **UI Primitives & Libraries:**
  - `motion` (`motion/react`) for React animations, transitions, and gestures.
  - `sonner` via `lib/toast.ts` for global notifications.
  - `@base-ui/react` for accessible dialogs, popovers, tooltips, menus, selects, and comboboxes.
  - `@iconify/react` for all icons (do not add extra icon libraries).

## 2. Design System & Color Tokens

- **Light-Only Theme:** GSC 2026 is strictly light-only (`color-scheme: light` in `:root`). Do not add dark mode toggles or dark-theme classes.
- **Authoritative Brand Tokens (`app/globals.css`):**
  - Primary Teal: `--color-blue-gsc` (`#198182`)
  - Deep Teal / Hover: `--color-hijau-botol` (`#117576`)
  - Dark Teal / Emphasis: `--color-hijau-tua` (`#124747`)
  - Soft Mint Surface: `--color-hijau-muda` (`#E8F7EF`)
  - Page Background: `--color-abu` (`#F4F9F9`)
  - Ice Highlight: `--color-biru-langit` (`#DFFFFF`)
  - Warning / Notification: `--color-notification` (`#FFC100`)
  - Destructive / Error: `--color-merah` (`#C20003`)
  - Neutral / Input: `--color-no-highlight` (`#938D8D`), `--color-input` (`#296868`), `--color-input-gray` (`#6C6C6C`), `--color-seed` (`#D6E4DC`)
  - Skeleton Surface: `--color-skeleton-base` (`#E4EFEF`), `--color-skeleton-highlight` (`#F0F7F7`)
- Always reference these centralized CSS tokens or Tailwind theme utilities (`bg-blue-gsc`, `text-hijau-tua`, `bg-abu`, etc.) in newly created components.

## 3. Typography Rules

- **Primary Font:** `Instrument Sans` loaded once in `app/layout.tsx` using the single CSS variable `--font-instrument`.
- Never introduce a second competing sans-serif font family.
- Use `tabular-nums` (`font-mono tabular-nums` or `tabular-nums`) for all race times, seed times, rankings, countdowns, invoice amounts, and table counts so numbers never jitter when updated.

## 4. 8px Spacing System

- Base layout and component spacing on 8px increments (`8px` = `2`, `16px` = `4`, `24px` = `6`, `32px` = `8`), using `4px` (`1`) only for tight micro-alignment (icon gaps, badge padding).
- Standard card padding: `p-4` on mobile, `p-6` on desktop (`md:p-6`).
- Standard section vertical rhythm: `gap-4` or `gap-6`.

## 5. Component Consistency

- Place foundational UI primitives in `components/ui/` (e.g. `components/ui/loading/`).
- Place global providers in `components/providers/AppProviders.tsx`.
- Keep domain-specific components inside their feature folders (`components/admin/`, `components/daftar-lomba/`, `components/wasit/`, etc.) and compose them from `components/ui/` primitives.
- Standard border radius: `rounded-xl` for controls/inputs/buttons, `rounded-2xl` for cards and modals, `rounded-full` for pills and status badges.

## 6. Motion Guidelines & Reduced Motion

- Animate only GPU-composited properties (`transform`, `opacity`) unless using `motion` layout projections intentionally.
- Keep UI feedback crisp and purposeful (150–250ms ease-out or damped springs). Avoid decorative animations that slow down operational workflows (especially Wasit input and Admin verification).
- **Reduced Motion:**
  - `AppProviders` wraps the app with `<MotionConfig reducedMotion="user">`.
  - `app/globals.css` enforces `@media (prefers-reduced-motion: reduce)` defaults for CSS animations and transitions.
  - Every custom animation or skeleton must degrade cleanly when reduced motion is enabled.

## 7. Loading & CLS Prevention

- Use the shared loading components in `components/ui/loading/`:
  - `Skeleton` — base block/line/circle placeholder.
  - `CardSkeleton` — dashboard stat cards, relay team cards, and summary panels.
  - `TableSkeleton` — tabular data views (peserta, buku acara, hasil acara, verifikasi).
  - `ProgressIndicator` — inline/top progress bar or determinate/indeterminate status bar.
- Match skeleton heights, paddings, and column counts to the rendered content so layout shift (CLS) stays near zero when data resolves.
- Avoid replacing entire containers with a 1-line `"Memuat..."` string when the real content has a known height.

## 8. Notification Standards

- Always use the centralized toast API in `lib/toast.ts` (backed by Sonner) for new and refactored feedback:
  - `notify.success()`, `notify.error()`, `notify.warning()`, `notify.info()`, `notify.loading()`, `notify.promise()`.
- **Never** show a success toast before the server confirms the mutation.
- Do not add new `window.alert()` or `window.confirm()` calls. Replace legacy browser dialogs incrementally in dedicated phases.

## 9. Optimistic UI Principles

- Use optimistic updates only when rollback is clean and deterministic (e.g. toggling a quick filter, saving a draft field, or referee time entry with explicit pending indicator).
- Always capture previous state before mutating locally, revert immediately on failure, and surface the actual server error via `notify.error()`.
- Never optimistically mark irreversible operations (finalization, payment approval, team lock) as completed before server confirmation.

## 10. Overlay, Dialog & Mobile Interaction Standards

- Build new dialogs, confirmation modals, popovers, tooltips, and comboboxes on `@base-ui/react` for built-in focus management, Escape-key handling, and ARIA attributes.
- Render full-viewport overlays via portal so sidebar/container stacking contexts never clip them.
- **Mobile-first:**
  - Minimum interactive touch target: `44px x 44px` (`min-h-11 min-w-11`) on primary controls, especially in Wasit and Manager flows.
  - Ensure tables wrap in horizontal scroll containers (`overflow-x-auto`) or switch to stacked cards on narrow screens.
  - Prefer bottom-sheet layouts on mobile for dense detail modals and confirmation flows.

## 11. Accessibility & Performance Requirements

- Use semantic HTML (`<main>`, `<nav>`, `<header>`, `<button type="button">`, `<label htmlFor>`).
- Maintain WCAG AA text contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text and UI controls).
- Never remove focus rings without replacing them with a visible `:focus-visible` indicator (`focus-visible:outline-2 focus-visible:outline-blue-gsc`).
- Prefer Server Components by default; add `'use client'` only at interactive leaf components or `AppProviders`.

## 12. Coding Conventions & Regression Prevention

- Strict TypeScript: avoid `any`; define explicit prop and payload interfaces.
- Keep UI modernization changes isolated from Prisma schemas, authentication/JWT logic, API contracts, and ranking/medal calculations.
- Before completing any UI/UX task, verify:
  1. `npx tsc --noEmit` (0 errors)
  2. `npm run lint` (0 new errors/warnings in touched files)
  3. `npm run build` (clean production build)
