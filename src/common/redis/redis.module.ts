import {
  Global,
  Inject,
  Injectable,
  Logger,
  Module,
  OnModuleDestroy,
} from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS } from './redis.constants';
import { RedisHttpCache } from './redis-http-cache';

export { REDIS };

@Injectable()
class RedisLifecycle implements OnModuleDestroy {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  async onModuleDestroy(): Promise<void> {
    this.redis.disconnect();
  }
}

/**
 * One connection for rate limits, the HTTP cache, queues, and the health check.
 * BullMQ requires maxRetriesPerRequest to stay null.
 */
@Global()
@Module({
  providers: [
    {
      provide: REDIS,
      useFactory: () => {
        const redis = new Redis({
          host: process.env.REDIS_HOST,
          port: Number(process.env.REDIS_PORT),
          maxRetriesPerRequest: null,
        });
        // An error with no listener crashes the process
        redis.on('error', (error: Error) => {
          Logger.error(error.message, error.stack, 'Redis');
        });
        return redis;
      },
    },
    RedisLifecycle,
    RedisHttpCache,
  ],
  exports: [REDIS, RedisHttpCache],
})
export class RedisModule {}
