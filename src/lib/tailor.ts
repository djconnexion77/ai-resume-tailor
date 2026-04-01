import { generateFallbackTailoring } from "@/lib/fallback-tailor";
import { generateWithOpenAI } from "@/lib/openai-tailor";
import type { TailorEnginePayload, TailorEngineResult } from "@/lib/types";

export async function tailorResume(
  payload: TailorEnginePayload
): Promise<TailorEngineResult> {
  if (!process.env.OPENAI_API_KEY) {
    return generateFallbackTailoring(payload);
  }

  try {
    return await generateWithOpenAI(payload);
  } catch (error) {
    console.error("Falling back to the heuristic tailoring engine.", error);
    return generateFallbackTailoring(payload);
  }
}
