"use client";

import type { JournalEntryResponse } from "@repo/contracts";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  createJournalEntryDraft,
  updateJournalEntry,
  type JournalMutationResult,
} from "@/features/journal/actions/journal";

export type JournalSaveState =
  | "saved"
  | "saving"
  | "error"
  | "conflict"
  | "missing"
  | "session"
  | "remote_state";

const terminalSaveStates = new Set<JournalSaveState>([
  "missing",
  "session",
  "remote_state",
]);

interface DraftSnapshot {
  title: string | null;
  content: string;
}

type SaveDraft = (input: {
  id: string;
  title: string | null;
  content: string;
  expectedRevision: number;
}) => Promise<JournalMutationResult>;

type CreateDraft = (input: {
  title: string | null;
  content: string;
}) => Promise<JournalMutationResult>;

interface UseJournalDraftOptions {
  createDraft?: CreateDraft;
  saveDraft?: SaveDraft;
  onCreated?: (entry: JournalEntryResponse) => void;
}

const EMPTY_SNAPSHOT: DraftSnapshot = {
  title: null,
  content: "",
};

const snapshotOf = (title: string, content: string): DraftSnapshot => ({
  title: title.trim() || null,
  content,
});

const snapshotOfEntry = (entry: JournalEntryResponse): DraftSnapshot => ({
  title: entry.title,
  content: entry.content,
});

const hasMeaningfulDraft = (snapshot: DraftSnapshot) =>
  Boolean(snapshot.title?.trim() || snapshot.content.trim());

const sameDraft = (left: DraftSnapshot, right: DraftSnapshot) =>
  left.title === right.title && left.content === right.content;

export function useJournalDraft(
  initialEntry?: JournalEntryResponse,
  {
    createDraft = createJournalEntryDraft,
    saveDraft = updateJournalEntry,
    onCreated,
  }: UseJournalDraftOptions = {},
) {
  const initialSnapshot = initialEntry
    ? snapshotOfEntry(initialEntry)
    : EMPTY_SNAPSHOT;
  const [entry, setEntry] = useState<JournalEntryResponse | null>(
    initialEntry ?? null,
  );
  const [title, setTitleState] = useState(initialEntry?.title ?? "");
  const [content, setContentState] = useState(initialEntry?.content ?? "");
  const [saveState, setSaveState] = useState<JournalSaveState>("saved");
  const [message, setMessage] = useState<string>();
  const [revision, setRevision] = useState(initialEntry?.revision ?? 0);
  const [persistedSnapshot, setPersistedSnapshot] = useState(initialSnapshot);

  const entryRef = useRef<JournalEntryResponse | null>(initialEntry ?? null);
  const latestDraft = useRef(initialSnapshot);
  const persistedDraft = useRef(initialSnapshot);
  const revisionRef = useRef(initialEntry?.revision ?? 0);
  const activeSave = useRef<Promise<boolean> | null>(null);
  const onCreatedRef = useRef(onCreated);
  useEffect(() => {
    onCreatedRef.current = onCreated;
  }, [onCreated]);

  const setTitle = useCallback((value: string) => {
    setTitleState(value);
    latestDraft.current = snapshotOf(value, latestDraft.current.content);
  }, []);

  const setContent = useCallback((value: string) => {
    setContentState(value);
    latestDraft.current = {
      title: latestDraft.current.title,
      content: value,
    };
  }, []);

  const persistSnapshot = useCallback(
    async (allowEmptyCreate: boolean): Promise<boolean> => {
      if (terminalSaveStates.has(saveState)) return false;
      const currentEntry = entryRef.current;
      if (currentEntry && currentEntry.state !== "DRAFT") return true;
      if (activeSave.current) return activeSave.current;

      const saveLatest = async () => {
        while (
          (!entryRef.current &&
            (allowEmptyCreate || hasMeaningfulDraft(latestDraft.current))) ||
          (entryRef.current &&
            !sameDraft(latestDraft.current, persistedDraft.current))
        ) {
          const snapshot = { ...latestDraft.current };
          setSaveState("saving");
          setMessage(undefined);

          let result: JournalMutationResult;
          try {
            const targetEntry = entryRef.current;
            result = targetEntry
              ? await saveDraft({
                  id: targetEntry.id,
                  title: snapshot.title,
                  content: snapshot.content,
                  expectedRevision: revisionRef.current,
                })
              : await createDraft({
                  title: snapshot.title,
                  content: snapshot.content,
                });
          } catch {
            setSaveState("error");
            setMessage(
              "Không thể gửi nội dung tới server. Phần đang gõ vẫn được giữ; hãy kiểm tra kết nối rồi thử lại.",
            );
            return false;
          }

          if (result.status === "error") {
            const conflict = result.code === "JOURNAL_ENTRY_REVISION_CONFLICT";
            const missing = result.code === "JOURNAL_ENTRY_NOT_FOUND";
            const sessionExpired = result.kind === "unauthenticated";
            setSaveState(
              conflict
                ? "conflict"
                : missing
                  ? "missing"
                  : sessionExpired
                    ? "session"
                    : "error",
            );
            setMessage(
              conflict
                ? "Trang đã thay đổi ở nơi khác. Nội dung đang gõ vẫn được giữ; hãy tải lại để đối chiếu trước khi tiếp tục."
                : missing
                  ? "Trang không còn tồn tại trên server. Nội dung đang gõ vẫn được giữ trên màn hình."
                  : sessionExpired
                    ? "Phiên đăng nhập đã hết hạn. Nội dung đang gõ vẫn được giữ trên màn hình."
                    : result.message,
            );
            return false;
          }

          const wasCreated = entryRef.current === null;
          entryRef.current = result.entry;
          revisionRef.current = result.entry.revision;
          setRevision(result.entry.revision);
          persistedDraft.current = snapshot;
          setPersistedSnapshot(snapshot);
          setEntry(result.entry);

          if (wasCreated) {
            onCreatedRef.current?.(result.entry);
          }
        }

        setSaveState("saved");
        return true;
      };

      const promise = saveLatest().finally(() => {
        activeSave.current = null;
      });
      activeSave.current = promise;
      return promise;
    },
    [createDraft, saveDraft, saveState],
  );

  const flush = useCallback(() => persistSnapshot(false), [persistSnapshot]);

  const ensurePersistedEntry = useCallback(async () => {
    const ok = await persistSnapshot(true);
    return ok ? entryRef.current : null;
  }, [persistSnapshot]);

  const acceptPersistedEntry = useCallback((next: JournalEntryResponse) => {
    const snapshot = snapshotOfEntry(next);
    entryRef.current = next;
    revisionRef.current = next.revision;
    latestDraft.current = snapshot;
    persistedDraft.current = snapshot;
    setPersistedSnapshot(snapshot);
    setEntry(next);
    setTitleState(next.title ?? "");
    setContentState(next.content);
    setRevision(next.revision);
    setSaveState("saved");
    setMessage(undefined);
  }, []);

  const rebaseOnto = useCallback((next: JournalEntryResponse) => {
    const snapshot = snapshotOfEntry(next);
    entryRef.current = next;
    revisionRef.current = next.revision;
    persistedDraft.current = snapshot;
    setPersistedSnapshot(snapshot);
    setEntry(next);
    setRevision(next.revision);
    setSaveState("saved");
    setMessage(undefined);
  }, []);

  const preserveLocalOnto = useCallback((next: JournalEntryResponse) => {
    const snapshot = snapshotOfEntry(next);
    entryRef.current = next;
    revisionRef.current = next.revision;
    persistedDraft.current = snapshot;
    setPersistedSnapshot(snapshot);
    setEntry(next);
    setRevision(next.revision);
    setSaveState("remote_state");
    setMessage(
      "Trang đã đổi trạng thái ở nơi khác. Nội dung đang gõ vẫn được giữ trên màn hình để sao chép.",
    );
  }, []);

  const isDirty = !sameDraft(snapshotOf(title, content), persistedSnapshot);
  const editable = entry ? entry.state === "DRAFT" : true;
  const hasMeaningfulContent = hasMeaningfulDraft(snapshotOf(title, content));

  useEffect(() => {
    if (!editable || !isDirty || terminalSaveStates.has(saveState)) return;
    if (!entry && !hasMeaningfulContent) return;
    const timer = window.setTimeout(() => void flush(), 800);
    return () => window.clearTimeout(timer);
  }, [
    content,
    editable,
    entry,
    flush,
    hasMeaningfulContent,
    isDirty,
    saveState,
    title,
  ]);

  const getRevision = useCallback(() => revisionRef.current, []);

  return {
    entry,
    title,
    content,
    revision,
    saveState,
    message,
    isDirty,
    editable,
    setTitle,
    setContent,
    flush,
    ensurePersistedEntry,
    retry: flush,
    getRevision,
    acceptPersistedEntry,
    rebaseOnto,
    preserveLocalOnto,
  };
}
