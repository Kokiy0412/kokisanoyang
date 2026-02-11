# Active Context: Music Transcription App

## Current State

**App Status**: ✅ MVP Complete - Music Transcription Web App

A music transcription app that converts music links (YouTube, Spotify, Apple Music, Instagram) into playable sheet music for guitar. Built with Next.js 16, TypeScript, and Tailwind CSS 4.

## Recently Completed

- [x] Base Next.js 16 setup with App Router
- [x] TypeScript configuration with strict mode
- [x] Tailwind CSS 4 integration
- [x] ESLint configuration
- [x] Screen 1: Upload/Entry page with link input and platform logos
- [x] Screen 2: Instrument selection page (Guitar)
- [x] Screen 3: Transcription trigger page
- [x] Screen 4: Sheet music view with timing bars and Simple/Sheet Music toggle
- [x] Complete user flow from upload to sheet music display
- [x] Responsive design with purple/blue gradient theme

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Upload/Entry screen | ✅ Complete |
| `src/app/instrument/page.tsx` | Instrument selection | ✅ Complete |
| `src/app/transcribe/page.tsx` | Transcription trigger | ✅ Complete |
| `src/app/sheet-music/page.tsx` | Sheet music display | ✅ Complete |
| `src/app/layout.tsx` | Root layout | ✅ Ready |
| `src/app/globals.css` | Global styles | ✅ Ready |

## Current Focus

MVP is complete with 4-screen user flow:
1. Upload music link → 2. Select instrument → 3. Generate sheet music → 4. View results

Next steps for enhancement:
- Backend integration for actual music transcription
- Real audio processing
- Additional instruments beyond guitar
- User accounts and saved transcriptions

## Quick Start Guide

### To add a new page:

Create a file at `src/app/[route]/page.tsx`:
```tsx
export default function NewPage() {
  return <div>New page content</div>;
}
```

### To add components:

Create `src/components/` directory and add components:
```tsx
// src/components/ui/Button.tsx
export function Button({ children }: { children: React.ReactNode }) {
  return <button className="px-4 py-2 bg-blue-600 text-white rounded">{children}</button>;
}
```

### To add a database:

Follow `.kilocode/recipes/add-database.md`

### To add API routes:

Create `src/app/api/[route]/route.ts`:
```tsx
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Hello" });
}
```

## Available Recipes

| Recipe | File | Use Case |
|--------|------|----------|
| Add Database | `.kilocode/recipes/add-database.md` | Data persistence with Drizzle + SQLite |

## Pending Improvements

- [ ] Add more recipes (auth, email, etc.)
- [ ] Add example components
- [ ] Add testing setup recipe

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-02-11 | Built music transcription app MVP with 4-screen flow, timing bars, and sheet music toggle |
