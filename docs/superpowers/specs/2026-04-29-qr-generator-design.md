# QR Code Generator — Design Spec

**Date:** 2026-04-29
**Status:** Approved (pending implementation plan)

## Goal

A small, generic web tool that turns a string into a styled QR code. Two input modes: a generic URL, or a crypto address (ERC-20 / TRC-20). Output formats: PNG, JPG, SVG. Lightweight visual customization for "pretty" QR codes (dot style, colors, size). Deployed on Vercel as a public URL.

## Non-Goals

- No payment-URI encoding (EIP-681 `ethereum:`, `tron:`). Plain address strings only.
- No address book, history, or persistence. Stateless single-page tool.
- No backend, database, or auth. All rendering happens client-side.
- No transaction amount, memo, or token-specific fields.
- No logo overlay, gradient, or corner-style customization in v1 (deferrable extension).

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 (PostCSS plugin) |
| UI primitives | shadcn/ui (Tabs, Input, Button, Label, Select, RadioGroup) |
| QR rendering | `qr-code-styling` (v1.x) |
| Hosting | Vercel |

Rationale for `qr-code-styling`: it natively supports the styled-QR features (dot styles, color, size) and the three required export formats (PNG / JPEG / SVG) via a single `download()` API. Avoids reimplementing canvas/SVG export glue.

## Architecture

Single page. All state lives in one client component. Server-rendered shell.

```
src/
  app/
    layout.tsx           — root layout (default from create-next-app)
    page.tsx             — server component, renders <QrGenerator />
    globals.css          — Tailwind v4 entry + shadcn tokens
  components/
    qr-generator.tsx     — 'use client', main UI and state
    ui/                  — shadcn-generated primitives
  lib/
    validators.ts        — ERC / TRC address regex helpers
    utils.ts             — shadcn cn() helper (auto-generated)
```

### `QrGenerator` component responsibilities

1. Hold all UI state (mode, chain, input value, style options).
2. Instantiate one `QRCodeStyling` instance on mount and append it to a ref'd `<div>`.
3. Call `.update(options)` whenever any input changes (live preview).
4. Expose three download buttons calling `.download({ name, extension })`.
5. Show inline validation feedback for crypto addresses (warn-only — never blocks rendering).

### State shape

```ts
type Mode = "crypto" | "url";
type Chain = "erc" | "trc";
type DotStyle = "square" | "dots" | "rounded" | "classy" | "classy-rounded" | "extra-rounded";

interface State {
  mode: Mode;
  chain: Chain;       // only used when mode === "crypto"
  value: string;      // the actual string encoded into the QR
  dotStyle: DotStyle;
  fgColor: string;    // hex, default "#000000"
  bgColor: string;    // hex, default "#ffffff"
  size: 256 | 512 | 1024;
}
```

### QR data resolution

The encoded data is just `value` — plain string for both modes, no URI prefix or transformation. The component holds two separate input strings (one per tab) and reads whichever the active mode points at. An empty string is replaced with a placeholder (e.g., the page URL or a banner string) so the QR preview never blanks out.

## UI Layout

Single centered card on a neutral background. Stacked vertically:

```
┌──────────────────────────────────────┐
│  QR Code Generator                   │
│                                      │
│  [ Crypto ] [ URL ]   ← shadcn Tabs  │
│                                      │
│  ── Crypto tab ──                    │
│  ( ) ERC-20    ( ) TRC-20            │
│  [ Address input              ]      │
│  ✓ Valid ERC-20 address              │
│                                      │
│  ── URL tab ──                       │
│  [ https://...                ]      │
│                                      │
│  ┌────────────────┐                  │
│  │                │                  │
│  │   QR preview   │                  │
│  │                │                  │
│  └────────────────┘                  │
│                                      │
│  Dot style: [ Rounded     ▾]         │
│  FG: [█]   BG: [█]   Size: [512 ▾]   │
│                                      │
│  [ PNG ]  [ JPG ]  [ SVG ]           │
└──────────────────────────────────────┘
```

### Tab semantics
- Default tab: **Crypto** (most common use case for this tool).
- Switching tabs preserves the input value of the prior tab in component state but renders only the active tab's value into the QR.

### Validation rules
- ERC-20 address: `/^0x[a-fA-F0-9]{40}$/`
- TRC-20 address: `/^T[1-9A-HJ-NP-Za-km-z]{33}$/` (Base58 alphabet, length 34 starting with `T`)
- Validation is **advisory only**: shows a check or warning indicator, never blocks rendering.
- URL tab has no validation — anything goes.

## Component Behavior

### Mount
- `useEffect` runs once: creates `new QRCodeStyling({ ...initialOptions })` stored in a `useRef`.
- Appends to the container div via `qrCode.append(containerRef.current)`.

### Update
- A second `useEffect` with all state values as deps calls `qrCode.update({ data, dotsOptions, backgroundOptions, width, height })`.
- Empty `data` is replaced with a fallback placeholder so the QR doesn't blank out.

### Download
- Three `<Button>`s: `onClick={() => qrCode.current?.download({ name: "qr-code", extension: "png" | "jpeg" | "svg" })}`.

### Edge cases handled
- Empty input → render placeholder QR with text "QR Code Generator" (or similar) so the preview area is never empty.
- Color contrast not validated — user's responsibility (low fg/bg contrast = unscannable, but that's fine for a tool).
- Very long input → QR auto-scales density; no manual error correction tweaks needed.

## Deployment

1. `git init`, commit, push to GitHub.
2. Import repo on vercel.com — defaults work (Next.js auto-detected).
3. Vercel assigns a `*.vercel.app` URL on first deploy. Custom domain optional.

Alternative: `npx vercel` from CLI for first push without GitHub.

## Testing

Manual smoke test only (no test suite — scope is too small to justify):
- Each tab renders and switches cleanly.
- Pasting `0x` and `T` addresses shows correct validation feedback.
- Live preview updates within ~16ms of any input change.
- Each download button produces a file of the right format.
- QR scannable via phone camera at default colors.
- Vercel preview deploy works end-to-end.

## Future Extensions (out of scope for v1)

- Logo / image overlay in the QR center.
- Gradient and corner-square / corner-dot style options.
- EIP-681 payment URIs with optional amount field.
- Shareable URLs that pre-fill the form (`?mode=crypto&chain=erc&address=0x...`).
- Multiple chain support (BTC, SOL, etc.).
