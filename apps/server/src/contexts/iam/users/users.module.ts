import { UsersOutbox } from './infrastructure/outbox/users.outbox';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { BullModule } from '@nestjs/bullmq';
import { PrismaUserRepository } from './infrastructure/repositories/prisma-user.repository';
import { BcryptPasswordHasher } from './infrastructure/services/bcrypt-password-hasher';
import { UserController } from './presentation/controllers/user.controller';
import { GetUsersQueryHandler } from './application/queries/handlers/get-users.handler';
import { GetUserByIdQueryHandler } from './application/queries/handlers/get-user-by-id.handler';
import {
  ActivateUserCommandHandler,
  CreateUserCommandHandler,
  DeactivateUserCommandHandler,
  DeleteUserCommandHandler,
  UpdateMyTimeZoneHandler,
  UpdateUserCommandHandler,
} from './application/commands/handlers';
import { SendWelcomeEmailHandler } from './infrastructure/outbox/send-welcome-email.handler';
import { EndDeactivatedUserAccessHandler } from './infrastructure/outbox/end-deactivated-user-access.handler';
import { USER_QUEUE } from './application/jobs/user-email.jobs';
import { USER_REPOSITORY } from './domain/ports/user.repository';
import { PASSWORD_HASHER } from './application/ports/password-hasher.port';

@Module({
  // registerQueue chỉ tạo producer (đẩy job vào queue). Consumer
  // (UserQueueProcessor) chạy ở worker process riêng — xem worker.module.ts.
  imports: [CqrsModule, BullModule.registerQueue({ name: USER_QUEUE })],
  controllers: [UserController],
  providers: [
    UsersOutbox,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasher,
    },
    GetUsersQueryHandler,
    GetUserByIdQueryHandler,
    DeactivateUserCommandHandler,
    CreateUserCommandHandler,
    DeleteUserCommandHandler,
    ActivateUserCommandHandler,
    UpdateUserCommandHandler,
    UpdateMyTimeZoneHandler,
    SendWelcomeEmailHandler,
    EndDeactivatedUserAccessHandler,
  ],
  exports: [USER_REPOSITORY, PASSWORD_HASHER, BullModule],
})
export class UsersModule {}
