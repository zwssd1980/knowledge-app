import { NextResponse } from 'next/server';
import getDbConnection from '@/lib/db';

export async function POST(req) {
  try {
    const { noteId, content } = await req.json();

    const db = await getDbConnection();
    await db.run(
      `UPDATE notes 
       SET content = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ? 
         AND user_id = (SELECT id FROM users WHERE username = ?)`,
      [content, noteId, 'user1']
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving note:', error);
    return NextResponse.json({ error: 'Failed to save note' }, { status: 500 });
  }
}
