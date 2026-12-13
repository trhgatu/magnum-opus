import { randomUUID } from 'node:crypto';

import type { ProjectWorkItemStatus } from '@repo/contracts';

import {
  InvalidProjectWorkItemBlockedReasonException,
  InvalidProjectWorkItemTitleException,
  InvalidProjectWorkItemTransitionException,
} from './exceptions';

const VALID_TRANSITIONS: Record<
  ProjectWorkItemStatus,
  readonly ProjectWorkItemStatus[]
> = {
  TODO: ['IN_PROGRESS', 'CANCELED'],
  IN_PROGRESS: ['TODO', 'BLOCKED', 'DONE', 'CANCELED'],
  BLOCKED: ['TODO', 'IN_PROGRESS', 'CANCELED'],
  DONE: ['IN_PROGRESS'],
  CANCELED: ['TODO'],
};

export interface ProjectWorkItemProps {
  id: string;
  projectId: string;
  ownerId: string;
  title: string;
  description: string | null;
  status: ProjectWorkItemStatus;
  blockedReason: string | null;
  revision: number;
  createdAt: Date;
  updatedAt: Date;
}

export class ProjectWorkItem {
  private constructor(private readonly props: ProjectWorkItemProps) {}

  public static create(input: {
    projectId: string;
    ownerId: string;
    title: string;
    description?: string | null;
  }): ProjectWorkItem {
    const now = new Date();
    return new ProjectWorkItem({
      id: randomUUID(),
      projectId: input.projectId,
      ownerId: input.ownerId,
      title: ProjectWorkItem.normalizeTitle(input.title),
      description: ProjectWorkItem.normalizeDescription(input.description),
      status: 'TODO',
      blockedReason: null,
      revision: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  public static rehydrate(props: ProjectWorkItemProps): ProjectWorkItem {
    return new ProjectWorkItem({ ...props });
  }

  public get id(): string {
    return this.props.id;
  }

  public get projectId(): string {
    return this.props.projectId;
  }

  public get ownerId(): string {
    return this.props.ownerId;
  }

  public get title(): string {
    return this.props.title;
  }

  public get description(): string | null {
    return this.props.description;
  }

  public get status(): ProjectWorkItemStatus {
    return this.props.status;
  }

  public get blockedReason(): string | null {
    return this.props.blockedReason;
  }

  public get revision(): number {
    return this.props.revision;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public updateContent(input: {
    title: string;
    description: string | null;
  }): void {
    const title = ProjectWorkItem.normalizeTitle(input.title);
    const description = ProjectWorkItem.normalizeDescription(input.description);

    if (this.props.title === title && this.props.description === description) {
      return;
    }

    this.props.title = title;
    this.props.description = description;
    this.trackChange();
  }

  public changeStatus(
    status: ProjectWorkItemStatus,
    blockedReason?: string | null,
  ): { changed: boolean; statusChanged: boolean } {
    if (status !== 'BLOCKED' && blockedReason != null) {
      throw new InvalidProjectWorkItemBlockedReasonException();
    }

    if (status !== this.props.status) {
      if (!VALID_TRANSITIONS[this.props.status].includes(status)) {
        throw new InvalidProjectWorkItemTransitionException(
          this.props.status,
          status,
        );
      }

      const nextReason =
        status === 'BLOCKED'
          ? ProjectWorkItem.normalizeBlockedReason(blockedReason)
          : null;
      this.props.status = status;
      this.props.blockedReason = nextReason;
      this.trackChange();
      return { changed: true, statusChanged: true };
    }

    if (status !== 'BLOCKED' || blockedReason === undefined) {
      return { changed: false, statusChanged: false };
    }

    const nextReason = ProjectWorkItem.normalizeBlockedReason(blockedReason);
    if (this.props.blockedReason === nextReason) {
      return { changed: false, statusChanged: false };
    }

    this.props.blockedReason = nextReason;
    this.trackChange();
    return { changed: true, statusChanged: false };
  }

  public toPrimitives(): ProjectWorkItemProps {
    return { ...this.props };
  }

  private trackChange(): void {
    this.props.revision += 1;
    this.props.updatedAt = new Date();
  }

  private static normalizeTitle(value: string): string {
    const title = value.trim();
    if (!title || [...title].length > 200) {
      throw new InvalidProjectWorkItemTitleException();
    }
    return title;
  }

  private static normalizeDescription(value?: string | null): string | null {
    return value?.trim() || null;
  }

  private static normalizeBlockedReason(value?: string | null): string | null {
    return value?.trim() || null;
  }
}
