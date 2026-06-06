import { NextResponse } from 'next/server';

type Params = { params: { id: string } };

export async function GET(_: Request, { params }: Params) {
  const { id } = params;
  return NextResponse.json({ data: { id }, message: 'Student record fetch scaffolded.' });
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = params;
  const body = await request.json();
  return NextResponse.json({ data: { id, ...body }, message: 'Student update scaffolded.' });
}

export async function DELETE(_: Request, { params }: Params) {
  const { id } = params;
  return NextResponse.json({ data: { id }, message: 'Student delete scaffolded.' });
}
