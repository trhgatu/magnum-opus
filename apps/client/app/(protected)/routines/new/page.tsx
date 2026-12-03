import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/system/page-heading";
import { RoutineEditor } from "@/features/routine/components/routine-editor";

export const metadata: Metadata = {
  title: "Tạo Nếp sinh hoạt",
  robots: { index: false, follow: false },
};

export default function NewRoutinePage() {
  return (
    <section
      className="flex flex-col gap-8"
      aria-labelledby="new-routine-heading"
    >
      <Link
        href="/routines"
        className="inline-flex items-center gap-1.5 self-start rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Tất cả Nếp sinh hoạt
      </Link>

      <PageHeading
        id="new-routine-heading"
        eyebrow="Forge · Nếp sinh hoạt mới"
        title="Tạo một Nếp sinh hoạt"
        description="Định danh nghi thức trước, sau đó kết nối những Thói quen sẽ đưa nó từ ý định thành hành động."
      />
      <RoutineEditor />
    </section>
  );
}
