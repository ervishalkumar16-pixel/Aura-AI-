import { GoogleGenAI, Type } from '@google/genai';
import { OpenRouter } from '@openrouter/sdk';
import { buildAuraSystemInstruction } from './companyContext.ts';
import { db, generateId } from './db.ts';

export interface RegistryModel {
  id: string;
  provider: string;
  provider_key: string;
  gateway: string;
  display_name: string;
  model_id: string;
  api_type: 'chat' | 'decisions' | 'image' | 'video';
  cost_class: 'free_verified' | 'free_candidate' | 'paid';
  capabilities_json: string;
  categories_json: string;
  description: string;
  enabled: number;
  premium: number;
  priority: number;
  max_output_tokens: number;
  input_cost: number | null;
  output_cost: number | null;
  pricing_verified_at: string | null;
  locked_reason: string;
}

export interface AttachmentInput {
  name: string;
  mimeType: string;
  dataBase64?: string;
  textContent?: string;
}

export function getBudgetConfig() {
  const envZero = process.env.ZERO_COST_MODE !== 'false';
  const envAllowPaid = process.env.ALLOW_PAID_API_CALLS === 'true';
  const cfgZero = db.prepare(`SELECT value FROM app_config WHERE key = 'zero_cost_mode'`).get() as
    | { value: string }
    | undefined;
  const cfgPaid = db.prepare(`SELECT value FROM app_config WHERE key = 'allow_paid_calls'`).get() as
    | { value: string }
    | undefined;

  const zeroCostMode = envZero && (cfgZero?.value !== 'false');
  const allowPaidCalls = envAllowPaid && (cfgPaid?.value === 'true');

  return {
    zeroCostMode,
    allowPaidCalls,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
    hasOpenRouterKey: Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim().length > 0),
    openRouterBaseUrl: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getOpenRouterClient(): OpenRouter {
  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured on the server.');
  }
  return new OpenRouter({
    apiKey,
  });
}

export async function assertModelAllowed(model: RegistryModel): Promise<{ route: 'chat' | 'decisions' }> {
  if (!model || model.enabled !== 1) {
    throw new Error(model?.locked_reason || 'This model is currently disabled or unavailable.');
  }

  const budget = getBudgetConfig();

  if (budget.zeroCostMode && !budget.allowPaidCalls) {
    if (model.cost_class === 'paid') {
      throw new Error('Paid models are locked while Zero-Cost Mode is active.');
    }
    if (model.gateway === 'openrouter') {
      if (model.input_cost !== 0 || model.output_cost !== 0 || !model.pricing_verified_at) {
        throw new Error('Free pricing could not be verified for this OpenRouter model. Run verification first.');
      }
      if (!budget.hasOpenRouterKey) {
        throw new Error('OPENROUTER_API_KEY is not configured on the server.');
      }
    }
  }

  if (model.gateway === 'gemini' && !budget.hasGeminiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  if (model.api_type === 'decisions') {
    return { route: 'decisions' };
  }
  return { route: 'chat' };
}

export async function verifyOpenRouterCatalogue(): Promise<{
  checkedAt: string;
  hasKey: boolean;
  results: Array<{ modelId: string; found: boolean; inputCost: number | null; outputCost: number | null; enabled: boolean; reason: string }>;
}> {
  const budget = getBudgetConfig();
  const checkedAt = new Date().toISOString();
  const response = await fetch(`${budget.openRouterBaseUrl}/models`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`OpenRouter catalogue fetch failed (${response.status}).`);
  }

  const payload = (await response.json()) as {
    data?: Array<{ id: string; pricing?: { prompt?: string; completion?: string } }>;
  };
  const catalogueMap = new Map((payload.data || []).map((m) => [m.id, m]));

  const orModels = db
    .prepare(`SELECT * FROM models WHERE gateway = 'openrouter'`)
    .all() as RegistryModel[];

  const results: Array<{ modelId: string; found: boolean; inputCost: number | null; outputCost: number | null; enabled: boolean; reason: string }> = [];

  for (const m of orModels) {
    const live = catalogueMap.get(m.model_id);
    if (!live) {
      db.prepare(
        `UPDATE models SET enabled = 0, pricing_verified_at = ?, locked_reason = ? WHERE id = ?`
      ).run(checkedAt, 'Model ID not found in live OpenRouter catalogue', m.id);
      results.push({
        modelId: m.model_id,
        found: false,
        inputCost: null,
        outputCost: null,
        enabled: false,
        reason: 'Not found in live OpenRouter catalogue',
      });
      continue;
    }

    const promptCost = Number(live.pricing?.prompt ?? 'NaN');
    const completionCost = Number(live.pricing?.completion ?? 'NaN');
    const isFree = Number.isFinite(promptCost) && Number.isFinite(completionCost) && promptCost === 0 && completionCost === 0;

    let shouldEnable = false;
    let reason = '';

    if (isFree && m.api_type === 'chat' && budget.hasOpenRouterKey) {
      shouldEnable = true;
      reason = '';
    } else if (isFree && m.api_type === 'decisions') {
      shouldEnable = budget.hasOpenRouterKey;
      reason = budget.hasOpenRouterKey ? '' : 'Internal Decider ready once OPENROUTER_API_KEY is configured';
    } else if (isFree && !budget.hasOpenRouterKey) {
      shouldEnable = false;
      reason = 'Free pricing verified ($0); add OPENROUTER_API_KEY in server environment to activate';
    } else {
      shouldEnable = false;
      reason = `Paid endpoint (prompt=${live.pricing?.prompt}, completion=${live.pricing?.completion}) — locked in Zero-Cost Mode`;
    }

    db.prepare(
      `UPDATE models SET input_cost = ?, output_cost = ?, pricing_verified_at = ?, enabled = ?, cost_class = ?, locked_reason = ? WHERE id = ?`
    ).run(
      Number.isFinite(promptCost) ? promptCost : null,
      Number.isFinite(completionCost) ? completionCost : null,
      checkedAt,
      shouldEnable ? 1 : 0,
      isFree ? 'free_verified' : 'paid',
      reason,
      m.id
    );

    results.push({
      modelId: m.model_id,
      found: true,
      inputCost: Number.isFinite(promptCost) ? promptCost : null,
      outputCost: Number.isFinite(completionCost) ? completionCost : null,
      enabled: shouldEnable,
      reason: reason || 'Verified free & active',
    });
  }

  return { checkedAt, hasKey: budget.hasOpenRouterKey, results };
}

export function getEnabledChatModels(userId?: string): RegistryModel[] {
  const all = db
    .prepare(`SELECT * FROM models WHERE enabled = 1 AND api_type = 'chat' ORDER BY priority ASC`)
    .all() as RegistryModel[];

  if (!userId) return all;
  const row = db.prepare(`SELECT ai_preferences_json FROM user_settings WHERE user_id = ?`).get(userId) as
    | { ai_preferences_json: string }
    | undefined;
  if (!row) return all;

  try {
    const prefs = JSON.parse(row.ai_preferences_json) as { disabledProviders?: string[]; providerOrder?: string[] };
    const disabled = new Set(prefs.disabledProviders || []);
    const order = prefs.providerOrder || [];
    return all
      .filter((m) => !disabled.has(m.provider_key))
      .sort((a, b) => {
        const ia = order.indexOf(a.provider_key);
        const ib = order.indexOf(b.provider_key);
        if (ia !== -1 && ib !== -1 && ia !== ib) return ia - ib;
        return a.priority - b.priority;
      });
  } catch {
    return all;
  }
}

export async function routeAutoModel(params: {
  userId: string;
  prompt: string;
  hasImages?: boolean;
  hasDocs?: boolean;
}): Promise<{ model: RegistryModel; taskCategory: string; routingReason: string }> {
  const candidates = getEnabledChatModels(params.userId);
  if (candidates.length === 0) {
    throw new Error('No enabled zero-cost chat models are available. Check server API keys or AI Preferences.');
  }

  // Classify task cleanly
  let taskCategory = 'general';
  const lower = params.prompt.toLowerCase();
  if (params.hasImages || params.hasDocs) {
    taskCategory = 'multimodal';
  } else if (/\b(code|typescript|javascript|python|react|sql|bug|function|api|css|html)\b/.test(lower)) {
    taskCategory = 'coding';
  } else if (/\b(prove|calculate|equation|math|derive|analyze|compare|architecture|strategy)\b/.test(lower)) {
    taskCategory = 'reasoning';
  } else if (params.prompt.length < 100) {
    taskCategory = 'fast';
  }

  // Optional Decider V1.3 classification if verified & enabled
  const decider = db
    .prepare(`SELECT * FROM models WHERE model_id = 'perplexity/pplx-decider-v1.3:free' AND enabled = 1`)
    .get() as RegistryModel | undefined;
  if (decider && getBudgetConfig().hasOpenRouterKey) {
    try {
      const decResult = await runPerplexityDecider({
        prompt: params.prompt,
        choices: ['general', 'coding', 'reasoning', 'fast', 'multimodal'],
      });
      if (decResult.choice) {
        taskCategory = decResult.choice;
      }
    } catch {
      // Non-fatal fallback to deterministic classifier above
    }
  }

  let selected = candidates[0];
  let routingReason = 'Highest-priority verified free model';

  if (taskCategory === 'multimodal') {
    const visionModel = candidates.find((m) => {
      const caps = JSON.parse(m.capabilities_json) as string[];
      return caps.includes('vision') || caps.includes('documents');
    });
    if (visionModel) {
      selected = visionModel;
      routingReason = 'Selected multimodal-capable model for image/document understanding';
    }
  } else if (taskCategory === 'coding' || taskCategory === 'reasoning') {
    const strongModel = candidates.find((m) => {
      const caps = JSON.parse(m.capabilities_json) as string[];
      return caps.includes('reasoning') || caps.includes('coding');
    });
    if (strongModel) {
      selected = strongModel;
      routingReason = `Selected ${strongModel.display_name} for ${taskCategory} task`;
    }
  } else if (taskCategory === 'fast') {
    const fastModel = candidates.find((m) => m.model_id === 'gemini-4-hydrogen') || candidates[0];
    if (fastModel) {
      selected = fastModel;
      routingReason = `Selected ${fastModel.display_name} for fast response`;
    }
  }

  return { model: selected, taskCategory, routingReason };
}

export async function runPerplexityDecider(params: {
  prompt: string;
  choices: string[];
}): Promise<{ choice: string; raw: unknown }> {
  const budget = getBudgetConfig();
  if (!budget.hasOpenRouterKey) {
    throw new Error('OPENROUTER_API_KEY is required for Perplexity Decider.');
  }

  const res = await fetch(`${budget.openRouterBaseUrl}/decisions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'perplexity/pplx-decider-v1.3:free',
      input: params.prompt,
      task: 'choice',
      choices: params.choices,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Decider request failed (${res.status}): ${text.slice(0, 180)}`);
  }

  const data = (await res.json()) as { choice?: string; output?: { choice?: string } };
  const choice = data.choice || data.output?.choice || '';
  if (!params.choices.includes(choice)) {
    throw new Error('Decider response failed schema choice validation.');
  }
  return { choice, raw: data };
}

export function logUsage(params: {
  userId: string;
  requestId?: string;
  modelId: string;
  provider: string;
  gateway: string;
  tokensIn: number | null;
  tokensOut: number | null;
  totalTokens?: number | null;
  usageReported?: boolean;
  messageCounted?: boolean;
  reportedCost?: number;
  status: 'success' | 'error' | 'aborted';
}): boolean {
  const reqId = params.requestId?.trim() || null;
  if (reqId) {
    const existing = db
      .prepare('SELECT id FROM usage_logs WHERE user_id = ? AND request_id = ?')
      .get(params.userId, reqId);
    if (existing) {
      return false;
    }
  }

  const totalTokens =
    params.totalTokens !== undefined
      ? params.totalTokens
      : params.tokensIn !== null && params.tokensOut !== null
      ? params.tokensIn + params.tokensOut
      : null;

  db.prepare(
    `INSERT INTO usage_logs (id, user_id, request_id, model_id, provider, gateway, tokens_in, tokens_out, total_tokens, usage_reported, message_counted, reported_cost, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    generateId('usg'),
    params.userId,
    reqId,
    params.modelId,
    params.provider,
    params.gateway,
    params.tokensIn,
    params.tokensOut,
    totalTokens,
    params.usageReported ? 1 : 0,
    params.messageCounted ? 1 : 0,
    params.reportedCost ?? 0,
    params.status,
    new Date().toISOString()
  );

  if (params.tokensIn !== null || params.tokensOut !== null) {
    const deltaTokens = totalTokens ?? ((params.tokensIn || 0) + (params.tokensOut || 0));
    if (deltaTokens > 0) {
      db.prepare(`UPDATE users SET tokens_used = COALESCE(tokens_used, 0) + ? WHERE id = ?`).run(
        deltaTokens,
        params.userId
      );
    }
  }
  return true;
}

export async function streamModelChat(params: {
  userId: string;
  requestId?: string;
  countAsUserMessage?: boolean;
  model: RegistryModel;
  messages: Array<{ role: 'user' | 'assistant'; content: string; attachments?: AttachmentInput[] }>;
  systemInstruction: string;
  signal?: AbortSignal;
  onToken: (text: string) => void;
}): Promise<{
  fullText: string;
  tokensIn: number | null;
  tokensOut: number | null;
  totalTokens: number | null;
  usageReported: boolean;
  latencyMs: number;
  messageCounted: boolean;
}> {
  await assertModelAllowed(params.model);
  const startTime = Date.now();
  let fullText = '';
  let tokensIn: number | null = null;
  let tokensOut: number | null = null;
  let totalTokens: number | null = null;
  let usageReported = false;

  try {
    if (params.model.gateway === 'gemini') {
      const ai = getGeminiClient();
      const contents = params.messages.map((m) => {
        const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
        if (m.attachments && m.attachments.length > 0) {
          for (const att of m.attachments) {
            if (att.dataBase64 && att.mimeType.startsWith('image/')) {
              parts.push({ inlineData: { mimeType: att.mimeType, data: att.dataBase64 } });
            } else if (att.textContent) {
              parts.push({ text: `[Attached file: ${att.name}]\n${att.textContent.slice(0, 24000)}` });
            }
          }
        }
        parts.push({ text: m.content });
        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts,
        };
      });

      const stream = await ai.models.generateContentStream({
        model: params.model.model_id,
        contents,
        config: {
          systemInstruction: params.systemInstruction,
        },
      });

      for await (const chunk of stream) {
        if (params.signal?.aborted) {
          break;
        }
        const chunkText = chunk.text;
        if (typeof chunkText === 'string' && chunkText.length > 0) {
          fullText += chunkText;
          params.onToken(chunkText);
        }
        if (chunk.usageMetadata) {
          if (typeof chunk.usageMetadata.promptTokenCount === 'number') {
            tokensIn = chunk.usageMetadata.promptTokenCount;
            usageReported = true;
          }
          if (typeof chunk.usageMetadata.candidatesTokenCount === 'number') {
            tokensOut = chunk.usageMetadata.candidatesTokenCount;
            usageReported = true;
          }
          if (typeof chunk.usageMetadata.totalTokenCount === 'number') {
            totalTokens = chunk.usageMetadata.totalTokenCount;
          }
        }
      }
    } else if (params.model.gateway === 'openrouter') {
      const openrouter = getOpenRouterClient();
      const orMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: params.systemInstruction },
        ...params.messages.map((m) => {
          const attText = (m.attachments || [])
            .filter((a) => a.textContent)
            .map((a) => `[Attached file: ${a.name}]\n${a.textContent?.slice(0, 24000)}`)
            .join('\n\n');
          return {
            role: m.role,
            content: attText ? `${attText}\n\n${m.content}` : m.content,
          };
        }),
      ];

      const stream = await openrouter.chat.send({
        chatRequest: {
          model: params.model.model_id,
          messages: orMessages,
          stream: true,
        },
      });

      for await (const chunk of stream) {
        if (params.signal?.aborted) {
          break;
        }
        const delta = (chunk as { choices?: Array<{ delta?: { content?: string } }> }).choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          fullText += delta;
          params.onToken(delta);
        }
        const usage = (
          chunk as {
            usage?: {
              promptTokens?: number;
              completionTokens?: number;
              totalTokens?: number;
              prompt_tokens?: number;
              completion_tokens?: number;
              total_tokens?: number;
            };
          }
        ).usage;
        if (usage) {
          const p = usage.promptTokens ?? usage.prompt_tokens;
          const c = usage.completionTokens ?? usage.completion_tokens;
          const t = usage.totalTokens ?? usage.total_tokens;
          if (typeof p === 'number') {
            tokensIn = p;
            usageReported = true;
          }
          if (typeof c === 'number') {
            tokensOut = c;
            usageReported = true;
          }
          if (typeof t === 'number') {
            totalTokens = t;
          }
        }
      }
    } else {
      throw new Error(`Unsupported gateway: ${params.model.gateway}`);
    }

    if (totalTokens === null && tokensIn !== null && tokensOut !== null) {
      totalTokens = tokensIn + tokensOut;
    }

    const acceptedOutput = fullText.trim().length > 0 && !params.signal?.aborted;
    const shouldCountMessage = Boolean(params.countAsUserMessage && acceptedOutput);

    const inserted = logUsage({
      userId: params.userId,
      requestId: params.requestId,
      modelId: params.model.model_id,
      provider: params.model.provider,
      gateway: params.model.gateway,
      tokensIn,
      tokensOut,
      totalTokens,
      usageReported,
      messageCounted: shouldCountMessage,
      reportedCost: 0,
      status: params.signal?.aborted ? 'aborted' : 'success',
    });

    if (inserted && shouldCountMessage) {
      db.prepare(`UPDATE users SET free_messages_used = COALESCE(free_messages_used, 0) + 1 WHERE id = ?`).run(
        params.userId
      );
    }

    return {
      fullText,
      tokensIn,
      tokensOut,
      totalTokens,
      usageReported,
      latencyMs: Date.now() - startTime,
      messageCounted: inserted && shouldCountMessage,
    };
  } catch (err) {
    // Failed requests NEVER consume a user message or invent tokens
    logUsage({
      userId: params.userId,
      modelId: params.model.model_id,
      provider: params.model.provider,
      gateway: params.model.gateway,
      tokensIn: null,
      tokensOut: null,
      totalTokens: null,
      usageReported: false,
      messageCounted: false,
      reportedCost: 0,
      status: 'error',
    });
    throw err;
  }
}

export function formatAiError(err: unknown, fallback = 'AI service is temporarily unavailable.'): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (!raw) return fallback;

  let extracted = raw;
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string; code?: number; status?: string }; message?: string };
    if (parsed?.error?.message) {
      extracted = parsed.error.message;
    } else if (parsed?.message) {
      extracted = parsed.message;
    }
  } catch {
    // Keep raw message if not JSON
  }

  if (raw.includes('UNAVAILABLE') || raw.includes('503') || extracted.toLowerCase().includes('high demand')) {
    return 'This free AI endpoint is temporarily experiencing high demand. Please retry in a moment or switch models.';
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return 'Rate limit reached on this free AI endpoint. Please wait briefly before retrying.';
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return 'AI API key permission error. Please verify your server environment configuration.';
  }
  return extracted || fallback;
}

async function generateJsonWithFreeFallback(params: {
  userId: string;
  contents: string;
  systemInstruction: string;
  responseSchema: Record<string, unknown>;
}): Promise<Record<string, unknown>> {
  const ai = getGeminiClient();
  const freeModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastErr: unknown;

  for (const modelId of freeModels) {
    try {
      const response = await ai.models.generateContent({
        model: modelId,
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim()) as Record<string, unknown>;
      const tIn = typeof response.usageMetadata?.promptTokenCount === 'number' ? response.usageMetadata.promptTokenCount : null;
      const tOut =
        typeof response.usageMetadata?.candidatesTokenCount === 'number'
          ? response.usageMetadata.candidatesTokenCount
          : null;
      const tTotal =
        typeof response.usageMetadata?.totalTokenCount === 'number'
          ? response.usageMetadata.totalTokenCount
          : tIn !== null && tOut !== null
          ? tIn + tOut
          : null;

      logUsage({
        userId: params.userId,
        modelId,
        provider: 'Google',
        gateway: 'gemini',
        tokensIn: tIn,
        tokensOut: tOut,
        totalTokens: tTotal,
        usageReported: tIn !== null || tOut !== null,
        messageCounted: false,
        status: 'success',
      });
      return parsed;
    } catch (err) {
      lastErr = err;
      logUsage({
        userId: params.userId,
        modelId,
        provider: 'Google',
        gateway: 'gemini',
        tokensIn: null,
        tokensOut: null,
        totalTokens: null,
        usageReported: false,
        messageCounted: false,
        status: 'error',
      });
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(formatAiError(lastErr));
}

export async function generateSlidesOutline(params: {
  userId: string;
  topic: string;
  slideCount: number;
  mode: 'Professional' | 'Standard';
  language: string;
}): Promise<{
  title: string;
  subtitle: string;
  slides: Array<{ heading: string; bullets: string[]; layout: string }>;
}> {
  const parsed = await generateJsonWithFreeFallback({
    userId: params.userId,
    contents: `Create a ${params.slideCount}-slide presentation outline in ${params.language} (${params.mode} mode) for: ${params.topic}`,
    systemInstruction: buildAuraSystemInstruction({
      extraInstruction: 'Return crisp, executive-ready slide outline data.',
    }),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        subtitle: { type: Type.STRING },
        slides: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              heading: { type: Type.STRING },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              layout: { type: Type.STRING },
            },
          },
        },
      },
    },
  });

  return parsed as {
    title: string;
    subtitle: string;
    slides: Array<{ heading: string; bullets: string[]; layout: string }>;
  };
}

export async function generateSlidesDeck(params: {
  userId: string;
  title: string;
  subtitle: string;
  outline: Array<{ heading: string; bullets: string[]; layout: string }>;
  templateName: string;
  language: string;
}): Promise<{
  title: string;
  subtitle: string;
  slides: Array<{ heading: string; subheading: string; bullets: string[]; layout: string; speakerNotes: string }>;
}> {
  const parsed = await generateJsonWithFreeFallback({
    userId: params.userId,
    contents: `Expand this presentation outline into rich, concise presentation slides in ${params.language} matching the "${params.templateName}" aesthetic:\nTitle: ${params.title}\nSubtitle: ${params.subtitle}\nOutline: ${JSON.stringify(params.outline)}`,
    systemInstruction: buildAuraSystemInstruction({
      extraInstruction: 'Return clean, punchy slide copy with 3-4 crisp bullets per slide and helpful speaker notes.',
    }),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        subtitle: { type: Type.STRING },
        slides: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              heading: { type: Type.STRING },
              subheading: { type: Type.STRING },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              layout: { type: Type.STRING },
              speakerNotes: { type: Type.STRING },
            },
          },
        },
      },
    },
  });

  return parsed as {
    title: string;
    subtitle: string;
    slides: Array<{ heading: string; subheading: string; bullets: string[]; layout: string; speakerNotes: string }>;
  };
}

export async function generateWebsiteBundle(params: {
  userId: string;
  prompt: string;
}): Promise<{ title: string; summary: string; html: string; css: string; js: string }> {
  const parsed = await generateJsonWithFreeFallback({
    userId: params.userId,
    contents: `Build a complete, responsive, modern single-page website for this description:\n"${params.prompt}"\n\nReturn separate html (the body markup or complete HTML inner content without external broken images — use inline crisp SVGs and CSS gradients/typography), css (clean modern responsive CSS), and js (interactive behaviors like tabs, smooth scroll, modal, or form feedback).`,
    systemInstruction: buildAuraSystemInstruction({
      extraInstruction:
        'Design a polished, responsive, accessible website with clean typography, crisp layout, and working interactive JavaScript. Never use broken external image URLs.',
    }),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        html: { type: Type.STRING },
        css: { type: Type.STRING },
        js: { type: Type.STRING },
      },
    },
  });

  return parsed as { title: string; summary: string; html: string; css: string; js: string };
}
