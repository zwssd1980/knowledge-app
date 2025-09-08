import { NextResponse } from 'next/server';
import getDbConnection from '@/lib/db';

export async function POST(req) {
  try {
    const { noteId } = await req.json();

    const db = await getDbConnection();
    await db.run(
      `DELETE FROM notes 
       WHERE id = ? 
         AND user_id = (SELECT id FROM users WHERE username = ?)`,
      [noteId, 'user1']
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting note:', error);
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
  }
}
