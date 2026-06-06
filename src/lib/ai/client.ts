import { fetchAiService } from '@/lib/ai/service';

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetchAiService(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`AI service request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const aiClient = {
  recognize: (body: unknown) => postJson('/recognize', body),
  registerFace: (body: unknown) => postJson('/register-face', body),
  cameraStatus: () => fetchAiService('/camera-status').then((response) => response.json())
};
