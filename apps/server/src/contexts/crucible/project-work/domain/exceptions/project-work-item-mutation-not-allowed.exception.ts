import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class ProjectWorkItemMutationNotAllowedException extends DomainException {
  constructor(projectState: string) {
    super(
      `Work Item mutations are not allowed while the Project is ${projectState}`,
      Errors.PROJECT_WORK_ITEM_MUTATION_NOT_ALLOWED_FOR_PROJECT_STATE,
      { projectState },
    );
  }
}
