import { IQuery } from '@nestjs/cqrs';

import type { CalendarDay } from '@shared/domain/calendar-day';
export class GetGardenQuery implements IQuery {
  constructor(
    public readonly ownerId: string,
    public readonly at?: CalendarDay,
  ) {}
}
