// src/employee/employee.service.ts
import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import { Role, EmployeeStatus, AuditAction } from '@prisma/client'; // ✅ AuditAction eklendi

@Injectable()
export class EmployeeService {
  constructor(private prisma: PrismaService) {}

  private async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  async create(companyId: number, dto: CreateEmployeeDto, currentEmployeeRole: Role, currentEmployeeId: number) {
    // Yetki kontrolü: Sadece ADMIN ve MANAGER personel ekleyebilir
    if (currentEmployeeRole !== Role.ADMIN && currentEmployeeRole !== Role.MANAGER) {
      throw new ForbiddenException('Personel ekleme yetkiniz bulunmamaktadır');
    }

    // MANAGER sadece STAFF ekleyebilir
    if (currentEmployeeRole === Role.MANAGER && dto.role === Role.ADMIN) {
      throw new ForbiddenException('Manager yetkisi ile Admin ekleyemezsiniz');
    }

    // Email benzersizliği kontrolü
    const existingEmployee = await this.prisma.employee.findFirst({
      where: {
        company_id: companyId,
        email: dto.email,
        deleted_at: null,
      },
    });

    if (existingEmployee) {
      throw new ConflictException('Bu e-posta adresi ile kayıtlı personel zaten mevcut');
    }

    const hashedPassword = await this.hashPassword(dto.password);

    const newEmployee = await this.prisma.employee.create({
      data: {
        name: dto.name,
        email: dto.email,
        password_hash: hashedPassword,
        role: dto.role,
        status: dto.status || EmployeeStatus.ACTIVE,
        company_id: companyId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        created_at: true,
        last_login_at: true,
      },
    });

    // ✅ Audit log ekle
    try {
      await this.prisma.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: currentEmployeeId,
          action: AuditAction.EMPLOYEE_CREATE,
          entity: 'Employee',
          entity_id: newEmployee.id,
          new_value: newEmployee,
        },
      });
    } catch (error) {
      console.error('Audit log oluşturulamadı:', error);
    }

    return newEmployee;
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
    filters?: {
      role?: Role;
      status?: EmployeeStatus;
      search?: string;
    },
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where = {
      company_id: companyId,
      deleted_at: null,
      ...(filters?.role && { role: filters.role }),
      ...(filters?.status && { status: filters.status }),
      ...(filters?.search && {
        OR: [
          { name: { contains: filters.search } },
          { email: { contains: filters.search } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        orderBy: { name: 'asc' },
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          last_login_at: true,
          created_at: true,
          _count: {
            select: {
              sales: true,
              purchases: true,
            },
          },
        },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(companyId: number, id: number) {
    const employee = await this.prisma.employee.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
      include: {
        _count: {
          select: {
            sales: true,
            purchases: true,
            commissions: true,
          },
        },
        commissions: {
          take: 5,
          orderBy: { created_at: 'desc' },
          include: {
            sale: {
              select: {
                total_amount: true,
                created_at: true,
              },
            },
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException('Personel bulunamadı');
    }

    // Hash'li password'ü gizle
    const { password_hash, ...result } = employee;
    return result;
  }

  async update(
    companyId: number,
    id: number,
    dto: UpdateEmployeeDto,
    currentEmployeeId: number,
    currentEmployeeRole: Role,
  ) {
    const employee = await this.prisma.employee.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!employee) {
      throw new NotFoundException('Personel bulunamadı');
    }

    // Yetki kontrolleri
    await this.checkUpdatePermissions(employee, currentEmployeeId, currentEmployeeRole, dto);

    // Email benzersizliği kontrolü
    if (dto.email && dto.email !== employee.email) {
      const emailExists = await this.prisma.employee.findFirst({
        where: {
          company_id: companyId,
          email: dto.email,
          deleted_at: null,
          NOT: { id },
        },
      });
      if (emailExists) {
        throw new ConflictException('Bu e-posta adresi başka bir personele ait');
      }
    }

    // Password hash'leme
    let password_hash = employee.password_hash;
    if (dto.password) {
      password_hash = await this.hashPassword(dto.password);
    }

    // Eski değerleri audit log için sakla
    const oldValues = {
      name: employee.name,
      email: employee.email,
      role: employee.role,
      status: employee.status,
    };

    // Role güncelleme kontrolü
    const updateData: any = {
      ...(dto.name && { name: dto.name }),
      ...(dto.email && { email: dto.email }),
      ...(dto.password && { password_hash }),
      ...(dto.status && { status: dto.status }),
      ...(dto.role && { role: dto.role }),
    };

    // Eğer status INACTIVE yapılıyorsa, refresh token'ları temizle
    if (dto.status === EmployeeStatus.INACTIVE && employee.status !== EmployeeStatus.INACTIVE) {
      await this.prisma.refreshToken.deleteMany({
        where: { employee_id: id },
      });
    }

    const updated = await this.prisma.employee.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        updated_at: true,
      },
    });

    // ✅ Audit log ekle
    try {
      await this.prisma.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: currentEmployeeId,
          action: AuditAction.EMPLOYEE_UPDATE,
          entity: 'Employee',
          entity_id: id,
          old_value: oldValues,
          new_value: updated,
        },
      });
    } catch (error) {
      console.error('Audit log oluşturulamadı:', error);
    }

    return updated;
  }

  private async checkUpdatePermissions(
    targetEmployee: any,
    currentEmployeeId: number,
    currentRole: Role,
    dto: UpdateEmployeeDto,
  ) {
    // Kendi hesabını güncelleme
    if (targetEmployee.id === currentEmployeeId) {
      // Kendi rolünü değiştiremez
      if (dto.role && dto.role !== targetEmployee.role) {
        throw new ForbiddenException('Kendi rolünüzü değiştiremezsiniz');
      }
      // Kendi status'ünü ACTIVE'den INACTIVE yapamaz (kilitlenme riski)
      if (dto.status === EmployeeStatus.INACTIVE && targetEmployee.status === EmployeeStatus.ACTIVE) {
        throw new ForbiddenException('Kendi hesabınızı pasifleştiremezsiniz');
      }
      return;
    }

    // Başkasını güncelleme yetkileri
    if (currentRole !== Role.ADMIN) {
      // Sadece ADMIN başka personeli güncelleyebilir
      throw new ForbiddenException('Başka bir personeli güncelleme yetkiniz bulunmamaktadır');
    }
  }

  async remove(companyId: number, id: number, currentEmployeeId: number, currentRole: Role) {
    const employee = await this.prisma.employee.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!employee) {
      throw new NotFoundException('Personel bulunamadı');
    }

    // Kendini silemez
    if (employee.id === currentEmployeeId) {
      throw new ForbiddenException('Kendi hesabınızı silemezsiniz');
    }

    // Sadece ADMIN silebilir
    if (currentRole !== Role.ADMIN) {
      throw new ForbiddenException('Personel silme yetkiniz bulunmamaktadır');
    }

    // Soft delete: önce refresh token'ları temizle
    await this.prisma.refreshToken.deleteMany({
      where: { employee_id: id },
    });

    const deleted = await this.prisma.employee.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    // ✅ Audit log ekle
    try {
      await this.prisma.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: currentEmployeeId,
          action: AuditAction.EMPLOYEE_DELETE,
          entity: 'Employee',
          entity_id: id,
          old_value: employee,
        },
      });
    } catch (error) {
      console.error('Audit log oluşturulamadı:', error);
    }

    return deleted;
  }

  async updateLastLogin(employeeId: number) {
    return this.prisma.employee.update({
      where: { id: employeeId },
      data: { last_login_at: new Date() },
    });
  }

  async changePassword(
    companyId: number,
    employeeId: number,
    oldPassword: string,
    newPassword: string,
  ) {
    const employee = await this.prisma.employee.findFirst({
      where: { id: employeeId, company_id: companyId, deleted_at: null },
    });

    if (!employee) {
      throw new NotFoundException('Personel bulunamadı');
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, employee.password_hash);
    if (!isPasswordValid) {
      throw new BadRequestException('Mevcut şifre yanlış');
    }

    const hashedPassword = await this.hashPassword(newPassword);

    return this.prisma.employee.update({
      where: { id: employeeId },
      data: { password_hash: hashedPassword },
    });
  }

  async getEmployeeActivities(companyId: number, employeeId: number, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where: {
          company_id: companyId,
          employee_id: employeeId,
        },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.auditLog.count({
        where: {
          company_id: companyId,
          employee_id: employeeId,
        },
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getEmployeeSales(companyId: number, employeeId: number, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.sale.findMany({
        where: {
          company_id: companyId,
          employee_id: employeeId,
        },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          customer: { select: { name: true } },
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true } },
              singleDevice: { select: { name: true } },
            }
          }
        }
      }),
      this.prisma.sale.count({
        where: {
          company_id: companyId,
          employee_id: employeeId,
        },
      }),
    ]);

    // Clean up items mapping if needed, but returning data directly is fine.
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}