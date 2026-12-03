import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/system/page-heading";
import { HabitEditor } from "@/features/habit/components/habit-editor";

export const metadata: Metadata = {
  title: "Tạo thói quen",
  robots: { index: false, follow: false },
};

export default function NewHabitPage() {
  return (
    <section
      className="flex flex-col gap-8"
      aria-labelledby="new-habit-heading"
    >
      <Link
        href="/habits"
        className="inline-flex items-center gap-1.5 self-start rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Tất cả thói quen
      </Link>

      <PageHeading
        id="new-habit-heading"
        eyebrow="Forge · Thói quen mới"
        title="Tạo một thói quen"
        description="Định nghĩa một hành động đủ rõ để thực hiện và một nhịp đủ thực tế để quay lại vào ngày tiếp theo."
      />
      <HabitEditor />
    </section>
  );
}
