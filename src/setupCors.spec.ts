import { ConfigService } from '@nestjs/config';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { setUpCors } from './setupCors';

describe('setUpCors', () => {
  let app: NestFastifyApplication;

  async function start(corsOrigins: string) {
    const moduleRef = await Test.createTestingModule({
      providers: [
        {
          provide: ConfigService,
          useValue: new ConfigService({ CORS_ORIGINS: corsOrigins }),
        },
      ],
    }).compile();
    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );
    setUpCors(app);
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  }

  const preflight = (origin: string) =>
    app.inject({
      method: 'OPTIONS',
      url: '/user',
      headers: { origin, 'access-control-request-method': 'DELETE' },
    });

  afterEach(() => app.close());

  it('allows a listed origin', async () => {
    await start('http://localhost:5173/, https://app.example.com');

    const res = await preflight('http://localhost:5173');

    expect(res.statusCode).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );
    expect(res.headers['access-control-allow-methods']).toContain('DELETE');
    expect(res.headers['access-control-allow-headers']).toContain(
      'Authorization',
    );
  });

  it('does not allow an unlisted origin', async () => {
    await start('https://app.example.com');

    const res = await preflight('https://evil.example.com');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sends no CORS headers when no origin is listed', async () => {
    await start('');

    const res = await preflight('http://localhost:5173');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
