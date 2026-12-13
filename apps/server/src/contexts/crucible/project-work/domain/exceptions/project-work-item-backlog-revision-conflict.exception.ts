import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class ProjectWorkItemBacklogRevisionConflictException extends DomainException {
  constructor(expectedRevision: number) {
    super(
      `Project Work Item backlog revision does not match ${expectedRevision}`,
      Errors.PROJECT_WORK_ITEM_BACKLOG_REVISION_CONFLICT,
      { expectedBacklogRevision: expectedRevision },
    );
  }
}
