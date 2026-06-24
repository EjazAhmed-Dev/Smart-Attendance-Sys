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
  const baseUrls = getAiServiceBaseUrls();

  if (baseUrls.length === 0) {
    throw new Error('No AI service URL configured');
  }

  for (const baseUrl of baseUrls) {
    const url = new URL(path, baseUrl).toString();

    try {
      return await fetch(url, init);
    } catch (error) {
      console.error('AI service fetch failed:', url, error);
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('AI service unavailable');
}