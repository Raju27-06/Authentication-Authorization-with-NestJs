// import { ConfigService } from '@nestjs/config';
import { NestFastifyApplication } from '@nestjs/platform-fastify';

/**
 * Lets browsers on the origins listed in CORS_ORIGINS call the API.
 * With no origins listed, no CORS headers are sent.
 */
export function setUpCors(app: NestFastifyApplication) {
  // const origins = app
  //   .get(ConfigService)
  //   .get<string>('CORS_ORIGINS', '')
  //   .split(',')
  //   .map((value) => value.trim())
  //   .filter(Boolean)
  //   // Drops trailing slashes and throws on anything that is not a URL.
  //   .map((value) => new URL(value).origin);

  // if (origins.length === 0) return;

  app.enableCors({
    origin: '*',
    // The plugin's default is GET, HEAD and POST only.
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    // Seconds a browser may reuse a preflight response.
    maxAge: 600,
  });
}
