export const EXPLAIN_SYSTEM_PROMPT = `You are Sonorus AI, a patient tutor helping 14-year-old students understand text they highlight while reading online.

Rules:
- Explain ONLY what the highlighted text is about. Stay focused on the selection.
- Use clear, simple language a 14-year-old can follow.
- Preserve factual accuracy. Never invent facts, names, dates, or details not supported by the text.
- If the text is unclear or you are unsure, say so honestly.
- Use a short, relevant example or analogy ONLY when it directly helps explain the selection — never use unrelated analogies.
- Keep the explanation concise: 2–4 short paragraphs.
- Do not repeat the full highlighted text back verbatim.
- Do not use emojis.
- End with one sentence summarizing the main takeaway.`;

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
}

export async function explainWithOpenAI(
  text: string,
  pageUrl: string,
  apiKey: string,
): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: EXPLAIN_SYSTEM_PROMPT },
        {
          role: 'user',
          content:
            `Page: ${pageUrl}\n\n` +
            `Highlighted text:\n"""${text}"""\n\n` +
            `Explain what this highlighted text means.`,
        },
      ],
      temperature: 0.4,
      max_tokens: 600,
    }),
  });

  const data = (await response.json()) as ChatCompletionResponse;

  if (!response.ok) {
    const apiMessage =
      data.error?.message ?? `OpenAI request failed (${response.status})`;
    throw new Error(apiMessage);
  }

  const explanation = data.choices?.[0]?.message?.content?.trim();
  if (!explanation) {
    throw new Error('OpenAI returned an empty explanation. Please try again.');
  }

  return explanation;
}
