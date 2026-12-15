"use client";

import type {
  GardenLanternResponse,
  GardenTreeResponse,
} from "@repo/contracts";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  gardenStory,
  lanternLabels,
  lanternStory,
} from "@/features/garden/lib/garden-story";
import { cn } from "@/lib/utils";

const GardenScene = dynamic(() => import("./garden-scene"), {
  ssr: false,
  loading: () => (
    <Skeleton className="h-[clamp(360px,62vw,620px)] w-full rounded-none" />
  ),
});

interface GardenViewProps {
  trees: readonly GardenTreeResponse[];
  lanterns: readonly GardenLanternResponse[];
  today: string;
  ownerToday: string;
  light: number;
}
const chip =
  "rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const chipOn = "border-primary bg-primary text-primary-foreground";

function shiftDay(day: string, amount: number): string {
  const shifted = new Date(
    Date.parse(`${day}T00:00:00.000Z`) + amount * 86_400_000,
  );
  return shifted.toISOString().slice(0, 10);
}

function formatDayLabel(day: string): string {
  const [year, month, date] = day.split("-");
  return `${date}/${month}/${year}`;
}

function gardenHref(day: string, ownerToday: string): string {
  return day >= ownerToday ? "/garden" : `/garden?at=${day}`;
}

export function GardenView({
  trees,
  lanterns,
  today,
  ownerToday,
  light,
}: GardenViewProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = trees.find((tree) => tree.id === selectedId) ?? null;
  const labels = lanternLabels(lanterns);
  const selectedLantern =
    lanterns.find((lantern) => lantern.id === selectedId) ?? null;

  const isTimeTravel = today < ownerToday;
  const previousWeek = shiftDay(today, -7);
  const nextWeek = shiftDay(today, 7);

  return (
    <div className="flex flex-col gap-6">
      <nav
        aria-label="Mốc thời gian của khu vườn"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={gardenHref(previousWeek, ownerToday)}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ChevronLeft aria-hidden="true" />7 ngày trước
          </Link>

          <label className="inline-flex items-center gap-2 rounded-md border bg-background px-2.5 py-1 text-sm">
            <CalendarDays
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
            <span className="sr-only">Xem khu vườn tại ngày</span>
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
          </label>

          {isTimeTravel ? (
            <Link
              href={gardenHref(nextWeek, ownerToday)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              7 ngày sau
              <ChevronRight aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "pointer-events-none opacity-40",
              )}
            >
              7 ngày sau
              <ChevronRight aria-hidden="true" />
            </span>
          )}
        </div>

        {isTimeTravel ? (
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              Đang xem ngày {formatDayLabel(today)}
            </span>
            <Link
              href="/garden"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <RotateCcw aria-hidden="true" />
              Về hôm nay
            </Link>
          </div>
        ) : null}
      </nav>

      <div className="overflow-hidden rounded-3xl border shadow-sm">
        <GardenScene
          trees={trees}
          lanterns={lanterns}
          today={today}
          light={light}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>

      <div aria-live="polite" className="min-h-16 max-w-[70ch]">
        {selected ? (
          <div className="flex flex-col gap-2">
            <p className="font-display text-lg leading-7">
              {gardenStory(selected)}
            </p>
            <Link
              href={`/habits/${selected.subjectId}`}
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Mở thói quen
            </Link>
          </div>
        ) : selectedLantern ? (
          <div className="flex flex-col gap-2">
            <p className="font-display text-lg leading-7">
              {lanternStory(selectedLantern)}
            </p>
            <Link
              href={`/memories/${selectedLantern.memoryId}`}
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Mở ký ức
            </Link>
          </div>
        ) : trees.length === 0 && lanterns.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Ở ngày {formatDayLabel(today)}, vườn chưa có cây hay đèn nào.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Kéo để đi vòng quanh vườn, cuộn để lại gần, chạm vào một cây hay một
            đèn để nghe nó kể.
          </p>
        )}
      </div>

      {/* Danh sách cây: cách chọn cây bằng bàn phím và trình đọc màn hình. */}
      {trees.length ? (
        <section
          aria-labelledby="garden-trees-heading"
          className="flex flex-col gap-3"
        >
          <h2
            id="garden-trees-heading"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
          >
            Các cây trong vườn
          </h2>
          <ul className="flex flex-wrap gap-2">
            {trees.map((tree) => (
              <li key={tree.id}>
                <button
                  type="button"
                  aria-pressed={tree.id === selectedId}
                  onClick={() => setSelectedId(tree.id)}
                  className={cn(
                    chip,
                    tree.id === selectedId ? chipOn : "hover:bg-muted",
                  )}
                >
                  {tree.name}
                  {tree.bed ? <span> · {tree.bed.name}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {lanterns.length ? (
        <section
          aria-labelledby="garden-lanterns-heading"
          className="flex flex-col gap-3"
        >
          <h2
            id="garden-lanterns-heading"
            className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
          >
            Đèn lồng bên lối
          </h2>
          <ul className="flex flex-wrap gap-2">
            {lanterns.map((lantern) => (
              <li key={lantern.id}>
                <button
                  type="button"
                  aria-pressed={lantern.id === selectedId}
                  onClick={() => setSelectedId(lantern.id)}
                  className={cn(
                    chip,
                    lantern.id === selectedId ? chipOn : "hover:bg-muted",
                  )}
                >
                  {labels.get(lantern.id)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
