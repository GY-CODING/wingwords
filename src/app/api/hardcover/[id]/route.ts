import { logger } from '@/utils/logger';
import { catalogue } from '@/server/hardcover/catalogue';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    if (!id) {
      return NextResponse.json({ error: 'Missing book id' }, { status: 400 });
    }

    const book = await catalogue.getBook(id);
    if (!book) {
      logger.warn('Hardcover book not found', { id });
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }
    return NextResponse.json(book);
  } catch (error) {
    logger.error('Hardcover book could not be retrieved', {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
