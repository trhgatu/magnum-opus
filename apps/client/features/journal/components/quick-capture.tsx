"use client";
import { lazy, Suspense, useState } from "react";
import { Button } from "@/components/ui/button";

const CaptureDialog = lazy(() => import("./quick-capture-dialog"));
export function QuickCapture({ ownerId }: { ownerId: string }) {
  const [session, start] = useState(0);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-haspopup="dialog"
        onClick={() => {
          if (
            !document.querySelector(
              'dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"]',
            )
          )
            start((n) => n + 1);
        }}
      >
        Ghi nhanh
      </Button>
      {session > 0 && (
        <Suspense fallback={<span role="status">Đang mở…</span>}>
          <CaptureDialog key={session} ownerId={ownerId} />
        </Suspense>
      )}
    </>
  );
}
