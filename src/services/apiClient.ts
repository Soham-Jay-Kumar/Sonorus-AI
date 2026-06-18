const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001'
).replace(/\/+$/, '');

interface ExplainApiResponse {
  explanation?: string;
  error?: string;
}

export async function fetchExplanation(
  text: string,
  pageUrl: string,
): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/api/explain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, pageUrl }),
  });

  const data = (await response.json()) as ExplainApiResponse;

  if (!response.ok) {
    throw new Error(data.error ?? 'Could not generate an explanation.');
  }

  if (!data.explanation) {
    throw new Error('The server returned an empty explanation.');
  }

  return data.explanation;
}
