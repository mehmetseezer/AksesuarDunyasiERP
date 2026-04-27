import { Controller, Get, Post, Body, Patch, Param, UseGuards, Put } from '@nestjs/common';
import { SuperAdminService } from './super-admin.service';
import { SuperAdminJwtAuthGuard } from './guards/super-admin-jwt.guard';

@UseGuards(SuperAdminJwtAuthGuard)
@Controller('super-admin/companies')
export class SuperAdminCompanyController {
  constructor(private readonly superAdminService: SuperAdminService) {}

  @Get()
  getCompanies() {
    return this.superAdminService.getCompanies();
  }

  @Post()
  createCompany(@Body() body: any) {
    return this.superAdminService.createCompany(body);
  }

  @Put(':id')
  updateCompany(@Param('id') id: string, @Body() body: any) {
    return this.superAdminService.updateCompany(+id, body);
  }

  @Patch(':id/toggle-status')
  toggleStatus(@Param('id') id: string) {
    return this.superAdminService.toggleCompanyStatus(+id);
  }

  @Get('dashboard-stats')
  getStats() {
    return this.superAdminService.getDashboardStats();
  }
}
