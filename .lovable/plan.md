

# Audit Post-Corrections — Remaining Issues & Fix Plan

## Current State Assessment: **17/20 — OUI SOUS CONDITIONS**

The previous rounds of fixes addressed the critical security (RBAC, RLS SELECT policies) and compliance (legal pages) issues. The platform is now close to production-ready. However, the security scan still reveals **3 warnings** that need attention.

---

## Remaining Issues Found

### P0 — Leaked Password Protection Still Disabled
The security scan confirms leaked password protection is **still disabled** despite a previous attempt to enable it. This must be re-applied via the auth configuration tool.

### P1 — Countdown Banner CTA Routes to Protected Page
Line 73 of `LandingPage.tsx`: the countdown banner "Réviser maintenant" navigates to `/ecos` which is a protected route. An unauthenticated visitor clicking this gets silently redirected to `/auth` with no explanation. Should navigate to `/auth` like the hero CTA, or to `/sdd` (public).

### P1 — FAQ Still Contains "SM-2" Jargon
Line 125: `"C'est un algorithme (SM-2) qui planifie..."` — the term SM-2 was removed from features but persists in FAQ answer for "La répétition espacée, c'est quoi?". Should say "algorithme scientifique" consistently.

### P2 — Retention Notifications Card Visible to Non-Admins
In `SettingsPage.tsx` (lines 369-438), the "Notifications > Alertes de rétention faible" toggle is visible to ALL users. Regular users have no retention data and this setting is meaningless to them. The entire Notifications card should be admin-only.

### P2 — RLS "Always True" on INSERT (2 tables)
`analytics_events` and `email_leads` have `WITH CHECK (true)` INSERT policies. These are intentional for anonymous tracking/email capture but represent a spam vector. Adding rate limiting is not possible at DB level, but adding a simple validation (non-empty fields) would reduce abuse risk. **Acceptable for beta launch** — flag for post-launch hardening.

---

## Implementation Plan

### 1. Enable Leaked Password Protection
Use the `cloud--configure_auth` tool to enable leaked password protection.

### 2. Fix Countdown Banner CTA (`LandingPage.tsx` line 73)
Change `navigate('/ecos')` to `navigate('/auth')` so unauthenticated users land on the signup page instead of being silently redirected.

### 3. Remove "SM-2" from FAQ (`LandingPage.tsx` line 125)
Replace `"C'est un algorithme (SM-2) qui planifie..."` with `"C'est un algorithme scientifique qui planifie..."`.

### 4. Hide Notifications Card for Non-Admins (`SettingsPage.tsx`)
Wrap the entire Notifications card (lines 368-438) in an `{isAdmin && (...)}` conditional so only admins see retention alert settings.

These are 4 small, targeted fixes that close all remaining audit findings.

