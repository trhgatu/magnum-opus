import { Errors } from '@repo/contracts';
import { DomainException } from '@shared/domain/exceptions/domain.exception';
export class InvalidChronicleWeekException extends DomainException {
  constructor() {
    super(
      'Chronicle requires a valid Monday no later than today',
      Errors.CHRONICLE_INVALID_WEEK,
    );
  }
}
