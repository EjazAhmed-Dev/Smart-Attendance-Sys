import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function POST() {
  try {
    const supabase = createSupabaseAdminClient();
    const buckets = ['student-images', 'attendance-snapshots', 'unknown-faces'];
    const created: string[] = [];

    const { data: existing } = await supabase.storage.listBuckets();
    const existingNames = (existing ?? []).map((b: any) => b.name);

    for (const b of buckets) {
      if (!existingNames.includes(b)) {
        const { error } = await supabase.storage.createBucket(b, { public: false });
        if (error) console.error('create bucket error', b, error);
        else created.push(b);
      }
    }

    return new Response(JSON.stringify({ created, message: 'buckets ensured' }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'failed' }), { status: 500 });
  }
}
