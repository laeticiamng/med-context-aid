import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Extract numeric prefix from title like "1. Constipation" → 1 */
export function extractNumericPrefix(titre: string): number {
  const match = titre.match(/^(\d+)\./);
  return match ? parseInt(match[1], 10) : Infinity;
}
