"use client";

import type {
  ProjectWorkItemBoardResponse,
  ProjectWorkItemMutationResponse,
  ProjectWorkItemResponse,
  ProjectWorkItemStatus,
  ProjectWorkItemTransitionResponse,
} from "@repo/contracts";
import { ArrowDown, ArrowUp, Pencil, Plus, Save } from "lucide-react";
import { type DragEvent, type FormEvent, useState, useTransition } from "react";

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

const STATUS_ORDER: readonly ProjectWorkItemStatus[] = [
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "DONE",
  "CANCELED",
];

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
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] =
    useState<ProjectWorkItemStatus | null>(null);
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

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

  const handleDragStart = (
    event: DragEvent<HTMLLIElement>,
    item: ProjectWorkItemResponse,
  ) => {
    if (!canMutate || TRANSITIONS[item.status].length === 0) {
      event.preventDefault();
      return;
    }

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
    setDraggedItemId(item.id);
  };

  const handleDragOver = (
    event: DragEvent<HTMLElement>,
    status: ProjectWorkItemStatus,
    targetItemId?: string,
  ) => {
    const item = board.items.find((entry) => entry.id === draggedItemId);
    if (
      !canMutate ||
      !item ||
      (item.status !== status && !TRANSITIONS[item.status].includes(status)) ||
      (item.status === status &&
        (status !== "TODO" || item.id === targetItemId))
    ) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDragOverStatus(status);
    setDragOverItemId(targetItemId ?? null);
  };

  const handleDrop = (
    event: DragEvent<HTMLElement>,
    status: ProjectWorkItemStatus,
    targetItemId?: string,
    insertAfter = false,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const itemId = event.dataTransfer.getData("text/plain") || draggedItemId;
    const item = board.items.find((entry) => entry.id === itemId);
    setDraggedItemId(null);
    setDragOverStatus(null);
    setDragOverItemId(null);

    if (!canMutate || !item) {
      return;
    }

    if (item.status === status) {
      if (status !== "TODO" || item.id === targetItemId) return;

      const todoItems = board.items
        .filter((entry) => entry.status === "TODO")
        .sort((left, right) => (left.position ?? 0) - (right.position ?? 0));
      const remaining = todoItems.filter((entry) => entry.id !== item.id);
      const targetIndex = targetItemId
        ? remaining.findIndex((entry) => entry.id === targetItemId)
        : remaining.length;
      if (targetItemId && targetIndex === -1) return;
      const insertIndex = targetIndex + (insertAfter && targetItemId ? 1 : 0);
      remaining.splice(insertIndex, 0, item);

      const workItemIds = remaining.map((entry) => entry.id);
      if (workItemIds.every((id, index) => id === todoItems[index]?.id)) return;

      applyAction(() =>
        reorderProjectWorkItemBacklog({
          projectId: board.projectId,
          expectedBacklogRevision: board.backlogRevision,
          workItemIds,
        }),
      );
      return;
    }

    if (!TRANSITIONS[item.status].includes(status)) return;

    changeStatus(
      item,
      status,
      status === "BLOCKED" ? item.blockedReason : undefined,
    );
  };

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

      <p className="text-sm text-muted-foreground">
        Kéo thẻ sang cột khác để đổi trạng thái; kéo lên hoặc xuống trong cột
        “Cần làm” để sắp xếp backlog. Các nút trên thẻ cũng hỗ trợ thao tác
        không dùng kéo thả.
      </p>
      <div className="flex gap-4 overflow-x-auto pb-3">
        {STATUS_ORDER.map((status) => {
          const items = board.items
            .filter((item) => item.status === status)
            .sort((left, right) => {
              if (left.position !== null && right.position !== null) {
                return left.position - right.position;
              }
              return left.createdAt.localeCompare(right.createdAt);
            });

          return (
            <section
              key={status}
              aria-labelledby={`work-items-column-${status}`}
              className={`w-[min(82vw,20rem)] shrink-0 rounded-2xl border bg-muted/30 p-3 transition-colors ${
                dragOverStatus === status ? "border-primary bg-primary/5" : ""
              }`}
            >
              <header className="mb-3 flex items-center justify-between gap-2">
                <h3 id={`work-items-column-${status}`} className="font-medium">
                  {STATUS_LABEL[status]}
                </h3>
                <span
                  aria-label={`${items.length} công việc`}
                  className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground"
                >
                  {items.length}
                </span>
              </header>
              <ul
                aria-label={STATUS_LABEL[status]}
                className="min-h-32 space-y-3 rounded-xl"
                onDragOver={(event) => {
                  const target =
                    event.target instanceof Element
                      ? event.target.closest<HTMLLIElement>(
                          "[data-work-item-id]",
                        )
                      : null;
                  handleDragOver(event, status, target?.dataset.workItemId);
                }}
                onDrop={(event) => {
                  const target =
                    event.target instanceof Element
                      ? event.target.closest<HTMLLIElement>(
                          "[data-work-item-id]",
                        )
                      : null;
                  const bounds = target?.getBoundingClientRect();
                  handleDrop(
                    event,
                    status,
                    target?.dataset.workItemId,
                    Boolean(
                      bounds && event.clientY > bounds.top + bounds.height / 2,
                    ),
                  );
                }}
                onDragLeave={(event) => {
                  const target = event.relatedTarget;
                  if (
                    !(target instanceof Node) ||
                    !event.currentTarget.contains(target)
                  ) {
                    setDragOverStatus(null);
                  }
                }}
              >
                {items.map((item) => (
                  <li
                    key={`${item.id}-${item.revision}`}
                    data-work-item-id={item.id}
                    draggable={canMutate && TRANSITIONS[item.status].length > 0}
                    title={
                      canMutate
                        ? "Kéo sang cột khác để đổi trạng thái hoặc sắp xếp backlog"
                        : undefined
                    }
                    className={`flex items-stretch gap-1 ${
                      canMutate && TRANSITIONS[item.status].length > 0
                        ? "cursor-grab active:cursor-grabbing"
                        : ""
                    } ${
                      dragOverItemId === item.id && draggedItemId !== item.id
                        ? "rounded-xl ring-2 ring-primary/40"
                        : ""
                    } ${draggedItemId === item.id ? "opacity-50" : ""}`}
                    onDragStart={(event) => handleDragStart(event, item)}
                    onDragEnd={() => {
                      setDraggedItemId(null);
                      setDragOverStatus(null);
                      setDragOverItemId(null);
                    }}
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
                              board.items.filter(
                                (entry) => entry.status === "TODO",
                              ).length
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
                {items.length === 0 ? (
                  <li className="rounded-xl border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
                    {status === "TODO" && board.items.length === 0
                      ? "Chưa có công việc nào trong Project này."
                      : "Chưa có công việc"}
                  </li>
                ) : null}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
