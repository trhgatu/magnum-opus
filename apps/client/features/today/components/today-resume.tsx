"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function TodayResume() {
  const router = useRouter();
  useEffect(() => {
    function resume() {
      if (document.visibilityState === "visible") router.refresh();
    }
    document.addEventListener("visibilitychange", resume);
    return () => document.removeEventListener("visibilitychange", resume);
  }, [router]);
  return null;
}
