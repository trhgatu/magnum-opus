"use client";

import type {
  GardenLanternResponse,
  GardenTreeResponse,
} from "@repo/contracts";
import { formatDayLabel } from "../lib/garden-date";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";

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
  light: number;
}
const chip =
  "rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const chipOn = "border-primary bg-primary text-primary-foreground";

export function GardenView({ trees, lanterns, today, light }: GardenViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = trees.find((tree) => tree.id === selectedId) ?? null;
  const labels = lanternLabels(lanterns);
  const selectedLantern =
    lanterns.find((lantern) => lantern.id === selectedId) ?? null;

  return (
    <>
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
            Kéo để xoay, kéo chuột phải hoặc dùng hai ngón tay để di chuyển.
            Cuộn hoặc chụm hai ngón để thu phóng. Chạm vào cây hay đèn để nghe
            nó kể.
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
    </>
  );
}
