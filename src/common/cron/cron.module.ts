import { Module } from '@nestjs/common';
import { CronService } from './cron.service';
import { ScheduleModule } from '@nestjs/schedule';
import { CronController } from './cron.controller';
import { TerminusModule } from '@nestjs/terminus';
import { HealthCheckService } from './health-check.service';
import { SlackService } from '../chat/slack.service';
import { S3Service } from '../file/s3.service';
import { JobModule } from '../jobs/job.module';

// The worker process would enqueue the daily log job a second time.
const servesHttp = process.env.JOBS_PROCESS !== 'worker';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TerminusModule.forRoot({ logger: false }),
    JobModule,
  ],
  providers: [CronService, SlackService, HealthCheckService, S3Service],
  controllers: servesHttp ? [CronController] : [],
})
export class CronModule {}
