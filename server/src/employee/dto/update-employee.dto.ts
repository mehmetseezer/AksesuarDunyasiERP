// src/employee/dto/update-employee.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, MinLength } from 'class-validator';
import { Role, EmployeeStatus } from '@prisma/client';

export class UpdateEmployeeDto {
  @ApiProperty({ required: false, example: 'Ahmet Yılmaz' })
  @IsOptional()
  name?: string;

  @ApiProperty({ required: false, example: 'ahmet@firma.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ required: false, example: 'NewStrongPass123!' })
  @IsOptional()
  @MinLength(6)
  password?: string;

  @ApiProperty({ enum: Role, required: false })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;

  @ApiProperty({ enum: EmployeeStatus, required: false })
  @IsEnum(EmployeeStatus)
  @IsOptional()
  status?: EmployeeStatus;
}