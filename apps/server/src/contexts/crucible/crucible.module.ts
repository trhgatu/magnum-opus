import { Module } from '@nestjs/common';

import { ProjectModule } from './project/project.module';
import { ProjectActivityModule } from './project-activity/project-activity.module';
import { ProjectWorkModule } from './project-work/project-work.module';

@Module({
  imports: [ProjectModule, ProjectActivityModule, ProjectWorkModule],
})
export class CrucibleModule {}
