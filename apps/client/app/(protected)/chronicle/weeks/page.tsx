import { redirect } from "next/navigation";
import { getToday } from "@/features/today/api/today";
import { weekHref } from "@/features/chronicle/lib/week";
export default async function CurrentWeek() {
  redirect(weekHref((await getToday()).date));
}
