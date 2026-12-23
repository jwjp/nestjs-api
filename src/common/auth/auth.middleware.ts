import { Logger } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { redactPath, redactSensitive } from './log-redaction';

/**
 * Log the request after the response completes
 */
export function globalMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const now = Date.now();
  const logger: Logger = new Logger();
  const { ip, ips, method, path: url } = req;
  const userAgent = req.get('user-agent') || '';

  // When app.set('trust proxy', true) is configured, use ip as-is
  const proxyIp =
    Array.isArray(ips) && ips.filter(Boolean).length > 0 ? ips.at(-1) : ip;

  res.on('close', () => {
    const { statusCode } = res;
    const contentLength = res.get('content-length') ?? 0;
    const requestData = JSON.stringify(
      redactSensitive(method === 'GET' ? req.query : req.body),
    );
    const delay = Date.now() - now;

    logger.log({
      level: 'http',
      message: `${method} ${redactPath(
        url,
      )} ${statusCode} ${contentLength} - ${userAgent} -- IP: ${proxyIp} -- RequestData: ${requestData} ${delay}ms`,
      context: 'CloseResponse',
    });
  });

  next();
}
