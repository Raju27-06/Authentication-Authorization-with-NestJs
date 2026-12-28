import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role, UserDto } from './dto/user.dto';
import { UserService } from './user.service';
import type { SafeUser } from './user.service';

@Controller('user')
@ApiTags('User')
@ApiBearerAuth()
export class UserController {
  constructor(private readonly usersService: UserService) {}

  @Post()
  @Roles(Role.SuperAdmin)
  @ApiOperation({ summary: 'create user (superAdmin only)' })
  @HttpCode(HttpStatus.OK)
  async createUser(@Body() createUserDto: UserDto) {
    return await this.usersService.createUser(createUserDto);
  }

  @Get()
  @RequirePermission('teamManagement', 'read')
  @ApiOperation({ summary: 'list users (needs teamManagement read)' })
  async findAll() {
    return await this.usersService.findAll();
  }

  @Get('me')
  @ApiOperation({ summary: 'get the logged-in user' })
  getMe(@CurrentUser() user: SafeUser) {
    return user;
  }
}
