import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export enum Role {
  SuperAdmin = 'superAdmin',
  Doctor = 'doctor',
  Clinic = 'clinic',
  Staff = 'staff',
}

export class AccessModuleDto {
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ default: false })
  create!: boolean;

  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ default: false })
  read!: boolean;

  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ default: false })
  update!: boolean;

  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ default: false })
  delete!: boolean;
}

export class ModuleDto {
  @IsNotEmpty()
  @Type(() => AccessModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => AccessModuleDto })
  dashboard!: AccessModuleDto;

  @IsNotEmpty()
  @Type(() => AccessModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => AccessModuleDto })
  patient!: AccessModuleDto;

  @IsNotEmpty()
  @Type(() => AccessModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => AccessModuleDto })
  appointment!: AccessModuleDto;

  @IsNotEmpty()
  @Type(() => AccessModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => AccessModuleDto })
  doctor!: AccessModuleDto;

  @IsNotEmpty()
  @Type(() => AccessModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => AccessModuleDto })
  teamManagement!: AccessModuleDto;

  @IsNotEmpty()
  @Type(() => AccessModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => AccessModuleDto })
  payments!: AccessModuleDto;

  @IsNotEmpty()
  @Type(() => AccessModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => AccessModuleDto })
  clinicService!: AccessModuleDto;
}

export class UserDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  name!: string;

  @IsNotEmpty()
  @IsString()
  @IsEmail()
  @ApiProperty()
  email!: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  contactNo!: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  password!: string;

  @IsEnum(Role)
  @IsNotEmpty()
  @ApiProperty({ enum: Role })
  role!: Role;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty()
  isActive!: boolean;

  @IsString()
  @IsOptional()
  @ApiProperty()
  profileImage!: string;

  @IsOptional()
  @Type(() => ModuleDto)
  @ValidateNested()
  @ApiProperty({ type: () => ModuleDto })
  moduleAccess!: ModuleDto;
}
