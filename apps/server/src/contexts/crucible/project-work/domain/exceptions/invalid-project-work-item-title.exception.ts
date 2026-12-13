import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class InvalidProjectWorkItemTitleException extends DomainException {
  constructor() {
    super(
      'Work Item title must not be empty and must be 200 Unicode code points or fewer',
      Errors.INVALID_PROJECT_WORK_ITEM_TITLE,
    );
  }
}
