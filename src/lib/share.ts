import type { ShareData } from "@/types/snow";

export const DEFAULT_EXPIRE_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function isValidNumber(value: number): boolean {
  return Number.isFinite(value);
}

export function generateShareUrl(
  seed: number,
  expireAt = Date.now() + DEFAULT_EXPIRE_DURATION_MS,
  basePath = "/share",
): string {
  if (!isValidNumber(seed)) {
    throw new Error("Invalid seed provided");
  }

  if (!isValidNumber(expireAt)) {
    throw new Error("Invalid expireAt provided");
  }

  const params = new URLSearchParams({
    seed: String(seed),
    expireAt: String(expireAt),
  });

  return `${basePath}?${params.toString()}`;
}

export function parseShareUrl(url: string): ShareData | null {
  let query = url;

  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      const parsedUrl = new URL(url);
      query = parsedUrl.search;
    } catch {
      return null;
    }
  }

  if (query.startsWith("?")) {
    query = query.slice(1);
  }

  const params = new URLSearchParams(query);
  const seedValue = params.get("seed");
  const expireAtValue = params.get("expireAt");

  if (seedValue === null || expireAtValue === null) {
    return null;
  }

  const seed = Number(seedValue);
  const expireAt = Number(expireAtValue);

  if (!isValidNumber(seed) || !isValidNumber(expireAt)) {
    return null;
  }

  return { seed, expireAt };
}

export function isExpired(expireAt: number): boolean {
  if (!isValidNumber(expireAt)) {
    return true;
  }

  return Date.now() >= expireAt;
}
