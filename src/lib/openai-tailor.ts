import { extractKeywordCoverage } from "@/lib/keyword-intelligence";
import type { TailorEnginePayload, TailorEngineResult } from "@/lib/types";

interface OpenAIResumeResponse {
  tailoredSummary: string;
  improvedBullets: string[];
  atsResume: string;
  coverLetter: string;
  suggestedEdits: string[];
}

function stripCodeFence(text: string): string {
  return text.replace(/^```json/i, "").replace(/^```/i, "").replace(/```$/i, "").trim();
}

function extractOutputText(data: unknown): string {
  if (typeof data === "object" && data !== null) {
    const record = data as Record<string, unknown>;

    if (typeof record.output_text === "string") {
      return record.output_text;
    }

    if (Array.isArray(record.output)) {
      const collected: string[] = [];

      for (const item of record.output as Array<Record<string, unknown>>) {
        const content = item.content;

        if (!Array.isArray(content)) {
          continue;
        }

        for (const chunk of content as Array<Record<string, unknown>>) {
          if (typeof chunk.text === "string") {
            collected.push(chunk.text);
          }
        }
      }

      if (collected.length > 0) {
        return collected.join("\n");
      }
    }
  }

  throw new Error("Unable to read model output text.");
}

function validateModelPayload(payload: OpenAIResumeResponse): OpenAIResumeResponse {
  if (
    typeof payload.tailoredSummary !== "string" ||
    !Array.isArray(payload.improvedBullets) ||
    typeof payload.atsResume !== "string" ||
    typeof payload.coverLetter !== "string" ||
    !Array.isArray(payload.suggestedEdits)
  ) {
    throw new Error("Model output did not match the expected shape.");
  }

  return {
    tailoredSummary: payload.tailoredSummary.trim(),
    improvedBullets: payload.improvedBullets
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 6),
    atsResume: payload.atsResume.trim(),
    coverLetter: payload.coverLetter.trim(),
    suggestedEdits: payload.suggestedEdits
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 5)
  };
}

export async function generateWithOpenAI(
  payload: TailorEnginePayload
): Promise<TailorEngineResult> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
  const keywordCoverage = extractKeywordCoverage(payload.resumeText, payload.jobDescription);

  const systemPrompt = [
    "You are an expert resume strategist for early-career software engineering candidates.",
    "Rewrite only from facts already present in the resume text.",
    "Never invent employers, skills, projects, metrics, or outcomes.",
    "Return valid JSON only.",
    "Keep the ATS resume single-column and use standard headings."
  ].join(" ");

  const userPrompt = `
Target role: ${payload.targetRole}
Experience level: ${payload.experienceLevel}

Matched keywords: ${keywordCoverage.matched.join(", ") || "None"}
Missing keywords: ${keywordCoverage.missing.join(", ") || "None"}

Job description:
${payload.jobDescription}

Resume:
${payload.resumeText}

Return JSON with exactly this shape:
{
  "tailoredSummary": "string",
  "improvedBullets": ["string"],
  "atsResume": "string",
  "coverLetter": "string",
  "suggestedEdits": ["string"]
}
`.trim();

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      max_output_tokens: 2200,
      input: [
        {
          role: "system",
          content: [{ type: "input_text", text: systemPrompt }]
        },
        {
          role: "user",
          content: [{ type: "input_text", text: userPrompt }]
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with ${response.status}.`);
  }

  const data = (await response.json()) as unknown;
  const outputText = extractOutputText(data);
  const parsed = validateModelPayload(
    JSON.parse(stripCodeFence(outputText)) as OpenAIResumeResponse
  );

  return {
    ...parsed,
    metadata: {
      mode: "ai",
      usedModel: model,
      generatedAt: new Date().toISOString(),
      keywordCoverage
    }
  };
}
