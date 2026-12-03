import { Errors } from '@repo/contracts';

import type { CalendarDay } from '@shared/domain/calendar-day';
import { DomainException } from '@shared/domain/exceptions/domain.exception';

export class GardenDateInFutureException extends DomainException {
  constructor(at: CalendarDay, today: CalendarDay) {
    super(
      `Cannot view Garden for a future date: at=${at} today=${today}`,
      Errors.GARDEN_DATE_IN_FUTURE,
      { at, today },
    );
  }
}
