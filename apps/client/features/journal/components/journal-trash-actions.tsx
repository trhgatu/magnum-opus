"use client";

import { RotateCcw, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  changeJournalEntryState,
  emptyJournalTrash,
} from "@/features/journal/actions/journal";
import { notifySuccess } from "@/lib/toast";

const JournalEmptyTrashDialog = dynamic(
  () =>
    import("./journal-empty-trash-dialog").then(
      (module) => module.JournalEmptyTrashDialog,
    ),
  { ssr: false },
);

export function JournalTrashRestoreButton({
  entryId,
  title,
  revision,
}: {
  entryId: string;
  title: string | null;
  revision: number;
}) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const restore = () => {
    setError(undefined);
    startTransition(async () => {
      const result = await changeJournalEntryState({
        id: entryId,
        action: "restore",
        expectedRevision: revision,
      });

      if (result.status === "error") {
        setError(result.message);
        return;
      }

      const label = title ? `"${title}"` : "trang";
      void notifySuccess(`Đã khôi phục ${label}`);
      router.refresh();
    });
  };

  return (
    <div className="flex shrink-0 flex-col items-end gap-1.5 self-start sm:self-center">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={restore}
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        {isPending ? "Đang khôi phục…" : "Khôi phục"}
      </Button>
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function JournalEmptyTrashButton({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const handleEmptyTrash = () => {
    setConfirmOpen(false);
    setError(undefined);
    startTransition(async () => {
      const result = await emptyJournalTrash();

      if (result.status === "error") {
        setError(result.message);
        return;
      }

      void notifySuccess(
        result.deletedCount > 0
          ? `Đã xóa vĩnh viễn ${result.deletedCount} trang trong thùng rác`
          : "Thùng rác đã trống",
      );
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={disabled || isPending}
        onClick={() => setConfirmOpen(true)}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        {isPending ? "Đang dọn…" : "Dọn sạch thùng rác"}
      </Button>
      {confirmOpen ? (
        <JournalEmptyTrashDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          onConfirm={handleEmptyTrash}
        />
      ) : null}
      {error ? (
        <Alert variant="destructive" role="alert" className="max-w-md">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
