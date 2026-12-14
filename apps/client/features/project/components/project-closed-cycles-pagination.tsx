import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ProjectClosedCyclesPagination({
  page,
  totalPages,
  totalCycles,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalCycles: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const firstCycle = (page - 1) * pageSize + 1;
  const lastCycle = Math.min(page * pageSize, totalCycles);

  return (
    <nav
      aria-label="Phân trang các vòng đã khép"
      className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="text-muted-foreground" aria-live="polite">
        <span>
          Hiển thị {firstCycle}–{lastCycle} / {totalCycles} vòng
        </span>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        <span>
          Trang {page} / {totalPages}
        </span>
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={page <= 1}
          aria-label="Trang trước"
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
          Trang trước
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={page >= totalPages}
          aria-label="Trang sau"
          onClick={() => onPageChange(page + 1)}
        >
          Trang sau
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
