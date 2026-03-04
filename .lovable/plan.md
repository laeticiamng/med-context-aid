

# OG Image & Meta Tags Audit Results

## Findings

### Critical: URL mismatch in meta tags
The `index.html` references `https://medcontext.lovable.app/` throughout (canonical, og:url, og:image, twitter:image, JSON-LD), but the actual published URL is `https://med-context-ear.lovable.app/`. This means:
- Social media previews may fail to load the OG image
- Google sees a canonical URL that doesn't match the actual domain
- JSON-LD structured data references the wrong domain

### OG image file
The `public/og-image.png` file exists and was generated previously. The blank screenshot is a limitation of the fetch tool (can't render raw PNG). The image itself should be fine if accessed directly.

## Plan

### 1. Fix all URL references in `index.html`
Replace every occurrence of `https://medcontext.lovable.app/` with `https://med-context-ear.lovable.app/`:
- `<link rel="canonical">`
- `<meta property="og:url">`
- `<meta property="og:image">`
- `<meta name="twitter:image">`
- All JSON-LD `url` and `item` fields in the structured data

### 2. Verify after fix
Re-fetch the published page to confirm meta tags serve the correct URLs.

## Technical details
All changes are in a single file: `index.html`. Approximately 10 URL replacements using find-and-replace.

