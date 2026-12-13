import { Errors } from '@repo/contracts';

import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class ProjectWorkItemProjectNotFoundException extends DomainException {
  constructor(projectId: string) {
    super(`Project ${projectId} was not found`, Errors.PROJECT_NOT_FOUND);
  }
}
