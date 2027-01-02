import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/account/api/current-user";
import { readWeek } from "@/features/chronicle/actions/week";
import { WeeklyReflection } from "@/features/chronicle/components/weekly-reflection";
import { TodayRetry } from "@/features/today/components/today-retry";

export const metadata = {
  title: "Nhìn lại tuần · Chronicle",
  robots: { index: false, follow: false },
};
export default async function WeekPage({
  params,
  searchParams,
}: {
  params: Promise<{ monday: string }>;
  searchParams: Promise<{ day?: string }>;
}) {
  const [{ monday }, { day }, user] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);
  const week = await readWeek(monday, user.id);
  if (week === "session") redirect("/login");
  if (typeof week === "string")
    return (
      <section className="space-y-4">
        <h1 className="font-display text-3xl">
          {week === "invalid" ? "Không thể mở tuần này" : "Chưa tải được tuần"}
        </h1>
        {week === "failed" && <TodayRetry label="tuần" />}{" "}
        <Link href="/chronicle/weeks" className="underline">
          Về tuần này
        </Link>
      </section>
    );
  return (
    <WeeklyReflection
      key={user.id + week.start + week.asOf}
      owner={user.id}
      initial={week}
      requested={typeof day === "string" ? day : undefined}
    />
  );
}
