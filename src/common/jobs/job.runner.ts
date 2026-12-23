import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { Job, Worker } from 'bullmq';
import Redis from 'ioredis';
import { REDIS } from '../redis/redis.module';
import { jobQueueName } from './job-process';
import {
  JOB_MEMBER_REMOVED,
  JOB_UPLOAD_LOGS,
  MemberRemovedJob,
} from './job.constants';

/**
 * Consumes the jobs queue. The API process does not create this provider.
 */
@Injectable()
export class JobRunner implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobRunner.name);
  private worker: Worker;

  constructor(
    @Inject(REDIS) private readonly redis: Redis,
    private readonly moduleRef: ModuleRef,
  ) {}

  async onModuleInit(): Promise<void> {
    this.worker = new Worker(jobQueueName(), (job) => this.dispatch(job), {
      connection: this.redis,
    });
    this.worker.on('failed', (job, error) => {
      this.logger.error(`Job ${job?.name ?? 'unknown'} failed`, error?.stack);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close(true);
  }

  private async dispatch(job: Job): Promise<void> {
    if (job.name === JOB_UPLOAD_LOGS) {
      const { CronService } = await import('../cron/cron.service');
      await this.moduleRef.get(CronService, { strict: false }).logHandling();
      return;
    }

    if (job.name === JOB_MEMBER_REMOVED) {
      const { MemberService } = await import('../../member/member.service');
      await this.moduleRef
        .get(MemberService, { strict: false })
        .deliverMemberRemoved(job.data as MemberRemovedJob);
    }
  }
}
