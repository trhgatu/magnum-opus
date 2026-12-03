import { Skeleton } from "@/components/ui/skeleton";

export function MemoryMetaSkeleton() {
  return (
    <span className="inline-flex" role="status" aria-live="polite">
      <span className="sr-only">Đang tải thông tin ký ức…</span>
      <Skeleton className="h-5 w-48" aria-hidden="true" />
    </span>
  );
}

function MemoryRowsSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <Skeleton className="h-10 w-24" />
      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-2.5 rounded-2xl border px-5 py-5 sm:px-6"
          >
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MemoryListSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Đang tải ký ức…</span>
      <MemoryRowsSkeleton />
    </div>
  );
}

function PageHeaderSkeleton({ action = true }: { action?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex flex-wrap items-end justify-between gap-5"
    >
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-11 w-56" />
        <Skeleton className="h-5 w-64" />
      </div>
      {action ? <Skeleton className="h-10 w-40 rounded-lg" /> : null}
    </div>
  );
}

export function MemoryCollectionSkeleton() {
  return (
    <section className="flex flex-col gap-8" role="status" aria-live="polite">
      <span className="sr-only">Đang tải ký ức…</span>
      <PageHeaderSkeleton />
      <div aria-hidden="true" className="flex flex-col gap-4">
        <Skeleton className="h-3 w-28" />
        <div className="flex flex-col gap-3 lg:flex-row">
          <Skeleton className="h-10 flex-1 rounded-lg" />
          <Skeleton className="h-10 w-72 rounded-xl" />
        </div>
      </div>
      <MemoryRowsSkeleton />
    </section>
  );
}

export function MemoryDetailSkeleton() {
  return (
    <article
      className="flex w-full flex-col gap-8"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">Đang mở ký ức…</span>
      <Skeleton aria-hidden="true" className="h-4 w-28" />
      <PageHeaderSkeleton />
      <div aria-hidden="true" className="flex max-w-3xl flex-col gap-4">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-11/12" />
        <Skeleton className="h-6 w-4/5" />
      </div>
    </article>
  );
}

export function MemoryFormSkeleton() {
  return (
    <section className="flex flex-col gap-8" role="status" aria-live="polite">
      <span className="sr-only">Đang chuẩn bị biểu mẫu ký ức…</span>
      <Skeleton aria-hidden="true" className="h-4 w-28" />
      <PageHeaderSkeleton action={false} />
      <div
        aria-hidden="true"
        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8"
      >
        <div className="flex flex-col gap-7 rounded-3xl border bg-card/70 p-6 sm:p-10">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
        <div className="flex flex-col gap-5 rounded-2xl border bg-card/70 p-5 sm:p-6">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <div className="flex flex-col gap-2.5 border-t border-border/70 pt-5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
