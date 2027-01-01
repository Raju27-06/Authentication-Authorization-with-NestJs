# Authentication & Authorization API

A NestJS API with JWT login, role checks and per-module permissions. It runs on Fastify and stores users in MongoDB through TypeORM.

## Getting started

You need Node.js 20 or later and a MongoDB database.

```bash
npm install
cp .env.example .env     # skip if you already have a .env; add the missing settings to it instead
npm run seed:admin       # creates the first superAdmin
npm run start:dev
```

The API runs on `http://localhost:3000` by default, with Swagger docs at `/docs`. To try protected endpoints there, call `POST /auth/login`, then paste the `accessToken` into **Authorize**.

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No (3000) | Port the API listens on |
| `CORS_ORIGINS` | No (none) | Comma-separated browser origins allowed to call the API, such as `http://localhost:5173`. `*` is not accepted |
| `MONGODB_URI` | Yes | MongoDB connection string, including the database name |
| `JWT_SECRET` | Yes | Signs access tokens. Generate one with `openssl rand -base64 48` |
| `JWT_EXPIRES_IN_SECONDS` | No (3600) | How long an access token lasts |
| `SUPER_ADMIN_EMAIL` | For seeding | Email of the first superAdmin |
| `SUPER_ADMIN_PASSWORD` | For seeding | Password of the first superAdmin |

## Endpoints

| Method and path | Who can call it | What it does |
|---|---|---|
| `GET /` | Anyone | Welcome page |
| `GET /docs` | Anyone | Swagger docs |
| `POST /auth/login` | Anyone | Returns an access token |
| `GET /user/me` | Any logged-in user | Returns the caller's own details |
| `POST /user` | `superAdmin` | Creates a user |
| `GET /user` | `superAdmin`, or `teamManagement` read access | Lists users |

## Code flow

### Startup

1. `src/main.ts` creates the Fastify app, sets up CORS and Swagger and starts listening.
2. `src/app.module.ts` reads the environment variables, connects to MongoDB, and registers the global guards and request validation.
3. `UserService` makes sure the unique index on `email` exists. Startup fails if the database already has duplicate emails.

### Login

```mermaid
sequenceDiagram
    actor Client
    participant AC as AuthController
    participant AS as AuthService
    participant US as UserService
    participant DB as MongoDB

    Client->>AC: POST /auth/login (email, password)
    AC->>AS: login()
    AS->>US: findByEmail()
    US->>DB: find by lowercase email
    DB-->>AS: user or nothing
    AS->>AS: compare password hash, check isActive
    alt valid
        AS-->>Client: 200 with accessToken
    else unknown email, wrong password or inactive
        AS-->>Client: 401 Invalid email or password
    end
```

The token holds the user's id, not their role or permissions.

### Every other request

The three guards run in this order, before the request body is validated:

```mermaid
flowchart TD
    R[Request] --> P{"@Public()?"}
    P -- yes --> V
    P -- no --> J{"JwtAuthGuard:<br/>valid token and active user?"}
    J -- no --> U[401 Unauthorized]
    J -- yes --> RG{"RolesGuard:<br/>role allowed by @Roles()?"}
    RG -- no --> F[403 Forbidden]
    RG -- "yes, or no @Roles()" --> PG{"PermissionsGuard:<br/>superAdmin, or has the<br/>@RequirePermission() flag?"}
    PG -- no --> F
    PG -- "yes, or no @RequirePermission()" --> V{"ValidationPipe:<br/>valid input?"}
    V -- no --> B[400 Bad Request]
    V -- yes --> C[Controller] --> S[Service] --> D[(MongoDB)]
```

`JwtAuthGuard` reloads the user from the database each time, so role changes and deactivation apply on the next request.

### Creating a user

1. The guards confirm the caller is a `superAdmin`.
2. `ValidationPipe` checks the body against `UserDto` and drops unknown fields.
3. `UserService` lowercases the email, hashes the password with bcrypt and saves the user.
4. The response leaves out the password. A duplicate email returns 409.

## Roles and permissions

**Roles:** `superAdmin`, `doctor`, `clinic`, `staff`

**Modules:** `dashboard`, `patient`, `appointment`, `doctor`, `teamManagement`, `payments`, `clinicService`. A user's `moduleAccess` holds `create`, `read`, `update` and `delete` flags for each one.

New routes need a login by default. Use these decorators to change that:

```ts
@Public()                                // no login needed
@Roles(Role.Doctor, Role.Clinic)         // must have one of these roles
@RequirePermission('patient', 'update')  // must have this module flag
```

- With both `@Roles()` and `@RequirePermission()`, both must pass.
- `superAdmin` skips module checks but not `@Roles()`, so list it there when it should have access.
- A user with no `moduleAccess` fails every module check.
- Use `@CurrentUser()` on a handler parameter to get the logged-in user.

## Project structure

```text
src/
├── main.ts                  Starts the app
├── app.module.ts            Connects all the parts
├── setupCors.ts             Allowed browser origins
├── setupSwagger.ts          Swagger setup
├── validation.provider.ts   Global request validation
├── seed-super-admin.ts      Creates the first superAdmin
├── auth/
│   ├── auth.controller.ts   POST /auth/login
│   ├── auth.service.ts      Checks credentials, issues tokens
│   ├── auth.providers.ts    Registers the guards in order
│   ├── decorators/          @Public, @Roles, @RequirePermission, @CurrentUser
│   ├── dto/                 Login input
│   └── guards/              Login, role and permission checks
├── user/
│   ├── user.controller.ts   User endpoints
│   ├── user.service.ts      User logic and database access
│   ├── dto/                 User input, roles and modules
│   └── entities/            User database model
└── services/common/         Password hashing
```

## Scripts

| Command | What it does |
|---|---|
| `npm run start:dev` | Runs the app and restarts on changes |
| `npm run build` | Compiles to `dist/` |
| `npm run start:prod` | Runs the compiled app |
| `npm run seed:admin` | Creates the first superAdmin; changes nothing if the email exists |
| `npm test` | Unit and authorization tests; no database needed |
| `npm run test:e2e` | End-to-end test; needs `MONGODB_URI` and `JWT_SECRET` |
| `npm run lint` | Lints and auto-fixes the code |

## Not included yet

Refresh tokens, logout, password reset, login rate limiting, and endpoints to edit or delete users.
