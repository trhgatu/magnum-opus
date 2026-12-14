"use client";

import type { ProjectCycleResponse } from "@repo/contracts";
import type { ReactNode } from "react";
import { useState } from "react";

import { ProjectClosedCycleCard } from "@/features/project/components/project-closed-cycle-card";
import { ProjectClosedCyclesPagination } from "@/features/project/components/project-closed-cycles-pagination";

/** FR-PRJ-017: Cycle đã đóng là lịch sử bất biến — chỉ đọc, không có
 * thao tác nào. Thứ tự (mới nhất trước) do API quyết định; chỉ render một
 * trang Cycle tại một thời điểm để lịch sử dài không tạo danh sách DOM lớn. */
const PAGE_SIZE = 10;

export function ProjectClosedCycles({
  cycles,
  timeZone,
  activityByCycle = {},
}: {
  /** null khi không tải được danh sách — báo lỗi ngay trong mục này thay
   * vì làm như Project chưa từng có Cycle nào đóng. */
  cycles: ProjectCycleResponse[] | null;
  timeZone: string;
  /** "Hoạt động của vòng" theo id Cycle — chỉ vòng có snapshot. */
  activityByCycle?: Record<string, ReactNode>;
}) {
  const [page, setPage] = useState(1);

  if (cycles === null) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Chưa tải được những vòng đã khép. Tải lại trang để thử lại.
      </p>
    );
  }

  if (cycles.length === 0) return null;

  const totalPages = Math.ceil(cycles.length / PAGE_SIZE);
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleCycles = cycles.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <section
      aria-labelledby="project-closed-cycles"
      className="flex flex-col gap-3"
    >
      <h2
        id="project-closed-cycles"
        className="font-display text-2xl font-medium"
      >
        Những vòng đã khép
      </h2>

      <ProjectClosedCyclesPagination
        page={currentPage}
        totalPages={totalPages}
        totalCycles={cycles.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
      {visibleCycles.map((cycle) => (
        <ProjectClosedCycleCard
          key={cycle.id}
          cycle={cycle}
          timeZone={timeZone}
          activity={activityByCycle[cycle.id]}
        />
      ))}
      <ProjectClosedCyclesPagination
        page={currentPage}
        totalPages={totalPages}
        totalCycles={cycles.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </section>
  );
}
