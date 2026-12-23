import './worker-env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { createAppLogger } from './logger';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: createAppLogger('Worker'),
  });
  app.enableShutdownHooks();
}

void bootstrap();
