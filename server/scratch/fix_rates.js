const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "mysql://root:1234@localhost:3306/nexus"
    }
  }
});

async function main() {
  console.log('--- Kur Sabitleme Başlatılıyor ---');

  const companies = await prisma.company.findMany({
    select: { id: true, usd_rate: true }
  });

  for (const company of companies) {
    const rate = parseFloat(company.usd_rate) || 34.5;
    console.log(`Şirket ID: ${company.id}, Mevcut Kur: ${rate}`);

    const updateData = { usd_rate: rate };

    await prisma.sale.updateMany({ where: { company_id: company.id, usd_rate: 0 }, data: updateData });
    await prisma.purchase.updateMany({ where: { company_id: company.id, usd_rate: 0 }, data: updateData });
    await prisma.return.updateMany({ where: { company_id: company.id, usd_rate: 0 }, data: updateData });
    await prisma.trade.updateMany({ where: { company_id: company.id, usd_rate: 0 }, data: updateData });
    await prisma.supplierReturn.updateMany({ where: { company_id: company.id, usd_rate: 0 }, data: updateData });
    await prisma.expense.updateMany({ where: { company_id: company.id, usd_rate: 0 }, data: updateData });
    await prisma.income.updateMany({ where: { company_id: company.id, usd_rate: 0 }, data: updateData });
  }

  console.log('--- İşlem Tamamlandı ---');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
