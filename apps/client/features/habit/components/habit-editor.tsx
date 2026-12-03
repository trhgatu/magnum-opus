"use client";

import type {
  HabitFrequencyType,
  HabitResponse,
  HabitType,
} from "@repo/contracts";
import { Save } from "lucide-react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createHabit,
  reloadHabit,
  updateHabit,
} from "@/features/habit/actions/habit";
import { HabitQuitStartedAtPicker } from "@/features/habit/components/habit-quit-started-at-picker";
import { ISO_WEEKDAYS } from "@/features/habit/lib/habit-frequency";
import {
  quitStartedAtFromDate,
  todayAsLocalCalendarDate,
} from "@/features/habit/lib/habit-quit";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { notifySuccess } from "@/lib/toast";
import { cn } from "@/lib/utils";

/**
 * Trang tạo mới dùng form một mình; sửa thói quen có sẵn thì form nằm trong
 * sheet ở trang chi tiết, và sheet quyết định việc đóng sau khi lưu/hủy.
 */
type HabitEditorProps =
  | { initialHabit?: undefined }
  | {
      initialHabit: HabitResponse;
      onSaved: (habit: HabitResponse) => void;
      onCancel: () => void;
      onDirtyChange?: (isDirty: boolean) => void;
      /** Đã tải bản mới nhất khi xung đột: trang phía sau cũng phải dùng nó. */
      onLatestLoaded?: (habit: HabitResponse) => void;
    };

export function HabitEditor(props: HabitEditorProps) {
  const { initialHabit } = props;
  const inSheet = props.initialHabit !== undefined;
  const titleId = useId();
  const descriptionId = useId();
  const router = useRouter();
  const [persistedHabit, setPersistedHabit] = useState(initialHabit);
  const [type, setType] = useState<HabitType>(initialHabit?.type ?? "BUILD");
  const [title, setTitle] = useState(initialHabit?.title ?? "");
  const [description, setDescription] = useState(
    initialHabit?.description ?? "",
  );
  const [frequencyType, setFrequencyType] = useState<HabitFrequencyType>(
    initialHabit?.frequencyType ?? "DAILY",
  );
  const [days, setDays] = useState(initialHabit?.frequencyDays ?? []);
  const [quitStartedAt, setQuitStartedAt] = useState(
    initialHabit?.quitStartedAt ??
      quitStartedAtFromDate(todayAsLocalCalendarDate()),
  );
  const [message, setMessage] = useState<string>();
  const [hasConflict, setHasConflict] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string>();
  const [isEditable, setIsEditable] = useState(
    !initialHabit || initialHabit.state === "ACTIVE",
  );
  const [isPending, startTransition] = useTransition();

  const isDirty =
    type !== (persistedHabit?.type ?? "BUILD") ||
    title !== (persistedHabit?.title ?? "") ||
    description !== (persistedHabit?.description ?? "") ||
    (type === "BUILD"
      ? frequencyType !== (persistedHabit?.frequencyType ?? "DAILY") ||
        JSON.stringify([...days].sort()) !==
          JSON.stringify([...(persistedHabit?.frequencyDays ?? [])].sort())
      : quitStartedAt !== (persistedHabit?.quitStartedAt ?? quitStartedAt));
  const leaveDialog = useUnsavedChangesWarning(isDirty);
  const onDirtyChange = inSheet ? props.onDirtyChange : undefined;
  useEffect(() => onDirtyChange?.(isDirty), [isDirty, onDirtyChange]);
  const onLatestLoaded = inSheet ? props.onLatestLoaded : undefined;

  const finishSaving = (habit: HabitResponse) => {
    if (props.initialHabit !== undefined) {
      void notifySuccess(`Đã cập nhật "${habit.title}"`);
      props.onSaved(habit);
      return;
    }
    void notifySuccess(`Đã tạo "${habit.title}"`);
    router.push(`/habits/${habit.id}`);
    router.refresh();
  };

  const toggleDay = (day: number) =>
    setDays((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day],
    );

  const applyPersistedHabit = (habit: HabitResponse) => {
    setPersistedHabit(habit);
    setType(habit.type);
    setTitle(habit.title);
    setDescription(habit.description ?? "");
    setFrequencyType(habit.frequencyType ?? "DAILY");
    setDays(habit.frequencyDays);
    setQuitStartedAt(
      habit.quitStartedAt ?? quitStartedAtFromDate(todayAsLocalCalendarDate()),
    );
    setMessage(undefined);
    setHasConflict(false);
    setRecoveryError(undefined);
    setIsEditable(habit.state === "ACTIVE");
  };

  const buildFormInput = () =>
    type === "BUILD"
      ? ({
          type: "BUILD",
          title,
          description,
          frequencyType,
          frequencyDays: days,
        } as const)
      : ({ type: "QUIT", title, description, quitStartedAt } as const);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isEditable) return;
    setMessage(undefined);
    setRecoveryError(undefined);
    startTransition(async () => {
      const input = buildFormInput();
      const result = persistedHabit
        ? await updateHabit({
            ...input,
            id: persistedHabit.id,
            expectedRevision: persistedHabit.revision,
          })
        : await createHabit(input);
      if (result.status === "error") {
        setMessage(result.message);
        setHasConflict(result.code === "HABIT_REVISION_CONFLICT");
        return;
      }
      finishSaving(result.habit);
    });
  };

  const resolveConflict = (keepLocal: boolean) => {
    if (!persistedHabit) {
      return;
    }

    setRecoveryError(undefined);

    startTransition(async () => {
      const latest = await reloadHabit(persistedHabit.id);

      if (latest.status === "error") {
        setRecoveryError(latest.message);
        return;
      }
      onLatestLoaded?.(latest.habit);

      if (!keepLocal) {
        applyPersistedHabit(latest.habit);
        if (latest.habit.state !== "ACTIVE") {
          setMessage(
            "Thói quen không còn ở trạng thái có thể chỉnh sửa. Nội dung mới nhất đã được hiển thị để xem qua.",
          );
        }
        return;
      }

      if (latest.habit.state !== "ACTIVE") {
        setPersistedHabit(latest.habit);
        setHasConflict(false);
        setIsEditable(false);
        setMessage(
          "Thói quen đã được lưu trữ ở nơi khác. Nội dung đang viết vẫn được giữ trên màn hình để sao chép.",
        );
        return;
      }

      const result = await updateHabit({
        ...buildFormInput(),
        id: latest.habit.id,
        expectedRevision: latest.habit.revision,
      });

      if (result.status === "error") {
        setMessage(result.message);
        setHasConflict(result.code === "HABIT_REVISION_CONFLICT");
        setRecoveryError(
          result.code === "HABIT_REVISION_CONFLICT"
            ? "Thói quen lại thay đổi trong lúc xử lý. Nội dung đang viết vẫn được giữ."
            : result.message,
        );
        return;
      }

      finishSaving(result.habit);
    });
  };

  const alertsSection = (
    <>
      {hasConflict ? (
        <ConflictAlert
          title="Thói quen đã được thay đổi ở nơi khác"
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

  const primaryFields = (
    <>
      {/* Loại thói quen không đổi được sau khi tạo: sửa thì không hiện. */}
      {inSheet ? null : (
        <div className="space-y-3">
          <Label className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
            Loại thói quen
          </Label>
          <div
            role="radiogroup"
            aria-label="Loại thói quen"
            className="grid gap-3 sm:grid-cols-2"
          >
            {(
              [
                {
                  value: "BUILD",
                  title: "Xây dựng điều tốt",
                  description: "Lặp lại một hành động theo lịch.",
                },
                {
                  value: "QUIT",
                  title: "Từ bỏ điều xấu",
                  description: "Đếm số ngày không tái phạm.",
                },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={type === option.value}
                aria-label={option.title}
                disabled={isPending}
                onClick={() => setType(option.value)}
                className={cn(
                  "rounded-2xl border p-4 text-left transition-colors",
                  type === option.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/50",
                )}
              >
                <p className="font-medium">{option.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {option.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3 border-b border-border/70 pb-7">
        <div className="flex items-center justify-between gap-3">
          <Label
            htmlFor={titleId}
            className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase"
          >
            Tên thói quen
          </Label>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {title.length}/200
          </span>
        </div>
        <Input
          id={titleId}
          autoFocus={inSheet}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
          disabled={isPending}
          placeholder={
            type === "BUILD" ? "Ví dụ: Thiền 10 phút" : "Ví dụ: Bỏ hút thuốc"
          }
          className={
            inSheet
              ? "h-12 text-base"
              : "h-auto rounded-none border-0 bg-transparent px-0 py-1 font-display text-3xl font-medium tracking-[-0.02em] shadow-none placeholder:font-normal placeholder:text-muted-foreground/35 focus-visible:ring-0 sm:text-4xl md:text-4xl dark:bg-transparent"
          }
        />
      </div>

      <div className="space-y-3 pt-1">
        <Label
          htmlFor={descriptionId}
          className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase"
        >
          Ý nghĩa
        </Label>
        <Textarea
          id={descriptionId}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={isPending}
          placeholder="Vì sao thói quen này đáng được duy trì?"
          className={cn(
            "resize-y",
            inSheet
              ? "min-h-28"
              : "min-h-40 rounded-none border-0 bg-transparent px-0 py-1 font-display text-base leading-8 shadow-none placeholder:font-normal placeholder:text-muted-foreground/40 focus-visible:ring-0 sm:text-lg md:text-lg dark:bg-transparent",
          )}
        />
      </div>
    </>
  );

  const scheduleSection = (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {type === "BUILD" ? "Nhịp thực hiện" : "Mốc bắt đầu"}
        </p>
        {!inSheet ? (
          <p className="text-sm text-muted-foreground">
            {type === "BUILD"
              ? "Chọn lịch có thể duy trì trong đời sống thực."
              : "Ngày bắt đầu từ bỏ — có thể sửa lại sau này."}
          </p>
        ) : null}
      </div>

      {type === "BUILD" ? (
        <>
          <div className="space-y-2">
            <Label>Lịch thực hiện</Label>
            <Select
              value={frequencyType}
              onValueChange={(value) => {
                setFrequencyType(value as HabitFrequencyType);
                if (value === "DAILY") setDays([]);
              }}
              disabled={isPending}
            >
              <SelectTrigger
                className={cn(
                  "data-[size=default]:h-10 w-full bg-background",
                  inSheet && "sm:w-72",
                )}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DAILY">Mỗi ngày</SelectItem>
                <SelectItem value="WEEKLY">Theo ngày trong tuần</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {frequencyType === "WEEKLY" ? (
            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">
                Chọn ít nhất một ngày
              </legend>
              <div className="flex flex-wrap gap-2">
                {ISO_WEEKDAYS.map((day) => (
                  <Button
                    key={day.value}
                    type="button"
                    size="icon-lg"
                    variant={days.includes(day.value) ? "default" : "outline"}
                    aria-pressed={days.includes(day.value)}
                    disabled={isPending}
                    onClick={() => toggleDay(day.value)}
                    className="rounded-full"
                  >
                    {day.shortLabel}
                  </Button>
                ))}
              </div>
            </fieldset>
          ) : null}
        </>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="habit-quit-started-at">Bắt đầu từ ngày</Label>
          <HabitQuitStartedAtPicker
            value={quitStartedAt}
            disabled={isPending}
            onChange={setQuitStartedAt}
          />
        </div>
      )}
    </div>
  );

  const actionButtons = (
    <>
      {props.initialHabit !== undefined ? (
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
          href="/habits"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Hủy
        </Link>
      )}
      <Button type="submit" size="lg" disabled={isPending || !isEditable}>
        <Save aria-hidden="true" />
        {isPending ? "Đang lưu…" : inSheet ? "Lưu thay đổi" : "Tạo thói quen"}
      </Button>
    </>
  );

  if (inSheet) {
    return (
      <form onSubmit={submit} className="space-y-6" aria-busy={isPending}>
        {leaveDialog}
        {alertsSection}
        {primaryFields}
        <div className="border-t border-border/70 pt-6">{scheduleSection}</div>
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
        {primaryFields}
      </div>

      <aside className="space-y-6 rounded-2xl border bg-card/70 p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
        {scheduleSection}
        <footer className="flex flex-col-reverse gap-2.5 border-t border-border/70 pt-5 [&>*]:w-full">
          {actionButtons}
        </footer>
      </aside>
    </form>
  );
}
