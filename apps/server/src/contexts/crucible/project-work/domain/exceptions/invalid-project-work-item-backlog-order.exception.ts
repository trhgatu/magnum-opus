import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class InvalidProjectWorkItemBacklogOrderException extends DomainException {
  constructor() {
    super(
      'Backlog order must contain each TODO Work Item exactly once',
      Errors.PROJECT_WORK_ITEM_BACKLOG_ORDER_INVALID,
    );
  }
}
