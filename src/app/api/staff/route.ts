import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const users = (await db.getUsers()).map((u) => {
      const safe = { ...u };
      delete safe.passwordHash;
      return safe;
    });
    return NextResponse.json(users);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name || !body.email || !body.password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }
    const created = await db.createUser({
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone?.trim() || '',
      role: body.role || 'STAFF',
      passwordHash: body.password,
      isActive: body.isActive !== false,
    });
    const safe = { ...created };
    delete safe.passwordHash;
    return NextResponse.json(safe, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
