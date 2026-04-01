import {
  buildRoleFocusLine,
  buildSuggestedEdits,
  extractCandidateName,
  extractContactLines,
  extractEducationBlock,
  extractKeywordCoverage,
  extractOriginalSummary,
  extractResumeBullets,
  extractResumeSkills,
  inferCandidateContext,
  polishBullet,
  splitResumeSections
} from "@/lib/keyword-intelligence";
import type { TailorEnginePayload, TailorEngineResult } from "@/lib/types";

function buildSummary(payload: TailorEnginePayload): string {
  const coverage = extractKeywordCoverage(payload.resumeText, payload.jobDescription);
  const skills = extractResumeSkills(payload.resumeText);
  const context = inferCandidateContext(payload.resumeText, payload.experienceLevel);
  const skillLine =
    skills.length > 0
      ? skills.slice(0, 5).join(", ")
      : "software delivery fundamentals, collaboration, and structured problem solving";
  const focusLine = buildRoleFocusLine(coverage);
  const originalSummary = extractOriginalSummary(payload.resumeText);

  if (originalSummary) {
    return `${originalSummary} Tailored for ${payload.targetRole} opportunities with added emphasis on ${focusLine}.`;
  }

  return `Early-career ${payload.targetRole.toLowerCase()} candidate with ${context} across ${skillLine}. Tailored for roles that value ${focusLine}, clear communication, and consistent execution without overstating experience.`;
}

function buildImprovedBullets(payload: TailorEnginePayload): string[] {
  const originalBullets = extractResumeBullets(payload.resumeText);

  if (originalBullets.length > 0) {
    return originalBullets.map((bullet, index) => polishBullet(bullet, index)).slice(0, 6);
  }

  const sections = splitResumeSections(payload.resumeText);
  const fallbackLines = [...sections.experience, ...sections.projects, ...sections.other]
    .filter((line) => line.length > 30)
    .slice(0, 4)
    .map((line, index) => polishBullet(line, index));

  return fallbackLines.length > 0
    ? fallbackLines
    : [
        "Built and iterated on relevant projects that demonstrate applied problem solving and delivery skills",
        "Collaborated across coursework, internships, or self-driven work to turn requirements into usable outcomes",
        "Strengthened technical fundamentals through hands-on implementation, debugging, and rapid learning"
      ];
}

function buildAtsResume(
  payload: TailorEnginePayload,
  tailoredSummary: string,
  improvedBullets: string[]
): string {
  const name = extractCandidateName(payload.resumeText) ?? "Candidate Name";
  const contactLines = extractContactLines(payload.resumeText);
  const educationBlock = extractEducationBlock(payload.resumeText);
  const skills = extractResumeSkills(payload.resumeText);
  const sections = splitResumeSections(payload.resumeText);

  const resumeBlocks = [
    name,
    payload.targetRole,
    ...contactLines,
    "",
    "PROFESSIONAL SUMMARY",
    tailoredSummary,
    "",
    "CORE SKILLS",
    skills.length > 0 ? skills.join(" | ") : "Add your strongest technical skills here",
    "",
    "EXPERIENCE HIGHLIGHTS",
    ...improvedBullets.map((bullet) => `- ${bullet}`),
    ""
  ];

  if (sections.projects.length > 0) {
    resumeBlocks.push("PROJECTS");
    const projectLines = sections.projects
      .slice(0, 8)
      .map((line) => (/^[-*•]/.test(line) ? `- ${polishBullet(line)}` : line));
    resumeBlocks.push(...projectLines, "");
  }

  if (educationBlock.length > 0) {
    resumeBlocks.push("EDUCATION");
    resumeBlocks.push(...educationBlock, "");
  }

  if (sections.certifications.length > 0) {
    resumeBlocks.push("CERTIFICATIONS");
    resumeBlocks.push(...sections.certifications, "");
  }

  return resumeBlocks.join("\n").trim();
}

function buildCoverLetter(
  payload: TailorEnginePayload,
  tailoredSummary: string,
  improvedBullets: string[]
): string {
  const coverage = extractKeywordCoverage(payload.resumeText, payload.jobDescription);
  const name = extractCandidateName(payload.resumeText) ?? "Candidate Name";
  const strongestSignals = buildRoleFocusLine(coverage);
  const firstBullet = improvedBullets[0] ?? "built relevant projects and delivered work with strong ownership";

  return [
    "Dear Hiring Team,",
    "",
    `I am applying for the ${payload.targetRole} opportunity. My background is strongest in ${strongestSignals}, and I am especially interested in this role because the job description emphasizes practical execution, learning velocity, and building useful outcomes.`,
    "",
    `${tailoredSummary} A few examples that reflect that fit include how I ${firstBullet.charAt(0).toLowerCase()}${firstBullet.slice(1)}. I would bring a hands-on mindset, thoughtful communication, and a willingness to iterate quickly based on feedback.`,
    "",
    "I would value the chance to contribute, keep learning, and support the team with reliable work from day one. Thank you for your time and consideration.",
    "",
    `Sincerely,`,
    name
  ].join("\n");
}

export function generateFallbackTailoring(
  payload: TailorEnginePayload
): TailorEngineResult {
  const keywordCoverage = extractKeywordCoverage(payload.resumeText, payload.jobDescription);
  const tailoredSummary = buildSummary(payload);
  const improvedBullets = buildImprovedBullets(payload);
  const atsResume = buildAtsResume(payload, tailoredSummary, improvedBullets);
  const coverLetter = buildCoverLetter(payload, tailoredSummary, improvedBullets);
  const suggestedEdits = buildSuggestedEdits(payload.resumeText, keywordCoverage);

  return {
    tailoredSummary,
    improvedBullets,
    atsResume,
    coverLetter,
    suggestedEdits,
    metadata: {
      mode: "fallback",
      usedModel: "local-heuristic-engine",
      generatedAt: new Date().toISOString(),
      keywordCoverage
    }
  };
}
