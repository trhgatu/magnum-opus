import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { PERMISSIONS } from '@repo/contracts';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is required to run the seed.');
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const seedDevelopmentProjectWork = async (ownerId: string) => {
  const projectId = '00000000-0000-4000-8000-000000000001';
  const dayMs = 24 * 60 * 60 * 1000;
  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * dayMs);
  const cycle1Id = '00000000-0000-4000-8000-000000000021';
  const cycle2Id = '00000000-0000-4000-8000-000000000022';
  const cycle3Id = '00000000-0000-4000-8000-000000000023';
  const cycle1Start = daysAgo(70);
  const cycle1End = daysAgo(55);
  const cycle2Start = daysAgo(50);
  const cycle2Pause = daysAgo(43);
  const cycle2End = daysAgo(36);
  const cycle3Start = daysAgo(30);
  const cycle3Pause = daysAgo(15);
  const cycle3Resume = daysAgo(13);
  const cycleTargetEnd = new Date(
    `${daysAgo(-7).toISOString().slice(0, 10)}T00:00:00.000Z`,
  );
  const items = [
    {
      id: '00000000-0000-4000-8000-000000000002',
      title: 'Hoàn thiện trải nghiệm backlog',
      description: 'Sắp xếp các công việc cần thực hiện tiếp theo.',
      status: 'TODO' as const,
      blockedReason: null,
      position: 1,
    },
    {
      id: '00000000-0000-4000-8000-000000000003',
      title: 'Bổ sung kiểm thử đồng thời',
      description: 'Kiểm tra revision khi nhiều thay đổi xảy ra cùng lúc.',
      status: 'TODO' as const,
      blockedReason: null,
      position: 2,
    },
    {
      id: '00000000-0000-4000-8000-000000000004',
      title: 'Xây dựng API Work Item',
      description: 'Tạo, cập nhật và chuyển trạng thái công việc.',
      status: 'IN_PROGRESS' as const,
      blockedReason: null,
      position: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000005',
      title: 'Xác thực luồng đồng bộ dữ liệu',
      description: 'Đảm bảo danh sách công việc luôn nhất quán.',
      status: 'BLOCKED' as const,
      blockedReason: 'Chờ xác nhận hành vi khi dữ liệu bị thay đổi đồng thời.',
      position: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000006',
      title: 'Chốt hợp đồng API',
      description: 'Hoàn tất request, response và quy ước lỗi.',
      status: 'DONE' as const,
      blockedReason: null,
      position: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000007',
      title: 'Ghi lại quyết định kỹ thuật',
      description: 'Tổng hợp các lựa chọn đã chốt và lý do.',
      status: 'TODO' as const,
      blockedReason: null,
      position: 3,
    },
    {
      id: '00000000-0000-4000-8000-000000000008',
      title: 'Hoàn thiện trải nghiệm kéo thả',
      description: 'Kiểm tra thao tác bàn phím và phản hồi khi kéo thẻ.',
      status: 'IN_PROGRESS' as const,
      blockedReason: null,
      position: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000009',
      title: 'Chốt quy ước đồng bộ nguồn',
      description: 'Xác nhận cách xử lý khi nguồn hoạt động bị gián đoạn.',
      status: 'BLOCKED' as const,
      blockedReason: 'Đang chờ thống nhất chính sách thử lại với nhóm.',
      position: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000010',
      title: 'Tự động tạo việc từ mọi commit',
      description: 'Đề xuất ban đầu được hoãn để tránh tạo quá nhiều nhiễu.',
      status: 'CANCELED' as const,
      blockedReason: null,
      position: null,
    },
  ];

  await prisma.project.upsert({
    where: { id: projectId },
    update: {
      title: 'Phát triển Project Work',
      description:
        'Project mẫu có backlog Kanban, ba Cycle, lịch sử outcome và hoạt động GitHub/WakaTime để khám phá toàn bộ trang chi tiết.',
      lifecycleState: 'ACTIVE',
      revision: 9,
      createdAt: cycle1Start,
      updatedAt: now,
    },
    create: {
      id: projectId,
      ownerId,
      title: 'Phát triển Project Work',
      description:
        'Project mẫu có backlog Kanban, ba Cycle, lịch sử outcome và hoạt động GitHub/WakaTime để khám phá toàn bộ trang chi tiết.',
      lifecycleState: 'ACTIVE',
      revision: 9,
      createdAt: cycle1Start,
      updatedAt: now,
    },
  });

  const cycles = [
    {
      id: cycle1Id,
      cycleNumber: 1,
      startedAt: cycle1Start,
      endedAt: cycle1End,
      endReason: 'COMPLETED' as const,
      closingNote:
        'Luồng nền tảng đã chạy ổn định; phạm vi kế tiếp chuyển sang vòng phản hồi UI.',
      targetEndAt: null,
    },
    {
      id: cycle2Id,
      cycleNumber: 2,
      startedAt: cycle2Start,
      endedAt: cycle2End,
      endReason: 'STOPPED' as const,
      closingNote:
        'Tạm khép vòng để điều chỉnh cách trình bày dữ liệu hoạt động và ưu tiên lại trải nghiệm.',
      targetEndAt: null,
    },
    {
      id: cycle3Id,
      cycleNumber: 3,
      startedAt: cycle3Start,
      endedAt: null,
      endReason: null,
      closingNote: null,
      targetEndAt: cycleTargetEnd,
    },
  ];

  for (const cycle of cycles) {
    await prisma.projectCycle.upsert({
      where: { id: cycle.id },
      update: {
        cycleNumber: cycle.cycleNumber,
        startedAt: cycle.startedAt,
        endedAt: cycle.endedAt,
        endReason: cycle.endReason,
        closingNote: cycle.closingNote,
        targetEndAt: cycle.targetEndAt,
      },
      create: {
        ...cycle,
        projectId,
        ownerId,
      },
    });
  }

  await prisma.projectCycleOutcomeEntry.createMany({
    skipDuplicates: true,
    data: [
      {
        id: '00000000-0000-4000-8000-000000000024',
        cycleId: cycle1Id,
        sequence: 1,
        outcome:
          'Tạo được backlog có trạng thái rõ ràng và API an toàn để cập nhật.',
        setAt: cycle1Start,
      },
      {
        id: '00000000-0000-4000-8000-000000000025',
        cycleId: cycle2Id,
        sequence: 1,
        outcome:
          'Kết nối hoạt động commit và thời gian code với từng vòng luyện.',
        setAt: cycle2Start,
      },
      {
        id: '00000000-0000-4000-8000-000000000026',
        cycleId: cycle3Id,
        sequence: 1,
        outcome:
          'Hoàn thiện trải nghiệm Project: bảng công việc nổi bật, lịch sử dễ xem.',
        setAt: cycle3Start,
      },
      {
        id: '00000000-0000-4000-8000-000000000027',
        cycleId: cycle3Id,
        sequence: 2,
        outcome:
          'Đưa Kanban lên đầu trang và gom lịch sử Cycle cùng hoạt động vào một mục gọn.',
        setAt: daysAgo(8),
      },
    ],
  });

  await prisma.projectLifecycleTransition.createMany({
    skipDuplicates: true,
    data: [
      {
        id: '00000000-0000-4000-8000-000000000031',
        projectId,
        cycleId: cycle1Id,
        action: 'START',
        fromState: 'NOT_STARTED',
        toState: 'ACTIVE',
        occurredAt: cycle1Start,
      },
      {
        id: '00000000-0000-4000-8000-000000000032',
        projectId,
        cycleId: cycle1Id,
        action: 'COMPLETE',
        fromState: 'ACTIVE',
        toState: 'COMPLETED',
        occurredAt: cycle1End,
      },
      {
        id: '00000000-0000-4000-8000-000000000033',
        projectId,
        cycleId: cycle2Id,
        action: 'REOPEN',
        fromState: 'COMPLETED',
        toState: 'ACTIVE',
        occurredAt: cycle2Start,
      },
      {
        id: '00000000-0000-4000-8000-000000000034',
        projectId,
        cycleId: cycle2Id,
        action: 'PAUSE',
        fromState: 'ACTIVE',
        toState: 'PAUSED',
        occurredAt: cycle2Pause,
      },
      {
        id: '00000000-0000-4000-8000-000000000035',
        projectId,
        cycleId: cycle2Id,
        action: 'STOP',
        fromState: 'PAUSED',
        toState: 'STOPPED',
        occurredAt: cycle2End,
      },
      {
        id: '00000000-0000-4000-8000-000000000036',
        projectId,
        cycleId: cycle3Id,
        action: 'REOPEN',
        fromState: 'STOPPED',
        toState: 'ACTIVE',
        occurredAt: cycle3Start,
      },
      {
        id: '00000000-0000-4000-8000-000000000037',
        projectId,
        cycleId: cycle3Id,
        action: 'PAUSE',
        fromState: 'ACTIVE',
        toState: 'PAUSED',
        occurredAt: cycle3Pause,
      },
      {
        id: '00000000-0000-4000-8000-000000000038',
        projectId,
        cycleId: cycle3Id,
        action: 'RESUME',
        fromState: 'PAUSED',
        toState: 'ACTIVE',
        occurredAt: cycle3Resume,
      },
    ],
  });

  await prisma.projectWorkItemBacklog.upsert({
    where: {
      projectId_ownerId: { projectId, ownerId },
    },
    update: {},
    create: { projectId, ownerId },
  });

  const seededWorkItemIds = items.map((item) => item.id);
  await prisma.projectWorkItem.updateMany({
    where: { projectId, ownerId, id: { in: seededWorkItemIds } },
    data: { status: 'CANCELED', blockedReason: null, position: null },
  });
  await prisma.projectWorkItemTransition.deleteMany({
    where: { projectId, ownerId, workItemId: { in: seededWorkItemIds } },
  });

  for (const item of items) {
    await prisma.projectWorkItem.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        description: item.description,
        status: item.status,
        blockedReason: item.blockedReason,
        position: item.position,
        revision: 1,
        updatedAt: now,
      },
      create: {
        ...item,
        projectId,
        ownerId,
      },
    });
  }

  await prisma.projectWorkItemTransition.createMany({
    skipDuplicates: true,
    data: [
      {
        id: '00000000-0000-4000-8000-000000000011',
        workItemId: items[2].id,
        projectId,
        ownerId,
        fromStatus: 'TODO',
        toStatus: 'IN_PROGRESS',
        occurredAt: daysAgo(2),
      },
      {
        id: '00000000-0000-4000-8000-000000000012',
        workItemId: items[3].id,
        projectId,
        ownerId,
        fromStatus: 'TODO',
        toStatus: 'IN_PROGRESS',
        occurredAt: daysAgo(3),
      },
      {
        id: '00000000-0000-4000-8000-000000000013',
        workItemId: items[3].id,
        projectId,
        ownerId,
        fromStatus: 'IN_PROGRESS',
        toStatus: 'BLOCKED',
        occurredAt: daysAgo(1),
      },
      {
        id: '00000000-0000-4000-8000-000000000014',
        workItemId: items[4].id,
        projectId,
        ownerId,
        fromStatus: 'TODO',
        toStatus: 'IN_PROGRESS',
        occurredAt: daysAgo(5),
      },
      {
        id: '00000000-0000-4000-8000-000000000015',
        workItemId: items[4].id,
        projectId,
        ownerId,
        fromStatus: 'IN_PROGRESS',
        toStatus: 'DONE',
        occurredAt: daysAgo(4),
      },
      {
        id: '00000000-0000-4000-8000-000000000016',
        workItemId: items[6].id,
        projectId,
        ownerId,
        fromStatus: 'TODO',
        toStatus: 'IN_PROGRESS',
        occurredAt: daysAgo(6),
      },
      {
        id: '00000000-0000-4000-8000-000000000017',
        workItemId: items[7].id,
        projectId,
        ownerId,
        fromStatus: 'TODO',
        toStatus: 'BLOCKED',
        occurredAt: daysAgo(3),
      },
      {
        id: '00000000-0000-4000-8000-000000000018',
        workItemId: items[8].id,
        projectId,
        ownerId,
        fromStatus: 'TODO',
        toStatus: 'CANCELED',
        occurredAt: daysAgo(12),
      },
    ],
  });

  const sourceData = [
    {
      id: '00000000-0000-4000-8000-000000000041',
      provider: 'GITHUB' as const,
      externalAccountId: 'development-seed',
      externalResourceId: 'trhgatu/magnum-opus',
      displayName: 'trhgatu/magnum-opus · dữ liệu mẫu',
    },
    {
      id: '00000000-0000-4000-8000-000000000042',
      provider: 'WAKATIME' as const,
      externalAccountId: 'development-seed',
      externalResourceId: 'magnum-opus-demo',
      displayName: 'Magnum Opus · dữ liệu mẫu',
    },
  ];

  for (const source of sourceData) {
    const feed = await prisma.activityFeed.upsert({
      where: {
        ownerId_provider_externalAccountId_externalResourceId: {
          ownerId,
          provider: source.provider,
          externalAccountId: source.externalAccountId,
          externalResourceId: source.externalResourceId,
        },
      },
      update: {
        displayName: source.displayName,
        coveredFrom: daysAgo(75),
        syncedUntil: now,
        lastSyncAt: now,
        status: 'ACTIVE',
        lastErrorCode: null,
      },
      create: {
        ...source,
        ownerId,
        coveredFrom: daysAgo(75),
        syncedUntil: now,
        lastSyncAt: now,
        status: 'ACTIVE',
      },
    });
    await prisma.projectActivitySource.upsert({
      where: { projectId_feedId: { projectId, feedId: feed.id } },
      update: { ownerId, linkedAt: daysAgo(75) },
      create: { projectId, feedId: feed.id, ownerId, linkedAt: daysAgo(75) },
    });
  }

  const githubFeedId = sourceData[0].id;
  const wakatimeFeedId = sourceData[1].id;
  const activityEvents = [
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 29,
      key: 'cycle-3-commit-01',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 26,
      key: 'cycle-3-commit-02',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 23,
      key: 'cycle-3-commit-03',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'PR_OPENED' as const,
      days: 21,
      key: 'cycle-3-pr-opened-01',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 18,
      key: 'cycle-3-commit-04',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'PR_MERGED' as const,
      days: 17,
      key: 'cycle-3-pr-merged-01',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 14,
      key: 'cycle-3-paused-commit',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 10,
      key: 'cycle-3-commit-05',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'PR_OPENED' as const,
      days: 8,
      key: 'cycle-3-pr-opened-02',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'PR_MERGED' as const,
      days: 6,
      key: 'cycle-3-pr-merged-02',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 3,
      key: 'cycle-3-commit-06',
      quantity: 1,
    },
    {
      feedId: githubFeedId,
      kind: 'COMMIT_AUTHORED' as const,
      days: 1,
      key: 'cycle-3-commit-07',
      quantity: 1,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 29,
      key: 'cycle-3-code-01',
      quantity: 4200,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 25,
      key: 'cycle-3-code-02',
      quantity: 5400,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 21,
      key: 'cycle-3-code-03',
      quantity: 6600,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 18,
      key: 'cycle-3-code-04',
      quantity: 3600,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 14,
      key: 'cycle-3-paused-code',
      quantity: 2400,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 10,
      key: 'cycle-3-code-05',
      quantity: 7200,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 6,
      key: 'cycle-3-code-06',
      quantity: 4800,
    },
    {
      feedId: wakatimeFeedId,
      kind: 'CODING_TIME' as const,
      days: 2,
      key: 'cycle-3-code-07',
      quantity: 3000,
    },
  ];

  await prisma.activityEvent.createMany({
    skipDuplicates: true,
    data: activityEvents.map((event) => ({
      id: `00000000-0000-4000-8000-${String(100 + activityEvents.indexOf(event)).padStart(12, '0')}`,
      feedId: event.feedId,
      kind: event.kind,
      occurredAt: daysAgo(event.days),
      quantity: event.quantity,
      dedupeKey: event.key,
    })),
  });

  const makeSnapshotDays = (start: Date, end: Date) => {
    const states = [
      'ACTIVE',
      'IDLE',
      'ACTIVE',
      'PAUSED_ACTIVE',
      'ACTIVE',
      'IDLE',
    ] as const;
    const days = [];
    for (
      let day = new Date(
        Date.UTC(
          start.getUTCFullYear(),
          start.getUTCMonth(),
          start.getUTCDate(),
        ),
      );
      day <= end;
      day = new Date(day.getTime() + dayMs)
    ) {
      const state = states[days.length % states.length];
      days.push({
        date: day.toISOString().slice(0, 10),
        state,
        codingSeconds: state === 'IDLE' ? 0 : 3600,
        commits: days.length % 3 === 0 ? 2 : 0,
      });
    }
    return days;
  };

  for (const [cycleId, startedAt, endedAt, commits, prsOpened, prsMerged] of [
    [cycle1Id, cycle1Start, cycle1End, 14, 3, 2],
    [cycle2Id, cycle2Start, cycle2End, 9, 2, 1],
  ] as const) {
    const snapshotDays = makeSnapshotDays(startedAt, endedAt);
    const activeDays = snapshotDays.filter(
      (day) => day.state === 'ACTIVE' || day.state === 'PAUSED_ACTIVE',
    ).length;
    await prisma.cycleActivitySnapshot.upsert({
      where: { cycleId },
      update: {
        activeDays,
        pausedActiveDays: snapshotDays.filter(
          (day) => day.state === 'PAUSED_ACTIVE',
        ).length,
        commits,
        prsOpened,
        prsMerged,
        codingSeconds: snapshotDays.reduce(
          (sum, day) => sum + (day.codingSeconds ?? 0),
          0,
        ),
        lastActivityAt: daysAgo(cycleId === cycle1Id ? 56 : 37),
        days: snapshotDays,
        sources: [
          {
            provider: 'GITHUB',
            displayName: sourceData[0].displayName,
            coveredFrom: cycle1Start.toISOString(),
            dataUntil: endedAt.toISOString(),
          },
          {
            provider: 'WAKATIME',
            displayName: sourceData[1].displayName,
            coveredFrom: cycle1Start.toISOString(),
            dataUntil: endedAt.toISOString(),
          },
        ],
        timeZone: 'Asia/Ho_Chi_Minh',
        dataUntil: endedAt,
        capturedAt: endedAt,
      },
      create: {
        cycleId,
        activeDays,
        pausedActiveDays: snapshotDays.filter(
          (day) => day.state === 'PAUSED_ACTIVE',
        ).length,
        commits,
        prsOpened,
        prsMerged,
        codingSeconds: snapshotDays.reduce(
          (sum, day) => sum + (day.codingSeconds ?? 0),
          0,
        ),
        lastActivityAt: daysAgo(cycleId === cycle1Id ? 56 : 37),
        days: snapshotDays,
        sources: [
          {
            provider: 'GITHUB',
            displayName: sourceData[0].displayName,
            coveredFrom: cycle1Start.toISOString(),
            dataUntil: endedAt.toISOString(),
          },
          {
            provider: 'WAKATIME',
            displayName: sourceData[1].displayName,
            coveredFrom: cycle1Start.toISOString(),
            dataUntil: endedAt.toISOString(),
          },
        ],
        timeZone: 'Asia/Ho_Chi_Minh',
        dataUntil: endedAt,
        capturedAt: endedAt,
      },
    });
  }

  console.log('Seeded development Project Work sample data.');
};

// Seeding a production database must be an explicit, deliberate action.
if (
  process.env.NODE_ENV === 'production' &&
  process.env.ALLOW_PRODUCTION_SEED !== 'true'
) {
  console.error(
    'Refusing to seed with NODE_ENV=production. Set ALLOW_PRODUCTION_SEED=true if this is intentional.',
  );
  process.exit(1);
}

async function main() {
  console.log('Starting seeding...');

  // 1. Seed Permissions for all system modules using PERMISSIONS constant namespace
  const permissions = [
    // User permissions
    {
      name: PERMISSIONS.USER.CREATE,
      displayName: 'Thêm mới tài khoản',
      description:
        'Cho phép đăng ký và tạo tài khoản người dùng mới trên hệ thống.',
      module: 'Quản lý Người Dùng',
    },
    {
      name: PERMISSIONS.USER.READ,
      displayName: 'Xem hồ sơ & Danh sách User',
      description:
        'Cho phép xem danh sách và thông tin hồ sơ chi tiết của thành viên.',
      module: 'Quản lý Người Dùng',
    },
    {
      name: PERMISSIONS.USER.UPDATE,
      displayName: 'Cập nhật & Đổi trạng thái User',
      description:
        'Cho phép thay đổi thông tin người dùng, trạng thái hoạt động.',
      module: 'Quản lý Người Dùng',
    },
    {
      name: PERMISSIONS.USER.DELETE,
      displayName: 'Khóa / Xóa tài khoản User',
      description:
        'Cho phép tạm khóa hoạt động hoặc xóa tài khoản người dùng ra khỏi hệ thống.',
      module: 'Quản lý Người Dùng',
    },

    // Role permissions
    {
      name: PERMISSIONS.ROLE.CREATE,
      displayName: 'Tạo vai trò mới',
      description: 'Cho phép định nghĩa nhóm vai trò mới.',
      module: 'Quản lý Phân Quyền',
    },
    {
      name: PERMISSIONS.ROLE.READ,
      displayName: 'Xem danh sách Vai trò & Quyền',
      description: 'Cho phép xem danh sách vai trò và ma trận quyền.',
      module: 'Quản lý Phân Quyền',
    },
    {
      name: PERMISSIONS.ROLE.UPDATE,
      displayName: 'Gán & Cập nhật quyền Vai trò',
      description: 'Cho phép chỉnh sửa ma trận quyền gán cho từng vai trò.',
      module: 'Quản lý Phân Quyền',
    },
    {
      name: PERMISSIONS.ROLE.DELETE,
      displayName: 'Xóa vai trò',
      description: 'Cho phép xóa vai trò ra khỏi hệ thống.',
      module: 'Quản lý Phân Quyền',
    },

    // Session permissions
    {
      name: PERMISSIONS.SESSION.READ,
      displayName: 'Xem danh sách Phiên làm việc',
      description:
        'Cho phép kiểm tra danh sách phiên đăng nhập của người dùng.',
      module: 'Quản lý Phiên Đăng Nhập',
    },
    {
      name: PERMISSIONS.SESSION.DELETE,
      displayName: 'Thu hồi phiên làm việc',
      description: 'Cho phép kích người dùng ra khỏi phiên làm việc hiện tại.',
      module: 'Quản lý Phiên Đăng Nhập',
    },

    // Audit log permissions
    {
      name: PERMISSIONS.AUDIT.READ,
      displayName: 'Xem nhật ký hoạt động',
      description:
        'Cho phép theo dõi lịch sử và nhật ký thao tác của người dùng.',
      module: 'Nhật Ký Hoạt Động',
    },
  ];

  console.log('Seeding permissions...');
  const seededPermissions = [];
  for (const permission of permissions) {
    const p = await prisma.permission.upsert({
      where: { name: permission.name },
      update: {
        description: permission.description,
        displayName: permission.displayName,
        module: permission.module,
      },
      create: permission,
    });
    seededPermissions.push(p);
  }

  // 2. Seed Roles
  console.log('Seeding roles...');
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: { description: 'Administrator with full access' },
    create: {
      name: 'ADMIN',
      description: 'Administrator with full access',
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: { description: 'Regular user' },
    create: {
      name: 'USER',
      description: 'Regular user',
    },
  });

  // 3. Bind Permissions to Roles (RolePermission)
  console.log('Binding permissions to roles...');

  // Admin gets ALL permissions
  for (const perm of seededPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: perm.id,
      },
    });
  }

  // Regular user gets only read permission for users
  const readPerm = seededPermissions.find(
    (p) => p.name === PERMISSIONS.USER.READ,
  );
  if (readPerm) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: userRole.id,
          permissionId: readPerm.id,
        },
      },
      update: {},
      create: {
        roleId: userRole.id,
        permissionId: readPerm.id,
      },
    });
  }

  // 4. Seed Default Admin User.
  // Password only comes from the environment and is only set on first creation;
  // re-running the seed never resets an existing admin's password.
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  let adminUserId: string | undefined;
  if (existingAdmin) {
    console.log(
      `Admin user ${adminEmail} already exists, leaving credentials untouched.`,
    );
    adminUserId = existingAdmin.id;
  } else {
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    if (!adminPassword || adminPassword.length < 12) {
      console.warn(
        'WARNING: SEED_ADMIN_PASSWORD (min 12 characters) is not set — skipping initial admin user creation. ' +
          'Set it in the root .env and re-run `pnpm db:seed` to create the admin account.',
      );
    } else {
      console.log('Seeding default Admin user...');
      const adminUser = await prisma.user.create({
        data: {
          email: adminEmail,
          username: 'admin',
          password: await bcrypt.hash(adminPassword, 10),
          // The bootstrap administrator is provisioned by an operator rather
          // than through public registration. Mark it verified so enabling
          // EMAIL_VERIFICATION_REQUIRED cannot lock operators out.
          emailVerifiedAt: new Date(),
          isActive: true,
          isDeleted: false,
        },
      });
      adminUserId = adminUser.id;
    }
  }

  // Assign ADMIN role to adminUser
  if (adminUserId) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: adminUserId,
          roleId: adminRole.id,
        },
      },
      update: {},
      create: {
        userId: adminUserId,
        roleId: adminRole.id,
      },
    });

    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.NODE_ENV !== 'test'
    ) {
      await seedDevelopmentProjectWork(adminUserId);
    }
  }

  // 5. Seed Dynamic Menus with matching PERMISSIONS.
  // Menus have no natural unique key, so only seed into an empty table —
  // never wipe menus that an environment may have customized.
  const menuCount = await prisma.menu.count();
  if (menuCount > 0) {
    console.log(
      `Menus already present (${menuCount} rows), skipping menu seed.`,
    );
  } else {
    console.log('Seeding menus...');

    const sysAdminMenu = await prisma.menu.create({
      data: {
        title: 'Quản trị hệ thống',
        url: '#',
        icon: 'Shield',
        order: 0,
      },
    });

    await prisma.menu.createMany({
      data: [
        {
          parentId: sysAdminMenu.id,
          title: 'Tổng quan',
          url: '/',
          order: 0,
        },
        {
          parentId: sysAdminMenu.id,
          title: 'Quản lý Users',
          url: '/users',
          order: 1,
          permission: PERMISSIONS.USER.READ,
        },
        {
          parentId: sysAdminMenu.id,
          title: 'Phân quyền Roles',
          url: '/roles',
          order: 2,
          permission: PERMISSIONS.ROLE.READ,
        },
        {
          parentId: sysAdminMenu.id,
          title: 'Phiên đăng nhập',
          url: '/sessions',
          order: 3,
          permission: PERMISSIONS.SESSION.READ,
        },
        {
          parentId: sysAdminMenu.id,
          title: 'Nhật ký hoạt động',
          url: '/audit-logs',
          order: 4,
          permission: PERMISSIONS.AUDIT.READ,
        },
      ],
    });

    const infraMenu = await prisma.menu.create({
      data: {
        title: 'Cấu hình hạ tầng',
        url: '#',
        icon: 'Settings2',
        order: 1,
      },
    });

    await prisma.menu.createMany({
      data: [
        {
          parentId: infraMenu.id,
          title: 'Redis Cache',
          url: '#',
          order: 0,
        },
        {
          parentId: infraMenu.id,
          title: 'Database PostgreSQL',
          url: '#',
          order: 1,
        },
        {
          parentId: infraMenu.id,
          title: 'System Logs',
          url: '#',
          order: 2,
        },
      ],
    });
  }

  console.log('Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
