import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatGerminationRate(rate: number | null | undefined): string {
  if (rate == null) return "";
  return `${Math.round(rate)}%`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getPhotoUrl(storagePath: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://hceddvggyvjzwrwnkltr.supabase.co";
  return `${base}/storage/v1/object/public/packet-photos/${storagePath}`;
}
