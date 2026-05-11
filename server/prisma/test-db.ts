import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
dotenv.config();

console.log('DB URL:', process.env.DATABASE_URL);

const prisma = new PrismaClient();

async function test() {
  try {
    await prisma.$connect();
    console.log('Connected successfully!');
    const count = await prisma.company.count();
    console.log('Company count:', count);
  } catch (e) {
    console.error('Connection failed:', e);
  } finally {
    await prisma.$disconnect();
  }
}

test();
