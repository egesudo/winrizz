# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** WinRizz
**Generated:** 2026-12-16 19:38:19
**Category:** Dating App
**Token files:** `tokens.json` (W3C Design Tokens Community Group JSON).
Token files are master-level only; `--page` overrides do not emit tokens.

---

## Global Rules

### Color Palette

Dark "Siyah & Bordo" palette, chosen by the user (P3-16). It replaces the earlier rose-on-white palette; the code source is `apps/mobile/src/theme/index.ts`. Older component snippets below that still show light hex values follow these roles.

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary (fills: buttons, progress, selected border) | `#9F1239` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Primary Text (rose text on dark) | `#F0567A` | `--color-primary-text` |
| Primary Pressed | `#881337` | `--color-primary-pressed` |
| Secondary (purple chips) | `#6D28D9` | `--color-secondary` |
| On Secondary | `#FFFFFF` | `--color-on-secondary` |
| Accent ("Önerilen" badge) | `#A78BFA` | `--color-accent` |
| On Accent | `#0A0A0C` | `--color-on-accent` |
| Background | `#0A0A0C` | `--color-background` |
| Foreground | `#F5F0F2` | `--color-foreground` |
| Card | `#16131A` | `--color-card` |
| Muted | `#221C24` | `--color-muted` |
| Muted Foreground | `#B8ADB4` | `--color-muted-foreground` |
| Border | `#2E2530` | `--color-border` |
| Destructive / Negative | `#F43F5E` | `--color-destructive` |
| Positive | `#22C55E` | `--color-positive` |
| Ambiguous | `#F59E0B` | `--color-ambiguous` |
| Halo (disc behind characters) | `#FBE4EA` | `--color-halo` |

**Color Notes:** Near-black with bordo fills and a little purple. Never put bordo `#9F1239` as text on dark; use Primary Text. Characters keep a light halo so their dark outlines stay visible. Checked contrast: white on bordo 8:1, rose text on cards 5.5:1, placeholder 4.8:1.

### Typography

- **Heading Font:** Baloo 2 (replaces Fredoka: Fredoka renders Turkish ş/Ş incorrectly)
- **Body Font:** Nunito
- **Mood:** playful, friendly, fun, creative, warm, approachable
- **Google Fonts:** [Baloo 2 + Nunito](https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@300;400;500;600;700&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@300;400;500;600;700&display=swap');
```

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #EA580C;
  color: #000000;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #881337;
  border: 2px solid #E11D48;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #FFF1F2;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #E11D48;
  outline: none;
  box-shadow: 0 0 0 3px #E11D4820;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Vibrant & Block-based

**Keywords:** Bold, energetic, playful, block layout, geometric shapes, high color contrast, duotone, modern, energetic

**Best For:** Startups, creative agencies, gaming, social media, youth-focused, entertainment, consumer

**Key Effects:** Large sections (48px+ gaps), animated patterns, bold hover (color shift), scroll-snap, large type (32px+), 200-300ms

### Page Pattern

**Pattern Name:** Hero + Testimonials + CTA

- **Conversion Strategy:** Social proof before CTA. Use a concise set of verified testimonials with photo, name, and role. CTA after social proof. Provide previous/next and pause controls; stop rotation on focus, hover, and reduced motion; announce slide position. Previous/next buttons and keyboard controls must expose every slide without dragging.
- **CTA Placement:** Hero (sticky) + Post-testimonials
- **Section Order:** Hero > Problem statement > Solution overview > Testimonials carousel > CTA

---

## Anti-Patterns (Do NOT Use)

- ❌ Generic profiles
- ❌ No safety

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
