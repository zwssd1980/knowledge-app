import { NextResponse } from 'next/server';
import getDbConnection from '@/lib/db';
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const cookieStore = cookies();
    const userId = cookieStore.get("userId")?.value; // 从cookie里取
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { noteId, name, content } = await req.json();

    const db = await getDbConnection();
    await db.run(
      `UPDATE notes 
       SET name = ?, content = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ? 
         AND user_id = ?`,
      [name, content, noteId, userId]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving note:', error);
    return NextResponse.json({ error: 'Failed to save note' }, { status: 500 });
  }
}
