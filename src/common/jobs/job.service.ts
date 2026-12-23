import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { Job, Queue, Worker } from 'bullmq';
import { randomUUID } from 'crypto';
import Redis from 'ioredis';
import { REDIS } from '../redis/redis.module';
import {
  JOB_MEMBER_REMOVED,
  JOB_UPLOAD_LOGS,
  MemberRemovedJob,
} from './job.constants';

@Injectable()
export class JobService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobService.name);
  // Each test application gets its own queue so a leftover job cannot run there
  private readonly queueName =
    process.env.NODE_ENV === 'test' ? `jobs-${randomUUID()}` : 'jobs';
  private queue: Queue;
  private worker: Worker;

  constructor(
    @Inject(REDIS) private readonly redis: Redis,
    private readonly moduleRef: ModuleRef,
  ) {}

  async onModuleInit(): Promise<void> {
    this.queue = new Queue(this.queueName, {
      connection: this.redis.duplicate(),
    });
    this.worker = new Worker(this.queueName, (job) => this.dispatch(job), {
      connection: this.redis.duplicate(),
    });
    this.worker.on('failed', (job, error) => {
      this.logger.error(`Job ${job?.name ?? 'unknown'} failed`, error?.stack);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close(true);
    this.queue?.disconnect();
    await this.queue?.close();
  }

  enqueue(name: string, data: object = {}): Promise<Job> {
    return this.queue.add(name, data, {
      removeOnComplete: 100,
      removeOnFail: 100,
    });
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
