# Docmaid Theme System

This document explains how the centralized theme system works in Docmaid and how to customize it.

## Overview

Docmaid uses a centralized theme system based on CSS custom properties (variables). All theme colors, gradients, and effects are defined in a single location, making it easy to update the entire app's appearance by changing just a few values.

## Theme Configuration

### Location

All theme variables are defined in:
```
src/app/globals.css
```

### Color Variables

```css
:root {
  /* Background Colors */
  --bg-primary: #000000;           /* Main background (pure black) */
  --bg-secondary: #0a0a0f;         /* Secondary background */
  --bg-glass: rgba(255, 255, 255, 0.05);  /* Glass effect background */
  --bg-glass-hover: rgba(255, 255, 255, 0.08);
  --bg-nav: rgba(0, 0, 0, 0.8);    /* Navigation background */

  /* Brand Colors - Blue/Purple Gradient */
  --color-blue: #3b82f6;           /* Primary blue */
  --color-blue-light: #60a5fa;     /* Light blue */
  --color-purple: #8b5cf6;         /* Secondary purple */
  --color-purple-light: #a78bfa;   /* Light purple */

  /* Text Colors */
  --text-primary: #ffffff;         /* Main text (white) */
  --text-secondary: rgba(255, 255, 255, 0.7);
  --text-muted: rgba(255, 255, 255, 0.5);
  --text-subtle: rgba(255, 255, 255, 0.4);

  /* Status Colors */
  --color-success: #10b981;        /* Green for success */
  --color-error: #ef4444;          /* Red for errors */
  --color-warning: #f59e0b;        /* Yellow for warnings */
}
```

## Changing the Theme

### Example: Switch to a Blue/Cyan Theme

```css
:root {
  --color-blue: #0ea5e9;           /* Cyan */
  --color-purple: #06b6d4;         /* Teal */
  --color-blue-light: #38bdf8;
  --color-purple-light: #22d3ee;
}
```

### Example: Switch to a Green Theme

```css
:root {
  --color-blue: #10b981;           /* Emerald */
  --color-purple: #14b8a6;         /* Teal */
  --color-blue-light: #34d399;
  --color-purple-light: #2dd4bf;
}
```

### Example: Light Theme (Advanced)

```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8fafc;
  --bg-glass: rgba(0, 0, 0, 0.05);
  --bg-nav: rgba(255, 255, 255, 0.8);
  --text-primary: #0f172a;
  --text-secondary: rgba(15, 23, 42, 0.7);
  --text-muted: rgba(15, 23, 42, 0.5);
}
```

## Reusable CSS Classes

The theme system includes pre-built component classes:

### Cards & Containers

| Class | Description |
|-------|-------------|
| `.glass-card` | Glassmorphism card with blur effect |
| `.nav-glass` | Navigation bar with glass effect |
| `.feature-card` | Feature card with hover effect |
| `.cta-section` | Call-to-action section styling |

### Buttons

| Class | Description |
|-------|-------------|
| `.btn-gradient` | Primary button with blue/purple gradient |
| `.btn-ghost` | Outline/ghost button |
| `.btn-white` | White CTA button |

### Typography & Badges

| Class | Description |
|-------|-------------|
| `.text-gradient` | Blue/purple gradient text |
| `.badge-primary` | Blue badge with pulse effect |
| `.badge-beta` | Beta label badge |

### Status Indicators

| Class | Description |
|-------|-------------|
| `.status-completed` | Green completed badge |
| `.status-failed` | Red failed badge |
| `.status-pending` | Yellow pending badge |
| `.alert-error` | Error alert box |
| `.alert-success` | Success alert box |

### Logo & Branding

| Class | Description |
|-------|-------------|
| `.logo-container` | 40x40 logo container with gradient |
| `.logo-container-sm` | 32x32 small logo container |

### Links

| Class | Description |
|-------|-------------|
| `.link-blue` | Blue colored link |
| `.link-purple` | Purple colored link |

### Form Elements

| Class | Description |
|-------|-------------|
| `.input-dark` | Dark themed input field |

## Using Theme Classes

### In React Components

```tsx
// Card
<div className="glass-card rounded-2xl p-6">
  Content here
</div>

// Button
<button className="btn-gradient px-6 py-3">
  Click me
</button>

// Status badge
<span className="status-completed">completed</span>

// Gradient text
<h1 className="text-gradient text-4xl font-bold">
  Beautiful Heading
</h1>
```

### Using CSS Variables in Inline Styles

```tsx
<div style={{
  background: 'var(--bg-glass)',
  border: '1px solid var(--border-light)'
}}>
  Content
</div>
```

## Tailwind Integration

Theme colors are also available as Tailwind classes:

```tsx
// Background
<div className="bg-theme-bg" />

// Text colors
<p className="text-theme-text-secondary" />

// Brand colors
<span className="text-theme-blue" />
<span className="text-theme-purple" />
```

## Animation Classes

Built-in animations:

| Class | Description |
|-------|-------------|
| `.animate-fade-in-up` | Fade in from below |
| `.animate-fade-in` | Simple fade in |
| `.animate-spin` | Spinning animation |
| `.animate-pulse-glow` | Pulsing glow effect |

### Glowing Orbs

For decorative background orbs:

```tsx
<div className="bg-orb-blue animate-pulse-glow" />
<div className="bg-orb-purple animate-pulse-glow" />
```

## File Structure

```
src/
├── app/
│   └── globals.css          # Theme variables & classes
├── tailwind.config.js       # Tailwind theme extension
└── components/
    └── [components use theme classes]
```

## Best Practices

1. **Always use theme variables** instead of hardcoded colors
2. **Use semantic class names** like `.glass-card` instead of inline styles
3. **For new components**, create a new class in globals.css if reused
4. **Test changes** by modifying the root variables - changes apply everywhere

## Quick Reference

### Most Common Variables

```css
--bg-primary          /* Main background */
--color-blue          /* Primary accent */
--color-purple        /* Secondary accent */
--text-primary        /* Main text */
--text-secondary      /* Secondary text */
--border-light        /* Borders */
--gradient-primary    /* Blue to purple gradient */
--glow-blue           /* Blue glow effect */
```

### Most Common Classes

```
.glass-card           /* Any card/container */
.nav-glass            /* Navigation */
.btn-gradient         /* Primary buttons */
.text-gradient        /* Accent headings */
.badge-primary        /* Badges/tags */
.status-completed     /* Status indicators */
```
