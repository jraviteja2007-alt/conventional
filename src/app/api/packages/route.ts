import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const packages = await db.getPackages();
    return NextResponse.json(packages);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const newPkg = await db.createPackage(body);
    return NextResponse.json(newPkg, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
