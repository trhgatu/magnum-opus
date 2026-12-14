"use client";

import type {
  ProjectWorkItemBoardResponse,
  ProjectWorkItemMutationResponse,
  ProjectWorkItemResponse,
  ProjectWorkItemStatus,
} from "@repo/contracts";
import { ArrowDown, ArrowUp, Pencil, Plus, Save } from "lucide-react";
import {
  type DragEvent,
  type FormEvent,
  useEffect,
  useState,
  useTransition,
} from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  type ProjectWorkItemActionResult,
  changeProjectWorkItemStatus,
  createProjectWorkItem,
  reorderProjectWorkItemBacklog,
  updateProjectWorkItem,
} from "@/features/project-work/actions/project-work-item";
import { useConfirmDiscard } from "@/hooks/use-confirm-discard";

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
  canMutate,
  pending,
  onEdit,
}: {
  item: ProjectWorkItemResponse;
  canMutate: boolean;
  pending: boolean;
  onEdit: (item: ProjectWorkItemResponse) => void;
}) {
  return (
    <article className="rounded-2xl border bg-card/70 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="select-text font-medium">{item.title}</h3>
          {item.description ? (
            <p className="mt-1 select-text whitespace-pre-wrap text-sm text-muted-foreground">
              {item.description}
            </p>
          ) : null}
          {item.status === "BLOCKED" && item.blockedReason ? (
            <p className="mt-3 select-text border-l-2 border-amber-500/60 pl-2 text-sm text-muted-foreground">
              {item.blockedReason}
            </p>
          ) : null}
        </div>
        {canMutate ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() => onEdit(item)}
          >
            <Pencil aria-hidden="true" />
            Sửa
          </Button>
        ) : null}
      </div>
    </article>
  );
}

function WorkItemEditSheet({
  projectId,
  item,
  open,
  onOpenChange,
  onBoardChange,
  onItemUpdated,
}: {
  projectId: string;
  item: ProjectWorkItemResponse | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBoardChange: (
    result: ProjectWorkItemBoardResponse | ProjectWorkItemMutationResponse,
  ) => void;
  onItemUpdated: (item: ProjectWorkItemResponse) => void;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [blockedReason, setBlockedReason] = useState(item?.blockedReason ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const isDirty =
    item !== null &&
    (title.trim() !== item.title ||
      (description.trim() || null) !== item.description ||
      (item.status === "BLOCKED" ? blockedReason.trim() || null : null) !==
        item.blockedReason);
  const { confirmDiscard, discardDialog } = useConfirmDiscard();

  useEffect(() => {
    if (!open || !item) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTitle(item.title);
    setDescription(item.description ?? "");
    setBlockedReason(item.blockedReason ?? "");
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id]);

  const requestClose = async () => {
    if (saving || (isDirty && !(await confirmDiscard()))) return;
    setError(null);
    onOpenChange(false);
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!item) return;
    setError(null);

    startSaving(async () => {
      let latest = item;
      let contentUpdated = false;
      const nextTitle = title.trim();
      const nextDescription = description.trim() || null;
      if (nextTitle !== item.title || nextDescription !== item.description) {
        const result = await updateProjectWorkItem({
          projectId,
          workItemId: item.id,
          expectedRevision: latest.revision,
          title: nextTitle,
          description: nextDescription,
        });
        if (result.status === "error") {
          setError(result.message);
          return;
        }
        if (!("workItem" in result.result)) {
          setError("Không nhận được công việc đã cập nhật từ máy chủ.");
          return;
        }
        onBoardChange(result.result);
        latest = result.result.workItem;
        contentUpdated = true;
        onItemUpdated(latest);
      }

      const nextBlockedReason = blockedReason.trim() || null;
      if (
        item.status === "BLOCKED" &&
        nextBlockedReason !== item.blockedReason
      ) {
        const result = await changeProjectWorkItemStatus({
          projectId,
          workItemId: item.id,
          expectedRevision: latest.revision,
          status: "BLOCKED",
          blockedReason: nextBlockedReason,
        });
        if (result.status === "error") {
          setError(
            contentUpdated
              ? `${result.message} Phần tên hoặc mô tả đã lưu; hãy thử lưu lại lý do chờ.`
              : result.message,
          );
          return;
        }
        if (!("workItem" in result.result)) {
          setError(
            contentUpdated
              ? "Không nhận được công việc đã cập nhật. Tên hoặc mô tả đã lưu; hãy tải lại trang trước khi thử tiếp."
              : "Không nhận được công việc đã cập nhật từ máy chủ.",
          );
          return;
        }
        onBoardChange(result.result);
        latest = result.result.workItem;
        onItemUpdated(latest);
      }

      setError(null);
      onOpenChange(false);
    });
  };

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}
      >
        <SheetContent className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-lg">
          <SheetHeader className="pr-12">
            <SheetTitle>Chỉnh sửa công việc</SheetTitle>
            <SheetDescription>
              Cập nhật nội dung công việc trong Project.
            </SheetDescription>
          </SheetHeader>
          {item ? (
            <form
              onSubmit={save}
              className="space-y-5 px-4 pb-6"
              aria-busy={saving}
            >
              {error ? (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}
              <div className="space-y-1.5">
                <Label htmlFor={`work-item-title-${item.id}`}>
                  Tên công việc
                </Label>
                <Input
                  id={`work-item-title-${item.id}`}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={200}
                  required
                  disabled={saving}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`work-item-description-${item.id}`}>
                  Mô tả
                </Label>
                <Textarea
                  id={`work-item-description-${item.id}`}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={5}
                  disabled={saving}
                />
              </div>
              {item.status === "BLOCKED" ? (
                <div className="space-y-1.5">
                  <Label htmlFor={`work-item-blocked-reason-${item.id}`}>
                    Lý do đang chờ
                  </Label>
                  <Textarea
                    id={`work-item-blocked-reason-${item.id}`}
                    value={blockedReason}
                    onChange={(event) => setBlockedReason(event.target.value)}
                    rows={3}
                    disabled={saving}
                  />
                </div>
              ) : null}
              <footer className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={saving}
                  onClick={requestClose}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  disabled={saving || !isDirty || !title.trim()}
                >
                  <Save aria-hidden="true" />
                  {saving ? "Đang lưu…" : "Lưu thay đổi"}
                </Button>
              </footer>
            </form>
          ) : null}
        </SheetContent>
      </Sheet>
      {discardDialog}
    </>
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
  const [editingItem, setEditingItem] =
    useState<ProjectWorkItemResponse | null>(null);
  const [editSheetOpen, setEditSheetOpen] = useState(false);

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

      // The API returns only the changed card. Mirror the server's contiguous
      // TODO positions when a card leaves the backlog.
      const compactBacklog =
        current.items[index]?.status === "TODO" &&
        result.workItem.status !== "TODO";
      return {
        ...current,
        backlogRevision: result.backlogRevision,
        items: compactBacklog
          ? items.map((item, i) =>
              item.status === "TODO" ? { ...item, position: i + 1 } : item,
            )
          : items,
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
    const selection = window.getSelection();
    if (
      !canMutate ||
      TRANSITIONS[item.status].length === 0 ||
      (selection &&
        !selection.isCollapsed &&
        selection.containsNode(event.currentTarget, true))
    ) {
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
        “Cần làm” để sắp xếp backlog.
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
              className={`flex h-[min(70vh,36rem)] min-h-[24rem] w-[min(82vw,20rem)] shrink-0 flex-col rounded-2xl border bg-muted/30 p-3 transition-colors ${
                dragOverStatus === status ? "border-primary bg-primary/5" : ""
              }`}
            >
              <header className="mb-3 flex shrink-0 items-center justify-between gap-2">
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
                className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-xl"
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
                      canMutate && TRANSITIONS[item.status].length > 0
                        ? "Kéo thẻ để đổi trạng thái hoặc sắp xếp backlog"
                        : undefined
                    }
                    className={`flex items-stretch gap-1 ${
                      dragOverItemId === item.id && draggedItemId !== item.id
                        ? "rounded-xl ring-2 ring-primary/40"
                        : ""
                    } ${
                      canMutate && TRANSITIONS[item.status].length > 0
                        ? "cursor-grab active:cursor-grabbing"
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
                        canMutate={canMutate}
                        pending={pending}
                        onEdit={(selectedItem) => {
                          setEditingItem(selectedItem);
                          setEditSheetOpen(true);
                        }}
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
      <WorkItemEditSheet
        projectId={board.projectId}
        item={editingItem}
        open={editSheetOpen}
        onOpenChange={(open) => {
          setEditSheetOpen(open);
        }}
        onBoardChange={applyBoardResult}
        onItemUpdated={setEditingItem}
      />
    </section>
  );
}
