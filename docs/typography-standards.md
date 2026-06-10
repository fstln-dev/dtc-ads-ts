# Typography Standards

## Font Family
- **Primary**: Inter (Google Fonts)
- **Fallback**: System fonts

## Font Size Standards

### Page Level
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Page Title | `text-page-title` | 36px (2.25rem) | 700 (Bold) | 40px | Main page heading (e.g., "Campaigns") |
| Page Subtitle | `text-page-subtitle` | 18px (1.125rem) | 400 (Regular) | 28px | Page description (e.g., "Manage your campaigns") |

### Section Level
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Section Title | `text-section-title` | 24px (1.5rem) | 600 (Semi-bold) | 32px | Card titles, modal headings |
| Section Subtitle | `text-section-subtitle` | 18px (1.125rem) | 400 (Regular) | 28px | Card descriptions |

### Tables
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Table Header | `text-table-header` | 14px (0.875rem) | 500 (Medium) | 20px | Table column headers |
| Table Header Large | `text-table-header-lg` | 15px (0.9375rem) | 600 (Semi-bold) | 20px | Important table headers |

### Body Text
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Body Default | `text-body` | 14px (0.875rem) | 400 (Regular) | 20px | Default body text, table cells |
| Body Large | `text-body-lg` | 16px (1rem) | 400 (Regular) | 24px | Emphasized body text |
| Body Small | `text-body-small` | 13px (0.8125rem) | 400 (Regular) | 20px | Secondary information |

### Labels
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Label Small | `text-label` | 12px (0.75rem) | 500 (Medium) | 16px | Form labels, small labels |
| Label Large | `text-label-large` | 14px (0.875rem) | 500 (Medium) | 20px | Form labels, filter labels |

### Buttons
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Button Text | `text-button` | 14px (0.875rem) | 500 (Medium) | 20px | Button text |

### Metadata
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Meta Text | `text-meta` | 13px (0.8125rem) | 400 (Regular) | 20px | Timestamps, counts ("X of Y items") |

### Filter Panels
| Usage | Class | Size | Weight | Line Height | Usage Example |
|-------|-------|------|--------|-------------|---------------|
| Panel Title | `text-section-title` | 24px (1.5rem) | 600 (Semi-bold) | 32px | "Filters" heading in popover |
| Filter Label | `text-label` | 12px (0.75rem) | 500 (Medium) | 16px | Input labels ("Platform", "Status") |
| Checkbox Label | `text-body` | 14px (0.875rem) | 400 (Regular) | 20px | Checkbox/radio options |
| Results Count | `text-meta text-muted-foreground` | 13px (0.8125rem) | 400 (Regular) | 20px | "X of Y items" outside popover |
| Clear Button | `text-label` | 12px (0.75rem) | 500 (Medium) | 16px | "Clear all" button text |

**Filter Panel Standards:**
- Popover title: `text-section-title`
- Input labels: `text-label`
- Checkbox/radio labels: `text-body cursor-pointer`
- Results count (outside popover): `text-meta text-muted-foreground`
- All interactive elements should have cursor-pointer

## Color Usage
- **Primary text**: `text-foreground` (default text color)
- **Muted text**: `text-muted-foreground` (subtitles, metadata, labels)
- **Links**: `text-primary hover:underline` (semantic link color with hover)
- **Avoid hardcoded colors**: Use semantic Tailwind color classes instead of hex codes or hardcoded colors like `text-gray-600`, `text-blue-600`
- **Examples**:
  - ❌ `text-gray-600` → ✅ `text-muted-foreground`
  - ❌ `text-blue-600` → ✅ `text-primary`
  - ❌ `text-gray-500` → ✅ `text-muted-foreground`

## Typography Hierarchy
1. **Page Title** → Most prominent, establishes page context
2. **Page Subtitle** → Supports page title, provides description
3. **Section Title** → Cards, panels, modals
4. **Table Header** → Column headers
5. **Body Default** → Table cells, form values
6. **Meta Text** → Timestamps, counts

## Best Practices
- Always use semantic font weights (400, 500, 600, 700)
- Maintain adequate line height (1.4-1.5x font size)
- Use `text-muted-foreground` for secondary information
- Use `font-medium` for emphasis, not `font-bold` (except for page titles)
- Maintain consistent letter spacing for headings (slightly negative for large text)
