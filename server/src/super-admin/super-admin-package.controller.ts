import { Controller, Get, Post, Body, Param, Put, UseGuards } from '@nestjs/common';
import { SuperAdminService } from './super-admin.service';
import { SuperAdminJwtAuthGuard } from './guards/super-admin-jwt.guard';

@UseGuards(SuperAdminJwtAuthGuard)
@Controller('super-admin/packages')
export class SuperAdminPackageController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get()
  getPackages() {
    return this.superAdminService.getPackages();
  }

  @Post()
  createPackage(@Body() body: any) {
    return this.superAdminService.createPackage(body);
  }

  @Put(':id')
  updatePackage(@Param('id') id: string, @Body() body: any) {
    return this.superAdminService.updatePackage(+id, body);
  }
}
