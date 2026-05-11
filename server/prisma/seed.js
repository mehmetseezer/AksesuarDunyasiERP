const { PrismaClient, Role, EmployeeStatus } = require('@prisma/client');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Başlangıç verileri oluşturuluyor...');

  const hashedPassword = await bcrypt.hash('123456', 10);
  const superHashedPassword = await bcrypt.hash('super123', 10);

  // 1. Super Admin Oluştur (Tüm sistemin yöneticisi)
  console.log('Admin oluşturuluyor...');
  await prisma.systemAdmin.upsert({
    where: { email: 'super@nexus.com' },
    update: {},
    create: {
      name: 'Nexus Super Admin',
      email: 'super@nexus.com',
      password_hash: superHashedPassword,
    },
  });
  console.log('✅ Admin tamam');

  // 2. Paket Oluştur (Şirketlere atamak için)
  console.log('Paket oluşturuluyor...');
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
  console.log('✅ Paket tamam');

  // 3. Şirket oluştur
  console.log('Şirket oluşturuluyor...');
  const company = await prisma.company.upsert({
    where: { subdomain: 'aksesuar' },
    update: {},
    create: {
      name: 'Aksesuar Dünyası',
      subdomain: 'aksesuar',
      package_id: basicPackage.id,
    },
  });
  console.log('✅ Şirket tamam');

  // 4. Kasa kaydı
  console.log('Kasa oluşturuluyor...');
  await prisma.cashRegister.upsert({
    where: { company_id: company.id },
    update: {},
    create: {
      company_id: company.id,
      balance: 0,
    },
  });
  console.log('✅ Kasa tamam');

  // 5. Admin çalışanı oluştur (Senior Seviye Kullanıcı)
  console.log('Çalışan oluşturuluyor...');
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
  console.log('✅ Çalışan tamam');

  console.log('✅ Seed tamamlandı!');
}

main()
  .catch((e) => {
    console.error('❌ Seed hatası:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
