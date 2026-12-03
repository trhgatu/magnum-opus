"use client";

import type { MemoryDatePrecision, MemoryResponse } from "@repo/contracts";
import { BookOpenText, Save } from "lucide-react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createMemory,
  reloadMemory,
  updateMemory,
} from "@/features/memory/actions/memory";
import { MemoryDateField } from "@/features/memory/components/memory-date-field";
import {
  memoryOccurredOnInputValue,
  normalizeMemoryOccurredOnInput,
} from "@/features/memory/lib/memory-form";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { notifySuccess } from "@/lib/toast";
import { cn } from "@/lib/utils";

export interface MemoryCreationSeed {
  sourceJournalEntryId: string;
  title: string;
  content: string;
}

/**
 * Trang tạo mới dùng form một mình; sửa ký ức có sẵn thì form nằm trong
 * sheet ở trang chi tiết, và sheet quyết định việc đóng sau khi lưu/hủy.
 */
type MemoryEditorProps =
  | {
      initialMemory: MemoryResponse;
      creationSeed?: never;
      onSaved: (memory: MemoryResponse) => void;
      onCancel: () => void;
      onDirtyChange?: (isDirty: boolean) => void;
      /** Đã tải bản mới nhất khi xung đột: trang phía sau cũng phải dùng nó. */
      onLatestLoaded?: (memory: MemoryResponse) => void;
    }
  | {
      initialMemory?: undefined;
      creationSeed?: MemoryCreationSeed;
    };

export function MemoryEditor(props: MemoryEditorProps) {
  const { initialMemory, creationSeed } = props;
  const inSheet = props.initialMemory !== undefined;
  const titleId = useId();
  const contentId = useId();
  const router = useRouter();
  const [persistedMemory, setPersistedMemory] = useState(initialMemory);

  const [title, setTitle] = useState(
    initialMemory?.title ?? creationSeed?.title ?? "",
  );

  const [content, setContent] = useState(
    initialMemory?.content ?? creationSeed?.content ?? "",
  );

  const [precision, setPrecision] = useState<MemoryDatePrecision>(
    initialMemory?.occurredOnPrecision ?? "UNKNOWN",
  );

  const [occurredOnInput, setOccurredOnInput] = useState(() =>
    memoryOccurredOnInputValue(
      initialMemory?.occurredOn ?? null,
      initialMemory?.occurredOnPrecision ?? "UNKNOWN",
    ),
  );

  const [message, setMessage] = useState<string>();
  const [hasConflict, setHasConflict] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string>();
  const [isEditable, setIsEditable] = useState(
    !initialMemory || initialMemory.state === "ACTIVE",
  );
  const [isPending, startTransition] = useTransition();

  const isDirty =
    title !== (persistedMemory?.title ?? creationSeed?.title ?? "") ||
    content !== (persistedMemory?.content ?? creationSeed?.content ?? "") ||
    precision !== (persistedMemory?.occurredOnPrecision ?? "UNKNOWN") ||
    occurredOnInput !==
      (persistedMemory
        ? memoryOccurredOnInputValue(
            persistedMemory.occurredOn,
            persistedMemory.occurredOnPrecision,
          )
        : "");
  const leaveDialog = useUnsavedChangesWarning(isDirty);
  const onDirtyChange = inSheet ? props.onDirtyChange : undefined;
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);
  const onLatestLoaded = inSheet ? props.onLatestLoaded : undefined;

  const finishSaving = (memory: MemoryResponse) => {
    if (props.initialMemory !== undefined) {
      void notifySuccess(`Đã cập nhật "${memory.title}"`);
      props.onSaved(memory);
      return;
    }
    void notifySuccess(`Đã lưu ký ức "${memory.title}"`);
    router.push(`/memories/${memory.id}`);
    router.refresh();
  };

  const isEditing = Boolean(persistedMemory);

  const cancelHref = creationSeed
    ? `/journal/${creationSeed.sourceJournalEntryId}`
    : "/memories";

  const handlePrecisionChange = (nextPrecision: MemoryDatePrecision) => {
    setPrecision(nextPrecision);
    setOccurredOnInput("");
    setMessage(undefined);
    setHasConflict(false);
    setRecoveryError(undefined);
  };

  const applyPersistedMemory = (memory: MemoryResponse) => {
    setPersistedMemory(memory);
    setTitle(memory.title);
    setContent(memory.content);
    setPrecision(memory.occurredOnPrecision);
    setOccurredOnInput(
      memoryOccurredOnInputValue(memory.occurredOn, memory.occurredOnPrecision),
    );
    setMessage(undefined);
    setHasConflict(false);
    setRecoveryError(undefined);
    setIsEditable(memory.state === "ACTIVE");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isEditable) return;
    setMessage(undefined);
    setRecoveryError(undefined);

    const occurredOn = normalizeMemoryOccurredOnInput(
      occurredOnInput,
      precision,
    );

    if (!occurredOn) {
      setMessage("Thời điểm xảy ra chưa hợp lệ.");
      return;
    }

    startTransition(async () => {
      const result = persistedMemory
        ? await updateMemory({
            id: persistedMemory.id,
            title,
            content,
            occurredOn: occurredOn.occurredOn,
            occurredOnPrecision: occurredOn.occurredOnPrecision,
            expectedRevision: persistedMemory.revision,
          })
        : await createMemory({
            sourceJournalEntryId: creationSeed?.sourceJournalEntryId ?? null,
            title,
            content,
            occurredOn: occurredOn.occurredOn,
            occurredOnPrecision: occurredOn.occurredOnPrecision,
          });

      if (result.status === "error") {
        setMessage(result.message);

        setHasConflict(result.code === "MEMORY_REVISION_CONFLICT");

        return;
      }

      finishSaving(result.memory);
    });
  };

  const resolveConflict = (keepLocal: boolean) => {
    if (!persistedMemory) {
      return;
    }

    setRecoveryError(undefined);

    startTransition(async () => {
      const latest = await reloadMemory(persistedMemory.id);

      if (latest.status === "error") {
        setRecoveryError(latest.message);
        return;
      }
      onLatestLoaded?.(latest.memory);

      if (!keepLocal) {
        applyPersistedMemory(latest.memory);
        if (latest.memory.state !== "ACTIVE") {
          setMessage(
            "Ký ức không còn ở trạng thái có thể chỉnh sửa. Nội dung mới nhất đã được hiển thị để xem qua.",
          );
        }
        return;
      }

      if (latest.memory.state !== "ACTIVE") {
        setPersistedMemory(latest.memory);
        setHasConflict(false);
        setIsEditable(false);
        setMessage(
          "Ký ức không còn ở trạng thái có thể chỉnh sửa. Nội dung đang viết vẫn được giữ trên màn hình để sao chép.",
        );
        return;
      }

      const occurredOn = normalizeMemoryOccurredOnInput(
        occurredOnInput,
        precision,
      );

      if (!occurredOn) {
        setRecoveryError("Thời điểm xảy ra chưa hợp lệ.");
        return;
      }

      const result = await updateMemory({
        id: latest.memory.id,
        title,
        content,
        occurredOn: occurredOn.occurredOn,
        occurredOnPrecision: occurredOn.occurredOnPrecision,
        expectedRevision: latest.memory.revision,
      });

      if (result.status === "error") {
        setMessage(result.message);
        setHasConflict(result.code === "MEMORY_REVISION_CONFLICT");
        setRecoveryError(
          result.code === "MEMORY_REVISION_CONFLICT"
            ? "Ký ức lại thay đổi trong lúc xử lý. Nội dung đang viết vẫn được giữ."
            : result.message,
        );
        return;
      }

      finishSaving(result.memory);
    });
  };

  const alertsSection = (
    <>
      {creationSeed ? (
        <Alert className="border-primary/25 bg-primary/5">
          <BookOpenText aria-hidden="true" />
          <AlertTitle>Được kết tinh từ Nhật ký</AlertTitle>
          <AlertDescription>
            Nội dung đã được điền từ trang nguồn. Có thể chọn lọc và viết lại
            trước khi lưu. Nhật ký sẽ không bị thay đổi.{" "}
            <Link
              href={`/journal/${creationSeed.sourceJournalEntryId}`}
              className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              Mở trang nguồn
            </Link>
          </AlertDescription>
        </Alert>
      ) : null}

      {hasConflict ? (
        <ConflictAlert
          title="Ký ức đã được thay đổi ở nơi khác"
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

  const writingFields = (
    <>
      <div className="space-y-3 border-b border-border/70 pb-7">
        <div className="flex items-center justify-between gap-3">
          <Label
            htmlFor={titleId}
            className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase"
          >
            Tiêu đề
          </Label>
          <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {title.length} / 200 ký tự
          </p>
        </div>

        <Input
          id={titleId}
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
          disabled={isPending}
          placeholder="Tên của khoảnh khắc được lưu giữ"
          className="h-auto rounded-none border-0 bg-transparent px-0 py-1 font-display text-3xl font-medium tracking-[-0.02em] shadow-none placeholder:font-normal placeholder:text-muted-foreground/35 focus-visible:ring-0 sm:text-4xl md:text-4xl dark:bg-transparent"
          autoComplete="off"
          autoFocus={inSheet}
        />
      </div>

      <div className="space-y-3 pt-1">
        <Label
          htmlFor={contentId}
          className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase"
        >
          Nội dung
        </Label>

        <Textarea
          id={contentId}
          name="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
          disabled={isPending}
          placeholder="Điều gì đã xảy ra, cảm giác khi ấy ra sao, điều gì vẫn còn được nhớ..."
          className={cn(
            "resize-y rounded-none border-0 bg-transparent px-0 py-1 font-display text-base leading-8 shadow-none placeholder:font-normal placeholder:text-muted-foreground/40 focus-visible:ring-0 sm:text-lg md:text-lg dark:bg-transparent",
            inSheet ? "min-h-64" : "min-h-80 sm:min-h-96",
          )}
        />
      </div>
    </>
  );

  const actionButtons = (
    <>
      {props.initialMemory !== undefined ? (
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
          href={cancelHref}
          className={buttonVariants({
            variant: "outline",
            size: "lg",
          })}
          aria-disabled={isPending}
        >
          Hủy
        </Link>
      )}

      <Button type="submit" size="lg" disabled={isPending || !isEditable}>
        <Save data-icon="inline-start" aria-hidden="true" />

        {isPending ? "Đang lưu…" : isEditing ? "Lưu thay đổi" : "Lưu ký ức"}
      </Button>
    </>
  );

  if (inSheet) {
    return (
      <form onSubmit={handleSubmit} className="space-y-7" aria-busy={isPending}>
        {leaveDialog}
        {alertsSection}
        {writingFields}

        <MemoryDateField
          precision={precision}
          value={occurredOnInput}
          disabled={isPending}
          onPrecisionChange={handlePrecisionChange}
          onValueChange={setOccurredOnInput}
        />

        <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-end">
          {actionButtons}
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8"
      aria-busy={isPending}
    >
      {leaveDialog}

      <div className="min-w-0 space-y-6 rounded-3xl border bg-card/70 p-6 shadow-sm sm:p-10">
        {alertsSection}
        {writingFields}
      </div>

      <aside className="space-y-6 rounded-2xl border bg-card/70 p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
        <MemoryDateField
          embedded
          precision={precision}
          value={occurredOnInput}
          disabled={isPending}
          onPrecisionChange={handlePrecisionChange}
          onValueChange={setOccurredOnInput}
        />

        <div className="flex flex-col-reverse gap-2.5 border-t border-border/70 pt-5 [&>*]:w-full">
          {actionButtons}
        </div>
      </aside>
    </form>
  );
}
