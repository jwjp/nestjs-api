import { utilities as WinstonUtilities, WinstonModule } from 'nest-winston';
import * as winston from 'winston';

export function createAppLogger(label: string) {
  return WinstonModule.createLogger({
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      WinstonUtilities.format.nestLike(label, {
        colors: true,
        prettyPrint: true,
      }),
    ),
    transports: [
      new winston.transports.Console({
        level: process.env.NODE_ENV === 'prod' ? 'warn' : 'debug',
      }),
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
        format: winston.format.uncolorize(),
      }),
      new winston.transports.File({
        filename: 'logs/combined.log',
        level: 'debug',
        format: winston.format.uncolorize(),
      }),
    ],
  });
}
