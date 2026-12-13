import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hashedPassword = await bcrypt.hash('sukses09', 10);

  // 1. Buat atau perbarui akun pengguna utama
  const user = await prisma.user.upsert({
    where: { email: 'nagata_sukses@gmail.com' },
    update: {
      password: hashedPassword,
    },
    create: {
      name: 'Nagata Darmawan',
      email: 'nagata_sukses@gmail.com',
      password: hashedPassword,
      baseCurrency: 'IDR',
      usdToIdrRate: 16000,
    },
  });

  // 2. Isi Kategori Aset default
  const defaultCategories = [
    'Saham Indonesia',
    'Saham US',
    'Reksa Dana',
    'Kripto',
    'Emas',
    'Perak',
    'Kas',
  ];

  for (const name of defaultCategories) {
    await prisma.assetCategory.upsert({
      where: {
        userId_name: {
          userId: user.id,
          name,
        },
      },
      update: {},
      create: {
        userId: user.id,
        name,
        isDefault: true,
      },
    });
  }

  // 3. Isi Platform awal yang umum dipakai
  const defaultPlatforms = [
    { name: 'Stockbit', type: 'Broker' },
    { name: 'Ajaib', type: 'Broker' },
    { name: 'Pluang', type: 'Multi-Aset' },
    { name: 'Pegadaian', type: 'Logam Mulia' },
    { name: 'Bank Jago', type: 'Bank' },
  ];

  for (const platform of defaultPlatforms) {
    await prisma.platform.upsert({
      where: {
        userId_name: {
          userId: user.id,
          name: platform.name,
        },
      },
      update: {},
      create: {
        userId: user.id,
        name: platform.name,
        type: platform.type,
      },
    });
  }

  console.log(`✅ Seeding selesai untuk akun: ${user.email}`);
}

main()
  .catch((error) => {
    console.error('❌ Terjadi kesalahan saat seeding:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });