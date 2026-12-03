"use client";

import type {
  JournalEntryResponse,
  MemoryResponse,
  MoodResponse,
} from "@repo/contracts";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { ConflictAlert } from "@/components/system/conflict-alert";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  changeJournalEntryState,
  deleteJournalEntryPermanently,
  reloadJournalEntry,
  type JournalLifecycleAction,
} from "@/features/journal/actions/journal";
import { JournalDraftRecoveryAlert } from "@/features/journal/components/journal-draft-recovery-alert";
import { JournalEditorToolbar } from "@/features/journal/components/journal-editor-toolbar";
import type { JournalViewMode } from "@/features/journal/components/journal-editor-toolbar";
import { JournalEntryContent } from "@/features/journal/components/journal-entry-content";
import { useJournalDraft } from "@/features/journal/hooks/use-journal-draft";
import { useJournalEditorShortcuts } from "@/features/journal/hooks/use-journal-editor-shortcuts";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { isRedirectError } from "@/lib/next-redirect";
import { notifySuccess } from "@/lib/toast";

const formatUpdatedAt = (value: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

const MoodPanel = dynamic(
  () =>
    import("@/features/mood/components/mood-panel").then(
      (module) => module.MoodPanel,
    ),
  {
    loading: () => (
      <div
        className="h-32 animate-pulse rounded-xl bg-muted/35"
        role="status"
        aria-label="Đang chuẩn bị Tâm trạng"
      />
    ),
  },
);

const JournalLinkedMemories = dynamic(
  () =>
    import("@/features/journal/components/journal-linked-memories").then(
      (module) => module.JournalLinkedMemories,
    ),
  {
    loading: () => (
      <div
        className="h-24 animate-pulse rounded-xl bg-muted/35"
        role="status"
        aria-label="Đang tải ký ức liên quan"
      />
    ),
  },
);

export function JournalEditor({
  initialEntry,
  initialMood,
  linkedMemories,
  linkedMemoriesTotal,
}: {
  initialEntry?: JournalEntryResponse;
  initialMood: MoodResponse | null;
  linkedMemories: MemoryResponse[];
  linkedMemoriesTotal: number;
}) {
  const router = useRouter();
  const handleCreated = useCallback((created: JournalEntryResponse) => {
    window.history.replaceState(null, "", `/journal/${created.id}`);
  }, []);
  const {
    entry,
    title,
    content,
    saveState,
    message: draftMessage,
    isDirty,
    editable,
    setTitle,
    setContent,
    flush,
    ensurePersistedEntry,
    retry,
    getRevision,
    acceptPersistedEntry,
    rebaseOnto,
    preserveLocalOnto,
  } = useJournalDraft(initialEntry, { onCreated: handleCreated });
  const [lifecycleMessage, setLifecycleMessage] = useState<string>();
  const [focusMode, setFocusMode] = useState(false);
  const [viewMode, setViewMode] = useState<JournalViewMode>(
    (initialEntry?.state ?? "DRAFT") === "DRAFT" ? "write" : "preview",
  );
  const [isChangingState, setIsChangingState] = useState(false);
  const [isResolvingConflict, setIsResolvingConflict] = useState(false);
  const [isMoodBusy, setIsMoodBusy] = useState(false);

  const message = lifecycleMessage ?? draftMessage;
  const lifecycleBusy = isChangingState || isResolvingConflict;
  const busy = lifecycleBusy || isMoodBusy;
  const recoveryReason =
    saveState === "missing" ||
    saveState === "session" ||
    saveState === "remote_state"
      ? saveState
      : undefined;
  const leaveDialog = useUnsavedChangesWarning(isDirty);

  const saveNow = useCallback(() => {
    setLifecycleMessage(undefined);
    void flush();
  }, [flush]);

  const togglePreview = useCallback(() => {
    setViewMode((current) =>
      current === "preview" && editable ? "write" : "preview",
    );
  }, [editable]);

  const toggleFocus = useCallback(() => {
    setFocusMode((current) => !current);
  }, []);

  const exitFocus = useCallback(() => setFocusMode(false), []);

  useJournalEditorShortcuts({
    enabled: editable && !busy && saveState !== "conflict" && !recoveryReason,
    focusMode,
    onSave: saveNow,
    onTogglePreview: togglePreview,
    onToggleFocus: toggleFocus,
    onExitFocus: exitFocus,
  });

  const resolveConflict = async (keepLocal: boolean) => {
    if (!entry) return;
    setIsResolvingConflict(true);
    setLifecycleMessage(undefined);
    try {
      const result = await reloadJournalEntry(entry.id);
      if (result.status === "error") {
        setLifecycleMessage(result.message);
        return;
      }

      if (!keepLocal) {
        acceptPersistedEntry(result.entry);
        setViewMode(result.entry.state === "DRAFT" ? "write" : "preview");
        return;
      }

      if (result.entry.state !== "DRAFT") {
        preserveLocalOnto(result.entry);
        setViewMode("preview");
        return;
      }

      rebaseOnto(result.entry);
      await flush();
    } finally {
      setIsResolvingConflict(false);
    }
  };

  const changeState = async (action: JournalLifecycleAction) => {
    if (!entry) return;
    setIsChangingState(true);
    setLifecycleMessage(undefined);
    try {
      if (!(await flush())) return;
      const result = await changeJournalEntryState({
        id: entry.id,
        action,
        expectedRevision: getRevision(),
      });
      if (result.status === "error") {
        setLifecycleMessage(result.message);
        return;
      }
      acceptPersistedEntry(result.entry);
      if (action === "seal" || action === "trash") setViewMode("preview");
      if (action === "reopen" || action === "restore") setViewMode("write");

      const label = result.entry.title ? `"${result.entry.title}"` : "trang";
      void notifySuccess(
        action === "seal"
          ? `Đã niêm phong ${label}`
          : action === "reopen"
            ? `Đã mở lại ${label}`
            : action === "trash"
              ? `Đã đưa ${label} vào Thùng rác`
              : `Đã khôi phục ${label}`,
      );

      router.refresh();
    } finally {
      setIsChangingState(false);
    }
  };

  const deletePermanently = async () => {
    if (!entry) return;
    setIsChangingState(true);
    try {
      const result = await deleteJournalEntryPermanently({
        id: entry.id,
        expectedRevision: getRevision(),
      });
      if (result.status === "error") {
        setLifecycleMessage(result.message);
      }
    } catch (error) {
      if (isRedirectError(error)) {
        await notifySuccess(`Đã xóa vĩnh viễn "${title}"`).catch(() => {});
        throw error;
      }
      setLifecycleMessage("Không thể xóa trang. Vui lòng thử lại.");
    } finally {
      setIsChangingState(false);
    }
  };

  const createMemoryFromEntry = async () => {
    if (!entry) return;
    setLifecycleMessage(undefined);

    if (!(await flush())) {
      return;
    }

    router.push(
      `/memories/new?sourceJournalEntryId=${encodeURIComponent(entry.id)}`,
    );
  };

  const entryState = entry?.state ?? "DRAFT";

  return (
    <article
      className={
        focusMode
          ? "fixed inset-0 z-50 overflow-y-auto bg-background px-4 py-6 sm:px-8"
          : ""
      }
    >
      {leaveDialog}
      <div className="flex flex-col gap-5">
        <JournalEditorToolbar
          state={entryState}
          saveState={saveState}
          dirty={isDirty}
          editable={editable}
          persisted={Boolean(entry)}
          viewMode={viewMode}
          focusMode={focusMode}
          busy={busy}
          onBack={() =>
            void flush().then((saved) => {
              if (saved) router.push("/journal");
            })
          }
          onSave={saveNow}
          onViewModeChange={setViewMode}
          onToggleFocus={toggleFocus}
          onChangeState={(action) => void changeState(action)}
          onDeletePermanently={() => void deletePermanently()}
          onCreateMemory={() => void createMemoryFromEntry()}
        />

        {recoveryReason && entry ? (
          <JournalDraftRecoveryAlert
            reason={recoveryReason}
            entryId={entry.id}
            title={title}
            content={content}
          />
        ) : saveState === "conflict" ? (
          <ConflictAlert
            title="Trang đã được thay đổi ở nơi khác"
            description="Nội dung đang gõ vẫn còn nguyên trên màn hình. Chọn bản mới nhất để bỏ phần đang gõ, hoặc chủ động ghi nội dung này lên revision mới nhất."
            keepLocalLabel="Ghi nội dung đang gõ"
            busy={isResolvingConflict}
            recoveryError={lifecycleMessage}
            onUseLatest={() => void resolveConflict(false)}
            onKeepLocal={() => void resolveConflict(true)}
          />
        ) : message ? (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{message}</AlertDescription>
            {saveState === "error" ? (
              <Button
                type="button"
                onClick={() => void retry()}
                variant="link"
                size="sm"
                className="mt-1 h-auto p-0 text-destructive"
              >
                Thử lưu lại
              </Button>
            ) : null}
          </Alert>
        ) : null}

        <div
          className={
            focusMode
              ? "mx-auto flex w-full max-w-3xl flex-col gap-6"
              : "grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8"
          }
        >
          <section className="min-w-0 rounded-3xl border bg-card/70 p-6 shadow-sm sm:p-10 lg:p-12">
            <JournalEntryContent
              title={title}
              content={content}
              editable={editable}
              viewMode={viewMode}
              onTitleChange={setTitle}
              onContentChange={setContent}
            />
          </section>

          <aside
            className={
              focusMode
                ? "flex flex-col gap-6"
                : "flex flex-col gap-6 lg:sticky lg:top-24"
            }
          >
            <MoodPanel
              key={`${entry?.id ?? "new"}:${initialMood?.id ?? "none"}:${initialMood?.revision ?? 0}:${entryState}`}
              journalEntryId={entry?.id ?? null}
              initialMood={initialMood}
              editable={editable}
              disabled={lifecycleBusy}
              onBusyChange={setIsMoodBusy}
              onEnsureEntry={async () =>
                (await ensurePersistedEntry())?.id ?? null
              }
            />

            <JournalLinkedMemories
              memories={linkedMemories}
              totalCount={linkedMemoriesTotal}
              canCreateMemory={Boolean(entry) && entryState !== "TRASHED"}
              createDisabled={
                !entry ||
                busy ||
                saveState === "conflict" ||
                recoveryReason !== undefined
              }
              onCreateMemory={() => void createMemoryFromEntry()}
            />
          </aside>
        </div>

        <footer className="flex flex-col gap-1 border-t pt-5 font-mono text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          {entry ? (
            <time dateTime={entry.updatedAt}>
              Cập nhật {formatUpdatedAt(entry.updatedAt)}
            </time>
          ) : (
            <span>
              Bản nháp mới · Tự lưu khi bắt đầu viết hoặc chọn tâm trạng
            </span>
          )}

          <span>Magnum Opus · Reflection</span>
        </footer>
      </div>
    </article>
  );
}
