# Phụ lục V5.9.0 · be2f049

[Đánh giá theo nghiệp vụ](baseline.md). Kiểm kê tĩnh ngày 27/12/2026. Các đường dẫn dưới đây là khai báo trong mã nguồn. Quyền truy cập và cấu hình triển khai có thể giới hạn những gì người dùng thấy.

## 33 trang Next.js

Theo `apps/client/app/**/page.tsx`, bỏ nhóm route khỏi URL. Không tính hộp thoại và các trang quản trị.

- `/check-email` · `(auth)`
- `/forgot-password` · `(auth)`
- `/login` · `(auth)`
- `/register` · `(auth)`
- `/reset-password` · `(auth)`
- `/verify-email` · `(auth)`
- `/chronicle/[year]/[month]` · `(protected)`
- `/chronicle` · `(protected)`
- `/garden` · `(protected)`
- `/habits/[id]/edit` · `(protected)`
- `/habits/[id]` · `(protected)`
- `/habits/new` · `(protected)`
- `/habits` · `(protected)`
- `/journal/[id]` · `(protected)`
- `/journal/new` · `(protected)`
- `/journal` · `(protected)`
- `/me` · `(protected)`
- `/memories/[id]/edit` · `(protected)`
- `/memories/[id]` · `(protected)`
- `/memories/new` · `(protected)`
- `/memories` · `(protected)`
- `/projects/[id]/edit` · `(protected)`
- `/projects/[id]` · `(protected)`
- `/projects/new` · `(protected)`
- `/projects` · `(protected)`
- `/routines/[id]/edit` · `(protected)`
- `/routines/[id]` · `(protected)`
- `/routines/new` · `(protected)`
- `/routines` · `(protected)`
- `/settings` · `(protected)`
- `/timeline` · `(protected)`
- `/today` · `(protected)`
- `/` · `(public)`

## 41 model Prisma

Theo [schema](../packages/database/prisma/schema.prisma), không tính enum.

`User`, `EmailVerificationToken`, `PasswordResetToken`, `Role`, `Permission`, `UserRole`, `RolePermission`, `AuditLog`, `Menu`, `Notification`, `OutboxEvent`, `JournalEntry`, `Mood`, `Memory`, `ReflectionTimelineEntry`, `Habit`, `HabitCheckIn`, `HabitRelapse`, `HabitLifecycleTransition`, `HabitScheduleVersion`, `Routine`, `RoutineHabit`, `RoutineHabitMembership`, `RoutineLifecycleTransition`, `Project`, `ProjectCycle`, `ProjectCycleOutcomeEntry`, `ProjectLifecycleTransition`, `ProjectWorkItemBacklog`, `ProjectWorkItem`, `ProjectWorkItemTransition`, `ChronicleSnapshot`, `ChronicleSnapshotSection`, `IntegrationConnection`, `ActivityFeed`, `ActivityEvent`, `ProjectActivitySource`, `CycleActivitySnapshot`, `GardenSubject`, `GardenLantern`, `GardenEntry`

## 122 thao tác trong các controller NestJS

Ghép đường dẫn khai báo trên controller và phương thức trong `apps/server/src/contexts`. Chưa thêm tiền tố API toàn cục. Không bao gồm BFF.

### [dashboard.controller.ts](../apps/server/src/contexts/analytics/dashboard/presentation/controllers/dashboard.controller.ts)

- `GET /dashboard/stats`

### [audit-log.controller.ts](../apps/server/src/contexts/audit/presentation/controllers/audit-log.controller.ts)

- `GET /audit-logs`

### [chronicle.controller.ts](../apps/server/src/contexts/chronicle/presentation/controllers/chronicle.controller.ts)

- `GET /chronicle/:year/:month`

### [project-activity.controller.ts](../apps/server/src/contexts/crucible/project-activity/presentation/controllers/project-activity.controller.ts)

- `GET /projects/:id/activity`
- `GET /projects/:id/activity/snapshots`
- `GET /projects/:id/activity/sources`
- `POST /projects/:id/activity/sources`
- `DELETE /projects/:id/activity/sources/:feedId`

### [project-work-item.controller.ts](../apps/server/src/contexts/crucible/project-work/presentation/controllers/project-work-item.controller.ts)

- `GET /projects/:projectId/work-items`
- `POST /projects/:projectId/work-items`
- `PUT /projects/:projectId/work-items/:workItemId`
- `PATCH /projects/:projectId/work-items/:workItemId/status`
- `PUT /projects/:projectId/work-items/backlog/order`
- `GET /projects/:projectId/work-items/:workItemId/history`

### [project.controller.ts](../apps/server/src/contexts/crucible/project/presentation/controllers/project.controller.ts)

- `POST /projects`
- `GET /projects`
- `GET /projects/focus`
- `GET /projects/:id`
- `PUT /projects/:id`
- `PATCH /projects/:id/start`
- `PATCH /projects/:id/pause`
- `PATCH /projects/:id/resume`
- `PATCH /projects/:id/stop`
- `PATCH /projects/:id/complete`
- `PATCH /projects/:id/reopen`
- `PUT /projects/:id/cycle/outcome`
- `PUT /projects/:id/cycle/target-end`
- `GET /projects/:id/cycles/closed`
- `DELETE /projects/:id`

### [habit-check-in.controller.ts](../apps/server/src/contexts/forge/habit-check-in/presentation/controllers/habit-check-in.controller.ts)

- `PUT /habits/:habitId/check-ins/today`
- `DELETE /habits/:habitId/check-ins/today`
- `GET /habits/:habitId/check-ins`
- `GET /habits/:habitId/check-ins/today`

### [habit-relapse.controller.ts](../apps/server/src/contexts/forge/habit-relapse/presentation/controllers/habit-relapse.controller.ts)

- `POST /habits/:habitId/relapses`
- `GET /habits/:habitId/progress`

### [habit.controller.ts](../apps/server/src/contexts/forge/habit/presentation/controllers/habit.controller.ts)

- `POST /habits`
- `GET /habits`
- `GET /habits/overview`
- `GET /habits/:id`
- `GET /habits/:id/overview`
- `PUT /habits/:id`
- `PATCH /habits/:id/archive`
- `PATCH /habits/:id/restore`
- `PATCH /habits/:id/trash`
- `PATCH /habits/:id/untrash`
- `DELETE /habits/:id`

### [routine.controller.ts](../apps/server/src/contexts/forge/routine/presentation/controllers/routine.controller.ts)

- `POST /routines`
- `GET /routines`
- `GET /routines/:id/available-habits`
- `GET /routines/:id`
- `PUT /routines/:id`
- `PATCH /routines/:id/archive`
- `PATCH /routines/:id/restore`
- `POST /routines/:id/habits`
- `DELETE /routines/:id/habits/:habitId`
- `PATCH /routines/:id/habits/reorder`
- `PATCH /routines/:id/habits/:habitId/up`
- `PATCH /routines/:id/habits/:habitId/down`

### [today.controller.ts](../apps/server/src/contexts/forge/today/presentation/controllers/today.controller.ts)

- `GET /forge/today`

### [garden.controller.ts](../apps/server/src/contexts/garden/presentation/controllers/garden.controller.ts)

- `GET /garden`

### [auth.controller.ts](../apps/server/src/contexts/iam/auth/presentation/controllers/auth.controller.ts)

- `POST /auth/password-reset/request`
- `POST /auth/password-reset/confirm`
- `POST /auth/email-verification/request`
- `POST /auth/email-verification/confirm`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/logout/global`
- `POST /auth/sessions/revoke-others`
- `GET /auth/sessions`
- `DELETE /auth/sessions/:jti`

### [roles.controller.ts](../apps/server/src/contexts/iam/roles/presentation/controllers/roles.controller.ts)

- `GET /roles`
- `GET /roles/permissions`
- `POST /roles`
- `PUT /roles/:id/permissions`
- `DELETE /roles/:id`

### [user.controller.ts](../apps/server/src/contexts/iam/users/presentation/controllers/user.controller.ts)

- `GET /users/me`
- `GET /users`
- `POST /users`
- `PATCH /users/:id/activate`
- `PATCH /users/:id/deactivate`
- `PUT /users/:id`
- `DELETE /users/:id`
- `PATCH /users/me/time-zone`

### [github-integration.controller.ts](../apps/server/src/contexts/integrations/github/presentation/controllers/github-integration.controller.ts)

- `GET /integrations/github`
- `GET /integrations/github/repositories`
- `PUT /integrations/github`
- `DELETE /integrations/github`

### [wakatime-integration.controller.ts](../apps/server/src/contexts/integrations/wakatime/presentation/controllers/wakatime-integration.controller.ts)

- `GET /integrations/wakatime`
- `GET /integrations/wakatime/projects`
- `PUT /integrations/wakatime`
- `DELETE /integrations/wakatime`

### [menu.controller.ts](../apps/server/src/contexts/menu/presentation/controllers/menu.controller.ts)

- `GET /menus`

### [notification.controller.ts](../apps/server/src/contexts/notifications/presentation/controllers/notification.controller.ts)

- `GET /notifications`
- `PATCH /notifications/:id/read`
- `POST /notifications/read-all`

### [journal-summary.controller.ts](../apps/server/src/contexts/reflection/journal/presentation/controllers/journal-summary.controller.ts)

- `GET /journal/summary`

### [journal.controller.ts](../apps/server/src/contexts/reflection/journal/presentation/controllers/journal.controller.ts)

- `POST /journal/entries`
- `GET /journal/entries`
- `GET /journal/entries/:id`
- `PUT /journal/entries/:id`
- `PATCH /journal/entries/:id/seal`
- `PATCH /journal/entries/:id/reopen`
- `PATCH /journal/entries/:id/trash`
- `PATCH /journal/entries/:id/restore`
- `DELETE /journal/entries/trash`
- `DELETE /journal/entries/:id`

### [memory.controller.ts](../apps/server/src/contexts/reflection/memory/presentation/controllers/memory.controller.ts)

- `POST /memories`
- `GET /memories`
- `GET /memories/:id`
- `PUT /memories/:id`
- `PATCH /memories/:id/trash`
- `PATCH /memories/:id/restore`
- `DELETE /memories/:id`

### [mood.controller.ts](../apps/server/src/contexts/reflection/mood/presentation/controllers/mood.controller.ts)

- `GET /journal/entries/:entryId/mood`
- `PUT /journal/entries/:entryId/mood`
- `DELETE /journal/entries/:entryId/mood`

### [on-this-day.controller.ts](../apps/server/src/contexts/reflection/on-this-day/presentation/controllers/on-this-day.controller.ts)

- `GET /reflection/on-this-day`
- `POST /reflection/on-this-day/opened`

### [timeline.controller.ts](../apps/server/src/contexts/reflection/timeline/presentation/controllers/timeline.controller.ts)

- `GET /reflection/timeline`

### [storage.controller.ts](../apps/server/src/contexts/storage/presentation/controllers/storage.controller.ts)

- `POST /storage/upload`
