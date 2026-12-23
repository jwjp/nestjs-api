import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ProxyThrottlerGuard extends ThrottlerGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }
    return super.canActivate(context);
  }

  protected getTracker(req: Record<string, any>): Promise<string> {
    // req.ip already applies the configured trust proxy setting.
    // Tests isolate a counter with this header so earlier requests in the
    // shared Redis do not trip the limit.
    const bucket =
      process.env.NODE_ENV === 'test' ? req.headers?.['x-test-bucket'] : '';
    const ip = req.ip ?? 'unknown';
    return Promise.resolve(bucket ? `${ip}:${bucket}` : String(ip));
  }
}
