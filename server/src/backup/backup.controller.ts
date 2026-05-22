import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { BackupService } from './backup.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/user.decorator';
import { Role } from '@prisma/client';

@ApiTags('backups')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN) // Secure entire controller for ADMINs only
@Controller('backups')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @Post()
  @ApiOperation({ summary: 'Veritabanı yedeği al (Sadece Admin)' })
  @ApiResponse({ status: 201, description: 'Yedek başarıyla oluşturuldu' })
  create(@CurrentUser('id') employeeId: number) {
    return this.backupService.createBackup(employeeId);
  }

  @Get()
  @ApiOperation({ summary: 'Tüm yedek dosyalarını listele (Sadece Admin)' })
  findAll() {
    return this.backupService.findAll();
  }

  @Get(':filename/download')
  @ApiOperation({ summary: 'Yedek dosyasını indir (Sadece Admin)' })
  download(
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    const filePath = this.backupService.getBackupPath(filename);
    res.download(filePath, filename);
  }

  @Delete(':filename')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Yedek dosyasını sil (Sadece Admin)' })
  remove(@Param('filename') filename: string) {
    return this.backupService.removeBackup(filename);
  }

  @Post(':filename/restore')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Veritabanını yedekten geri yükle (Sadece Admin)' })
  restore(
    @Param('filename') filename: string,
    @Body('confirmRestore') confirmRestore: boolean,
    @Body('confirmDowntime') confirmDowntime: boolean,
    @CurrentUser('id') employeeId: number,
  ) {
    return this.backupService.restoreBackup(filename, confirmRestore, confirmDowntime, employeeId);
  }
}
