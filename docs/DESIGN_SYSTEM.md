# Ad Management Platform - Design System

## Overview

This design system follows modern UI/UX best practices and is based on industry standards including shadcn/ui, Material Design, and the 8-point grid system.

## Design Principles

- **Consistency**: Use defined spacing and typography scales throughout the application
- **Clarity**: Visual hierarchy through purposeful font sizes and weights
- **Efficiency**: 8pt grid system for faster development and consistent spacing
- **Accessibility**: Proper color contrast and readable text sizes

---

## Spacing System (8-Point Grid)

### Rule
All spacing values must be **multiples of 4 or 8** pixels.

### Scale

| Tailwind Class | Pixels | Usage |
|----------------|--------|-------|
| `p-1`, `px-1`, `py-1` | 4px | Tiny padding (buttons, small elements) |
| `p-2`, `px-2`, `py-2` | 8px | Small padding (compact buttons) |
| `p-3`, `px-3`, `py-3` | 12px | Medium padding (standard buttons) |
| `p-4`, `px-4`, `py-4` | 16px | Large padding (cards, sections) |
| `p-6`, `px-6`, `py-6` | 24px | Extra large padding (page sections) |
| `p-8`, `px-8`, `py-8` | 32px | Huge padding (special containers) |

### Gap/Spacing Between Elements

| Tailwind Class | Pixels | Usage |
|----------------|--------|-------|
| `gap-1` | 4px | Tiny gaps (icon + text) |
| `gap-2` | 8px | Small gaps (related items) |
| `gap-3` | 12px | Medium gaps (form fields) |
| `gap-4` | 16px | Large gaps (sections) |
| `gap-6` | 24px | Extra large gaps (major sections) |
| `gap-8` | 32px | Huge gaps (page-level separation) |

### Vertical Spacing

| Tailwind Class | Pixels | Usage |
|----------------|--------|-------|
| `space-y-2` | 8px | Compact list items |
| `space-y-3` | 12px | Related form fields |
| `space-y-4` | 16px | Standard section spacing |
| `space-y-6` | 24px | Large section spacing |
| `space-y-8` | 32px | Page-level separation |

### ❌ Avoid These Values (Not 8pt Grid Compliant)
- `py-0.5` (2px) → Use `py-1` (4px)
- `pt-1.5` (6px) → Use `pt-2` (8px)
- `left-[5px]` → Use `left-[4px]` or `left-[8px]`
- `w-0.5`, `h-0.5` (2px) → Use `w-px`, `h-px` (1px decorative lines) or `w-1`, `h-1` (4px)

---

## Typography System

### Font Family
- **Primary**: Inter (or system-ui fallback)
- **Monospace**: For code and technical content

### Font Size Hierarchy

| Class | Size | Line Height | Weight | Usage |
|-------|------|-------------|--------|-------|
| `text-page-title` | 28px (1.75rem) | 36px (2.25rem) | 700 | Page titles (H1) |
| `text-section-title` | 24px (1.5rem) | 32px (2rem) | 600 | Section titles (H2) |
| `text-lg` | 18px (1.125rem) | 28px (1.75rem) | 400 | Large body text |
| `text-base` | 16px (1rem) | 24px (1.5rem) | 400 | Base body text |
| `text-body` | 14px (0.875rem) | 20px (1.25rem) | 400 | Standard body text |
| `text-body-lg` | 16px (1rem) | 24px (1.5rem) | 400 | Large body text |
| `text-body-small` | 13px (0.8125rem) | 20px (1.25rem) | 400 | Small body text |
| `text-sm` | 14px (0.875rem) | 20px (1.25rem) | 400 | Secondary text |
| `text-meta` | 13px (0.8125rem) | 20px (1.25rem) | 400 | Metadata, timestamps |
| `text-label` | 12px (0.75rem) | 16px (1rem) | 500 | Form labels, captions |
| `text-label-large` | 14px (0.875rem) | 20px (1.25rem) | 500 | Large labels |
| `text-xs` | 12px (0.75rem) | 16px (1rem) | 400 | Tiny text, badges |

### Font Weights
- **Regular (400)**: Body text, normal content
- **Medium (500)**: Labels, emphasis
- **Semibold (600)**: Headings, important text
- **Bold (700)**: Page titles, strong emphasis

### Letter Spacing
- Default for most text
- `tracking-wide` for uppercase labels and buttons

---

## Color System

### Neutral Colors (60%)
Backgrounds, borders, text:
- `background` - Primary background
- `foreground` - Primary text
- `muted` - Secondary backgrounds
- `muted-foreground` - Secondary text
- `border` - Borders and dividers

### Primary Color (30%)
Branding, interactive elements:
- `primary` - Primary button color
- `primary-foreground` - Text on primary
- `ring` - Focus rings

### Accent Colors (10%)
Highlights, warnings:
- `accent` - Accent backgrounds
- `destructive` - Error/danger states

---

## Component Standards

### Buttons
- **Size sm**: `h-7 px-2.5 text-xs` (28px height)
- **Size default**: `h-9 px-4 text-sm` (36px height)
- **Size lg**: `h-11 px-8 text-base` (44px height)
- **Spacing**: `gap-2` (8px) between icon and text

### Cards
- **Padding**: `p-6` (24px) for standard cards
- **Gap**: `space-y-4` (16px) between card sections
- **Radius**: `rounded-lg` for corners

### Form Fields
- **Label**: `text-label` (12px, font-medium)
- **Input**: `h-9 px-3` (36px height, 12px padding)
- **Gap**: `space-y-3` (12px) between fields

### Tables
- **Header**: `text-table-header` (14px, font-medium)
- **Cell**: `text-body` (14px)
- **Padding**: `px-4 py-3` (16px horizontal, 12px vertical)
- **Gap**: `gap-4` (16px) between columns

### Badges
- **Size**: `text-xs px-2.5 py-0.5` (12px font, 10px padding)
- **Radius**: `rounded-md`
- **Gap**: `gap-1` (4px) between badge and icon

### Timeline
- **Line**: `w-px bg-border` (1px width)
- **Dot**: `w-3 h-3` (12px) for main dots, `w-2 h-2` (8px) for minor dots
- **Gap**: `space-y-3` (12px) between items
- **Padding**: `py-1` (4px) for content

---

## Layout Standards

### Page Structure
- **Main container**: `flex-1 space-y-4 p-4 pt-6`
- **Header**: `flex items-center gap-4`
- **Content**: `space-y-4` between major sections

### Grid Layouts
- **2 columns**: `grid gap-6 lg:grid-cols-2`
- **3 columns**: `grid gap-6 lg:grid-cols-3`
- **Main + sidebar**: `grid gap-6 lg:grid-cols-3` with `lg:col-span-2` for main

### Sidebar
- **Width**: `w-[240px]` or `w-[280px]`
- **Padding**: `p-4`
- **Gap**: `space-y-2` between menu items

---

## Responsive Breakpoints

- `sm`: 640px (mobile landscape)
- `md`: 768px (tablet)
- `lg`: 1024px (desktop)
- `xl`: 1280px (large desktop)
- `2xl`: 1400px (extra large desktop)

---

## Icon Sizing

| Class | Size | Usage |
|-------|------|-------|
| `h-3 w-3` | 12px | Tiny icons (badges, compact lists) |
| `h-4 w-4` | 16px | Small icons (buttons, inline) |
| `h-5 w-5` | 20px | Medium icons (form fields) |
| `h-6 w-6` | 24px | Large icons (section headers) |

---

## Border Radius

| Class | Size | Usage |
|-------|------|-------|
| `rounded-sm` | 2px | Small elements (tags, chips) |
| `rounded` | 4px | Default radius (buttons, inputs) |
| `rounded-md` | 6px | Medium radius (cards) |
| `rounded-lg` | 8px | Large radius (containers) |
| `rounded-xl` | 12px | Extra large radius (modals) |

---

## Resources & References

### Design Systems Used as Reference
- [shadcn/ui Typography](https://ui.shadcn.com/docs/components/radix/typography)
- [8-Point Grid System](https://medium.com/design-bootcamp/designing-in-the-8pt-grid-system-f3c1183ea6e8)
- [Design Tokens Format](https://www.designtokens.org/TR/2025.10/format/)

### Best Practices
1. **Always use Tailwind classes** instead of arbitrary values
2. **Follow 8pt grid** for all spacing decisions
3. **Use semantic class names** (e.g., `text-body` instead of `text-sm`)
4. **Maintain visual hierarchy** through typography scale
5. **Test color contrast** for accessibility (WCAG AA minimum)

---

## Implementation Checklist

When adding new components or pages:
- [ ] Spacing uses 8pt grid (4/8px multiples)
- [ ] Typography uses defined scale
- [ ] Colors use semantic tokens
- [ ] Icons use standard sizes
- [ ] Responsive breakpoints defined
- [ ] Comments follow consistent format: `{/* Component/Section - Platform scope (reason) */}`

---

## Changelog

### 2025-01-17
- ✅ Unified spacing system to 8pt grid
- ✅ Standardized timeline components (left-[4px], w-px, py-1)
- ✅ Unified comment format across all components
- ✅ Fixed non-compliant spacing values (py-0.5 → py-1, pt-1.5 → pt-2)
- ✅ Applied consistent design tokens (text-body, text-label, text-meta)
