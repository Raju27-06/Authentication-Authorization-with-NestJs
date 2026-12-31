import { SetMetadata } from '@nestjs/common';
import { AccessModuleDto, ModuleDto } from '../../user/dto/user.dto';

export const PERMISSION_KEY = 'permission';

export interface RequiredPermission {
  module: keyof ModuleDto;
  action: keyof AccessModuleDto;
}

/** Allows only users whose moduleAccess grants the action on the module. */
export const RequirePermission = (
  module: keyof ModuleDto,
  action: keyof AccessModuleDto,
) =>
  SetMetadata<string, RequiredPermission>(PERMISSION_KEY, { module, action });
