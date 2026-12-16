export function formatDayLabel(day: string): string {
  const [year, month, date] = day.split("-");
  return `${date}/${month}/${year}`;
}

export function gardenHref(day: string, ownerToday: string): string {
  return day >= ownerToday ? "/garden" : `/garden?at=${day}`;
}
