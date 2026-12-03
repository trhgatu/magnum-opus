import { Inject, Injectable } from '@nestjs/common';
import type {
  OutboxMessage,
  PayloadOf,
} from '@shared/application/integration-event';
import { calendarDayAt, calendarDayToDate } from '@shared/domain/calendar-day';
import type { OutboxEventHandler } from '@infrastructure/event-bus/outbox/outbox-publication';
import { OutboxHandler } from '@infrastructure/event-bus/outbox/outbox.decorators';
import { HabitRenamed } from '@/contexts/forge/habit/contracts/habit-renamed.contract';
import {
  GARDEN_LEDGER_WRITER,
  type GardenLedgerWriter,
} from '../../application/ports/garden-ledger-writer.port';
import {
  USER_TIME_ZONE_READER,
  type UserTimeZoneReader,
} from '../../application/ports/user-time-zone-reader.port';

type Payload = PayloadOf<typeof HabitRenamed>;

@Injectable()
@OutboxHandler(HabitRenamed)
export class RenameHabitTreeHandler implements OutboxEventHandler<Payload> {
  constructor(
    @Inject(GARDEN_LEDGER_WRITER) private readonly ledger: GardenLedgerWriter,
    @Inject(USER_TIME_ZONE_READER)
    private readonly timeZoneReader: UserTimeZoneReader,
  ) {}

  async handle({
    eventId,
    occurredAt,
    payload,
  }: OutboxMessage<Payload>): Promise<void> {
    const timeZone = await this.timeZoneReader.getForUser(payload.ownerId);
    await this.ledger.rename('HABIT', payload.habitId, payload.title);
    await this.ledger.record({
      subjectKind: 'HABIT',
      subjectId: payload.habitId,
      kind: 'RENAMED',
      detail: { name: payload.title },
      occurredOn: calendarDayToDate(calendarDayAt(occurredAt, timeZone)),
      sourceEventId: eventId,
    });
  }
}
