import 'dotenv/config';
import app from './app';
import { prisma } from './config/prisma';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log('✅ Database terhubung');

    app.listen(PORT, () => {
      console.log(`🚀 Server AngonDuit berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Gagal menjalankan server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();