import { aiClient } from '@/lib/ai/client';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { z } from 'zod';

const EnrollmentSchema = z.object({
  student_id: z.string().trim().min(1),
  full_name: z.string().trim().min(1),
  department: z.string().trim().min(1),
  semester: z.string().trim().min(1),
  email: z.string().trim().email().optional().or(z.literal('')),
  phone: z.string().trim().optional().or(z.literal(''))
});

export type EnrollmentInput = z.infer<typeof EnrollmentSchema>;

export type EnrollmentResult = {
  student: Record<string, unknown> | null;
  uploadedImages: Array<{ path: string; signedUrl: string }>;
  encoding: number[] | null;
};

function readTextField(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function sanitizeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]+/g, '-');
}

export function parseEnrollmentInput(formData: FormData) {
  const parsed = EnrollmentSchema.safeParse({
    student_id: readTextField(formData, 'student_id'),
    full_name: readTextField(formData, 'full_name'),
    department: readTextField(formData, 'department'),
    semester: readTextField(formData, 'semester'),
    email: readTextField(formData, 'email'),
    phone: readTextField(formData, 'phone')
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten() };
  }

  const images = formData
    .getAll('images')
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  // Debug: log received images for troubleshooting multi-file uploads
  try {
    console.log('[student-enrollment] received images count:', images.length, images.map((f) => f.name));
  } catch (err) {
    // ignore logging errors
  }

  if (images.length === 0) {
    return {
      error: {
        formErrors: ['Upload at least one face image.'],
        fieldErrors: {}
      }
    };
  }

  return {
    data: parsed.data,
    images
  };
}

export async function enrollStudent(formData: FormData): Promise<{ data?: EnrollmentResult; error?: unknown; status?: number }> {
  const parsed = parseEnrollmentInput(formData);
  if ('error' in parsed) {
    return { error: parsed.error, status: 400 };
  }

  const supabase = createSupabaseAdminClient();
  const bucket = 'student-images';
  const uploadedImages: Array<{ path: string; signedUrl: string }> = [];

  for (const image of parsed.images) {
    const filePath = `${parsed.data.student_id}/${Date.now()}_${sanitizeFileName(image.name)}`;
    const bytes = new Uint8Array(await image.arrayBuffer());

    const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, bytes, {
      cacheControl: '3600',
      upsert: false,
      contentType: image.type || 'image/jpeg'
    });

    if (uploadError) {
      return { error: { message: `Failed to upload ${image.name}`, details: uploadError.message }, status: 500 };
    }

    const { data: signedData, error: signedError } = await supabase.storage.from(bucket).createSignedUrl(filePath, 60 * 60);
    if (signedError || !signedData?.signedUrl) {
      return { error: { message: `Failed to create access URL for ${image.name}`, details: signedError?.message ?? 'unknown' }, status: 500 };
    }

    uploadedImages.push({ path: filePath, signedUrl: signedData.signedUrl });
  }

  let encoding: number[] | null = null;
  for (const image of uploadedImages) {
    try {
      const response = await aiClient.registerFace({
        student_id: parsed.data.student_id,
        image_url: image.signedUrl,
        capture_type: 'enrollment'
      });

      if (Array.isArray((response as { encoding?: unknown }).encoding)) {
        encoding = (response as { encoding: number[] }).encoding;
      }
    } catch (error) {
      console.error('face registration failed', error);
    }
  }

  const corePayload = {
    student_id: parsed.data.student_id,
    full_name: parsed.data.full_name,
    department: parsed.data.department,
    semester: parsed.data.semester,
    image_url: uploadedImages[0]?.signedUrl ?? null,
    face_encoding: encoding
  };

  const { data: student, error: upsertError } = await supabase
    .from('students')
    .upsert(corePayload, { onConflict: 'student_id' })
    .select('id, student_id, full_name, department, semester, image_url, face_encoding, created_at')
    .single();

  if (upsertError) {
    return { error: { message: 'Failed to save student record', details: upsertError.message }, status: 500 };
  }

  const optionalPayload = {
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
    reference_image_paths: uploadedImages.map((item) => item.path)
  };

  try {
    await supabase.from('students').update(optionalPayload).eq('student_id', parsed.data.student_id);
  } catch (error) {
    console.error('optional student metadata update failed', error);
  }

  return {
    data: {
      student: {
        ...student,
        email: parsed.data.email || null,
        phone: parsed.data.phone || null,
        reference_image_paths: uploadedImages.map((item) => item.path)
      },
      uploadedImages,
      encoding
    }
  };
}

// Lightweight helper to upload images and register face encoding for an existing student_id.
export async function registerFaceImages(formData: FormData): Promise<{ data?: { student_id: string; uploadedImages: Array<{ path: string; signedUrl: string }>; encoding: number[] | null }; error?: unknown; status?: number }> {
  const student_id = readTextField(formData, 'student_id');
  if (!student_id) return { error: { message: 'student_id is required' }, status: 400 };

  const images = formData
    .getAll('images')
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (images.length === 0) {
    return { error: { message: 'Upload at least one image' }, status: 400 };
  }

  const supabase = createSupabaseAdminClient();
  const bucket = 'student-images';
  const uploadedImages: Array<{ path: string; signedUrl: string }> = [];

  for (const image of images) {
    const filePath = `${student_id}/${Date.now()}_${sanitizeFileName(image.name)}`;
    const bytes = new Uint8Array(await image.arrayBuffer());

    const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, bytes, {
      cacheControl: '3600',
      upsert: false,
      contentType: image.type || 'image/jpeg'
    });

    if (uploadError) {
      return { error: { message: `Failed to upload ${image.name}`, details: uploadError.message }, status: 500 };
    }

    const { data: signedData, error: signedError } = await supabase.storage.from(bucket).createSignedUrl(filePath, 60 * 60);
    if (signedError || !signedData?.signedUrl) {
      return { error: { message: `Failed to create access URL for ${image.name}`, details: signedError?.message ?? 'unknown' }, status: 500 };
    }

    uploadedImages.push({ path: filePath, signedUrl: signedData.signedUrl });
  }

  let encoding: number[] | null = null;
  for (const image of uploadedImages) {
    try {
      const response = await aiClient.registerFace({
        student_id,
        image_url: image.signedUrl,
        capture_type: 'enrollment'
      });

      if (Array.isArray((response as { encoding?: unknown }).encoding)) {
        encoding = (response as { encoding: number[] }).encoding;
        break;
      }
    } catch (error) {
      console.error('face registration failed', error);
    }
  }

  return { data: { student_id, uploadedImages, encoding } };
}
