import { NextResponse } from 'next/server';
import { metric } from '@vercel/functions';
import {
  buildDivinationPrompt,
  DivinationRequestPayload,
  SYSTEM_INSTRUCTION,
} from '@/lib/prompts';

const MODEL_FALLBACK_LIST = [
  'gemini-3.8-flash',
  'gemini-4-hydrogen',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemma-4-31b-it',
] as const;

const MODEL_TIMEOUT_MS = 10_000;
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const FATAL_CLIENT_STATUS_CODES = new Set([400, 401, 403]);

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
    status?: string;
    code?: number;
  };
}

function isValidPayload(data: unknown): data is DivinationRequestPayload {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Partial<DivinationRequestPayload>;
  const validMethod =
    candidate.method === 'tarot' ||
    candidate.method === 'lenormand' ||
    candidate.method === 'runes' ||
    candidate.method === 'iching';
  const validLanguage = candidate.language === 'en' || candidate.language === 'zh';
  const validItems = Array.isArray(candidate.drawnItems) && candidate.drawnItems.length > 0;
  return validMethod && validLanguage && typeof candidate.topic === 'string' && validItems;
}

function extractGeminiText(data: GeminiResponse): string {
  const parts = data.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';

  const visibleParts = parts
    .filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text as string);

  if (visibleParts.length > 0) {
    return visibleParts.join('').trim();
  }

  return parts
    .filter((part) => typeof part.text === 'string')
    .map((part) => part.text as string)
    .join('')
    .trim();
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    metric('divination.requests', 1, { outcome: 'config_error', method: 'unknown' });
    return NextResponse.json(
      { error: 'Server configuration error: GEMINI_API_KEY is missing.' },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    metric('divination.requests', 1, { outcome: 'bad_request', method: 'unknown' });
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!isValidPayload(body)) {
    metric('divination.requests', 1, { outcome: 'bad_request', method: 'unknown' });
    return NextResponse.json(
      { error: 'Invalid divination payload. Please complete your spread first.' },
      { status: 400 }
    );
  }

  const promptText = buildDivinationPrompt(body);

  for (const model of MODEL_FALLBACK_LIST) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: promptText }],
            },
          ],
          generationConfig: {
            temperature: 0.85,
          },
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as GeminiResponse;
        const result = extractGeminiText(data);

        if (!result) {
          console.warn(`[Arcana Orbit] Model ${model} returned an empty response. Trying next model.`);
          continue;
        }

        metric('divination.requests', 1, {
          outcome: 'success',
          method: body.method,
          model,
        });
        metric('divination.duration_ms', performance.now() - startedAt, {
          outcome: 'success',
          method: body.method,
        });

        return NextResponse.json({
          result,
          modelUsed: model,
        });
      }

      let errorMessage = `Gemini API error (${res.status})`;
      try {
        const errorJson = (await res.json()) as GeminiResponse;
        if (errorJson.error?.message) {
          errorMessage = errorJson.error.message;
        }
      } catch {
        // Ignore non-JSON error bodies.
      }

      if (FATAL_CLIENT_STATUS_CODES.has(res.status)) {
        metric('divination.requests', 1, {
          outcome: 'client_error',
          method: body.method,
          model,
        });
        metric('divination.duration_ms', performance.now() - startedAt, {
          outcome: 'client_error',
          method: body.method,
        });

        return NextResponse.json({ error: errorMessage }, { status: res.status });
      }

      if (RETRYABLE_STATUS_CODES.has(res.status)) {
        console.warn(
          `[Arcana Orbit] Model ${model} returned ${res.status} (${errorMessage}). Falling back.`
        );
        continue;
      }

      console.warn(
        `[Arcana Orbit] Model ${model} failed with unexpected status ${res.status} (${errorMessage}). Falling back.`
      );
      continue;
    } catch (error) {
      const reason =
        error instanceof Error && error.name === 'AbortError'
          ? `timed out after ${MODEL_TIMEOUT_MS}ms`
          : error instanceof Error
            ? error.message
            : 'unknown network error';
      console.warn(`[Arcana Orbit] Model ${model} failed (${reason}). Falling back.`);
      continue;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  metric('divination.requests', 1, {
    outcome: 'quota_exhausted',
    method: body.method,
  });
  metric('divination.duration_ms', performance.now() - startedAt, {
    outcome: 'quota_exhausted',
    method: body.method,
  });

  return NextResponse.json(
    {
      error:
        'All available AI reading models have temporarily reached their quota limits. Please try again later.',
    },
    { status: 429 }
  );
}
