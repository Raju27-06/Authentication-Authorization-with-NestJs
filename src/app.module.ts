import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './auth/auth.controller';
import { authGuardProviders } from './auth/auth.providers';
import { AuthService } from './auth/auth.service';
import { CommonService } from './services/common/common.service';
import { User } from './user/entities/user.entity';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { validationProvider } from './validation.provider';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mongodb' as const,
        url: config.getOrThrow<string>('MONGODB_URI'),
        autoLoadEntities: true,
      }),
    }),
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          // Must be a number: jsonwebtoken reads a bare numeric string as ms.
          expiresIn: Number(config.get('JWT_EXPIRES_IN_SECONDS', 3600)),
        },
      }),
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
  ],
})
export class AppModule {}
