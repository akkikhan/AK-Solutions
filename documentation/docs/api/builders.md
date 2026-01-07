---
id: builders
title: App Builders API
sidebar_label: Builders
---

# App Builders API

Generate complete mobile applications, websites, and components using AI. The Builders API transforms descriptions into production-ready code.

## Overview

The App Builders system provides AI-powered code generation for multiple platforms:

| Builder | Output | Description |
|---------|--------|-------------|
| **APK Builder** | Android APK | Native Android applications |
| **iOS Builder** | Swift/SwiftUI | iOS application code |
| **Website Builder** | HTML/CSS/JS | Complete responsive websites |
| **Component Builder** | React/Vue/Angular | Reusable UI components |

## APK Builder

Generate installable Android applications from descriptions.

### Build APK

```http
POST /api/builders/apk/build
Content-Type: application/json

{
  "name": "My Todo App",
  "packageName": "com.example.todoapp",
  "template": "blank",
  "screens": [
    {
      "name": "MainActivity",
      "layout": "list",
      "description": "Main todo list screen"
    },
    {
      "name": "AddTaskActivity",
      "layout": "form",
      "description": "Add new task form"
    }
  ],
  "permissions": ["INTERNET", "VIBRATE"],
  "code": "// Generated Kotlin code...",
  "manifest": "<?xml version=\"1.0\"...",
  "gradle": "plugins { id 'com.android.application' ..."
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Application name |
| `packageName` | string | Yes | Android package name (e.g., `com.example.app`) |
| `template` | string | No | Starting template (`blank`, `list`, `tabs`) |
| `screens` | array | No | Screen definitions |
| `permissions` | array | No | Required Android permissions |
| `code` | string | Yes | Generated Kotlin/Java code |
| `manifest` | string | Yes | AndroidManifest.xml content |
| `gradle` | string | Yes | build.gradle configuration |

**Response:**

```json
{
  "success": true,
  "apk": "base64-encoded-apk-data...",
  "filename": "my-todo-app.apk",
  "size": 4521984
}
```

### Requirements

The APK Builder requires Android SDK to be installed on the server:

```powershell
# Run setup script
./scripts/setup-android-sdk.ps1
```

If SDK is not available:

```json
{
  "success": false,
  "error": "Android SDK not found. Please run setup-android-sdk.ps1 script first.",
  "sdkRequired": true
}
```

### Screen Templates

| Template | Description | Components |
|----------|-------------|------------|
| `blank` | Empty screen | Basic layout |
| `list` | RecyclerView list | List + adapter |
| `form` | Input form | TextFields, buttons |
| `tabs` | Tab navigation | TabLayout + ViewPager |
| `drawer` | Navigation drawer | DrawerLayout + NavigationView |
| `map` | Google Maps | MapView + markers |

### Permissions

Common Android permissions:

| Permission | Description |
|------------|-------------|
| `INTERNET` | Network access |
| `CAMERA` | Camera access |
| `READ_EXTERNAL_STORAGE` | Read files |
| `WRITE_EXTERNAL_STORAGE` | Write files |
| `ACCESS_FINE_LOCATION` | GPS location |
| `VIBRATE` | Vibration control |
| `RECORD_AUDIO` | Microphone access |

## iOS Builder

Generate SwiftUI code for iOS applications.

### Generate iOS Code

```http
POST /api/builders/ios/build
Content-Type: application/json

{
  "name": "My iOS App",
  "bundleId": "com.example.myiosapp",
  "template": "tabs",
  "views": [
    {
      "name": "HomeView",
      "type": "list",
      "description": "Main content list"
    },
    {
      "name": "SettingsView",
      "type": "form",
      "description": "App settings"
    }
  ],
  "features": ["coreData", "notifications"]
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Application name |
| `bundleId` | string | Yes | iOS bundle identifier |
| `template` | string | No | Starting template |
| `views` | array | No | View definitions |
| `features` | array | No | iOS features to include |

**Response:**

```json
{
  "success": true,
  "files": {
    "ContentView.swift": "import SwiftUI\n\nstruct ContentView: View {...}",
    "HomeView.swift": "import SwiftUI\n\nstruct HomeView: View {...}",
    "SettingsView.swift": "...",
    "AppDelegate.swift": "...",
    "Info.plist": "<?xml version=\"1.0\"..."
  },
  "projectStructure": {
    "name": "MyIOSApp",
    "type": "swiftui",
    "minimumVersion": "iOS 15.0"
  }
}
```

### iOS Features

| Feature | Description |
|---------|-------------|
| `coreData` | Local data persistence |
| `cloudKit` | iCloud sync |
| `notifications` | Push notifications |
| `widgets` | Home screen widgets |
| `healthKit` | Health data access |
| `mapKit` | Apple Maps integration |
| `arKit` | Augmented reality |

## Website Builder

Generate complete responsive websites.

### Generate Website

```http
POST /api/builders/website/build
Content-Type: application/json

{
  "name": "My Portfolio",
  "description": "Personal portfolio website with projects and contact form",
  "style": "modern",
  "pages": [
    {
      "name": "home",
      "sections": ["hero", "about", "projects", "contact"]
    },
    {
      "name": "projects",
      "type": "gallery"
    }
  ],
  "theme": {
    "primaryColor": "#3B82F6",
    "fontFamily": "Inter"
  },
  "features": ["darkMode", "animations", "responsive"]
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Website name |
| `description` | string | Yes | Website purpose and content |
| `style` | string | No | Design style (`modern`, `minimal`, `bold`) |
| `pages` | array | No | Page definitions |
| `theme` | object | No | Color and font customization |
| `features` | array | No | Additional features |

**Response:**

```json
{
  "success": true,
  "files": {
    "index.html": "<!DOCTYPE html>...",
    "styles.css": "/* Generated CSS */...",
    "script.js": "// Generated JavaScript...",
    "projects.html": "<!DOCTYPE html>..."
  },
  "assets": {
    "images": [],
    "fonts": ["Inter"]
  },
  "previewUrl": "https://preview.primus.ai/sites/abc123"
}
```

### Website Templates

| Template | Description |
|----------|-------------|
| `landing` | Single-page landing |
| `portfolio` | Personal portfolio |
| `business` | Business/company site |
| `blog` | Blog with posts |
| `ecommerce` | Product catalog |
| `documentation` | Technical docs |

## Component Builder

Generate reusable UI components for popular frameworks.

### Generate Component

```http
POST /api/builders/component/build
Content-Type: application/json

{
  "name": "DataTable",
  "framework": "react",
  "description": "Sortable, filterable data table with pagination",
  "props": [
    {
      "name": "data",
      "type": "array",
      "required": true
    },
    {
      "name": "columns",
      "type": "array",
      "required": true
    },
    {
      "name": "pageSize",
      "type": "number",
      "default": 10
    }
  ],
  "features": ["sorting", "filtering", "pagination", "selection"],
  "styling": "tailwind"
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Component name (PascalCase) |
| `framework` | string | Yes | Target framework |
| `description` | string | Yes | Component functionality |
| `props` | array | No | Component props/inputs |
| `features` | array | No | Component features |
| `styling` | string | No | CSS approach |

**Response:**

```json
{
  "success": true,
  "component": {
    "code": "import React, { useState } from 'react';\n\ninterface DataTableProps {...}",
    "types": "export interface DataTableProps {...}",
    "styles": "/* Component styles */",
    "tests": "import { render, screen } from '@testing-library/react';..."
  },
  "usage": "import { DataTable } from './DataTable';\n\n<DataTable data={data} columns={columns} />",
  "dependencies": ["@tanstack/react-table"]
}
```

### Supported Frameworks

| Framework | Version | Styling Options |
|-----------|---------|-----------------|
| `react` | 18.x | CSS, Tailwind, styled-components |
| `vue` | 3.x | CSS, Tailwind, scoped |
| `angular` | 17.x | CSS, SCSS |
| `svelte` | 4.x | CSS, Tailwind |
| `solid` | 1.x | CSS, Tailwind |

## Code Examples

### JavaScript/TypeScript

```typescript
// Generate an Android app
async function generateApp(description: string) {
  // Step 1: Generate code with AI
  const codeResponse = await fetch('/api/generate/text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      prompt: `Generate Android Kotlin code for: ${description}`,
      format: 'code'
    })
  });

  const { code, manifest, gradle } = await codeResponse.json();

  // Step 2: Build APK
  const buildResponse = await fetch('/api/builders/apk/build', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      name: 'My Generated App',
      packageName: 'com.example.generatedapp',
      code,
      manifest,
      gradle
    })
  });

  const { apk, filename } = await buildResponse.json();

  // Step 3: Download APK
  const blob = new Blob(
    [Uint8Array.from(atob(apk), c => c.charCodeAt(0))],
    { type: 'application/vnd.android.package-archive' }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}
```

### Generate React Component

```typescript
async function generateComponent(spec: ComponentSpec) {
  const response = await fetch('/api/builders/component/build', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      name: spec.name,
      framework: 'react',
      description: spec.description,
      props: spec.props,
      features: spec.features,
      styling: 'tailwind'
    })
  });

  const result = await response.json();
  
  if (result.success) {
    // Save component file
    console.log(result.component.code);
    console.log('Usage:', result.usage);
    console.log('Dependencies:', result.dependencies);
  }

  return result;
}

// Usage
await generateComponent({
  name: 'UserCard',
  description: 'Card component displaying user avatar, name, and bio',
  props: [
    { name: 'user', type: 'User', required: true },
    { name: 'onClick', type: 'function' }
  ],
  features: ['hover effects', 'skeleton loading']
});
```

## Credit Costs

| Builder | Credits per Build |
|---------|-------------------|
| APK Builder | 20 |
| iOS Builder | 20 |
| Website Builder | 15 |
| Component Builder | 2 |

## Error Responses

| Status | Code | Description |
|--------|------|-------------|
| 400 | `INVALID_REQUEST` | Missing required fields |
| 401 | `UNAUTHORIZED` | Authentication required |
| 402 | `INSUFFICIENT_CREDITS` | Not enough credits |
| 500 | `BUILD_FAILED` | Compilation error |
| 500 | `SDK_NOT_FOUND` | Android SDK not installed |
| 503 | `BUILDER_UNAVAILABLE` | Builder service offline |

## Limitations

### APK Builder
- Maximum project size: 50MB
- Build timeout: 10 minutes
- Requires Android SDK on server

### iOS Builder
- Generates code only (no IPA build)
- Use Xcode to compile and sign

### Website Builder
- Static sites only (no server-side rendering)
- Maximum pages: 20
- File size limit: 10MB per file

### Component Builder
- Single component per request
- No external API integrations
- Tests are basic examples

## Best Practices

1. **Clear Descriptions** - Provide detailed functionality descriptions
2. **Incremental Building** - Start simple, add features iteratively
3. **Review Generated Code** - AI code needs human review
4. **Test Thoroughly** - Especially for mobile apps
5. **Security Review** - Check for vulnerabilities before production
