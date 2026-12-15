"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function TodayRetry({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      aria-label={(pending ? "Đang tải lại " : "Thử lại ") + label}
      className="min-h-11 text-sm underline underline-offset-4 disabled:opacity-60"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {pending ? "Đang tải lại…" : "Thử lại"}
    </button>
  );
}
