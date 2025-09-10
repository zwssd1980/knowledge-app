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

    const { noteId } = await req.json();

    const db = await getDbConnection();
    await db.run(
      `DELETE FROM notes 
       WHERE id = ? 
         AND user_id = ?`,
      [noteId, userId]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting note:', error);
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
  }
}
