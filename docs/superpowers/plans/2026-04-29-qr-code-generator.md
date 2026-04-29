# QR Code Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a generic QR code generator web app with two modes (URL / Crypto) that supports ERC and TRC addresses, exports PNG/JPG/SVG, allows light visual customization, and is deployable to Vercel.

**Architecture:** Single-page Next.js 16 App Router app. All UI in one client component (`QrGenerator`) holding state, with `qr-code-styling` instantiated once via ref and updated on input change. shadcn/ui for primitives, Tailwind v4 for styling. No backend, no tests (per spec — manual smoke test only).

**Tech Stack:** Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4, shadcn/ui (Tabs, Input, Button, Label, Select, RadioGroup), `qr-code-styling` v1.x.

**Spec:** [`docs/superpowers/specs/2026-04-29-qr-generator-design.md`](../specs/2026-04-29-qr-generator-design.md)

---

## File Structure

After this plan completes, the project tree should look like:

```
QR-Code-Generator/
├── docs/superpowers/...                  (existing)
├── public/                                (default from create-next-app)
├── src/
│   ├── app/
│   │   ├── layout.tsx                    (default, minor title tweak)
│   │   ├── page.tsx                      (renders <QrGenerator />)
│   │   └── globals.css                   (default + bg color)
│   ├── components/
│   │   ├── qr-generator.tsx              (NEW — main client component)
│   │   └── ui/                           (shadcn-generated)
│   │       ├── tabs.tsx
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       └── radio-group.tsx
│   └── lib/
│       ├── utils.ts                      (shadcn cn() helper)
│       └── validators.ts                 (NEW — ERC / TRC regex helpers)
├── components.json                        (shadcn config)
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## Task 1: Bootstrap Next.js Project

**Files:**
- Create: All scaffolding files in repo root (via `create-next-app .`)

- [ ] **Step 1: Run create-next-app into the repo root**

The current directory contains `.git/`, `.claude/`, and `docs/`. None of these conflict with create-next-app's reserved file names, so scaffolding into `.` is safe.

Run from `/Users/kyounghoonkim/QR-Code-Generator`:

```bash
npx --yes create-next-app@latest . \
  --ts \
  --tailwind \
  --eslint \
  --app \
  --turbopack \
  --src-dir \
  --import-alias "@/*" \
  --use-npm \
  --yes
```

The trailing `--yes` auto-confirms the "directory not empty" prompt (the existing `.git/`, `.claude/`, and `docs/` are not conflicting paths, so it proceeds).

Expected output: scaffolds package.json, tsconfig.json, next.config.ts, src/app/{layout.tsx,page.tsx,globals.css}, public/, etc., and runs `npm install`.

- [ ] **Step 2: Verify dev server runs**

Run:

```bash
npm run dev
```

Open `http://localhost:3000` — you should see the default Next.js welcome page.

Stop the dev server (Ctrl+C).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "chore: bootstrap Next.js 16 app with TS, Tailwind v4, App Router"
```

---

## Task 2: Initialize shadcn/ui and Install Components

**Files:**
- Create: `components.json`
- Create: `src/components/ui/{tabs,button,input,label,select,radio-group}.tsx`
- Create: `src/lib/utils.ts`
- Modify: `src/app/globals.css` (shadcn appends theme tokens)

- [ ] **Step 1: Run shadcn init non-interactively**

```bash
npx --yes shadcn@latest init --yes --base-color neutral
```

If the version prompt still appears, accept the latest. This creates `components.json`, adds `src/lib/utils.ts`, and updates `src/app/globals.css` with theme tokens.

- [ ] **Step 2: Add the required UI components**

```bash
npx --yes shadcn@latest add tabs button input label select radio-group --yes
```

This creates the `src/components/ui/*.tsx` files listed above.

- [ ] **Step 3: Verify dev server still runs cleanly**

```bash
npm run dev
```

Visit `http://localhost:3000`. Page should still render (default content). Stop the server.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: init shadcn/ui and add tabs/input/select/radio/button/label"
```

---

## Task 3: Install qr-code-styling

**Files:**
- Modify: `package.json`, `package-lock.json`

- [ ] **Step 1: Install the library**

```bash
npm install qr-code-styling
```

- [ ] **Step 2: Verify type definitions resolve**

Run:

```bash
npx tsc --noEmit
```

Expected: no errors. (qr-code-styling ships its own types, no `@types/...` package needed.)

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat: add qr-code-styling dependency"
```

---

## Task 4: Create Address Validators

**Files:**
- Create: `src/lib/validators.ts`

- [ ] **Step 1: Create the validators module**

Create `src/lib/validators.ts` with this exact content:

```ts
export type Chain = "erc" | "trc";

const ERC_RE = /^0x[a-fA-F0-9]{40}$/;
const TRC_RE = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;

export function isValidErcAddress(value: string): boolean {
  return ERC_RE.test(value);
}

export function isValidTrcAddress(value: string): boolean {
  return TRC_RE.test(value);
}

export function isValidAddress(chain: Chain, value: string): boolean {
  return chain === "erc" ? isValidErcAddress(value) : isValidTrcAddress(value);
}
```

- [ ] **Step 2: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/lib/validators.ts
git commit -m "feat: add ERC and TRC address validators"
```

---

## Task 5: Create QrGenerator Component (UI Skeleton, No QR Yet)

This task creates the component with all inputs and tab structure, but no QR rendering. We verify the layout works first, then wire QR rendering in Task 6.

**Files:**
- Create: `src/components/qr-generator.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/layout.tsx` (title)

- [ ] **Step 1: Create the QrGenerator component**

Create `src/components/qr-generator.tsx`:

```tsx
"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isValidAddress, type Chain } from "@/lib/validators";

type Mode = "crypto" | "url";

export function QrGenerator() {
  const [mode, setMode] = useState<Mode>("crypto");
  const [chain, setChain] = useState<Chain>("erc");
  const [cryptoValue, setCryptoValue] = useState("");
  const [urlValue, setUrlValue] = useState("");

  const activeValue = mode === "crypto" ? cryptoValue : urlValue;
  const cryptoValid = cryptoValue.length === 0 || isValidAddress(chain, cryptoValue);

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold tracking-tight">QR Code Generator</h1>

      <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="crypto">Crypto</TabsTrigger>
          <TabsTrigger value="url">URL</TabsTrigger>
        </TabsList>

        <TabsContent value="crypto" className="space-y-4 pt-4">
          <div>
            <Label className="mb-2 block">Chain</Label>
            <RadioGroup
              value={chain}
              onValueChange={(v) => setChain(v as Chain)}
              className="flex gap-6"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="erc" id="chain-erc" />
                <Label htmlFor="chain-erc">ERC-20</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="trc" id="chain-trc" />
                <Label htmlFor="chain-trc">TRC-20</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="crypto-input" className="mb-2 block">
              Address
            </Label>
            <Input
              id="crypto-input"
              value={cryptoValue}
              onChange={(e) => setCryptoValue(e.target.value)}
              placeholder={chain === "erc" ? "0x…" : "T…"}
              spellCheck={false}
              autoComplete="off"
            />
            {cryptoValue.length > 0 && (
              <p
                className={`mt-1 text-sm ${
                  cryptoValid ? "text-green-600" : "text-amber-600"
                }`}
              >
                {cryptoValid
                  ? `Valid ${chain.toUpperCase()}-20 address`
                  : `Doesn't match ${chain.toUpperCase()}-20 format`}
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="url" className="space-y-4 pt-4">
          <div>
            <Label htmlFor="url-input" className="mb-2 block">
              URL
            </Label>
            <Input
              id="url-input"
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="https://…"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* QR preview + style controls + download buttons added in later tasks */}
      <div className="mt-6 text-sm text-muted-foreground">
        Active value: <code>{activeValue || "(empty)"}</code>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Wire it into the page**

Replace the entirety of `src/app/page.tsx` with:

```tsx
import { QrGenerator } from "@/components/qr-generator";

export default function Home() {
  return (
    <main className="min-h-dvh bg-muted/30 px-4 py-12">
      <QrGenerator />
    </main>
  );
}
```

- [ ] **Step 3: Update the page title**

Edit `src/app/layout.tsx` and change the `metadata` export to:

```tsx
export const metadata: Metadata = {
  title: "QR Code Generator",
  description: "Generate styled QR codes for crypto addresses or URLs.",
};
```

(Leave the rest of `layout.tsx` untouched.)

- [ ] **Step 4: Verify in browser**

```bash
npm run dev
```

Visit `http://localhost:3000`. Confirm:
- Card with "QR Code Generator" title is visible.
- Tabs switch between "Crypto" and "URL".
- Crypto tab shows ERC/TRC radio + input. Typing `0x` followed by 40 hex chars shows green valid message; otherwise amber warning.
- URL tab shows a single input.
- The "Active value" debug line at the bottom updates as you type.

Stop the dev server.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add QrGenerator component skeleton with tab UI"
```

---

## Task 6: Add QR Rendering with qr-code-styling

**Files:**
- Modify: `src/components/qr-generator.tsx`

- [ ] **Step 1: Replace the component with the QR-rendering version**

Replace the entire contents of `src/components/qr-generator.tsx` with:

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type QRCodeStylingType from "qr-code-styling";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isValidAddress, type Chain } from "@/lib/validators";

type Mode = "crypto" | "url";

const PLACEHOLDER_DATA = "QR Code Generator";

export function QrGenerator() {
  const [mode, setMode] = useState<Mode>("crypto");
  const [chain, setChain] = useState<Chain>("erc");
  const [cryptoValue, setCryptoValue] = useState("");
  const [urlValue, setUrlValue] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStylingType | null>(null);

  const activeValue = mode === "crypto" ? cryptoValue : urlValue;
  const cryptoValid = cryptoValue.length === 0 || isValidAddress(chain, cryptoValue);

  // Instantiate QRCodeStyling once on mount (dynamic import to avoid SSR issues).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { default: QRCodeStyling } = await import("qr-code-styling");
      if (cancelled || !containerRef.current) return;
      const qr = new QRCodeStyling({
        width: 320,
        height: 320,
        type: "svg",
        data: PLACEHOLDER_DATA,
        dotsOptions: { color: "#000000", type: "square" },
        backgroundOptions: { color: "#ffffff" },
      });
      qr.append(containerRef.current);
      qrRef.current = qr;
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Live update on input change.
  useEffect(() => {
    if (!qrRef.current) return;
    qrRef.current.update({
      data: activeValue.length > 0 ? activeValue : PLACEHOLDER_DATA,
    });
  }, [activeValue]);

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold tracking-tight">QR Code Generator</h1>

      <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="crypto">Crypto</TabsTrigger>
          <TabsTrigger value="url">URL</TabsTrigger>
        </TabsList>

        <TabsContent value="crypto" className="space-y-4 pt-4">
          <div>
            <Label className="mb-2 block">Chain</Label>
            <RadioGroup
              value={chain}
              onValueChange={(v) => setChain(v as Chain)}
              className="flex gap-6"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="erc" id="chain-erc" />
                <Label htmlFor="chain-erc">ERC-20</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="trc" id="chain-trc" />
                <Label htmlFor="chain-trc">TRC-20</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="crypto-input" className="mb-2 block">
              Address
            </Label>
            <Input
              id="crypto-input"
              value={cryptoValue}
              onChange={(e) => setCryptoValue(e.target.value)}
              placeholder={chain === "erc" ? "0x…" : "T…"}
              spellCheck={false}
              autoComplete="off"
            />
            {cryptoValue.length > 0 && (
              <p
                className={`mt-1 text-sm ${
                  cryptoValid ? "text-green-600" : "text-amber-600"
                }`}
              >
                {cryptoValid
                  ? `Valid ${chain.toUpperCase()}-20 address`
                  : `Doesn't match ${chain.toUpperCase()}-20 format`}
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="url" className="space-y-4 pt-4">
          <div>
            <Label htmlFor="url-input" className="mb-2 block">
              URL
            </Label>
            <Input
              id="url-input"
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="https://…"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex justify-center">
        <div
          ref={containerRef}
          className="rounded-xl bg-white p-4 shadow-inner"
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

```bash
npm run dev
```

Visit `http://localhost:3000`. Confirm:
- A QR code appears below the inputs (initially showing placeholder data).
- Typing into either tab's input updates the QR in real time.
- The QR is visually scannable with a phone camera (try scanning a URL — should open the URL).

Stop the dev server.

- [ ] **Step 3: Commit**

```bash
git add src/components/qr-generator.tsx
git commit -m "feat: render live QR code with qr-code-styling"
```

---

## Task 7: Add Style Controls (Dot Style, Colors, Size)

**Files:**
- Modify: `src/components/qr-generator.tsx`

- [ ] **Step 1: Replace the component with the styled version**

Replace the entire contents of `src/components/qr-generator.tsx` with:

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type QRCodeStylingType from "qr-code-styling";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isValidAddress, type Chain } from "@/lib/validators";

type Mode = "crypto" | "url";
type DotStyle =
  | "square"
  | "dots"
  | "rounded"
  | "classy"
  | "classy-rounded"
  | "extra-rounded";
type Size = 256 | 512 | 1024;

const PLACEHOLDER_DATA = "QR Code Generator";

const DOT_STYLES: { value: DotStyle; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dots", label: "Dots" },
  { value: "rounded", label: "Rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy Rounded" },
  { value: "extra-rounded", label: "Extra Rounded" },
];

const SIZES: Size[] = [256, 512, 1024];

export function QrGenerator() {
  const [mode, setMode] = useState<Mode>("crypto");
  const [chain, setChain] = useState<Chain>("erc");
  const [cryptoValue, setCryptoValue] = useState("");
  const [urlValue, setUrlValue] = useState("");

  const [dotStyle, setDotStyle] = useState<DotStyle>("rounded");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [size, setSize] = useState<Size>(512);

  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStylingType | null>(null);

  const activeValue = mode === "crypto" ? cryptoValue : urlValue;
  const cryptoValid = cryptoValue.length === 0 || isValidAddress(chain, cryptoValue);

  // Mount: instantiate the QR instance once (dynamic import to avoid SSR issues).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { default: QRCodeStyling } = await import("qr-code-styling");
      if (cancelled || !containerRef.current) return;
      const qr = new QRCodeStyling({
        width: 320,
        height: 320,
        type: "svg",
        data: PLACEHOLDER_DATA,
        dotsOptions: { color: "#000000", type: "rounded" },
        backgroundOptions: { color: "#ffffff" },
      });
      qr.append(containerRef.current);
      qrRef.current = qr;
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Update on any state change.
  // Note: width/height in update() controls the rendered/exported size. We keep
  // the on-screen preview a fixed 320px via CSS (the container is small) and let
  // size only affect the downloaded asset. To do that, we update the QR's data
  // and visual options here, but only swap width/height at download time below.
  useEffect(() => {
    if (!qrRef.current) return;
    qrRef.current.update({
      data: activeValue.length > 0 ? activeValue : PLACEHOLDER_DATA,
      dotsOptions: { color: fgColor, type: dotStyle },
      backgroundOptions: { color: bgColor },
    });
  }, [activeValue, dotStyle, fgColor, bgColor]);

  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold tracking-tight">QR Code Generator</h1>

      <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="crypto">Crypto</TabsTrigger>
          <TabsTrigger value="url">URL</TabsTrigger>
        </TabsList>

        <TabsContent value="crypto" className="space-y-4 pt-4">
          <div>
            <Label className="mb-2 block">Chain</Label>
            <RadioGroup
              value={chain}
              onValueChange={(v) => setChain(v as Chain)}
              className="flex gap-6"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="erc" id="chain-erc" />
                <Label htmlFor="chain-erc">ERC-20</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="trc" id="chain-trc" />
                <Label htmlFor="chain-trc">TRC-20</Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="crypto-input" className="mb-2 block">
              Address
            </Label>
            <Input
              id="crypto-input"
              value={cryptoValue}
              onChange={(e) => setCryptoValue(e.target.value)}
              placeholder={chain === "erc" ? "0x…" : "T…"}
              spellCheck={false}
              autoComplete="off"
            />
            {cryptoValue.length > 0 && (
              <p
                className={`mt-1 text-sm ${
                  cryptoValid ? "text-green-600" : "text-amber-600"
                }`}
              >
                {cryptoValid
                  ? `Valid ${chain.toUpperCase()}-20 address`
                  : `Doesn't match ${chain.toUpperCase()}-20 format`}
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="url" className="space-y-4 pt-4">
          <div>
            <Label htmlFor="url-input" className="mb-2 block">
              URL
            </Label>
            <Input
              id="url-input"
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="https://…"
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex justify-center">
        <div ref={containerRef} className="rounded-xl bg-white p-4 shadow-inner" />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <Label className="mb-2 block">Dot style</Label>
          <Select value={dotStyle} onValueChange={(v) => setDotStyle(v as DotStyle)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOT_STYLES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="fg-color" className="mb-2 block">
            Foreground
          </Label>
          <Input
            id="fg-color"
            type="color"
            value={fgColor}
            onChange={(e) => setFgColor(e.target.value)}
            className="h-9 p-1"
          />
        </div>

        <div>
          <Label htmlFor="bg-color" className="mb-2 block">
            Background
          </Label>
          <Input
            id="bg-color"
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="h-9 p-1"
          />
        </div>

        <div>
          <Label className="mb-2 block">Export size</Label>
          <Select
            value={String(size)}
            onValueChange={(v) => setSize(Number(v) as Size)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SIZES.map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {s}px
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Download buttons added in Task 8 */}
    </div>
  );
}
```

- [ ] **Step 2: Verify in browser**

```bash
npm run dev
```

Visit `http://localhost:3000`. Confirm:
- Four controls appear below the QR: Dot style dropdown, FG color picker, BG color picker, Export size dropdown.
- Changing dot style updates the QR live.
- Changing FG/BG colors updates the QR live.
- Size dropdown changes selection (visual size in preview is fixed; only affects downloads — we'll verify downloads in Task 8).

Stop the dev server.

- [ ] **Step 3: Commit**

```bash
git add src/components/qr-generator.tsx
git commit -m "feat: add dot-style, color, and size controls"
```

---

## Task 8: Add Download Buttons (PNG / JPG / SVG)

**Files:**
- Modify: `src/components/qr-generator.tsx`

- [ ] **Step 1: Add Button import and download handler**

In `src/components/qr-generator.tsx`, find the import block at the top and add:

```tsx
import { Button } from "@/components/ui/button";
```

- [ ] **Step 2: Add the download handler inside the component**

Inside the `QrGenerator` function, after the existing `useEffect` hooks and before the `return (`, add:

```tsx
const handleDownload = async (extension: "png" | "jpeg" | "svg") => {
  if (!qrRef.current) return;
  // Bump width/height to the chosen export size, then restore preview size.
  qrRef.current.update({ width: size, height: size });
  await qrRef.current.download({
    name: mode === "crypto" ? `qr-${chain}` : "qr-url",
    extension,
  });
  qrRef.current.update({ width: 320, height: 320 });
};
```

- [ ] **Step 3: Add the buttons to the JSX**

In the same file, replace the line `{/* Download buttons added in Task 8 */}` with:

```tsx
<div className="mt-6 flex flex-wrap gap-2">
  <Button onClick={() => handleDownload("png")}>Download PNG</Button>
  <Button variant="secondary" onClick={() => handleDownload("jpeg")}>
    Download JPG
  </Button>
  <Button variant="outline" onClick={() => handleDownload("svg")}>
    Download SVG
  </Button>
</div>
```

- [ ] **Step 4: Verify in browser**

```bash
npm run dev
```

Visit `http://localhost:3000` and:
- Type any URL or address.
- Pick size = 1024.
- Click each download button. Verify three files arrive in your Downloads folder: `qr-erc.png` (or similar), `.jpg`, `.svg`.
- Open each file and verify dimensions ≈ 1024×1024 (PNG/JPG) and the SVG opens cleanly in a browser.
- Scan one of the PNGs with a phone camera to verify the QR is valid.

Stop the dev server.

- [ ] **Step 5: Commit**

```bash
git add src/components/qr-generator.tsx
git commit -m "feat: add PNG/JPG/SVG download buttons"
```

---

## Task 9: Polish Layout and Final Smoke Test

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css` (only if needed)

- [ ] **Step 1: Tighten the page wrapper**

Replace `src/app/page.tsx` with:

```tsx
import { QrGenerator } from "@/components/qr-generator";

export default function Home() {
  return (
    <main className="flex min-h-dvh items-start justify-center bg-muted/30 px-4 py-12 sm:py-20">
      <QrGenerator />
    </main>
  );
}
```

- [ ] **Step 2: Type-check and lint**

```bash
npx tsc --noEmit
npm run lint
```

Expected: both clean. Fix any issues that come up before moving on.

- [ ] **Step 3: Production build**

```bash
npm run build
```

Expected: completes without errors. This catches SSR issues with dynamic imports.

- [ ] **Step 4: End-to-end manual smoke test**

```bash
npm run start
```

Visit `http://localhost:3000` and run through:
- Switch between Crypto and URL tabs — values persist per tab.
- ERC: paste `0x` + 40 hex chars → green valid → QR renders.
- TRC: paste a valid `T…` address (34 chars total, base58) → green valid → QR renders.
- URL tab: paste `https://example.com` → QR renders.
- Change dot style to "dots" → preview updates immediately.
- Change FG color to red, BG to light gray → preview updates.
- Set size to 1024, download all three formats → files open correctly, dimensions correct.
- Scan one downloaded PNG with phone — content matches input.

Stop the server.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: polish layout and pass build/lint"
```

---

## Task 10: Deploy to Vercel

**Files:**
- (None — Vercel reads from git.)

This task has two paths. Use whichever is more convenient.

- [ ] **Step 1: Push to GitHub**

Create a new GitHub repo (via the GitHub UI or `gh repo create`), then:

```bash
git remote add origin git@github.com:<YOUR_USERNAME>/QR-Code-Generator.git
git branch -M main
git push -u origin main
```

- [ ] **Step 2: Connect to Vercel — Option A (web UI)**

1. Go to https://vercel.com/new.
2. Import the GitHub repo.
3. Accept all defaults (Next.js auto-detected).
4. Click **Deploy**.
5. After deploy completes, copy the assigned `*.vercel.app` URL.

- [ ] **Step 3: Connect to Vercel — Option B (CLI)**

```bash
npx vercel
```

Follow the prompts (link or create project, scope, framework auto-detected). After first deploy:

```bash
npx vercel --prod
```

This produces the production URL.

- [ ] **Step 4: Final live verification**

Open the assigned `*.vercel.app` URL on a phone or in another browser:
- Page loads.
- Generate a QR for `https://example.com` and scan it with a phone camera — should open example.com.
- Download a PNG and verify it opens.

- [ ] **Step 5: Done**

The frontend URL is live and shareable. No commit needed for this task.

---

## Summary

10 tasks covering: bootstrap → shadcn install → qr-code-styling install → validators → component skeleton → live QR → style controls → downloads → polish → deploy.

After this plan is complete, you'll have a public Vercel URL serving a working QR code generator that supports URL and crypto (ERC-20 / TRC-20) modes, live styling, and PNG/JPG/SVG downloads.
