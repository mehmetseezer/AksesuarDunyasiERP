// prisma/seed.ts
import { PrismaClient, Role, EmployeeStatus } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🗑️ Veritabanı tamamen temizleniyor...');

  // Tüm tabloları foreign key sırasına göre sil (en çok bağımlı olandan en az bağımlı olana)
  await prisma.supplierReturnItem.deleteMany();
  await prisma.supplierReturn.deleteMany();
  await prisma.returnItem.deleteMany();
  await prisma.return.deleteMany();
  await prisma.trade.deleteMany();
  await prisma.customerLedger.deleteMany();
  await prisma.employeeLedger.deleteMany();
  await prisma.carouselSlide.deleteMany();
  await prisma.commission.deleteMany();
  await prisma.saleItem.deleteMany();
  await prisma.purchaseItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.cashTransaction.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.income.deleteMany();
  await prisma.commissionRule.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.cashRegister.deleteMany();
  await prisma.singleDevice.deleteMany();
  await prisma.bulkProduct.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.company.deleteMany();

  console.log('🌱 Başlangıç verileri oluşturuluyor...');

  const hashedPassword = await bcrypt.hash('123456', 10);
  const superHashedPassword = await bcrypt.hash('super123', 10);

  // 1. Super Admin Oluştur (Tüm sistemin yöneticisi)
  await prisma.systemAdmin.upsert({
    where: { email: 'super@nexus.com' },
    update: {},
    create: {
      name: 'Nexus Super Admin',
      email: 'super@nexus.com',
      password_hash: superHashedPassword,
    },
  });

  // 2. Paket Oluştur (Şirketlere atamak için)
  const basicPackage = await prisma.package.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: 'Profesyonel Paket',
      price: 99.99,
      max_employees: 10,
      max_products: 1000,
      is_active: true,
    },
  });

  // 3. Şirket oluştur
  const company = await prisma.company.upsert({
    where: { subdomain: 'aksesuar' },
    update: {},
    create: {
      name: 'Aksesuar Dünyası',
      subdomain: 'aksesuar',
      package_id: basicPackage.id,
    },
  });

  // 4. Kasa kaydı
  await prisma.cashRegister.upsert({
    where: { company_id: company.id },
    update: {},
    create: {
      company_id: company.id,
      balance: 0,
    },
  });

  // 5. Admin çalışanı oluştur (Senior Seviye Kullanıcı)
  await prisma.employee.upsert({
    where: { company_id_email: { company_id: company.id, email: 'admin@aksesuar.com' } },
    update: {},
    create: {
      name: 'Aksesuar Senior Admin',
      email: 'admin@aksesuar.com',
      password_hash: hashedPassword,
      role: Role.ADMIN,
      status: EmployeeStatus.ACTIVE,
      company_id: company.id,
    },
  });

  console.log('✅ Seed tamamlandı!');
  console.log('--------------------------------------------------');
  console.log('SUPER ADMIN (God View): super@nexus.com / super123');
  console.log('ŞİRKET ADMIN (Aksesuar): admin@aksesuar.com / 123456');
  console.log('--------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Seed hatası:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });