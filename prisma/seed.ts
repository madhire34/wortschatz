import { PrismaClient } from '@prisma/client';
import words from '../data/words.json';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing data
  await prisma.review.deleteMany();
  await prisma.word.deleteMany();

  // Insert words
  const createdWords = await prisma.word.createMany({
    data: words.map((word) => ({
      de: word.de,
      article: word.article,
      plural: word.plural,
      en: word.en,
      example: word.example,
      level: word.level,
      tags: word.tags,
    })),
  });

  console.log(`Seeded ${createdWords.count} words`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
