import { NextResponse } from 'next/server';
import getDbConnection from '@/lib/db';

export async function POST(req) {
  try {
    const { noteId, newName } = await req.json();

    const db = await getDbConnection();
    await db.run(
      `UPDATE notes 
       SET name = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ? 
         AND user_id = (SELECT id FROM users WHERE username = ?)`,
      [newName, noteId, 'user1']
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error renaming note:', error);
    return NextResponse.json({ error: 'Failed to rename note' }, { status: 500 });
  }
}
