import { GetWeeklyChronicleHandler } from './get-weekly-chronicle.handler';
import { GetWeeklyChronicleQuery } from '../get-weekly-chronicle.query';
it('isolates failed reads and retries only the requested weekly source', async () => {
  const reader = {
    journal: jest.fn().mockResolvedValue([]),
    memory: jest.fn().mockRejectedValueOnce(new Error()).mockResolvedValue([]),
    project: jest.fn().mockResolvedValue([]),
    habit: jest.fn().mockRejectedValue(new Error()),
    routine: jest.fn(),
  };
  const handler = new GetWeeklyChronicleHandler(
    { now: () => new Date('2027-01-01') },
    { getForUser: async () => 'Asia/Bangkok' },
    reader,
  );
  const week = await handler.execute(
    new GetWeeklyChronicleQuery('owner', '2026-12-28'),
  );
  expect(week.unwrap()).toMatchObject({
    journal: [],
    project: [],
    habit: null,
    routine: null,
    memory: null,
  });
  expect(reader.routine).not.toHaveBeenCalled();
  const retry = await handler.execute(
    new GetWeeklyChronicleQuery('owner', '2026-12-28', 'memory'),
  );
  expect(retry.unwrap().memory).toEqual([]);
  expect(reader.journal).toHaveBeenCalledTimes(1);
  expect(reader.habit).toHaveBeenCalledTimes(1);
});
