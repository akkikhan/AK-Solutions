---
id: customization
title: Customization Guide
sidebar_label: Customization
---

# Customization Guide

## Branding

### Logo and Colors

Update in `tailwind.config.ts` and component files:

```typescript
// tailwind.config.ts
colors: {
  primary: '#your-color',
  secondary: '#your-color',
}
```

### Site Name

Update in `docusaurus.config.ts` and layout components.

## Adding Custom Tools

1. Create page in `app/tools/your-tool/`
2. Create API route in `app/api/`
3. Add to navigation
4. Document the tool

## Theming

### Dark/Light Mode

The platform supports both modes automatically.

### Custom CSS

Add to `app/globals.css`:

```css
:root {
  --custom-color: #value;
}
```

## Extending Components

Components are in `components/`. Create new components or extend existing ones following the established patterns.
