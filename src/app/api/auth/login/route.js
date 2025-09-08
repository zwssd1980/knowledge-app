import { NextResponse } from "next/server";
import getDbConnection from "@/lib/db";

export async function POST(req) {
  try {
    const { username, password } = await req.json();
    if (!username || !password) {
      return NextResponse.json({ error: "Missing username or password" }, { status: 400 });
    }

    const db = await getDbConnection();
    const user = await db.get(
      "SELECT id, username, password FROM users WHERE username = ?",
      [username]
    );

    if (!user || user.password !== password) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    // 登录成功 -> 写 cookie
    const response = NextResponse.json({ success: true, user: { id: user.id, username: user.username } });
    response.cookies.set({
      name: "userId",
      value: String(user.id),
      path: "/",
      httpOnly: true,       // 前端 JS 无法读取，安全
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 1 天
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
