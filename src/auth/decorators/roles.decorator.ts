import { SetMetadata } from '@nestjs/common';
import { Role } from '../../user/dto/user.dto';

export const ROLES_KEY = 'roles';

/** Allows only users who have one of the given roles. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
