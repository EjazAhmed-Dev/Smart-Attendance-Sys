import { Panel } from '@/components/dashboard/panel';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

type AttendanceRow = {
  id: string;
  attendance_time: string;
  recognition_confidence: number;
  students: {
    student_id: string;
    full_name: string;
    department: string;
    semester: string;
    email: string | null;
    phone: string | null;
  } | null;
};

export default async function AttendancePage() {
  const supabase = createSupabaseAdminClient();
  const { data } = await supabase
    .from('attendance')
    .select('id, attendance_time, recognition_confidence, students!inner(student_id, full_name, department, semester, email, phone)')
    .eq('status', 'present')
    .order('attendance_time', { ascending: false });

  const rows = (data ?? []) as AttendanceRow[];

  return (
    <div className="grid gap-6">
      <Panel title="Present" eyebrow="Students marked present">
        <div className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/35">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-slate-300">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-slate-400" colSpan={5}>No present students yet.</td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-b border-white/5 text-slate-200 last:border-0">
                    <td className="px-4 py-4 font-medium text-white">{row.students?.full_name ?? row.students?.student_id ?? 'Unknown'}</td>
                    <td className="px-4 py-4">{row.students?.department ?? '—'}</td>
                    <td className="px-4 py-4">{row.students?.semester ?? '—'}</td>
                    <td className="px-4 py-4">{new Date(row.attendance_time).toLocaleTimeString()}</td>
                    <td className="px-4 py-4">{row.recognition_confidence.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
