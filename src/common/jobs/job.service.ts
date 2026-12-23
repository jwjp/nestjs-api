import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Job, Queue } from 'bullmq';
import Redis from 'ioredis';
import { REDIS } from '../redis/redis.module';
import { jobQueueName } from './job-process';

/**
 * Adds work to the queue. The worker process consumes it.
 */
@Injectable()
export class JobService implements OnModuleInit, OnModuleDestroy {
  private queue: Queue;

  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  async onModuleInit(): Promise<void> {
    // BullMQ keeps this client open. The worker opens its own duplicate.
    this.queue = new Queue(jobQueueName(), {
      connection: this.redis,
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.queue?.close();
  }

  enqueue(name: string, data: object = {}): Promise<Job> {
    return this.queue.add(name, data, {
      removeOnComplete: 100,
      removeOnFail: 100,
    });
  }
}
