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
