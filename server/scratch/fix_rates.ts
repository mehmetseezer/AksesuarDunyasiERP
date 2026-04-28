import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Kur Sabitleme Başlatılıyor ---');

  const companies = await prisma.company.findMany({
    select: { id: true, usd_rate: true }
  });

  for (const company of companies) {
    const rate = Number(company.usd_rate) || 30.0; // Varsayılan 30
    console.log(`Şirket ID: ${company.id}, Mevcut Kur: ${rate}`);

    const updateData = { usd_rate: rate };

    const sales = await prisma.sale.updateMany({
      where: { company_id: company.id, usd_rate: 0 },
      data: updateData
    });
    console.log(`- ${sales.count} satış güncellendi.`);

    const purchases = await prisma.purchase.updateMany({
      where: { company_id: company.id, usd_rate: 0 },
      data: updateData
    });
    console.log(`- ${purchases.count} alım güncellendi.`);

    const returns = await prisma.return.updateMany({
      where: { company_id: company.id, usd_rate: 0 },
      data: updateData
    });
    console.log(`- ${returns.count} iade güncellendi.`);

    const trades = await prisma.trade.updateMany({
      where: { company_id: company.id, usd_rate: 0 },
      data: updateData
    });
    console.log(`- ${trades.count} takas güncellendi.`);

    const supplierReturns = await prisma.supplierReturn.updateMany({
      where: { company_id: company.id, usd_rate: 0 },
      data: updateData
    });
    console.log(`- ${supplierReturns.count} tedarikçi iadesi güncellendi.`);

    const expenses = await prisma.expense.updateMany({
      where: { company_id: company.id, usd_rate: 0 },
      data: updateData
    });
    console.log(`- ${expenses.count} gider güncellendi.`);

    const incomes = await prisma.income.updateMany({
      where: { company_id: company.id, usd_rate: 0 },
      data: updateData
    });
    console.log(`- ${incomes.count} gelir güncellendi.`);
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
