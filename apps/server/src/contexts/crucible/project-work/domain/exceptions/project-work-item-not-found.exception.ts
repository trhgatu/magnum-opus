import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class ProjectWorkItemNotFoundException extends DomainException {
  constructor(workItemId: string) {
    super(
      `Work Item ${workItemId} was not found`,
      Errors.PROJECT_WORK_ITEM_NOT_FOUND,
    );
  }
}
