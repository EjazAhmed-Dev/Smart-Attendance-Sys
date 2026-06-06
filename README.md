# Smart Attendance AI

Production-grade blueprint for a futuristic AI-based smart attendance system built with Next.js 15, Supabase, and a dedicated Python FastAPI recognition service.

## What is scaffolded

- Next.js App Router frontend with dashboard, login, and module routes.
- Supabase auth, database, realtime, and storage integration points.
- FastAPI AI service structure for face encoding and recognition.
- PostgreSQL schema for students, attendance, cameras, and logs.
- Secure route protection and validation hooks for production use.

## Architecture

Frontend: Next.js 15, TypeScript, Tailwind CSS, ShadCN UI, Framer Motion, Recharts.

Backend: Supabase PostgreSQL, Supabase Auth, Supabase Realtime, Supabase Storage.

AI Service: Python FastAPI, OpenCV, face_recognition, NumPy, dlib.

Hardware: ESP32-CAM streams consumed through dynamically stored camera URLs.

## Backend-first flow

1. Admin signs in through Supabase Auth.
2. Dashboard reads analytics and camera status from Supabase.
3. Face registration uploads images to Supabase Storage.
4. Next.js calls FastAPI to build embeddings and score quality.
5. FastAPI compares embeddings and writes attendance or unknown-face logs.
6. Realtime subscriptions push updates back into the dashboard.

## Next steps

1. Install dependencies with `npm install`.
2. Create a Supabase project and apply `database/schema.sql`.
3. Set environment variables from `.env.example`.
4. Implement the UI components and data fetching layer on top of the scaffold.
