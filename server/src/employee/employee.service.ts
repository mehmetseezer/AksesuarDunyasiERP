// src/employee/employee.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import * as bcrypt from 'bcrypt';
import { Role, EmployeeStatus, AuditAction } from '@prisma/client';

@Injectable()
export class EmployeeService {
  constructor(private prisma: PrismaService) {}

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async create(companyId: number, dto: CreateEmployeeDto, creatorRole: Role, creatorId: number) {
    // Sadece ADMIN ve MANAGER personel oluşturabilir
    if (creatorRole !== Role.ADMIN && creatorRole !== Role.MANAGER) {
      throw new ForbiddenException('Personel oluşturma yetkiniz bulunmamaktadır');
    }

    // Email benzersizliği kontrolü
    const existing = await this.prisma.employee.findFirst({
      where: {
        company_id: companyId,
        email: dto.email,
        deleted_at: null,
      },
    });

    if (existing) {
      throw new ConflictException('Bu e-posta adresi zaten kayıtlı');
    }

    const password_hash = await this.hashPassword(dto.password);

    const employee = await this.prisma.employee.create({
      data: {
        company_id: companyId,
        name: dto.name,
        email: dto.email,
        password_hash,
        role: dto.role || Role.STAFF,
        salary: dto.salary || 0,
      },
    });

    // ? Audit log ekle
    try {
      await this.prisma.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: creatorId,
          action: AuditAction.EMPLOYEE_CREATE,
          entity: 'Employee',
          entity_id: employee.id,
          new_value: { name: employee.name, email: employee.email, role: employee.role },
        },
      });
    } catch (error) {
      console.error('Audit log oluşturulamadı:', error);
    }

    const { password_hash: _, ...result } = employee;
    return result;
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
    filters: { role?: Role; status?: EmployeeStatus; search?: string },
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {
      company_id: companyId,
      deleted_at: null,
      ...(filters.role && { role: filters.role }),
      ...(filters.status && { status: filters.status }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          salary: true,
          commission_balance: true,
          advance_balance: true,
          last_login_at: true,
          created_at: true,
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
      where: { id, company_id: companyId, deleted_at: null },
      include: {
        _count: {
          select: { sales: true, purchases: true },
        },
        commissionRules: {
          where: { is_active: true },
        },
        commissions: {
          take: 5,
          orderBy: { created_at: 'desc' },
          include: {
            rule: { select: { name: true } }
          }
        }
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
      salary: employee.salary,
    };

    // Role güncelleme kontrolü
    const updateData: any = {
      ...(dto.name && { name: dto.name }),
      ...(dto.email && { email: dto.email }),
      ...(dto.password && { password_hash }),
      ...(dto.status && { status: dto.status }),
      ...(dto.role && { role: dto.role }),
      ...(dto.salary !== undefined && { salary: dto.salary }),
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
        salary: true,
        updated_at: true,
      },
    });

    // ? Audit log ekle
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

    // Soft delete: Önce refresh token'ları temizle
    await this.prisma.refreshToken.deleteMany({
      where: { employee_id: id },
    });

    const deleted = await this.prisma.employee.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    // ? Audit log ekle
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

  async addAdvance(companyId: number, employeeId: number, currentEmployeeId: number, dto: any) {
    return this.prisma.$transaction(async (tx) => {
      const employee = await tx.employee.findFirst({
        where: { id: employeeId, company_id: companyId, deleted_at: null },
      });

      if (!employee) throw new NotFoundException('Personel bulunamadı');

      // 1. Bakiyeyi güncelle (Avans verince çalışanın bizdeki alacağı azalır veya borcu artar)
      await tx.employee.update({
        where: { id: employeeId },
        data: { 
          advance_balance: { increment: dto.amount },
          balance: { decrement: dto.amount }
        },
      });

      // 2. Kasa kontrolü ve güncelleme
      const cashRegister = await tx.cashRegister.findUnique({ where: { company_id: companyId } });
      if (!cashRegister) throw new BadRequestException('Kasa bulunamadı');

      await tx.cashRegister.update({
        where: { id: cashRegister.id },
        data: { balance: { decrement: dto.amount } },
      });

      // 3. Gider kaydı oluştur
      await tx.expense.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          title: `Personel Avansı: ${employee.name}`,
          amount: dto.amount,
          category: 'AVANS',
          description: dto.description || 'Personel avans ödemesi',
        },
      });

      // 4. Kasa hareketi
      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: cashRegister.id,
          type: 'EXPENSE_OUT',
          amount: dto.amount,
          description: `Personel Avansı: ${employee.name}`,
        },
      });

      return { message: 'Avans başarıyla verildi' };
    });
  }

  async makePayment(companyId: number, employeeId: number, currentEmployeeId: number, dto: any) {
    return this.prisma.$transaction(async (tx) => {
      const employee = await tx.employee.findFirst({
        where: { id: employeeId, company_id: companyId, deleted_at: null },
      });

      if (!employee) throw new NotFoundException('Personel bulunamadı');

      // Bakiyeleri güncelle
      const amount = Number(dto.amount);
      const updateData: any = {
        balance: { decrement: amount }
      };

      if (dto.category === 'KOMİSYON') {
        updateData.commission_balance = { decrement: amount };
      } else if (dto.category === 'AVANS_KAPAMA') {
        updateData.advance_balance = { decrement: amount };
      }

      await tx.employee.update({
        where: { id: employeeId },
        data: updateData,
      });

      // Kasa kontrolü ve güncelleme (Nakit çıkışı)
      const cashRegister = await tx.cashRegister.findUnique({ where: { company_id: companyId } });
      if (!cashRegister) throw new BadRequestException('Kasa bulunamadı');

      await tx.cashRegister.update({
        where: { id: cashRegister.id },
        data: { balance: { decrement: dto.amount } },
      });

      // Gider kaydı oluştur
      await tx.expense.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          title: `${dto.category} Ödemesi: ${employee.name}`,
          amount: dto.amount,
          category: dto.category === 'KOMİSYON' ? 'KOMİSYON' : 'MAAŞ',
          description: dto.description || `${dto.category} ödemesi`,
        },
      });

      // Kasa hareketi
      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: cashRegister.id,
          type: 'EXPENSE_OUT',
          amount: dto.amount,
          description: `${dto.category} Ödemesi: ${employee.name}`,
        },
      });

      return { message: 'Ödeme başarıyla kaydedildi' };
    });
  }

  async accrueSalary(companyId: number, employeeId: number, currentEmployeeId: number) {
    return this.prisma.$transaction(async (tx) => {
      const employee = await tx.employee.findFirst({
        where: { id: employeeId, company_id: companyId, deleted_at: null },
      });

      if (!employee) throw new NotFoundException('Personel bulunamadı');
      if (Number(employee.salary) <= 0) throw new BadRequestException('Personel maaşı tanımlanmamış');

      const salaryAmount = Number(employee.salary);

      // Bakiyeyi artır (Maaş hak edildi)
      await tx.employee.update({
        where: { id: employeeId },
        data: { balance: { increment: salaryAmount } },
      });

      // Audit log
      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: currentEmployeeId,
          action: AuditAction.EMPLOYEE_UPDATE,
          entity: 'Employee',
          entity_id: employeeId,
          new_value: { action: 'SALARY_ACCRUAL', amount: salaryAmount },
        },
      });

      return { message: 'Maaş başarıyla tahakkuk ettirildi', amount: salaryAmount };
    });
  }
}
