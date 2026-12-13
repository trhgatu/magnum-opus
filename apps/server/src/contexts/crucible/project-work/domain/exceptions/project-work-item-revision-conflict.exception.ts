import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class ProjectWorkItemRevisionConflictException extends DomainException {
  constructor(workItemId: string, expectedRevision: number) {
    super(
      `Work Item ${workItemId} revision does not match ${expectedRevision}`,
      Errors.PROJECT_WORK_ITEM_REVISION_CONFLICT,
      { expectedRevision },
    );
  }
}
