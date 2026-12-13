import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class InvalidProjectWorkItemTransitionException extends DomainException {
  constructor(fromStatus: string, toStatus: string) {
    super(
      `Work Item cannot transition from ${fromStatus} to ${toStatus}`,
      Errors.INVALID_PROJECT_WORK_ITEM_TRANSITION,
      { fromStatus, toStatus },
    );
  }
}
