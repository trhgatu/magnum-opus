"use client";

import { RotateCcw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  changeJournalEntryState,
  emptyJournalTrash,
} from "@/features/journal/actions/journal";
import { notifySuccess } from "@/lib/toast";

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
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const handleEmptyTrash = () => {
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
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={disabled || isPending}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            {isPending ? "Đang dọn…" : "Dọn sạch thùng rác"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Dọn sạch thùng rác?</AlertDialogTitle>
            <AlertDialogDescription>
              Tất cả trang nhật ký trong thùng rác sẽ bị xóa vĩnh viễn và không
              thể khôi phục.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Giữ lại</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleEmptyTrash}>
              Xóa vĩnh viễn tất cả
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {error ? (
        <Alert variant="destructive" role="alert" className="max-w-md">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
