import type { GardenResponse } from "@repo/contracts";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Sprout } from "lucide-react";

import { ContextHero } from "@/components/system/context-hero";
import { EmptyState } from "@/components/system/empty-state";
import { getGarden } from "@/features/garden/api/garden";
import { GardenView } from "@/features/garden/components/garden-view";
import { getToday } from "@/features/today/api/today";
import { ApiError } from "@/lib/api";

export const metadata: Metadata = {
  title: "Khu vườn",
  robots: {
    index: false,
    follow: false,
  },
};

const CALENDAR_DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

async function loadGarden(
  at?: string,
): Promise<{ garden: GardenResponse; ownerToday: string } | null> {
  try {
    if (!at) {
      const garden = await getGarden();
      return { garden, ownerToday: garden.today };
    }

    const [garden, today] = await Promise.all([getGarden(at), getToday()]);
    return { garden, ownerToday: today.date };
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.code === "GARDEN_DATE_IN_FUTURE" || error.status === 400)
    ) {
      return null;
    }

    throw error;
  }
}

export default async function GardenPage({
  searchParams,
}: {
  searchParams: Promise<{ at?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawAt = typeof params.at === "string" ? params.at : undefined;

  if (rawAt !== undefined && !CALENDAR_DAY_PATTERN.test(rawAt)) {
    redirect("/garden");
  }

  const loaded = await loadGarden(rawAt);
  if (!loaded) {
    redirect("/garden");
  }

  const { garden, ownerToday } = loaded;
  const isTimeTravel = Boolean(rawAt && garden.today < ownerToday);

  return (
    <section className="flex flex-col gap-7" aria-labelledby="garden-heading">
      <ContextHero
        id="garden-heading"
        icon={Sprout}
        eyebrow="Garden"
        title="Khu vườn"
        description="Mỗi thói quen là một cây, mọc lên từ những tuần đã chăm. Nghỉ thì đứng yên, quay lại thì mọc tiếp."
      />

      {garden.trees.length > 0 || garden.lanterns.length > 0 || isTimeTravel ? (
        <GardenView
          trees={garden.trees}
          lanterns={garden.lanterns}
          today={garden.today}
          ownerToday={ownerToday}
          light={garden.light}
        />
      ) : (
        <EmptyState
          title="Vườn còn trống"
          description="Mỗi thói quen tạo ở Forge sẽ được gieo thành một cây ở đây."
          action={
            <Link
              href="/habits/new"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Tạo thói quen
            </Link>
          }
        />
      )}
    </section>
  );
}
