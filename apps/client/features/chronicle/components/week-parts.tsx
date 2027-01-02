import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
export const progress = (items: { done: boolean }[], unit: string) =>
  items.length
    ? items.filter((x) => x.done).length + "/" + items.length + " " + unit
    : "Không có lịch";

export function Source({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      className="block min-h-11 py-2 wrap-anywhere hover:text-primary hover:underline"
      href={href}
    >
      {children}{" "}
      <ArrowUpRight aria-hidden className="inline size-4 text-primary" />
    </a>
  );
}
export const sessionLabel = (done: boolean, day: string, today: string) =>
  done ? "Đủ" : day === today ? "Còn thời gian" : "Chưa đủ";
