import "server-only";

import type { GardenResponse } from "@repo/contracts";

import { apiFetch } from "@/lib/api";

export function getGarden(at?: string): Promise<GardenResponse> {
  const query = at ? `?at=${encodeURIComponent(at)}` : "";
  return apiFetch<GardenResponse>(`/garden${query}`);
}
