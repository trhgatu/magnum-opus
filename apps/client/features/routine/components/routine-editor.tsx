"use client";

import type { RoutineDetailResponse, RoutineResponse } from "@repo/contracts";
import { ArrowRight, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useEffect,
  useId,
  useState,
  useTransition,
} from "react";

import { ConflictAlert } from "@/components/system/conflict-alert";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createRoutine,
  reloadRoutine,
  updateRoutineTitle,
} from "@/features/routine/actions/routine";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { notifySuccess } from "@/lib/toast";
import { cn } from "@/lib/utils";

type PersistedRoutine = Pick<RoutineResponse, "id" | "title" | "revision">;

/**
 * Trang tạo mới dùng form một mình; đổi tên Nếp sinh hoạt có sẵn thì form
 * nằm trong sheet ở trang chi tiết, và sheet quyết định việc đóng sau khi
 * lưu/hủy.
 */
type RoutineEditorProps =
  | { initialRoutine?: undefined }
  | {
      initialRoutine: PersistedRoutine;
      onSaved: (routine: RoutineResponse) => void;
      onCancel: () => void;
      onDirtyChange?: (isDirty: boolean) => void;
      /** Đã tải bản mới nhất khi xung đột: trang phía sau cũng phải dùng nó. */
      onLatestLoaded?: (routine: RoutineDetailResponse) => void;
    };

export function RoutineEditor(props: RoutineEditorProps) {
  const { initialRoutine } = props;
  const inSheet = props.initialRoutine !== undefined;
  const titleId = useId();
  const router = useRouter();
  const [persistedRoutine, setPersistedRoutine] = useState(initialRoutine);
  const [title, setTitle] = useState(initialRoutine?.title ?? "");
  const [message, setMessage] = useState<string>();
  const [hasConflict, setHasConflict] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string>();
  const [isEditable, setIsEditable] = useState(true);
  const [isPending, startTransition] = useTransition();

  const isDirty = title !== (persistedRoutine?.title ?? "");
  const leaveDialog = useUnsavedChangesWarning(isDirty);
  const onDirtyChange = inSheet ? props.onDirtyChange : undefined;
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);
  const onLatestLoaded = inSheet ? props.onLatestLoaded : undefined;

  const finishSaving = (routine: RoutineResponse) => {
    if (props.initialRoutine !== undefined) {
      void notifySuccess(`Đã cập nhật "${routine.title}"`);
      props.onSaved(routine);
      return;
    }
    void notifySuccess(`Đã tạo "${routine.title}"`);
    router.push(`/routines/${routine.id}`);
    router.refresh();
  };

  const applyPersistedRoutine = (routine: PersistedRoutine) => {
    setPersistedRoutine(routine);
    setTitle(routine.title);
    setMessage(undefined);
    setHasConflict(false);
    setRecoveryError(undefined);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isEditable) return;
    setMessage(undefined);
    setRecoveryError(undefined);

    startTransition(async () => {
      const result = persistedRoutine
        ? await updateRoutineTitle({
            id: persistedRoutine.id,
            title,
            expectedRevision: persistedRoutine.revision,
          })
        : await createRoutine({ title });

      if (result.status === "error") {
        setMessage(result.message);
        setHasConflict(result.code === "ROUTINE_REVISION_CONFLICT");
        return;
      }

      finishSaving(result.routine);
    });
  };

  const resolveConflict = (keepLocal: boolean) => {
    if (!persistedRoutine) {
      return;
    }

    setRecoveryError(undefined);

    startTransition(async () => {
      const latest = await reloadRoutine(persistedRoutine.id);

      if (latest.status === "error") {
        setRecoveryError(latest.message);
        return;
      }
      onLatestLoaded?.(latest.routine);

      if (!keepLocal) {
        applyPersistedRoutine(latest.routine);
        setIsEditable(latest.routine.isActive);
        if (!latest.routine.isActive) {
          setMessage(
            "Nếp sinh hoạt không còn ở trạng thái có thể chỉnh sửa. Nội dung mới nhất đã được hiển thị để xem qua.",
          );
        }
        return;
      }

      if (!latest.routine.isActive) {
        setPersistedRoutine(latest.routine);
        setHasConflict(false);
        setIsEditable(false);
        setMessage(
          "Nếp sinh hoạt đã được lưu trữ ở nơi khác. Nội dung đang viết vẫn được giữ trên màn hình để sao chép.",
        );
        return;
      }

      const result = await updateRoutineTitle({
        id: latest.routine.id,
        title,
        expectedRevision: latest.routine.revision,
      });

      if (result.status === "error") {
        setMessage(result.message);
        setHasConflict(result.code === "ROUTINE_REVISION_CONFLICT");
        setRecoveryError(
          result.code === "ROUTINE_REVISION_CONFLICT"
            ? "Nếp sinh hoạt lại thay đổi trong lúc xử lý. Nội dung đang viết vẫn được giữ."
            : result.message,
        );
        return;
      }

      finishSaving(result.routine);
    });
  };

  const alertsSection = (
    <>
      {hasConflict ? (
        <ConflictAlert
          title="Nếp sinh hoạt đã được thay đổi ở nơi khác"
          description="Nội dung đang viết vẫn còn nguyên trên màn hình. Chọn bản mới nhất để bỏ phần đang viết, hoặc chủ động ghi nội dung này lên revision mới nhất."
          busy={isPending}
          recoveryError={recoveryError}
          onUseLatest={() => resolveConflict(false)}
          onKeepLocal={() => resolveConflict(true)}
        />
      ) : message ? (
        <Alert variant="destructive">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
    </>
  );

  const titleField = (
    <div className={cn("space-y-3", !inSheet && "pb-2")}>
      <div className="flex items-center justify-between gap-3">
        <Label
          htmlFor={titleId}
          className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase"
        >
          Tên Nếp sinh hoạt
        </Label>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {title.length}/200
        </span>
      </div>
      <Input
        id={titleId}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={200}
        required
        disabled={isPending}
        placeholder="Ví dụ: Khởi động ngày mới"
        className={
          inSheet
            ? "h-12 text-base"
            : "h-auto rounded-none border-0 bg-transparent px-0 py-1 font-display text-3xl font-medium tracking-[-0.02em] shadow-none placeholder:font-normal placeholder:text-muted-foreground/35 focus-visible:ring-0 sm:text-4xl md:text-4xl dark:bg-transparent"
        }
        autoFocus
      />
    </div>
  );

  const actionButtons = (
    <>
      {props.initialRoutine !== undefined ? (
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isPending}
          onClick={props.onCancel}
        >
          Hủy
        </Button>
      ) : (
        <Link
          href="/routines"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Hủy
        </Link>
      )}
      <Button type="submit" size="lg" disabled={isPending || !isEditable}>
        {inSheet ? (
          <Save aria-hidden="true" />
        ) : (
          <ArrowRight aria-hidden="true" />
        )}
        {isPending
          ? "Đang lưu…"
          : inSheet
            ? "Lưu thay đổi"
            : "Tạo Nếp sinh hoạt"}
      </Button>
    </>
  );

  if (inSheet) {
    return (
      <form onSubmit={submit} className="space-y-6" aria-busy={isPending}>
        {leaveDialog}
        {alertsSection}
        {titleField}
        <footer className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
          {actionButtons}
        </footer>
      </form>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8"
      aria-busy={isPending}
    >
      {leaveDialog}

      <div className="min-w-0 space-y-6 rounded-3xl border bg-card/70 p-6 shadow-sm sm:p-10">
        {alertsSection}
        {titleField}
        <p className="border-t border-border/70 pt-5 text-sm leading-6 text-muted-foreground">
          Một tên ngắn, gợi đúng khoảnh khắc Nếp sinh hoạt sẽ được thực hiện.
        </p>
      </div>

      <aside className="space-y-5 rounded-2xl border bg-card/70 p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Bước tiếp theo
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            Sau khi tạo, các Thói quen sẽ được chọn và sắp xếp trong trang chi
            tiết để hình thành Nếp sinh hoạt hoàn chỉnh.
          </p>
        </div>

        <footer className="flex flex-col-reverse gap-2.5 border-t border-border/70 pt-5 [&>*]:w-full">
          {actionButtons}
        </footer>
      </aside>
    </form>
  );
}
