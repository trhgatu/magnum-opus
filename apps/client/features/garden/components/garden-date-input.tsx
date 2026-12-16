"use client";

import { useRouter } from "next/navigation";
import { gardenHref } from "../lib/garden-date";

export function GardenDateInput({
  today,
  ownerToday,
}: {
  today: string;
  ownerToday: string;
}) {
  const router = useRouter();
  return (
    <input
      type="date"
      value={today}
      max={ownerToday}
      aria-label="Xem khu vườn tại ngày"
      onChange={(event) => {
        const next = event.target.value;
        if (next) {
          router.push(gardenHref(next, ownerToday));
        }
      }}
      className="bg-transparent font-mono text-xs tabular-nums focus:outline-none"
    />
  );
}
