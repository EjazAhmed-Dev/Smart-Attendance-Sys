import { registerFaceImages } from '@/lib/student-enrollment';

export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const result = await registerFaceImages(form);

    if (result.error) {
      return new Response(JSON.stringify({ error: result.error }), { status: result.status ?? 400 });
    }

    return new Response(JSON.stringify({ message: 'uploaded', ...result.data }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'internal' }), { status: 500 });
  }
}
