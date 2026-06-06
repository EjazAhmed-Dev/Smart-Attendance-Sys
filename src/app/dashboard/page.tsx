import { Panel } from '@/components/dashboard/panel';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { StudentRow } from '@/types';

function formatCount(value: number) {
  return new Intl.NumberFormat('en-US').format(value);
}

function startOfTodayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
}

export default async function DashboardPage() {
  const supabase = createSupabaseAdminClient();

  const [{ count: totalStudentsCount }, { count: todayPresentCount }, { count: unknownCount }, { data: recentStudents }] = await Promise.all([
    supabase.from('students').select('id', { count: 'exact', head: true }),
    supabase
      .from('attendance')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'present')
      .gte('attendance_time', startOfTodayUtc()),
    supabase.from('ai_logs').select('id', { count: 'exact', head: true }).eq('result', 'unknown'),
    supabase
      .from('students')
      .select('id, student_id, full_name, department, semester, email, phone, image_url, face_encoding, created_at')
      .order('created_at', { ascending: false })
      .limit(5)
  ]);

  const totalStudents = totalStudentsCount ?? 0;
  const presentToday = todayPresentCount ?? 0;
  const absentStudents = Math.max(totalStudents - presentToday, 0);
  const unknownAlerts = unknownCount ?? 0;

  const studentRows = (recentStudents ?? []) as StudentRow[];
  const imageCount = (student: StudentRow) => student.reference_image_paths?.length ?? (student.image_url ? 1 : 0);

  return (
    <div className="grid gap-6">
      <section className="rounded-[32px] border border-white/10 bg-gradient-to-br from-cyan-400/15 via-white/5 to-emerald-400/10 p-6 shadow-[0_24px_80px_rgba(2,6,23,0.45)] backdrop-blur-xl lg:p-8">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-cyan-100">
            Admin tool
          </div>
          <h1 className="font-[var(--font-poppins)] text-4xl font-bold tracking-tight text-white lg:text-6xl">Add students and mark attendance on a match.</h1>
          <p className="max-w-2xl text-sm leading-7 text-slate-300 lg:text-base">
            Add records and mark attendance only on a match.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          ['Total Students', formatCount(totalStudents), 'Saved in Supabase'],
          ['Present Today', formatCount(presentToday), 'Marked by ESP32-CAM'],
          ['Absent Students', formatCount(absentStudents), 'Not matched yet'],
          ['Unknown Faces', formatCount(unknownAlerts), 'Needs review'],
          ['Face Match', 'Live', 'OpenCV detection active']
        ].map(([label, value, note]) => (
          <div key={label} className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
            <div className="text-sm text-slate-400">{label}</div>
            <div className="mt-2 text-3xl font-semibold text-white">{value}</div>
            <div className="mt-2 text-sm text-slate-300">{note}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel title="Flow" eyebrow="OpenCV detection">
          <div className="grid gap-3 text-sm leading-6 text-slate-300">
            <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">OpenCV checks the live frame.</div>
            <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">It compares the face to saved records.</div>
            <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">Match means attendance.</div>
            <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">No match means no attendance.</div>
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Records" eyebrow="Supabase records">
          <div className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/35">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-slate-300">
                <tr>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Images</th>
                </tr>
              </thead>
              <tbody>
                {studentRows.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6 text-slate-400" colSpan={6}>
                      No students enrolled yet.
                    </td>
                  </tr>
                ) : (
                  studentRows.map((student) => (
                    <tr key={student.id} className="border-b border-white/5 text-slate-200 last:border-0">
                      <td className="px-4 py-4 font-medium text-white">{student.student_id}</td>
                      <td className="px-4 py-4">{student.full_name}</td>
                      <td className="px-4 py-4">{student.department}</td>
                      <td className="px-4 py-4">{student.email ?? '—'}</td>
                      <td className="px-4 py-4">{student.phone ?? '—'}</td>
                      <td className="px-4 py-4">{imageCount(student)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Status" eyebrow="Database snapshot">
          <div className="grid gap-3">
            {studentRows.map((student) => (
              <div key={student.id} className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-medium text-white">{student.full_name}</div>
                    <div className="mt-1 text-sm text-slate-400">{student.student_id} · {student.department}</div>
                  </div>
                  <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-100">
                    {student.face_encoding ? 'Encoded' : 'Pending'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
}
