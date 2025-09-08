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

    const { parentId, name, content } = await req.json();

    const db = await getDbConnection();
    const result = await db.run(
      `INSERT INTO notes (name, content, user_id, parent_id) 
       VALUES (?, ?, ?, ?)`,
      [name || '新建笔记', content || '# 新建笔记', userId, parentId || null]
    );

    const newNoteId = result.lastID;
    const newNote = await db.get(
      `SELECT id, name, content, created_at, updated_at 
       FROM notes 
       WHERE id = ?`,
      [newNoteId]
    );

    return NextResponse.json(newNote);
  } catch (error) {
    console.error('Error creating new note:', error);
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
  }
}
