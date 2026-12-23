import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  DiskHealthIndicator,
  HealthCheckService as healthCheck,
  HealthIndicatorService,
  MemoryHealthIndicator,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import Redis from 'ioredis';
import { SlackService } from '../chat/slack.service';
import { ConfigService } from '@nestjs/config';
import { REDIS } from '../redis/redis.module';

@Injectable()
export class HealthCheckService {
  constructor(
    private readonly configService: ConfigService,
    private readonly health: healthCheck,
    private readonly db: TypeOrmHealthIndicator,
    private readonly disk: DiskHealthIndicator,
    private readonly memory: MemoryHealthIndicator,
    private readonly slackService: SlackService,
    private readonly healthIndicator: HealthIndicatorService,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  async healthCheck() {
    try {
      await this.health.check([
        () => this.db.pingCheck('database', { timeout: 3000 }),
        () =>
          this.disk.checkStorage('storage', {
            path: process.cwd(),
            thresholdPercent: 0.9,
          }),
        () => this.memory.checkRSS('memory', 4 * 1024 * 1024 * 1024),
        () =>
          this.healthIndicator
            .check('redis')
            .attempt(async () => {
              const pong = await this.redis.ping();
              if (pong !== 'PONG') {
                throw new Error('redis ping failed');
              }
            })
            .withTimeout(3000),
      ]);

      return 'OK';
    } catch (err) {
      const timestamp = new Date().toLocaleString('ko-KR', {
        timeZone: 'Asia/Seoul',
        hour12: false,
      });
      const stack = err.stack;
      const data = JSON.stringify(err.response?.error);

      // Send a Slack message
      await this.slackService.sendSlack(
        this.configService.get<string>('SLACK_WEBHOOK'),
        this.configService.get<string>('SLACK_CHANNEL'),
        `:boom: _*${timestamp}*_ \n*\`stack\`*: ${stack} \n*\`data\`*: ${data}`,
        this.configService.get<string>('SLACK_TOKEN'),
      );

      // This endpoint is public, so the failing component only goes to Slack
      throw new ServiceUnavailableException({
        message: '서비스 상태가 불안정합니다.',
        public: true,
        stack: err.stack,
      });
    }
  }
}
