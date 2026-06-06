export type DatabaseId = string;

export type StudentRow = {
  id: DatabaseId;
  student_id: string;
  full_name: string;
  department: string;
  semester: string;
  email: string | null;
  phone: string | null;
  image_url: string | null;
  face_encoding: unknown | null;
  reference_image_paths?: string[];
  created_at: string;
};

export type CameraRow = {
  id: DatabaseId;
  camera_name: string;
  stream_url: string;
  location: string | null;
  is_active: boolean;
  ai_enabled: boolean;
  last_seen: string | null;
  created_at: string;
};
