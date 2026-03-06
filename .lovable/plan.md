

# Plan: Audit fixes to reach production-grade (20/20)

Based on the security scan and code review, here are the remaining issues and the plan to fix them all.

## Current Issues Found

### P0 — Security (3 findings)
1. **`email_leads` publicly readable** — no SELECT policy, emails exposed
2. **`analytics_events` publicly readable** — user tracking data exposed  
3. **Leaked password protection still disabled** — despite previous attempt to enable it
4. **2x RLS "always true" policies** — `analytics_events` INSERT and `email_leads` INSERT use `WITH CHECK (true)` (acceptable for anonymous inserts but flagged)

### P1 — UX/Credibility
5. **Auth page lacks value proposition** — no explanation of why to sign up
6. **Landing hero CTAs redirect to /auth without warning** — "Réviser maintenant" feels deceptive
7. **Jargon unexplained** — TF-IDF, SM-2 in features section
8. **"Plateforme en chiffres" section redundant** — duplicates the stats section above
9. **No back-to-landing link on Auth page**

### P2 — UX Polish
10. **ECOS tabs labels unclear** — "Entraîn." and "Défis" need full labels
11. **Listen page empty state** — no guidance for novice
12. **Disclaimer + Onboarding double modal fatigue**

## Implementation Plan

### 1. Database migration — Fix RLS policies
- Add SELECT policy on `email_leads`: admin-only via `has_role()`
- Add SELECT policy on `analytics_events`: admin-only via `has_role()`
- Enable leaked password protection via auth config tool

### 2. Landing page improvements (`LandingPage.tsx`)
- Remove jargon: replace "TF-IDF" with "analyse sémantique", "SM-2" with "algorithme scientifique"
- Remove redundant "Plateforme en chiffres" section (stats section already exists above)
- Change hero CTA "Réviser maintenant" to "Commencer gratuitement" pointing to `/auth`
- Keep second CTA "Explorer les SDD" pointing to `/sdd` (public, no auth needed)

### 3. Auth page improvements (`AuthPage.tsx`)
- Add value proposition subtitle under card description: "Accédez aux 356 SDD, à l'entraînement ECOS avec scoring IA et à la répétition espacée — 100% gratuit."
- Add "Retour à l'accueil" link

### 4. ECOS page labels (`EcosPage.tsx`)
- Rename "Entraîn." → "S'entraîner"
- Rename "🔥 Défis" → "Progression"

### 5. Listen page empty state (`ListenPage.tsx`)
- Add a brief 3-step explanation when no match is displayed and mic is off

### 6. Merge disclaimer into onboarding (`DisclaimerModal.tsx` + `OnboardingTutorial.tsx`)
- Make the disclaimer the first step of the onboarding tutorial instead of a separate modal, eliminating double-modal fatigue

This plan addresses all remaining security vulnerabilities (P0), credibility issues (P1), and UX polish (P2) identified in the audit.

