import { Injectable } from '@nestjs/common';

import { PrismaService } from '@infrastructure/database/prisma.service';

import { HabitHistory } from '../../application/services/habit-month-summary';
import {
  CalendarDay,
  calendarDayAt,
  calendarDayOf,
  calendarDayToDate,
} from '../../domain/calendar-day';
import { ChroniclePeriod } from '../../domain/value-objects';

/**
 * Tải lịch sử Habit (lifecycle, tần suất, check-in, relapse) giới hạn trong
 * khoảng ngày được tính — dùng chung cho reader Habit và reader Routine, vì
 * "Routine có buổi vào ngày D" phụ thuộc Habit thành viên có due ngày D.
 */
@Injectable()
export class PrismaHabitHistoryReader {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * `habitIds` bỏ trống = mọi Habit của owner. Kết quả sắp theo createdOn
   * rồi id — thứ tự tie-break của summarizeHabits.
   */
  public async findForOwner(
    ownerId: string,
    period: Pick<ChroniclePeriod, 'end' | 'timeZone'>,
    range: { from: CalendarDay; to: CalendarDay },
    habitIds?: string[],
    visibleOnly = false,
  ): Promise<HabitHistory[]> {
    const from = calendarDayToDate(range.from);
    const to = calendarDayToDate(range.to);

    const habits = await this.prisma.habit.findMany({
      where: {
        ownerId,
        createdOn: { lt: to },
        ...(visibleOnly ? { state: { not: 'TRASHED' as const } } : {}),
        ...(habitIds ? { id: { in: habitIds } } : {}),
      },
      select: {
        id: true,
        title: true,
        type: true,
        createdOn: true,
        quitStartedAt: true,
        lifecycleTransitions: {
          where: { effectiveOn: { lt: to } },
          select: { action: true, effectiveOn: true },
          orderBy: [{ effectiveOn: 'asc' }, { occurredAt: 'asc' }],
        },
        scheduleVersions: {
          where: {
            effectiveFrom: { lt: to },
            OR: [{ effectiveTo: null }, { effectiveTo: { gt: from } }],
          },
          select: {
            frequencyType: true,
            frequencyDays: true,
            effectiveFrom: true,
            effectiveTo: true,
          },
        },
        checkIns: {
          where: { date: { gte: from, lt: to } },
          select: { date: true },
        },
        relapses: {
          where: { occurredAt: { lt: period.end } },
          select: { occurredAt: true },
          orderBy: { occurredAt: 'asc' },
        },
      },
      orderBy: [{ createdOn: 'asc' }, { id: 'asc' }],
    });

    return habits.map((habit) => {
      const quitStartedOn = habit.quitStartedAt
        ? calendarDayOf(habit.quitStartedAt)
        : null;

      return {
        id: habit.id,
        title: habit.title,
        type: habit.type,
        createdOn: calendarDayOf(habit.createdOn),
        lifecycle: habit.lifecycleTransitions.map((transition) => ({
          action: transition.action,
          effectiveOn: calendarDayOf(transition.effectiveOn),
        })),
        schedules: habit.scheduleVersions.map((version) => ({
          frequencyType: version.frequencyType,
          frequencyDays: version.frequencyDays,
          effectiveFrom: calendarDayOf(version.effectiveFrom),
          effectiveTo: version.effectiveTo
            ? calendarDayOf(version.effectiveTo)
            : null,
        })),
        checkInDays: new Set(
          habit.checkIns.map((checkIn) => calendarDayOf(checkIn.date)),
        ),
        quitStartedOn,
        // So theo NGÀY LỊCH của owner (BR-HAB2-004): quitStartedAt là cột
        // date-only, còn occurredAt là instant — so instant với 00:00Z sẽ
        // loại nhầm relapse lúc sáng sớm ngày bắt đầu bỏ ở múi giờ dương.
        relapseDays: quitStartedOn
          ? habit.relapses
              .map((relapse) =>
                calendarDayAt(relapse.occurredAt, period.timeZone),
              )
              .filter((relapseDay) => relapseDay >= quitStartedOn)
          : [],
      };
    });
  }
}
