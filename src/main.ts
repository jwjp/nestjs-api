import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { missingEmailSettings } from './common/auth/email-settings';
import { createAppLogger } from './logger';
import * as basicAuth from 'express-basic-auth';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: createAppLogger('API'),
  });

  configureApp(app);

  // Only enable Swagger in non-production environments
  if (['local', 'dev'].includes(process.env.NODE_ENV)) {
    // Protect the Swagger docs page
    app.use(
      ['/docs', '/docs-json'],
      basicAuth({
        challenge: true,
        users: {
          [process.env.SWAGGER_USERNAME]: process.env.SWAGGER_PASSWORD,
        },
      }),
    );

    // Swagger setup
    SwaggerModule.setup(
      'docs',
      app,
      SwaggerModule.createDocument(
        app,
        new DocumentBuilder()
          .setTitle('NestJS APIs')
          .setDescription('API using NestJS')
          .setContact(
            'NestJS OpenAPI (Swagger)',
            'https://docs.nestjs.com/openapi/introduction',
            'example@example.com',
          )
          .addBearerAuth()
          .addSecurityRequirements('bearer')
          .build(),
      ),
      {
        customSiteTitle: 'NestJS APIs',
        customfavIcon: 'favicon.ico',
        swaggerOptions: {
          // Keep the token after a page refresh
          persistAuthorization: true,
        },
      },
    );
  }

  if (process.env.NODE_ENV === 'prod') {
    const logger = new Logger('Config');
    missingEmailSettings(process.env).forEach((text) => logger.warn(text));
  }

  await app.listen(Number(process.env.PORT) || 3000);
}

bootstrap().then();
