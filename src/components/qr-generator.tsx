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
import { Button } from "@/components/ui/button";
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

  useEffect(() => {
    if (!qrRef.current) return;
    qrRef.current.update({
      data: activeValue.length > 0 ? activeValue : PLACEHOLDER_DATA,
      dotsOptions: { color: fgColor, type: dotStyle },
      backgroundOptions: { color: bgColor },
    });
  }, [activeValue, dotStyle, fgColor, bgColor]);

  const handleDownload = async (extension: "png" | "jpeg" | "svg") => {
    if (!qrRef.current) return;
    qrRef.current.update({ width: size, height: size });
    await qrRef.current.download({
      name: mode === "crypto" ? `qr-${chain}` : "qr-url",
      extension,
    });
    qrRef.current.update({ width: 320, height: 320 });
  };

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

      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={() => handleDownload("png")}>Download PNG</Button>
        <Button variant="secondary" onClick={() => handleDownload("jpeg")}>
          Download JPG
        </Button>
        <Button variant="outline" onClick={() => handleDownload("svg")}>
          Download SVG
        </Button>
      </div>
    </div>
  );
}
