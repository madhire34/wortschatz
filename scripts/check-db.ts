import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.word.count();
  console.log(`Total words in database: ${count}`);

  const sample = await prisma.word.findFirst();
  console.log('Sample word:', sample);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
