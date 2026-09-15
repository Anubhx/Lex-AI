import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";

/**
 * Collects all configured Gemini API keys for automatic rotation & fallback
 */
export function getAvailableApiKeys(): string[] {
  const keys: string[] = [];

  const rawKeys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_SECONDARY,
    process.env.GEMINI_API_KEY_FALLBACK,
    process.env.GEMINI_API_KEY_BACKUP,
    process.env.GEMINI_API_KEYS,
  ];

  for (const raw of rawKeys) {
    if (raw && raw.trim()) {
      for (const k of raw.split(",")) {
        const cleaned = k.trim();
        if (cleaned && !keys.includes(cleaned)) {
          keys.push(cleaned);
        }
      }
    }
  }

  return keys;
}

// Model priority cascade: Gemini 3.5 Flash -> 3.5 Flash-Lite -> 2.5 Flash -> 1.5 Flash
export const MODEL_CASCADES = [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-1.5-flash",
] as const;

let currentKeyIndex = 0;

/**
 * Gets a GenerativeAI client using key rotation
 */
export function getGenAIClient(keyIndex?: number): GoogleGenerativeAI {
  const keys = getAvailableApiKeys();
  const index = keyIndex !== undefined ? keyIndex : currentKeyIndex;
  const apiKey = keys.length > 0 ? keys[index % keys.length] : process.env.GEMINI_API_KEY || "demo_key";
  return new GoogleGenerativeAI(apiKey);
}

/**
 * Returns generative model targeting gemini-3.5-flash with default configuration
 */
export function getGeminiModel(modelName = "gemini-3.5-flash", keyIndex = 0): GenerativeModel {
  const client = getGenAIClient(keyIndex);
  return client.getGenerativeModel({ model: modelName });
}

// Backward compatible export for existing imports
export const geminiModel = getGeminiModel("gemini-3.5-flash");

export const embeddingModel = getGenAIClient().getGenerativeModel({
  model: "gemini-embedding-001",
});

/**
 * Call Gemini with multi-key rotation and multi-model fallback.
 * Attempts gemini-3.5-flash -> gemini-3.5-flash-lite -> gemini-2.5-flash,
 * cycling through all available API keys if rate limits or quota errors occur.
 */
export async function callGeminiWithKeyAndModelFallback(
  prompt: string,
  options?: {
    preferredModel?: string;
    temperature?: number;
    maxRetriesPerModel?: number;
  }
): Promise<string> {
  const keys = getAvailableApiKeys();
  const models = options?.preferredModel
    ? [options.preferredModel, ...MODEL_CASCADES.filter((m) => m !== options.preferredModel)]
    : MODEL_CASCADES;

  const maxRetries = options?.maxRetriesPerModel ?? 2;
  let lastError: unknown = null;

  // Try each model in priority cascade
  for (const modelName of models) {
    const keyCount = Math.max(keys.length, 1);

    // Try keys with rotation
    for (let k = 0; k < keyCount; k++) {
      const activeKeyIndex = (currentKeyIndex + k) % keyCount;
      const client = getGenAIClient(activeKeyIndex);

      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          const model = client.getGenerativeModel({
            model: modelName,
            generationConfig: {
              temperature: options?.temperature ?? 0.2,
            },
          });

          const result = await model.generateContent(prompt);
          const responseText = result.response.text();
          if (responseText && responseText.trim().length > 0) {
            // Update current key index to the succeeding key
            currentKeyIndex = activeKeyIndex;
            return responseText;
          }
        } catch (err: unknown) {
          lastError = err;
          const errMsg = err instanceof Error ? err.message : String(err);
          console.warn(
            `Gemini call failed [Model: ${modelName}, Key #${activeKeyIndex + 1}, Attempt ${attempt}/${maxRetries}]:`,
            errMsg
          );

          const isQuotaOrKeyError =
            errMsg.includes("429") ||
            errMsg.includes("RESOURCE_EXHAUSTED") ||
            errMsg.includes("quota") ||
            errMsg.includes("API key not valid") ||
            errMsg.includes("PERMISSION_DENIED");

          const isOverloaded =
            errMsg.includes("503") ||
            errMsg.includes("529") ||
            errMsg.includes("overloaded") ||
            errMsg.includes("Service Unavailable");

          const isModelNotFound =
            errMsg.includes("404") ||
            errMsg.includes("not found") ||
            errMsg.includes("is not supported");

          if (isModelNotFound) {
            // Immediately cascade to next model in list
            break;
          }

          if (isQuotaOrKeyError) {
            // Break to try next API key in rotation
            break;
          }

          if (isOverloaded && attempt < maxRetries) {
            const delay = attempt * 2000;
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }
    }
  }

  // If all real API calls fail or keys are absent in development, throw or provide structured fallback
  throw lastError || new Error("All Gemini models and API keys exhausted");
}