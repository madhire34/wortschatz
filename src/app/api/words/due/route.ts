import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const now = new Date();

    // Find reviews that are due (dueAt has passed)
    const dueReviews = await prisma.review.findMany({
      where: {
        dueAt: {
          lte: now,
        },
      },
      include: {
        word: true,
      },
      orderBy: {
        dueAt: 'asc', // oldest first
      },
    });

    // Get unique words (in case a word has multiple due reviews)
    const seenWordIds = new Set<string>();
    const dueWords = dueReviews
      .filter((review) => {
        if (seenWordIds.has(review.wordId)) {
          return false;
        }
        seenWordIds.add(review.wordId);
        return true;
      })
      .map((review) => review.word);

    return NextResponse.json({
      words: dueWords,
      count: dueWords.length,
    });
  } catch (error) {
    console.error('Error fetching due words:', error);
    return NextResponse.json(
      { error: 'Failed to fetch due words' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
