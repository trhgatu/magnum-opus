import { Query } from '@nestjs/cqrs';
import type { DomainException } from '@shared/domain/exceptions/domain.exception';
import type { Result } from '@shared/domain/result';
import type {
  WeekSection,
  WeeklyChronicleReadModel,
} from '../section-data/weekly-section-data.type';

export class GetWeeklyChronicleQuery extends Query<
  Result<WeeklyChronicleReadModel, DomainException>
> {
  constructor(
    public readonly ownerId: string,
    public readonly monday: string,
    public readonly section?: WeekSection,
  ) {
    super();
  }
}
