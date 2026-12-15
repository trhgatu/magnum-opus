"use server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/features/account/api/current-user";
import { apiFetch, ApiError } from "@/lib/api";
import { validId } from "@/lib/validation";

export async function captureAccount() {
  return (await getCurrentUser()).id;
}

export async function saveCapture(
  ownerId: string,
  captureId: string,
  content: string,
) {
  if (typeof content !== "string" || !content.trim() || !validId(captureId))
    return { status: "invalid" } as const;
  try {
    if ((await captureAccount()) !== ownerId)
      return { status: "account" } as const;
    const entry = await apiFetch<{ id: string; content: string }>(
      "/journal/entries",
      { method: "POST", body: JSON.stringify({ content, captureId }) },
    );
    if (!validId(entry.id)) return { status: "unknown" } as const;
    revalidatePath("/journal");
    revalidatePath("/today");
    return {
      status: "saved",
      id: entry.id,
      changed: entry.content !== content,
    } as const;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) return { status: "account" } as const;
      if (error.status === 400 || error.status === 413 || error.status === 422)
        return { status: "invalid" } as const;
    }
    return { status: "unknown" } as const;
  }
}
