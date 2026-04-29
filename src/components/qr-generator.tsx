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

      <div className="mt-6 text-sm text-muted-foreground">
        Active value: <code>{activeValue || "(empty)"}</code>
      </div>
    </div>
  );
}
