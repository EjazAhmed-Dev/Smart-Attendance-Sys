const AI_SERVICE_CANDIDATES = [
  process.env.AI_SERVICE_INTERNAL_URL,
  process.env.NEXT_PUBLIC_AI_SERVICE_URL,
  'http://127.0.0.1:8000',
  'http://localhost:8000'
].filter((value): value is string => Boolean(value));

export function getAiServiceBaseUrls() {
  return [...new Set(AI_SERVICE_CANDIDATES)];
}

export async function fetchAiService(path: string, init?: RequestInit) {
  let lastError: unknown = null;

  for (const baseUrl of getAiServiceBaseUrls()) {
    try {
      return await fetch(`${baseUrl}${path}`, init);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('AI service unavailable');
}