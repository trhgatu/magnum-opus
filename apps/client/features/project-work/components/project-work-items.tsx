"use client";

import type {
  ProjectWorkItemBoardResponse,
  ProjectWorkItemMutationResponse,
  ProjectWorkItemResponse,
  ProjectWorkItemStatus,
  ProjectWorkItemTransitionResponse,
} from "@repo/contracts";
import { ArrowDown, ArrowUp, Pencil, Plus, Save } from "lucide-react";
import { type FormEvent, useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  type ProjectWorkItemActionResult,
  changeProjectWorkItemStatus,
  createProjectWorkItem,
  getProjectWorkItemHistory,
  reorderProjectWorkItemBacklog,
  updateProjectWorkItem,
} from "@/features/project-work/actions/project-work-item";

const STATUS_LABEL: Record<ProjectWorkItemStatus, string> = {
  TODO: "Cần làm",
  IN_PROGRESS: "Đang làm",
  BLOCKED: "Đang chờ",
  DONE: "Hoàn tất",
  CANCELED: "Đã hủy",
};

const TRANSITIONS: Record<
  ProjectWorkItemStatus,
  readonly ProjectWorkItemStatus[]
> = {
  TODO: ["IN_PROGRESS", "CANCELED"],
  IN_PROGRESS: ["TODO", "BLOCKED", "DONE", "CANCELED"],
  BLOCKED: ["TODO", "IN_PROGRESS", "CANCELED"],
  DONE: ["IN_PROGRESS"],
  CANCELED: ["TODO"],
};

function WorkItemCard({
  item,
  projectId,
  canMutate,
  pending,
  onChangeStatus,
  onError,
  onBoardChange,
}: {
  item: ProjectWorkItemResponse;
  projectId: string;
  canMutate: boolean;
  pending: boolean;
  onChangeStatus: (
    item: ProjectWorkItemResponse,
    status: ProjectWorkItemStatus,
    blockedReason?: string | null,
  ) => void;
  onError: (message: string | null) => void;
  onBoardChange: (
    result: ProjectWorkItemBoardResponse | ProjectWorkItemMutationResponse,
  ) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description ?? "");
  const [blockedReason, setBlockedReason] = useState(item.blockedReason ?? "");
  const [history, setHistory] = useState<
    ProjectWorkItemTransitionResponse[] | null
  >(null);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyPending, setHistoryPending] = useState(false);
  const [saving, startSaving] = useTransition();

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onError(null);
    startSaving(async () => {
      const result = await updateProjectWorkItem({
        projectId,
        workItemId: item.id,
        expectedRevision: item.revision,
        title,
        description,
      });
      if (result.status === "error") {
        onError(result.message);
        return;
      }
      setEditing(false);
      onBoardChange(result.result);
    });
  };

  const loadHistory = async (page = 1) => {
    setHistoryError(null);
    setHistoryPending(true);
    const result = await getProjectWorkItemHistory({
      projectId,
      workItemId: item.id,
      page,
    });
    setHistoryPending(false);
    if (!("data" in result)) {
      setHistoryError(result.message);
      return;
    }
    setHistory((current) =>
      page === 1 ? result.data : [...(current ?? []), ...result.data],
    );
    setHistoryTotal(result.total);
  };

  return (
    <article className="rounded-2xl border bg-card/70 p-4">
      {editing ? (
        <form onSubmit={save} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`work-item-title-${item.id}`}>Tên công việc</Label>
            <Input
              id={`work-item-title-${item.id}`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={400}
              required
              disabled={saving}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`work-item-description-${item.id}`}>Mô tả</Label>
            <Textarea
              id={`work-item-description-${item.id}`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              disabled={saving}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setEditing(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              <Save aria-hidden="true" />
              Lưu
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-medium">{item.title}</h3>
              {item.description ? (
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                  {item.description}
                </p>
              ) : null}
            </div>
            {canMutate ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => setEditing(true)}
              >
                <Pencil aria-hidden="true" />
                Sửa
              </Button>
            ) : null}
          </div>

          {item.status === "BLOCKED" ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Input
                aria-label={`Lý do chờ: ${item.title}`}
                className="h-8 max-w-72"
                value={blockedReason}
                onChange={(event) => setBlockedReason(event.target.value)}
                placeholder="Lý do chờ (tùy chọn)"
                disabled={!canMutate || pending}
              />
              {canMutate ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={
                    pending ||
                    blockedReason.trim() === (item.blockedReason ?? "")
                  }
                  onClick={() => onChangeStatus(item, "BLOCKED", blockedReason)}
                >
                  Lưu lý do
                </Button>
              ) : null}
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs">
              {STATUS_LABEL[item.status]}
            </span>
            {canMutate &&
              TRANSITIONS[item.status].map((status) => (
                <Button
                  key={status}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() =>
                    onChangeStatus(
                      item,
                      status,
                      status === "BLOCKED" ? blockedReason : undefined,
                    )
                  }
                >
                  {status === "BLOCKED" ? "Chặn…" : STATUS_LABEL[status]}
                </Button>
              ))}
            {canMutate && item.status === "IN_PROGRESS" ? (
              <Input
                aria-label={`Lý do chờ: ${item.title}`}
                className="h-8 max-w-56"
                value={blockedReason}
                onChange={(event) => setBlockedReason(event.target.value)}
                placeholder="Lý do chờ (tùy chọn)"
                disabled={pending}
              />
            ) : null}
          </div>
          <details
            className="mt-3 border-t pt-3"
            onToggle={(event) => {
              if (event.currentTarget.open && history === null) {
                void loadHistory();
              }
            }}
          >
            <summary className="cursor-pointer text-sm text-muted-foreground">
              Lịch sử trạng thái
            </summary>
            {historyPending ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Đang tải lịch sử…
              </p>
            ) : null}
            {historyError ? (
              <p className="mt-2 text-sm text-destructive">{historyError}</p>
            ) : null}
            {history && history.length > 0 ? (
              <ol className="mt-2 space-y-1 text-sm text-muted-foreground">
                {history.map((transition) => (
                  <li key={transition.id}>
                    {STATUS_LABEL[transition.fromStatus]} →{" "}
                    {STATUS_LABEL[transition.toStatus]} ·{" "}
                    {new Intl.DateTimeFormat("vi-VN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(transition.occurredAt))}
                  </li>
                ))}
              </ol>
            ) : null}
            {history?.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Chưa có thay đổi trạng thái.
              </p>
            ) : null}
            {history && history.length < historyTotal ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2"
                disabled={historyPending}
                onClick={() =>
                  void loadHistory(Math.floor(history.length / 20) + 1)
                }
              >
                Tải thêm lịch sử
              </Button>
            ) : null}
          </details>
        </>
      )}
    </article>
  );
}

export function ProjectWorkItems({
  initialBoard,
  canMutate,
}: {
  initialBoard: ProjectWorkItemBoardResponse;
  canMutate: boolean;
}) {
  const [board, setBoard] = useState(initialBoard);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const applyAction = (
    operation: () => Promise<ProjectWorkItemActionResult>,
  ) => {
    setError(null);
    startTransition(async () => {
      const result = await operation();
      if (result.status === "error") {
        setError(result.message);
        return;
      }
      applyBoardResult(result.result);
    });
  };

  const applyBoardResult = (
    result: ProjectWorkItemBoardResponse | ProjectWorkItemMutationResponse,
  ) => {
    if ("items" in result) {
      setBoard(result);
      return;
    }

    setBoard((current) => {
      const items = [...current.items];
      const index = items.findIndex((item) => item.id === result.workItem.id);
      if (index === -1) items.push(result.workItem);
      else items[index] = result.workItem;

      const statusOrder: ProjectWorkItemStatus[] = [
        "TODO",
        "IN_PROGRESS",
        "BLOCKED",
        "DONE",
        "CANCELED",
      ];
      items.sort((left, right) => {
        const statusDifference =
          statusOrder.indexOf(left.status) - statusOrder.indexOf(right.status);
        if (statusDifference !== 0) return statusDifference;
        if (left.position !== null && right.position !== null) {
          return left.position - right.position;
        }
        return left.createdAt.localeCompare(right.createdAt);
      });

      return {
        ...current,
        backlogRevision: result.backlogRevision,
        items,
      };
    });
  };

  const create = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createProjectWorkItem({
        projectId: board.projectId,
        title,
        description,
      });
      if (result.status === "error") {
        setError(result.message);
        return;
      }
      applyBoardResult(result.result);
      setTitle("");
      setDescription("");
    });
  };

  const changeStatus = (
    item: ProjectWorkItemResponse,
    status: ProjectWorkItemStatus,
    blockedReason?: string | null,
  ) =>
    applyAction(() =>
      changeProjectWorkItemStatus({
        projectId: board.projectId,
        workItemId: item.id,
        expectedRevision: item.revision,
        status,
        blockedReason,
      }),
    );

  const reorder = (item: ProjectWorkItemResponse, direction: -1 | 1) => {
    const todoItems = board.items
      .filter((entry) => entry.status === "TODO")
      .sort((left, right) => (left.position ?? 0) - (right.position ?? 0));
    const index = todoItems.findIndex((entry) => entry.id === item.id);
    const target = index + direction;
    if (target < 0 || target >= todoItems.length) return;
    [todoItems[index], todoItems[target]] = [
      todoItems[target]!,
      todoItems[index]!,
    ];
    applyAction(() =>
      reorderProjectWorkItemBacklog({
        projectId: board.projectId,
        expectedBacklogRevision: board.backlogRevision,
        workItemIds: todoItems.map((entry) => entry.id),
      }),
    );
  };

  return (
    <section
      aria-labelledby="project-work-items"
      className="flex flex-col gap-5"
    >
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-primary uppercase">
            Thực thi
          </p>
          <h2
            id="project-work-items"
            className="mt-1 font-display text-2xl font-medium"
          >
            Công việc
          </h2>
        </div>
        <p className="text-sm text-muted-foreground">
          {board.items.length} công việc
        </p>
      </header>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {canMutate ? (
        <form
          onSubmit={create}
          className="grid gap-3 rounded-2xl border bg-card/70 p-4 sm:grid-cols-[1fr_1.5fr_auto]"
        >
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={400}
            required
            disabled={pending}
            aria-label="Tên công việc mới"
            placeholder="Thêm công việc…"
          />
          <Input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={pending}
            aria-label="Mô tả công việc mới"
            placeholder="Mô tả (tùy chọn)"
          />
          <Button type="submit" disabled={pending}>
            <Plus aria-hidden="true" />
            Thêm
          </Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          Project đã đóng; công việc chỉ có thể xem.
        </p>
      )}

      {board.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-5 py-8 text-center text-sm text-muted-foreground">
          Chưa có công việc nào trong Project này.
        </p>
      ) : (
        <ol className="space-y-3">
          {board.items.map((item) => (
            <li
              key={`${item.id}-${item.revision}`}
              className="flex items-stretch gap-2"
            >
              {canMutate && item.status === "TODO" ? (
                <div className="flex flex-col justify-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Đưa ${item.title} lên`}
                    disabled={pending || item.position === 1}
                    onClick={() => reorder(item, -1)}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Đưa ${item.title} xuống`}
                    disabled={
                      pending ||
                      item.position ===
                        board.items.filter((entry) => entry.status === "TODO")
                          .length
                    }
                    onClick={() => reorder(item, 1)}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                </div>
              ) : null}
              <div className="min-w-0 flex-1">
                <WorkItemCard
                  item={item}
                  projectId={board.projectId}
                  canMutate={canMutate}
                  pending={pending}
                  onChangeStatus={changeStatus}
                  onError={setError}
                  onBoardChange={applyBoardResult}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
