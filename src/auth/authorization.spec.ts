import { JwtModule, JwtService } from '@nestjs/jwt';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ObjectId } from 'mongodb';
import { AppController } from '../app.controller';
import { AppService } from '../app.service';
import { CommonService } from '../services/common/common.service';
import { ModuleDto, Role } from '../user/dto/user.dto';
import { User } from '../user/entities/user.entity';
import { UserController } from '../user/user.controller';
import { UserService } from '../user/user.service';
import { validationProvider } from '../validation.provider';
import { AuthController } from './auth.controller';
import { authGuardProviders } from './auth.providers';
import { AuthService } from './auth.service';

const PASSWORD = 'correct-password';
const NO_ACCESS = { create: false, read: false, update: false, delete: false };

const moduleAccess = (teamManagementRead: boolean): ModuleDto => ({
  dashboard: NO_ACCESS,
  patient: NO_ACCESS,
  appointment: NO_ACCESS,
  doctor: NO_ACCESS,
  teamManagement: { ...NO_ACCESS, read: teamManagementRead },
  payments: NO_ACCESS,
  clinicService: NO_ACCESS,
});

/** In-memory stand-in for the MongoDB repository. */
class FakeUserRepository {
  users: User[] = [];

  createCollectionIndex = () => Promise.resolve('email_1');
  create = (data: Partial<User>) => Object.assign(new User(), data);
  find = () => Promise.resolve(this.users);

  save = (user: User) => {
    if (this.users.some(({ email }) => email === user.email)) {
      return Promise.reject(
        Object.assign(new Error('duplicate key'), { code: 11000 }),
      );
    }
    user._id = new ObjectId();
    this.users.push(user);
    return Promise.resolve(user);
  };

  findOneBy = (where: { email?: string; _id?: ObjectId }) =>
    Promise.resolve(
      this.users.find((user) =>
        where._id ? where._id.equals(user._id) : user.email === where.email,
      ) ?? null,
    );
}

describe('Authorization', () => {
  let app: NestFastifyApplication;
  let repository: FakeUserRepository;
  let jwtService: JwtService;

  const newUser = (email: string, role: Role, access?: ModuleDto) => ({
    name: 'Test User',
    email,
    contactNo: '123',
    password: PASSWORD,
    role,
    isActive: true,
    ...(access && { moduleAccess: access }),
  });

  const addUser = async (email: string, role: Role, access?: ModuleDto) => {
    await app
      .get(UserService)
      .createUser(newUser(email, role, access) as never);
    return repository.users.at(-1)!;
  };

  const login = (email: string, password: unknown = PASSWORD) =>
    app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email, password },
    });

  const tokenFor = async (email: string) =>
    (await login(email)).json<{ accessToken: string }>().accessToken;

  const get = (url: string, token?: string) =>
    app.inject({
      method: 'GET',
      url,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });

  const createUser = (payload: object, token?: string) =>
    app.inject({
      method: 'POST',
      url: '/user',
      payload,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });

  beforeEach(async () => {
    repository = new FakeUserRepository();
    const module = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'test-secret',
          signOptions: { expiresIn: 60 },
        }),
      ],
      controllers: [AppController, AuthController, UserController],
      providers: [
        AppService,
        AuthService,
        UserService,
        CommonService,
        validationProvider,
        ...authGuardProviders,
        { provide: getRepositoryToken(User), useValue: repository },
      ],
    }).compile();

    app = module.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
    jwtService = app.get(JwtService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('leaves the welcome page public', async () => {
    expect((await get('/')).statusCode).toBe(200);
  });

  describe('login', () => {
    it('returns a token that works, whatever the email case', async () => {
      await addUser('doctor@test.com', Role.Doctor);
      const token = await tokenFor('Doctor@Test.com');
      const response = await get('/user/me', token);
      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ email: 'doctor@test.com' });
      expect(response.json()).not.toHaveProperty('password');
    });

    it('rejects a wrong password, unknown email and inactive user alike', async () => {
      await addUser('doctor@test.com', Role.Doctor);
      const inactive = await addUser('inactive@test.com', Role.Doctor);
      inactive.isActive = false;

      const responses = [
        await login('doctor@test.com', 'wrong-password'),
        await login('nobody@test.com'),
        await login('inactive@test.com'),
      ];
      for (const response of responses) {
        expect(response.statusCode).toBe(401);
        expect(response.json()).toMatchObject({
          message: 'Invalid email or password',
        });
      }
    });

    it('rejects a password that is not a string', async () => {
      const response = await login('doctor@test.com', { $ne: null });
      expect(response.statusCode).toBe(400);
    });
  });

  describe('token checks', () => {
    it('rejects missing, tampered, wrongly signed and expired tokens', async () => {
      const user = await addUser('doctor@test.com', Role.Doctor);
      const sub = user._id.toString();
      const valid = await jwtService.signAsync({ sub });
      const [header, , signature] = valid.split('.');
      const otherPayload = Buffer.from(
        JSON.stringify({ sub, exp: 9999999999 }),
      ).toString('base64url');

      const tokens = [
        undefined,
        [header, otherPayload, signature].join('.'),
        await jwtService.signAsync({ sub }, { secret: 'other-secret' }),
        await jwtService.signAsync({ sub }, { expiresIn: -1 }),
      ];
      expect((await get('/user/me', valid)).statusCode).toBe(200);
      for (const token of tokens) {
        expect((await get('/user/me', token)).statusCode).toBe(401);
      }
    });

    it('rejects a user who was deactivated or deleted after login', async () => {
      const user = await addUser('doctor@test.com', Role.Doctor);
      const token = await tokenFor('doctor@test.com');

      user.isActive = false;
      expect((await get('/user/me', token)).statusCode).toBe(401);

      repository.users = [];
      expect((await get('/user/me', token)).statusCode).toBe(401);
    });
  });

  describe('POST /user (role check)', () => {
    const payload = newUser('new@test.com', Role.Staff, moduleAccess(true));

    it('rejects anonymous callers and other roles', async () => {
      await addUser('doctor@test.com', Role.Doctor, moduleAccess(true));
      const token = await tokenFor('doctor@test.com');
      expect((await createUser(payload)).statusCode).toBe(401);
      expect((await createUser(payload, token)).statusCode).toBe(403);
      expect(repository.users).toHaveLength(1);
    });

    it('lets a superAdmin create a user and hides the password', async () => {
      await addUser('admin@test.com', Role.SuperAdmin);
      const token = await tokenFor('admin@test.com');

      const response = await createUser(payload, token);
      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        email: 'new@test.com',
        moduleAccess: moduleAccess(true),
      });
      expect(response.json()).not.toHaveProperty('password');
      expect(repository.users[1].password).not.toBe(PASSWORD);

      expect((await createUser(payload, token)).statusCode).toBe(409);
    });

    it('rejects an invalid role and malformed module access', async () => {
      await addUser('admin@test.com', Role.SuperAdmin);
      const token = await tokenFor('admin@test.com');
      const invalid = [
        { ...payload, role: 'owner' },
        { ...payload, moduleAccess: { dashboard: { read: 'yes' } } },
      ];
      for (const body of invalid) {
        expect((await createUser(body, token)).statusCode).toBe(400);
      }
    });
  });

  describe('GET /user (module permission check)', () => {
    it.each([
      ['no moduleAccess', Role.Staff, undefined, 403],
      ['the flag off', Role.Staff, moduleAccess(false), 403],
      ['the flag on', Role.Staff, moduleAccess(true), 200],
      ['superAdmin and no moduleAccess', Role.SuperAdmin, undefined, 200],
    ])('with %s', async (_name, role, access, expected) => {
      await addUser('user@test.com', role, access);
      const response = await get('/user', await tokenFor('user@test.com'));
      expect(response.statusCode).toBe(expected);
      expect(response.body).not.toContain('password');
    });
  });
});
