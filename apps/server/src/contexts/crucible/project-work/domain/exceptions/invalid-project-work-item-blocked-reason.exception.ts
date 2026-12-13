import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class InvalidProjectWorkItemBlockedReasonException extends DomainException {
  constructor() {
    super(
      'Blocked reason may only be supplied when the target status is BLOCKED',
      Errors.INVALID_PROJECT_WORK_ITEM_BLOCKED_REASON,
    );
  }
}
