"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkResult, searchLibrary, searchAccount } from "./actions";
import {
  keyOf,
  labels,
  mergeHits,
  size,
  sources,
  type Batch,
  type Hit,
  type Source,
} from "./model";

type Scope = Source | "all";
export default function SearchDialog({
  ownerId,
  close,
}: {
  ownerId: string;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [pages, setPages] = useState<Batch[]>([]);
  const [failed, setFailed] = useState<Source[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [removed, setRemoved] = useState<string[]>([]);
  const request = useRef(0);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    input.current?.focus();
    async function hide() {
      if (document.hidden) {
        el.style.visibility = "hidden";
        return;
      }
      try {
        if ((await searchAccount()) === ownerId) {
          el.style.visibility = "";
          return;
        }
      } catch {
        /* Close if the active session cannot be verified. */
      }
      el.close();
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
    };
  }, [ownerId]);
  const active = sources.filter(
    (source) => scope === "all" || source === scope,
  );
  const selected = pages.filter((p) => active.includes(p.source));
  const missing = failed.filter((source) => active.includes(source));
  const latest = (source: Source) =>
    pages.filter((p) => p.source === source).at(-1);
  const more = active.filter((source) => latest(source)?.more);
  // Only show the prefix that no unseen page can precede.
  const limit = Math.min(...more.map((source) => latest(source)!.page * size));
  const hits = mergeHits(selected)
    .slice(0, limit)
    .filter((hit) => !removed.includes(keyOf(hit)));
  const summary = active
    .map((source) => {
      const count = latest(source)?.total ?? 0;
      const deleted = removed.filter((key) =>
        key.startsWith(source + "/"),
      ).length;
      return labels[source] + " (" + Math.max(0, count - deleted) + ")";
    })
    .join(" · ");
  const searched = pages.length > 0 || failed.length > 0;
  function clear() {
    request.current++;
    setBusy(false);
    setPages([]);
    setFailed([]);
    setRemoved([]);
    setNotice("");
  }
  async function load(wanted: Source[], restart = false) {
    if (restart) clear();
    const seq = ++request.current;
    setBusy(true);
    setNotice("");
    const requests = Object.fromEntries(
      wanted.map((source) => [
        source,
        restart ? 1 : (latest(source)?.page ?? 0) + 1,
      ]),
    );
    try {
      const results = await searchLibrary(ownerId, query.trim(), requests);
      if (seq !== request.current || !dialog.current?.open) return;
      if (!results) {
        close();
        return;
      }
      setPages((old) => [
        ...old,
        ...results.filter((r): r is Batch => "items" in r),
      ]);
      setFailed((old) => [
        ...old.filter((s) => !wanted.includes(s)),
        ...results.filter((r) => "failed" in r).map((r) => r.source),
      ]);
    } catch {
      if (seq === request.current)
        setFailed((old) => [...new Set([...old, ...wanted])]);
    } finally {
      if (seq === request.current) setBusy(false);
    }
  }
  async function open(hit: Hit, link: HTMLAnchorElement) {
    const seq = ++request.current;
    setBusy(true);
    setNotice("");
    try {
      const status = await checkResult(ownerId, hit.source, hit.id);
      if (seq !== request.current || !dialog.current?.open) return;
      if (status === "account") {
        close();
        return;
      }
      if (status === "gone") {
        setRemoved((old) => [...old, keyOf(hit)]);
        setNotice("Bài này không còn khả dụng.");
        return;
      }
      if (status === "ok") {
        dialog.current?.close();
        // Route through the normal link so unsaved editor changes still trigger a warning.
        link.click();
        return;
      }
      setNotice("Chưa mở được bài. Hãy thử lại.");
    } catch {
      if (seq === request.current) setNotice("Chưa mở được bài. Hãy thử lại.");
    } finally {
      if (seq === request.current) setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      onClose={close}
      aria-labelledby="search-title"
      className="fixed inset-0 m-auto max-h-[88dvh] w-[min(40rem,94vw)] rounded-2xl border bg-background text-foreground shadow-xl backdrop:bg-black/40"
    >
      <div className="sticky top-0 z-10 space-y-3 border-b bg-background p-5">
        <div className="flex items-center justify-between">
          <h2 id="search-title" className="font-display text-2xl">
            Tìm kiếm
          </h2>
          <Button variant="ghost" onClick={() => dialog.current?.close()}>
            Đóng
          </Button>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (busy || !query.trim()) return;
            const wanted = active.filter((s) => !latest(s));
            if (wanted.length) void load(wanted);
            else void load(active, true);
          }}
        >
          <Input
            ref={input}
            type="search"
            autoComplete="off"
            aria-label="Từ khóa"
            placeholder="Tìm trong Nhật ký và Ký ức"
            value={query}
            onChange={(e) => {
              clear();
              setQuery(e.target.value);
            }}
          />
          <Button disabled={busy || !query.trim()} type="submit">
            Tìm
          </Button>
        </form>
        <div className="flex flex-wrap gap-1">
          {(["all", ...sources] as const).map((s) => (
            <Button
              size="sm"
              variant={scope === s ? "secondary" : "ghost"}
              aria-pressed={scope === s}
              key={s}
              onClick={() => {
                setNotice("");
                setScope(s);
              }}
            >
              {s === "all" ? "Tất cả" : labels[s]}
            </Button>
          ))}
        </div>
      </div>
      <div className="space-y-3 p-5">
        <div role="status" className="text-sm text-muted-foreground">
          {busy
            ? "Đang tải…"
            : notice ||
              (!searched
                ? "Nhập từ khóa rồi nhấn Enter hoặc chọn Tìm."
                : missing.length
                  ? "Kết quả chưa đầy đủ."
                  : active.some((s) => !latest(s))
                    ? "Nhấn Tìm để tìm trong nguồn đã chọn."
                    : !hits.length
                      ? "Không tìm thấy kết quả."
                      : summary + " · Mới nhất trước")}
        </div>
        {missing.map((s) => (
          <Button
            key={s}
            variant="outline"
            disabled={busy}
            onClick={() => void load([s])}
          >
            Thử lại {labels[s]}
          </Button>
        ))}
        <ul className="divide-y">
          {hits.map((hit) => (
            <li key={keyOf(hit)}>
              <button
                type="button"
                disabled={busy}
                className="block w-full rounded-lg p-3 text-left break-words hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                onClick={(e) =>
                  void open(
                    hit,
                    e.currentTarget.nextElementSibling as HTMLAnchorElement,
                  )
                }
              >
                <span className="text-xs text-muted-foreground">
                  {labels[hit.source]} · Tạo ngày {hit.date}
                </span>
                <strong className="mt-1 block truncate">{hit.title}</strong>
                <span className="line-clamp-2 text-sm text-muted-foreground">
                  {hit.excerpt}
                </span>
              </button>
              <Link
                hidden
                prefetch={false}
                href={
                  (hit.source === "journal" ? "/journal/" : "/memories/") +
                  hit.id
                }
              >
                {hit.title}
              </Link>
            </li>
          ))}
        </ul>
        {more.length > 0 && !missing.length && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => void load(more)}
          >
            Xem thêm
          </Button>
        )}
      </div>
    </dialog>
  );
}
