import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { isEmail } from 'class-validator';
import { AppModule } from './app.module';
import { Role, UserDto } from './user/dto/user.dto';
import { UserService } from './user/user.service';

async function seedSuperAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
    abortOnError: false,
  });
  try {
    const config = app.get(ConfigService);
    const userService = app.get(UserService);
    const email = config.getOrThrow<string>('SUPER_ADMIN_EMAIL');
    const password = config.getOrThrow<string>('SUPER_ADMIN_PASSWORD');
    if (!isEmail(email) || !password) {
      throw new Error(
        'SUPER_ADMIN_EMAIL must be a valid email and SUPER_ADMIN_PASSWORD must not be empty',
      );
    }

    if (await userService.findByEmail(email)) {
      console.log('A user with this email already exists; nothing changed.');
      return;
    }

    const superAdmin = new UserDto();
    superAdmin.name = 'Super Admin';
    superAdmin.email = email;
    superAdmin.contactNo = '';
    superAdmin.password = password;
    superAdmin.role = Role.SuperAdmin;
    superAdmin.isActive = true;
    await userService.createUser(superAdmin);
    console.log('superAdmin created.');
  } finally {
    await app.close();
  }
}

seedSuperAdmin().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
