export type ExperienceLevel = "fresher" | "early-career" | "career-switcher";

export interface KeywordCoverage {
  matched: string[];
  missing: string[];
  roleSignals: string[];
}

export interface TailorEnginePayload {
  targetRole: string;
  experienceLevel: ExperienceLevel;
  resumeText: string;
  jobDescription: string;
}

export interface TailorEngineResult {
  tailoredSummary: string;
  improvedBullets: string[];
  atsResume: string;
  coverLetter: string;
  suggestedEdits: string[];
  metadata: {
    mode: "ai" | "fallback";
    usedModel: string;
    generatedAt: string;
    keywordCoverage: KeywordCoverage;
  };
}
