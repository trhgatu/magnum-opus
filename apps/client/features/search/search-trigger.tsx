"use client";
import { lazy, Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
const SearchDialog = lazy(() => import("./search-dialog"));
export function SearchTrigger({ ownerId }: { ownerId: string }) {
  const [open, setOpen] = useState(false);
  function show() {
    if (
      !document.querySelector(
        'dialog[open],[role="dialog"][aria-modal="true"],[role="alertdialog"]',
      )
    )
      setOpen(true);
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !e.altKey &&
        !e.shiftKey &&
        !e.defaultPrevented
      ) {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <Button
        variant="ghost"
        type="button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k"
        title="Tìm kiếm (Ctrl/⌘ + K)"
        onClick={show}
      >
        Tìm kiếm
      </Button>
      {open && (
        <Suspense fallback={<span role="status">Đang mở…</span>}>
          <SearchDialog ownerId={ownerId} close={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
