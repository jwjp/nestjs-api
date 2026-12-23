import { Controller, Get } from '@nestjs/common';
import { Public, Roles } from '../auth/auth.decorator';
import { CronService } from './cron.service';
import { Cron } from '@nestjs/schedule';
import { HealthCheck } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';
import { HealthCheckService } from './health-check.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JobService } from '../jobs/job.service';
import { JOB_UPLOAD_LOGS } from '../jobs/job.constants';

@ApiTags('Cron')
@Controller('cron')
export class CronController {
  constructor(
    private readonly cronService: CronService,
    private readonly healthCheckService: HealthCheckService,
    private readonly jobService: JobService,
  ) {}

  /**
   * List registered cron jobs
   *
   * @return {object}
   */
  @Roles('admin')
  @Get()
  getCrons(): object {
    return Object.assign(
      {},
      {
        getCrons: this.cronService.getCrons(),
        getIntervals: this.cronService.getIntervals(),
        getTimeouts: this.cronService.getTimeouts(),
      },
    );
  }

  /**
   * Database, disk, and memory. Probes are not rate limited, and this
   * process does not call itself over HTTP.
   */
  @ApiOperation({ security: [] })
  @Public()
  @SkipThrottle()
  @Get('health-check')
  @HealthCheck()
  async healthCheck() {
    return await this.healthCheckService.healthCheck();
  }

  /**
   * Uploads log files to S3 every day at 1am
   * Sends a Slack message and skips the file if it is over 10MB
   * Uploaded log files are auto-deleted via the S3 bucket's lifecycle rules
   *
   * @return {Promise<void>}
   */
  @Cron('0 0 1 * * *', { name: 'logHandling' })
  async logHandling(): Promise<void> {
    await this.jobService.enqueue(JOB_UPLOAD_LOGS);
  }
}
