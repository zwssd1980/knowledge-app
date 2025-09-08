import { NextResponse } from 'next/server';
import getDbConnection from '@/lib/db';
import { cookies } from "next/headers";

// 显式声明为动态路由
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cookieStore = cookies();
    const userId = cookieStore.get("userId")?.value; // 从cookie里取
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDbConnection();
    const data = await db.all(
      `SELECT id, name, content, parent_id, created_at, updated_at 
       FROM notes 
       WHERE user_id = ?`,
      [userId]
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}
