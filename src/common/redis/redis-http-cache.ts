import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS } from './redis.constants';

/**
 * Short HTTP cache on the shared Redis connection.
 * A separate node-redis client kept a timer alive after shutdown.
 */
@Injectable()
export class RedisHttpCache {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  async get(key: string): Promise<string | undefined> {
    const value = await this.redis.get(this.prefixed(key));
    return value === null ? undefined : value;
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    const name = this.prefixed(key);
    if (ttl) {
      await this.redis.set(name, value, 'PX', ttl);
      return;
    }
    await this.redis.set(name, value);
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(this.prefixed(key));
  }

  async clear(): Promise<void> {}

  async disconnect(): Promise<void> {}

  private prefixed(key: string): string {
    return `http-cache::${key}`;
  }
}
