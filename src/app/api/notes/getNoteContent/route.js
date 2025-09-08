import { NextResponse } from 'next/server';
import getDbConnection from '@/lib/db';
import { cookies } from "next/headers";

// 显式声明为动态路由
export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const cookieStore = cookies();
    const userId = cookieStore.get("userId")?.value; // 从cookie里取
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const noteId = url.searchParams.get('noteId');

    if (!noteId) {
      return NextResponse.json({ error: 'noteId is required' }, { status: 400 });
    }

    const db = await getDbConnection();
    const note = await db.get(
      'SELECT id, name, content, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?',
      [noteId, userId] // 这里可以改成从 cookie 里拿 userId
    );

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error('Error fetching note content:', error);
    return NextResponse.json({ error: 'Failed to fetch note content' }, { status: 500 });
  }
}
