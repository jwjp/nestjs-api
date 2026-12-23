import { Module } from '@nestjs/common';
import { shouldRunJobWorker } from './job-process';
import { JobRunner } from './job.runner';
import { JobService } from './job.service';

const providers = shouldRunJobWorker() ? [JobService, JobRunner] : [JobService];

@Module({
  providers,
  exports: [JobService],
})
export class JobModule {}
