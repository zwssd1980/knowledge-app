import { NextResponse } from 'next/server';
import getDbConnection from '@/lib/db';

export async function GET() {
  try {
    const db = await getDbConnection();
    const data = await db.all(
      `SELECT id, name, content, parent_id, created_at, updated_at 
       FROM notes 
       WHERE user_id = (SELECT id FROM users WHERE username = ?)`,
      ['user1']
    );

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}
