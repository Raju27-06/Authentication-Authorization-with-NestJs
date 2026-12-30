import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { swaggerTheme } from './swaggerTheme';

export function setUpSwagger(app: NestFastifyApplication) {
  const options = new DocumentBuilder()
    .setTitle('Auth Backend')
    .setDescription(
      [
        'JWT authentication with role and module-permission authorization.',
        '',
        '1. Call `POST /auth/login` to get an access token.',
        '2. Click **Authorize** and paste the token.',
        '3. **401** means you are not logged in. **403** means you are not allowed.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('docs', app, document, swaggerTheme);
}
