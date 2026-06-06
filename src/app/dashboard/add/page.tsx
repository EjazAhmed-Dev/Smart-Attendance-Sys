"use client";

import { Panel } from '@/components/dashboard/panel';
import type { StudentRow } from '@/types';
import { useEffect, useState, type FormEvent } from 'react';

type EnrollmentState = {
  student_id: string;
  full_name: string;
  department: string;
  semester: string;
  email: string;
  phone: string;
};

const initialEnrollmentState: EnrollmentState = {
  student_id: '',
  full_name: '',
  department: '',
  semester: '',
  email: '',
  phone: ''
};

export default function AddStudentPage() {
  const [formState, setFormState] = useState(initialEnrollmentState);
  const [files, setFiles] = useState<File[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const imageCount = (student: StudentRow) => student.reference_image_paths?.length ?? (student.image_url ? 1 : 0);

  useEffect(() => {
    let cancelled = false;

    async function loadStudents() {
      try {
        const response = await fetch('/api/students', { cache: 'no-store' });
        const json = await response.json();
        if (!cancelled) {
          setStudents((json.data ?? []) as StudentRow[]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStudents();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const formData = new FormData();
    formData.append('student_id', formState.student_id);
    formData.append('full_name', formState.full_name);
    formData.append('department', formState.department);
    formData.append('semester', formState.semester);
    formData.append('email', formState.email);
    formData.append('phone', formState.phone);

    files.forEach((file) => formData.append('images', file, file.name));

    try {
      setSubmitting(true);
      const response = await fetch('/api/students', {
        method: 'POST',
        body: formData
      });

      const json = await response.json();
      if (!response.ok) {
        const errorMessage = json?.error?.message ?? json?.error ?? 'Enrollment failed';
        const errorDetails = json?.error?.details ? ` (${json.error.details})` : '';
        throw new Error(`${errorMessage}${errorDetails}`);
      }

      setMessage('Student enrolled and stored in Supabase.');
      setFormState(initialEnrollmentState);
      setFiles([]);

      const refreshResponse = await fetch('/api/students', { cache: 'no-store' });
      const refreshJson = await refreshResponse.json();
      setStudents((refreshJson.data ?? []) as StudentRow[]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Enrollment failed');
    } finally {
      setSubmitting(false);
    }
  }

  function updateField(key: keyof EnrollmentState, value: string) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <Panel title="Add" eyebrow="Register a student once">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ['student_id', 'Student ID'],
              ['full_name', 'Full Name'],
              ['department', 'Department'],
              ['semester', 'Semester'],
              ['email', 'Email Address'],
              ['phone', 'Phone Number']
            ].map(([field, label]) => (
              <label key={field} className="grid gap-2 text-sm text-slate-300">
                <span>{label}</span>
                <input
                  value={formState[field as keyof EnrollmentState]}
                  onChange={(event) => updateField(field as keyof EnrollmentState, event.target.value)}
                  className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none placeholder:text-slate-500"
                  placeholder={label}
                />
              </label>
            ))}
          </div>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Face Images</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
              className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white file:mr-4 file:rounded-xl file:border-0 file:bg-cyan-400 file:px-4 file:py-2 file:font-semibold file:text-slate-950"
            />
          </label>

          <div className="rounded-[22px] border border-dashed border-cyan-400/20 bg-cyan-400/10 p-4 text-sm text-cyan-100">
            Upload a few face images.
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={submitting} className="rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-70">
              {submitting ? 'Saving...' : 'Save Student'}
            </button>
            <button type="button" onClick={() => setFormState(initialEnrollmentState)} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white">
              Reset Form
            </button>
            <span className="text-sm text-slate-400">{files.length} image(s) selected</span>
          </div>

          {message ? <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-200">{message}</div> : null}
        </form>
      </Panel>

      <Panel title="Records" eyebrow="Stored records">
        <div className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/35">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-slate-300">
              <tr>
                <th className="px-4 py-3">Student ID</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Images</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-6 text-slate-400" colSpan={8}>
                    Loading students from Supabase...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-slate-400" colSpan={8}>
                    No enrolled students yet.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="border-b border-white/5 text-slate-200 last:border-0">
                    <td className="px-4 py-4 font-medium text-white">{student.student_id}</td>
                    <td className="px-4 py-4">{student.full_name}</td>
                    <td className="px-4 py-4">{student.department}</td>
                    <td className="px-4 py-4">{student.semester}</td>
                    <td className="px-4 py-4">{student.email ?? '—'}</td>
                    <td className="px-4 py-4">{student.phone ?? '—'}</td>
                    <td className="px-4 py-4">{imageCount(student)}</td>
                    <td className="px-4 py-4">
                      <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100">
                        {student.face_encoding ? 'Ready' : 'Pending'}
                      </span>
                    </td>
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
