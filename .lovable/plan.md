

# Plan: Complete Remaining Audit Fixes

## 3 targeted fixes to close all remaining audit findings:

### 1. Countdown Banner CTA — Protected Route Fix (P1)
**File:** `src/pages/LandingPage.tsx` line 73
- Change `navigate('/ecos')` to `navigate('/sdd')` so unauthenticated visitors land on the public SDD index instead of being silently redirected to `/auth`

### 2. FAQ "SM-2" Jargon Removal (P1)
**File:** `src/pages/LandingPage.tsx` line 125
- Replace `"C'est un algorithme (SM-2) qui planifie..."` with `"C'est un algorithme scientifique qui planifie..."`

### 3. Notifications Card — Hide for Non-Admins (P2)
**File:** `src/pages/SettingsPage.tsx` lines 368-438
- The entire "Notifications" card (retention alerts toggle + admin stats) is visible to all users. The retention toggle is meaningless for regular users.
- Wrap lines 368-438 in `{isAdmin && (...)}` to hide the entire card from non-admin users.

All 3 fixes are independent single-line or small block edits. No database changes needed.

