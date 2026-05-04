import { defineConfig } from "prisma/config";
import 'dotenv/config';

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    // Seed komutunu buraya ekledik
    seed: "npx ts-node prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL || "mysql://nexus_user:nexus_password@localhost:3306/nexus_db",
  },
});
