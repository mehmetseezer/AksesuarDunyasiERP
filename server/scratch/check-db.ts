import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const companies = await prisma.company.findMany();
  console.log('COMPANIES:', JSON.stringify(companies, null, 2));
  const devices = await prisma.singleDevice.findMany({ where: { is_showcase: true } });
  console.log('SHOWCASE DEVICES:', JSON.stringify(devices, null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
