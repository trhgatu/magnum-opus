export const Errors = {
  // Auth
  INVALID_CREDENTIALS: {
    code: 'INVALID_CREDENTIALS',
    translationKey: 'exceptions.invalid.credentials',
    statusCode: 401,
  },
  INVALID_PASSWORD_RESET_TOKEN: {
    code: 'INVALID_PASSWORD_RESET_TOKEN',
    translationKey: 'exceptions.password.reset.token.invalid',
    statusCode: 400,
  },
  EMAIL_NOT_VERIFIED: {
    code: 'EMAIL_NOT_VERIFIED',
    translationKey: 'exceptions.email.not.verified',
    statusCode: 403,
  },
  INVALID_EMAIL_VERIFICATION_TOKEN: {
    code: 'INVALID_EMAIL_VERIFICATION_TOKEN',
    translationKey: 'exceptions.email.verification.token.invalid',
    statusCode: 400,
  },
  UNAUTHORIZED: {
    code: 'UNAUTHORIZED',
    translationKey: 'exceptions.unauthorized',
    statusCode: 401,
  },
  FORBIDDEN: {
    code: 'FORBIDDEN',
    translationKey: 'exceptions.forbidden',
    statusCode: 403,
  },

  // User
  USER_ALREADY_EXISTS: {
    code: 'USER_ALREADY_EXISTS',
    translationKey: 'exceptions.user.already.exists',
    statusCode: 409,
  },
  USER_NOT_FOUND: {
    code: 'USER_NOT_FOUND',
    translationKey: 'exceptions.user.not.found',
    statusCode: 404,
  },
  USER_DEACTIVATED: {
    code: 'USER_DEACTIVATED',
    translationKey: 'exceptions.user.deactivated',
    statusCode: 403,
  },
  USER_SELF_MUTATION_FORBIDDEN: {
    code: 'USER_SELF_MUTATION_FORBIDDEN',
    translationKey: 'exceptions.user.self.mutation.forbidden',
    statusCode: 409,
  },
  LAST_ADMINISTRATOR_REQUIRED: {
    code: 'LAST_ADMINISTRATOR_REQUIRED',
    translationKey: 'exceptions.user.last.administrator.required',
    statusCode: 409,
  },
  INVALID_USER_ROLES: {
    code: 'INVALID_USER_ROLES',
    translationKey: 'exceptions.user.roles.invalid',
    statusCode: 400,
  },

  // Role
  ROLE_ALREADY_EXISTS: {
    code: 'ROLE_ALREADY_EXISTS',
    translationKey: 'exceptions.role.already.exists',
    statusCode: 409,
  },
  ROLE_NOT_FOUND: {
    code: 'ROLE_NOT_FOUND',
    translationKey: 'exceptions.role.not.found',
    statusCode: 404,
  },
  SYSTEM_ROLE_DELETE_FORBIDDEN: {
    code: 'SYSTEM_ROLE_DELETE_FORBIDDEN',
    translationKey: 'exceptions.role.system.delete.forbidden',
    statusCode: 409,
  },
  INVALID_ROLE_PERMISSIONS: {
    code: 'INVALID_ROLE_PERMISSIONS',
    translationKey: 'exceptions.role.permissions.invalid',
    statusCode: 400,
  },
  ROLE_IN_USE: {
    code: 'ROLE_IN_USE',
    translationKey: 'exceptions.role.in.use',
    statusCode: 409,
  },

  // Notification
  NOTIFICATION_NOT_FOUND: {
    code: 'NOTIFICATION_NOT_FOUND',
    translationKey: 'exceptions.notification.not.found',
    statusCode: 404,
  },
  // Validation
  INVALID_EMAIL: {
    code: 'INVALID_EMAIL',
    translationKey: 'exceptions.invalid.email',
    statusCode: 400,
  },
  INVALID_USERNAME: {
    code: 'INVALID_USERNAME',
    translationKey: 'exceptions.invalid.username',
    statusCode: 400,
  },
  INVALID_TIME_ZONE: {
    code: 'INVALID_TIME_ZONE',
    translationKey: 'exceptions.invalid.time.zone',
    statusCode: 400,
  },
  INVALID_PASSWORD: {
    code: 'INVALID_PASSWORD',
    translationKey: 'exceptions.invalid.password',
    statusCode: 400,
  },
  INVALID_USER_ID: {
    code: 'INVALID_USER_ID',
    translationKey: 'exceptions.invalid.user.id',
    statusCode: 400,
  },

  // Common
  INTERNAL_SERVER_ERROR: {
    code: 'INTERNAL_SERVER_ERROR',
    translationKey: 'errors.system_failure',
    statusCode: 500,
  },

  // Journal
  INVALID_JOURNAL_ENTRY_ID: {
    code: 'INVALID_JOURNAL_ENTRY_ID',
    translationKey: 'exceptions.journal.entry.id.invalid',
    statusCode: 400,
  },
  INVALID_JOURNAL_ENTRY_TITLE: {
    code: 'INVALID_JOURNAL_ENTRY_TITLE',
    translationKey: 'exceptions.journal.entry.title.invalid',
    statusCode: 400,
  },
  INVALID_JOURNAL_ENTRY_TRANSITION: {
    code: 'INVALID_JOURNAL_ENTRY_TRANSITION',
    translationKey: 'exceptions.journal.entry.transition.invalid',
    statusCode: 409,
  },
  JOURNAL_ENTRY_NOT_FOUND: {
    code: 'JOURNAL_ENTRY_NOT_FOUND',
    translationKey: 'exceptions.journal.entry.not.found',
    statusCode: 404,
  },
  JOURNAL_ENTRY_REVISION_CONFLICT: {
    code: 'JOURNAL_ENTRY_REVISION_CONFLICT',
    translationKey: 'exceptions.journal.entry.revision.conflict',
    statusCode: 409,
  },
  JOURNAL_ENTRY_PERMANENT_DELETE_FORBIDDEN: {
    code: 'JOURNAL_ENTRY_PERMANENT_DELETE_FORBIDDEN',
    translationKey: 'exceptions.journal.entry.permanent.delete.forbidden',
    statusCode: 409,
  },
  // Mood
  INVALID_MOOD_ID: {
    code: 'INVALID_MOOD_ID',
    translationKey: 'exceptions.mood.id.invalid',
    statusCode: 400,
  },
  INVALID_MOOD_INTENSITY: {
    code: 'INVALID_MOOD_INTENSITY',
    translationKey: 'exceptions.mood.intensity.invalid',
    statusCode: 400,
  },
  INVALID_MOOD_NOTE: {
    code: 'INVALID_MOOD_NOTE',
    translationKey: 'exceptions.mood.note.invalid',
    statusCode: 400,
  },
  MOOD_REVISION_CONFLICT: {
    code: 'MOOD_REVISION_CONFLICT',
    translationKey: 'exceptions.mood.revision.conflict',
    statusCode: 409,
  },
  MOOD_JOURNAL_ENTRY_NOT_EDITABLE: {
    code: 'MOOD_JOURNAL_ENTRY_NOT_EDITABLE',
    translationKey: 'exceptions.mood.journal.entry.not.editable',
    statusCode: 409,
  },
  MOOD_NOT_FOUND: {
    code: 'MOOD_NOT_FOUND',
    translationKey: 'exceptions.mood.not.found',
    statusCode: 404,
  },

  // Memory
  INVALID_MEMORY_ID: {
    code: 'INVALID_MEMORY_ID',
    translationKey: 'exceptions.memory.id.invalid',
    statusCode: 400,
  },

  INVALID_MEMORY_OCCURRED_ON: {
    code: 'INVALID_MEMORY_OCCURRED_ON',
    translationKey: 'exceptions.memory.occurred.on.invalid',
    statusCode: 400,
  },

  MEMORY_NOT_FOUND: {
    code: 'MEMORY_NOT_FOUND',
    translationKey: 'exceptions.memory.not.found',
    statusCode: 404,
  },

  INVALID_MEMORY_TITLE: {
    code: 'INVALID_MEMORY_TITLE',
    translationKey: 'exceptions.memory.title.invalid',
    statusCode: 400,
  },

  INVALID_MEMORY_CONTENT: {
    code: 'INVALID_MEMORY_CONTENT',
    translationKey: 'exceptions.memory.content.invalid',
    statusCode: 400,
  },

  INVALID_MEMORY_TRANSITION: {
    code: 'INVALID_MEMORY_TRANSITION',
    translationKey: 'exceptions.memory.transition.invalid',
    statusCode: 409,
  },

  INVALID_MEMORY_SOURCE_JOURNAL: {
    code: 'INVALID_MEMORY_SOURCE_JOURNAL',
    translationKey: 'exceptions.memory.source.journal.invalid',
    statusCode: 409,
  },
  MEMORY_SOURCE_JOURNAL_NOT_FOUND: {
    code: 'MEMORY_SOURCE_JOURNAL_NOT_FOUND',
    translationKey: 'exceptions.memory.source.journal.not.found',
    statusCode: 404,
  },
  MEMORY_REVISION_CONFLICT: {
    code: 'MEMORY_REVISION_CONFLICT',
    translationKey: 'exceptions.memory.revision.conflict',
    statusCode: 409,
  },
  MEMORY_PERMANENT_DELETE_FORBIDDEN: {
    code: 'MEMORY_PERMANENT_DELETE_FORBIDDEN',
    translationKey: 'exceptions.memory.permanent.delete.forbidden',
    statusCode: 409,
  },
  INVALID_HABIT_TITLE: {
    code: 'INVALID_HABIT_TITLE',
    translationKey: 'exceptions.habit.title.invalid',
    statusCode: 400,
  },
  INVALID_HABIT_ID: {
    code: 'INVALID_HABIT_ID',
    translationKey: 'exceptions.habit.id.invalid',
    statusCode: 400,
  },
  INVALID_HABIT_FREQUENCY: {
    code: 'INVALID_HABIT_FREQUENCY',
    translationKey: 'exceptions.habit.frequency.invalid',
    statusCode: 400,
  },
  INVALID_HABIT_TYPE: {
    code: 'INVALID_HABIT_TYPE',
    translationKey: 'exceptions.habit.type.invalid',
    statusCode: 400,
  },
  INVALID_QUIT_STARTED_AT: {
    code: 'INVALID_QUIT_STARTED_AT',
    translationKey: 'exceptions.habit.quit.started.at.invalid',
    statusCode: 400,
  },
  HABIT_NOT_FOUND: {
    code: 'HABIT_NOT_FOUND',
    translationKey: 'exceptions.habit.not.found',
    statusCode: 404,
  },
  HABIT_REVISION_CONFLICT: {
    code: 'HABIT_REVISION_CONFLICT',
    translationKey: 'exceptions.habit.revision.conflict',
    statusCode: 409,
  },
  INVALID_HABIT_TRANSITION: {
    code: 'INVALID_HABIT_TRANSITION',
    translationKey: 'exceptions.habit.transition.invalid',
    statusCode: 409,
  },
  HABIT_PERMANENT_DELETE_FORBIDDEN: {
    code: 'HABIT_PERMANENT_DELETE_FORBIDDEN',
    translationKey: 'exceptions.habit.permanent.delete.forbidden',
    statusCode: 409,
  },
  INVALID_HABIT_CHECK_IN_ID: {
    code: 'INVALID_HABIT_CHECK_IN_ID',
    translationKey: 'exceptions.habit.check.in.id.invalid',
    statusCode: 400,
  },
  INVALID_HABIT_CHECK_IN_DATE: {
    code: 'INVALID_HABIT_CHECK_IN_DATE',
    translationKey: 'exceptions.habit.check.in.date.invalid',
    statusCode: 400,
  },
  INVALID_HABIT_CHECK_IN_RANGE: {
    code: 'INVALID_HABIT_CHECK_IN_RANGE',
    translationKey: 'exceptions.habit.check.in.range.invalid',
    statusCode: 400,
  },
  HABIT_CHECK_IN_FORBIDDEN: {
    code: 'HABIT_CHECK_IN_FORBIDDEN',
    translationKey: 'exceptions.habit.check.in.forbidden',
    statusCode: 409,
  },
  INVALID_HABIT_RELAPSE_ID: {
    code: 'INVALID_HABIT_RELAPSE_ID',
    translationKey: 'exceptions.habit.relapse.id.invalid',
    statusCode: 400,
  },
  HABIT_RELAPSE_FORBIDDEN: {
    code: 'HABIT_RELAPSE_FORBIDDEN',
    translationKey: 'exceptions.habit.relapse.forbidden',
    statusCode: 409,
  },
  HABIT_PROGRESS_NOT_APPLICABLE: {
    code: 'HABIT_PROGRESS_NOT_APPLICABLE',
    translationKey: 'exceptions.habit.progress.not.applicable',
    statusCode: 409,
  },

  //Routine
  INVALID_ROUTINE_ID: {
    code: 'INVALID_ROUTINE_ID',
    translationKey: 'exceptions.routine.id.invalid',
    statusCode: 400,
  },

  INVALID_ROUTINE_TITLE: {
    code: 'INVALID_ROUTINE_TITLE',
    translationKey: 'exceptions.routine.title.invalid',
    statusCode: 400,
  },
  INVALID_ROUTINE_TRANSITION: {
    code: 'INVALID_ROUTINE_TRANSITION',
    translationKey: 'exceptions.routine.transition.invalid',
    statusCode: 409,
  },

  INVALID_ROUTINE_HABIT_ID: {
    code: 'INVALID_ROUTINE_HABIT_ID',
    translationKey: 'exceptions.routine.habit.id.invalid',
    statusCode: 400,
  },

  ROUTINE_HABIT_ALREADY_EXISTS: {
    code: 'ROUTINE_HABIT_ALREADY_EXISTS',
    translationKey: 'exceptions.routine.habit.already.exists',
    statusCode: 409,
  },
  ROUTINE_HABIT_NOT_FOUND: {
    code: 'ROUTINE_HABIT_NOT_FOUND',
    translationKey: 'exceptions.routine.habit.not.found',
    statusCode: 404,
  },

  ROUTINE_NOT_FOUND: {
    code: 'ROUTINE_NOT_FOUND',
    translationKey: 'exceptions.routine.not.found',
    statusCode: 404,
  },
  ROUTINE_REVISION_CONFLICT: {
    code: 'ROUTINE_REVISION_CONFLICT',
    translationKey: 'exceptions.routine.revision.conflict',
    statusCode: 409,
  },
  ROUTINE_HABIT_REFERENCE_NOT_FOUND: {
    code: 'ROUTINE_HABIT_REFERENCE_NOT_FOUND',
    translationKey: 'exceptions.routine.habit.reference.not.found',
    statusCode: 404,
  },
  ROUTINE_HABIT_INACTIVE: {
    code: 'ROUTINE_HABIT_INACTIVE',
    translationKey: 'exceptions.routine.habit.inactive',
    statusCode: 409,
  },
  HABIT_TYPE_NOT_ALLOWED_IN_ROUTINE: {
    code: 'HABIT_TYPE_NOT_ALLOWED_IN_ROUTINE',
    translationKey: 'exceptions.routine.habit.type.not.allowed',
    statusCode: 409,
  },
  INVALID_ROUTINE_HABIT_REORDER: {
    code: 'INVALID_ROUTINE_HABIT_REORDER',
    translationKey: 'exceptions.routine.habit.reorder.invalid',
    statusCode: 400,
  },

  // Crucible / Project
  INVALID_PROJECT_ID: {
    code: 'INVALID_PROJECT_ID',
    translationKey: 'exceptions.project.id.invalid',
    statusCode: 400,
  },
  INVALID_PROJECT_TITLE: {
    code: 'INVALID_PROJECT_TITLE',
    translationKey: 'exceptions.project.title.invalid',
    statusCode: 400,
  },
  INVALID_PROJECT_CYCLE_ID: {
    code: 'INVALID_PROJECT_CYCLE_ID',
    translationKey: 'exceptions.project.cycle.id.invalid',
    statusCode: 400,
  },
  INVALID_INTENDED_OUTCOME: {
    code: 'INVALID_INTENDED_OUTCOME',
    translationKey: 'exceptions.project.intended.outcome.invalid',
    statusCode: 400,
  },
  INVALID_CLOSING_NOTE: {
    code: 'INVALID_CLOSING_NOTE',
    translationKey: 'exceptions.project.closing.note.invalid',
    statusCode: 400,
  },
  INVALID_TARGET_END_DATE: {
    code: 'INVALID_TARGET_END_DATE',
    translationKey: 'exceptions.project.target.end.date.invalid',
    statusCode: 400,
  },
  PROJECT_NOT_FOUND: {
    code: 'PROJECT_NOT_FOUND',
    translationKey: 'exceptions.project.not.found',
    statusCode: 404,
  },
  PROJECT_CYCLE_NOT_FOUND: {
    code: 'PROJECT_CYCLE_NOT_FOUND',
    translationKey: 'exceptions.project.cycle.not.found',
    statusCode: 404,
  },
  PROJECT_REVISION_CONFLICT: {
    code: 'PROJECT_REVISION_CONFLICT',
    translationKey: 'exceptions.project.revision.conflict',
    statusCode: 409,
  },
  INVALID_PROJECT_TRANSITION: {
    code: 'INVALID_PROJECT_TRANSITION',
    translationKey: 'exceptions.project.transition.invalid',
    statusCode: 409,
  },
  PROJECT_DELETION_NOT_ALLOWED: {
    code: 'PROJECT_DELETION_NOT_ALLOWED',
    translationKey: 'exceptions.project.deletion.not.allowed',
    statusCode: 409,
  },
  INVALID_PROJECT_WORK_ITEM_TITLE: {
    code: 'INVALID_PROJECT_WORK_ITEM_TITLE',
    translationKey: 'exceptions.project.work.item.title.invalid',
    statusCode: 400,
  },
  PROJECT_WORK_ITEM_BACKLOG_ORDER_INVALID: {
    code: 'PROJECT_WORK_ITEM_BACKLOG_ORDER_INVALID',
    translationKey: 'exceptions.project.work.item.backlog.order.invalid',
    statusCode: 400,
  },
  PROJECT_WORK_ITEM_NOT_FOUND: {
    code: 'PROJECT_WORK_ITEM_NOT_FOUND',
    translationKey: 'exceptions.project.work.item.not.found',
    statusCode: 404,
  },
  PROJECT_WORK_ITEM_REVISION_CONFLICT: {
    code: 'PROJECT_WORK_ITEM_REVISION_CONFLICT',
    translationKey: 'exceptions.project.work.item.revision.conflict',
    statusCode: 409,
  },
  PROJECT_WORK_ITEM_BACKLOG_REVISION_CONFLICT: {
    code: 'PROJECT_WORK_ITEM_BACKLOG_REVISION_CONFLICT',
    translationKey: 'exceptions.project.work.item.backlog.revision.conflict',
    statusCode: 409,
  },
  INVALID_PROJECT_WORK_ITEM_TRANSITION: {
    code: 'INVALID_PROJECT_WORK_ITEM_TRANSITION',
    translationKey: 'exceptions.project.work.item.transition.invalid',
    statusCode: 409,
  },
  PROJECT_WORK_ITEM_MUTATION_NOT_ALLOWED_FOR_PROJECT_STATE: {
    code: 'PROJECT_WORK_ITEM_MUTATION_NOT_ALLOWED_FOR_PROJECT_STATE',
    translationKey: 'exceptions.project.work.item.project.state.read.only',
    statusCode: 409,
  },
  INVALID_PROJECT_WORK_ITEM_BLOCKED_REASON: {
    code: 'INVALID_PROJECT_WORK_ITEM_BLOCKED_REASON',
    translationKey: 'exceptions.project.work.item.blocked.reason.invalid',
    statusCode: 400,
  },

  // Chronicle
  CHRONICLE_INVALID_WEEK: {
    code: 'CHRONICLE_INVALID_WEEK',
    translationKey: 'exceptions.chronicle.week.invalid',
    statusCode: 400,
  },
  CHRONICLE_INVALID_MONTH: {
    code: 'CHRONICLE_INVALID_MONTH',
    translationKey: 'exceptions.chronicle.month.invalid',
    statusCode: 400,
  },
  // Garden
  GARDEN_DATE_IN_FUTURE: {
    code: 'GARDEN_DATE_IN_FUTURE',
    translationKey: 'exceptions.garden.date.in.future',
    statusCode: 400,
  },
  CHRONICLE_MONTH_IN_FUTURE: {
    code: 'CHRONICLE_MONTH_IN_FUTURE',
    translationKey: 'exceptions.chronicle.month.in.future',
    statusCode: 400,
  },

  GITHUB_TOKEN_INVALID: {
    code: 'GITHUB_TOKEN_INVALID',
    translationKey: 'exceptions.github.token.invalid',
    statusCode: 400,
  },
  GITHUB_TOKEN_INSUFFICIENT_SCOPE: {
    code: 'GITHUB_TOKEN_INSUFFICIENT_SCOPE',
    translationKey: 'exceptions.github.token.insufficient.scope',
    statusCode: 400,
  },
  GITHUB_ACCOUNT_CHANGE_UNCONFIRMED: {
    code: 'GITHUB_ACCOUNT_CHANGE_UNCONFIRMED',
    translationKey: 'exceptions.github.account.change.unconfirmed',
    statusCode: 409,
  },
  GITHUB_NOT_CONNECTED: {
    code: 'GITHUB_NOT_CONNECTED',
    translationKey: 'exceptions.github.not.connected',
    statusCode: 409,
  },
  GITHUB_REPOSITORY_NOT_ACCESSIBLE: {
    code: 'GITHUB_REPOSITORY_NOT_ACCESSIBLE',
    translationKey: 'exceptions.github.repository.not.accessible',
    statusCode: 404,
  },
  GITHUB_RATE_LIMITED: {
    code: 'GITHUB_RATE_LIMITED',
    translationKey: 'exceptions.github.rate.limited',
    statusCode: 429,
  },
  GITHUB_UNAVAILABLE: {
    code: 'GITHUB_UNAVAILABLE',
    translationKey: 'exceptions.github.unavailable',
    statusCode: 502,
  },

  // WakaTime (BA 08 §9.1)
  WAKATIME_KEY_INVALID: {
    code: 'WAKATIME_KEY_INVALID',
    translationKey: 'exceptions.wakatime.key.invalid',
    statusCode: 400,
  },
  WAKATIME_ACCOUNT_CHANGE_UNCONFIRMED: {
    code: 'WAKATIME_ACCOUNT_CHANGE_UNCONFIRMED',
    translationKey: 'exceptions.wakatime.account.change.unconfirmed',
    statusCode: 409,
  },
  WAKATIME_NOT_CONNECTED: {
    code: 'WAKATIME_NOT_CONNECTED',
    translationKey: 'exceptions.wakatime.not.connected',
    statusCode: 409,
  },
  WAKATIME_RATE_LIMITED: {
    code: 'WAKATIME_RATE_LIMITED',
    translationKey: 'exceptions.wakatime.rate.limited',
    statusCode: 429,
  },
  WAKATIME_UNAVAILABLE: {
    code: 'WAKATIME_UNAVAILABLE',
    translationKey: 'exceptions.wakatime.unavailable',
    statusCode: 502,
  },
  WAKATIME_PROJECT_NOT_FOUND: {
    code: 'WAKATIME_PROJECT_NOT_FOUND',
    translationKey: 'exceptions.wakatime.project.not.found',
    statusCode: 404,
  },

  // Project Activity
  ACTIVITY_SOURCE_NOT_FOUND: {
    code: 'ACTIVITY_SOURCE_NOT_FOUND',
    translationKey: 'exceptions.activity.source.not.found',
    statusCode: 404,
  },
  // Reflection / On this day
  ON_THIS_DAY_ITEM_NOT_FOUND: {
    code: 'ON_THIS_DAY_ITEM_NOT_FOUND',
    translationKey: 'exceptions.on.this.day.item.not.found',
    statusCode: 404,
  },
} as const;

export type ErrorDefinition = (typeof Errors)[keyof typeof Errors];
export type ErrorCode = ErrorDefinition['code'];
export type TranslationKey = ErrorDefinition['translationKey'];
