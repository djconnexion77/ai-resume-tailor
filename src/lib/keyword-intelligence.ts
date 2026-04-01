import type { ExperienceLevel, KeywordCoverage } from "@/lib/types";

type ResumeSectionKey =
  | "header"
  | "summary"
  | "skills"
  | "experience"
  | "projects"
  | "education"
  | "certifications"
  | "other";

export interface ResumeSections {
  header: string[];
  summary: string[];
  skills: string[];
  experience: string[];
  projects: string[];
  education: string[];
  certifications: string[];
  other: string[];
}

const KEYWORD_MAP: Array<{ label: string; tokens: string[] }> = [
  { label: "JavaScript", tokens: ["javascript"] },
  { label: "TypeScript", tokens: ["typescript"] },
  { label: "React", tokens: ["react"] },
  { label: "Next.js", tokens: ["next.js", "nextjs"] },
  { label: "Node.js", tokens: ["node.js", "nodejs"] },
  { label: "Express", tokens: ["express"] },
  { label: "Python", tokens: ["python"] },
  { label: "Java", tokens: ["java"] },
  { label: "C++", tokens: ["c++"] },
  { label: "C#", tokens: ["c#"] },
  { label: "Go", tokens: [" golang", " go "] },
  { label: "SQL", tokens: ["sql"] },
  { label: "PostgreSQL", tokens: ["postgresql", "postgres"] },
  { label: "MySQL", tokens: ["mysql"] },
  { label: "MongoDB", tokens: ["mongodb", "mongo db"] },
  { label: "Redis", tokens: ["redis"] },
  { label: "REST APIs", tokens: ["rest api", "restful api", "apis"] },
  { label: "GraphQL", tokens: ["graphql"] },
  { label: "Microservices", tokens: ["microservices", "microservice"] },
  { label: "AWS", tokens: ["aws", "amazon web services"] },
  { label: "GCP", tokens: ["gcp", "google cloud"] },
  { label: "Azure", tokens: ["azure"] },
  { label: "Docker", tokens: ["docker"] },
  { label: "Kubernetes", tokens: ["kubernetes", "k8s"] },
  { label: "CI/CD", tokens: ["ci/cd", "continuous integration", "continuous delivery"] },
  { label: "Git", tokens: ["git"] },
  { label: "GitHub Actions", tokens: ["github actions"] },
  { label: "Testing", tokens: ["testing", "unit testing", "integration testing"] },
  { label: "Jest", tokens: ["jest"] },
  { label: "Playwright", tokens: ["playwright"] },
  { label: "Pandas", tokens: ["pandas"] },
  { label: "NumPy", tokens: ["numpy"] },
  { label: "Excel", tokens: ["excel"] },
  { label: "Tableau", tokens: ["tableau"] },
  { label: "Power BI", tokens: ["power bi"] },
  { label: "Data Analysis", tokens: ["data analysis", "analytics"] },
  { label: "Machine Learning", tokens: ["machine learning", "ml "] },
  { label: "NLP", tokens: ["nlp", "natural language processing"] },
  { label: "Product Analytics", tokens: ["product analytics"] },
  { label: "Agile", tokens: ["agile"] },
  { label: "Scrum", tokens: ["scrum"] },
  { label: "Stakeholder Management", tokens: ["stakeholder management"] },
  { label: "A/B Testing", tokens: ["a/b testing", "ab testing"] },
  { label: "Figma", tokens: ["figma"] },
  { label: "APIs", tokens: ["api", "apis"] },
  { label: "Problem Solving", tokens: ["problem solving"] },
  { label: "Communication", tokens: ["communication"] }
];

const SECTION_PATTERNS: Array<{ key: ResumeSectionKey; patterns: RegExp[] }> = [
  {
    key: "summary",
    patterns: [
      /^summary$/i,
      /^professional summary$/i,
      /^profile$/i,
      /^objective$/i
    ]
  },
  {
    key: "skills",
    patterns: [/^skills$/i, /^technical skills$/i, /^core skills$/i]
  },
  {
    key: "experience",
    patterns: [
      /^experience$/i,
      /^work experience$/i,
      /^professional experience$/i,
      /^internship experience$/i
    ]
  },
  {
    key: "projects",
    patterns: [/^projects$/i, /^academic projects$/i, /^selected projects$/i]
  },
  {
    key: "education",
    patterns: [/^education$/i, /^academic background$/i]
  },
  {
    key: "certifications",
    patterns: [/^certifications$/i, /^licenses$/i]
  }
];

const ACTION_VERBS = [
  "Built",
  "Delivered",
  "Developed",
  "Implemented",
  "Designed",
  "Optimized",
  "Shipped",
  "Created",
  "Led",
  "Improved"
];

function normalizeText(text: string): string {
  return ` ${text.toLowerCase().replace(/\s+/g, " ").trim()} `;
}

function toUniqueList(items: string[]): string[] {
  return Array.from(new Set(items.filter(Boolean)));
}

function matchSection(line: string): ResumeSectionKey | null {
  for (const section of SECTION_PATTERNS) {
    if (section.patterns.some((pattern) => pattern.test(line.trim()))) {
      return section.key;
    }
  }

  return null;
}

function startsWithActionVerb(value: string): boolean {
  return ACTION_VERBS.some((verb) => value.startsWith(verb));
}

export function splitResumeSections(resumeText: string): ResumeSections {
  const sections: ResumeSections = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    other: []
  };

  let currentSection: ResumeSectionKey = "header";

  for (const rawLine of resumeText.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line) {
      continue;
    }

    const nextSection = matchSection(line);

    if (nextSection) {
      currentSection = nextSection;
      continue;
    }

    sections[currentSection].push(line);
  }

  return sections;
}

export function extractCandidateName(resumeText: string): string | null {
  const firstMeaningfulLine = resumeText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line && !line.includes("@") && !/\d{6,}/.test(line));

  return firstMeaningfulLine ?? null;
}

export function extractKeywords(text: string): string[] {
  const normalized = normalizeText(text);

  return KEYWORD_MAP.filter(({ tokens }) =>
    tokens.some((token) => normalized.includes(` ${token.toLowerCase()} `))
  ).map(({ label }) => label);
}

export function extractResumeSkills(resumeText: string): string[] {
  const sections = splitResumeSections(resumeText);
  const skillsFromSections = sections.skills.join(" ");
  const fromSkillBank = extractKeywords(resumeText);
  const fromSkillsSection = skillsFromSections
    .split(/[|,•]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 1)
    .slice(0, 12);

  return toUniqueList([...fromSkillBank, ...fromSkillsSection]).slice(0, 12);
}

export function extractResumeBullets(resumeText: string): string[] {
  const sections = splitResumeSections(resumeText);
  const candidates = [...sections.experience, ...sections.projects];
  const bulletLines = candidates
    .filter((line) => /^[-*•]/.test(line) || /^\d+\./.test(line))
    .map((line) => stripBulletMarker(line));

  if (bulletLines.length > 0) {
    return bulletLines.slice(0, 6);
  }

  return candidates
    .filter((line) => line.length > 35)
    .slice(0, 4)
    .map((line) => stripBulletMarker(line));
}

export function stripBulletMarker(line: string): string {
  return line.replace(/^[-*•\d.\s]+/, "").trim();
}

export function polishBullet(line: string, fallbackVerbIndex = 0): string {
  let cleaned = stripBulletMarker(line)
    .replace(/\s+/g, " ")
    .replace(/^worked on\s+/i, "Built ")
    .replace(/^responsible for\s+/i, "Owned ")
    .replace(/^helped\s+/i, "Supported ")
    .replace(/^involved in\s+/i, "Contributed to ")
    .trim();

  if (!cleaned) {
    return "";
  }

  cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);

  if (!startsWithActionVerb(cleaned)) {
    cleaned = `${ACTION_VERBS[fallbackVerbIndex % ACTION_VERBS.length]} ${cleaned.charAt(0).toLowerCase()}${cleaned.slice(1)}`;
  }

  return cleaned.replace(/[.]+$/, "");
}

export function extractKeywordCoverage(
  resumeText: string,
  jobDescription: string
): KeywordCoverage {
  const resumeKeywords = extractKeywords(resumeText);
  const jdKeywords = extractKeywords(jobDescription);
  const matched = jdKeywords.filter((keyword) => resumeKeywords.includes(keyword));
  const missing = jdKeywords.filter((keyword) => !resumeKeywords.includes(keyword));

  return {
    matched: toUniqueList(matched).slice(0, 10),
    missing: toUniqueList(missing).slice(0, 10),
    roleSignals: toUniqueList(jdKeywords).slice(0, 10)
  };
}

export function inferCandidateContext(
  resumeText: string,
  experienceLevel: ExperienceLevel
): string {
  const normalized = resumeText.toLowerCase();

  if (normalized.includes("intern")) {
    return "internship and project experience";
  }

  if (normalized.includes("project")) {
    return "project-based experience";
  }

  if (experienceLevel === "career-switcher") {
    return "transferable experience and self-driven upskilling";
  }

  if (experienceLevel === "fresher") {
    return "academic work and hands-on projects";
  }

  return "early-career product delivery work";
}

export function extractEducationBlock(resumeText: string): string[] {
  return splitResumeSections(resumeText).education.slice(0, 8);
}

export function extractContactLines(resumeText: string): string[] {
  return splitResumeSections(resumeText).header.slice(1, 4);
}

export function extractOriginalSummary(resumeText: string): string {
  return splitResumeSections(resumeText).summary.join(" ").trim();
}

export function buildSuggestedEdits(
  resumeText: string,
  coverage: KeywordCoverage
): string[] {
  const suggestions: string[] = [];

  if (coverage.missing.length > 0) {
    suggestions.push(
      `Add proof points for ${coverage.missing.slice(0, 3).join(", ")} only if you genuinely have that experience.`
    );
  }

  if (!/\d/.test(resumeText)) {
    suggestions.push("Add measurable outcomes, scale, or speed improvements anywhere you can support them truthfully.");
  }

  if (!/git/i.test(resumeText)) {
    suggestions.push("Mention version control or collaboration tooling if your projects used Git or GitHub.");
  }

  if (!/test|jest|playwright|qa/i.test(resumeText)) {
    suggestions.push("Call out testing or quality practices if you wrote tests, debugged issues, or improved reliability.");
  }

  suggestions.push("Keep the final resume single-column with standard section headings for ATS compatibility.");

  return suggestions.slice(0, 5);
}

export function buildRoleFocusLine(coverage: KeywordCoverage): string {
  if (coverage.matched.length > 0) {
    return coverage.matched.slice(0, 3).join(", ");
  }

  if (coverage.roleSignals.length > 0) {
    return coverage.roleSignals.slice(0, 3).join(", ");
  }

  return "clean implementation, collaboration, and reliable execution";
}
