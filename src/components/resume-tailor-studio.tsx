"use client";

import { type FormEvent, useEffect, useState } from "react";

import type { ExperienceLevel, TailorEngineResult } from "@/lib/types";

type StudioFormState = {
  targetRole: string;
  experienceLevel: ExperienceLevel;
  resumeText: string;
  jobDescription: string;
};

const STORAGE_KEY = "resume-tailor-studio-draft";

const demoResume = `Aarav Sharma
Bengaluru, India | aarav.sharma@email.com | github.com/aarav | linkedin.com/in/aarav

SUMMARY
Fresher software engineer focused on building web applications with strong product thinking and clean implementation.

SKILLS
JavaScript, TypeScript, React, Next.js, Node.js, SQL, Git, REST APIs

PROJECTS
- Built a campus event management platform using React, Next.js, and Node.js to streamline registrations and announcements
- Created a job tracking dashboard with TypeScript and SQL to help users monitor application stages and deadlines
- Collaborated with 3 teammates using Git and pull requests to ship features and fix usability issues

EDUCATION
B.Tech in Computer Science, 2025
Relevant coursework: Data Structures, DBMS, Operating Systems`;

const demoJobDescription = `We are hiring an Associate Software Engineer to build internal and customer-facing web products.

Requirements:
- Strong foundation in JavaScript or TypeScript
- Experience with React and modern frontend development
- Familiarity with REST APIs, Git, and SQL
- Ability to collaborate with product and design teams
- Interest in testing, debugging, and shipping high-quality software

Nice to have:
- Exposure to Next.js or Node.js
- Awareness of CI/CD and cloud deployment basics`;

const initialState: StudioFormState = {
  targetRole: "Software Engineer",
  experienceLevel: "fresher",
  resumeText: "",
  jobDescription: ""
};

function ResultCard({
  title,
  description,
  value,
  onChange,
  onCopy
}: {
  title: string;
  description: string;
  value: string;
  onChange: (nextValue: string) => void;
  onCopy: () => void;
}) {
  return (
    <article className="result-card">
      <div className="result-card-header">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <button type="button" className="ghost-button" onClick={onCopy}>
          Copy
        </button>
      </div>
      <textarea
        className="output-textarea"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </article>
  );
}

export function ResumeTailorStudio() {
  const [formState, setFormState] = useState<StudioFormState>(initialState);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [result, setResult] = useState<TailorEngineResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  useEffect(() => {
    const savedState = window.localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
      return;
    }

    try {
      setFormState(JSON.parse(savedState) as StudioFormState);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(formState));
  }, [formState]);

  useEffect(() => {
    if (!copiedLabel) {
      return;
    }

    const timeoutId = window.setTimeout(() => setCopiedLabel(null), 1600);
    return () => window.clearTimeout(timeoutId);
  }, [copiedLabel]);

  async function copyText(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopiedLabel(label);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("targetRole", formState.targetRole);
      payload.append("experienceLevel", formState.experienceLevel);
      payload.append("resumeText", formState.resumeText);
      payload.append("jobDescription", formState.jobDescription);

      if (resumeFile) {
        payload.append("resumeFile", resumeFile);
      }

      const response = await fetch("/api/tailor", {
        method: "POST",
        body: payload
      });

      if (!response.ok) {
        const failure = (await response.json()) as { error?: string };
        throw new Error(failure.error || "Unable to generate tailored documents.");
      }

      const data = (await response.json()) as TailorEngineResult;
      setResult(data);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while generating the draft."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateResult<K extends keyof TailorEngineResult>(
    key: K,
    value: TailorEngineResult[K]
  ) {
    if (!result) {
      return;
    }

    setResult({
      ...result,
      [key]: value
    });
  }

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">AI Resume Tailor</p>
          <h1>Tailor software-engineer resumes to real job descriptions in minutes.</h1>
          <p className="hero-description">
            This starter is optimized for freshers and early-career candidates. Paste a
            resume, drop in the job description, and generate an ATS-friendly draft,
            sharper bullets, a summary, and a cover letter.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() =>
                setFormState({
                  ...formState,
                  resumeText: demoResume,
                  jobDescription: demoJobDescription
                })
              }
            >
              Load demo data
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => window.print()}
              disabled={!result}
            >
              Print / Save PDF
            </button>
          </div>
        </div>
        <div className="hero-stats">
          <div className="stat-card">
            <span>Outputs</span>
            <strong>4</strong>
            <p>ATS resume, summary, bullets, cover letter</p>
          </div>
          <div className="stat-card">
            <span>Fallback mode</span>
            <strong>Safe</strong>
            <p>Works even without an API key</p>
          </div>
          <div className="stat-card">
            <span>Best niche</span>
            <strong>0-3 YOE</strong>
            <p>Freshers and early-career software engineers</p>
          </div>
        </div>
      </section>

      <section className="workspace-grid">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Input Studio</p>
              <h2>Resume + Job Description</h2>
            </div>
            <span className="hint-chip">Truthful rewrites only</span>
          </div>

          <label className="field">
            <span>Target role</span>
            <input
              value={formState.targetRole}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  targetRole: event.target.value
                }))
              }
              placeholder="Software Engineer"
            />
          </label>

          <label className="field">
            <span>Experience level</span>
            <select
              value={formState.experienceLevel}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  experienceLevel: event.target.value as ExperienceLevel
                }))
              }
            >
              <option value="fresher">Fresher</option>
              <option value="early-career">Early-career</option>
              <option value="career-switcher">Career switcher</option>
            </select>
          </label>

          <label className="field">
            <span>Paste resume text</span>
            <textarea
              value={formState.resumeText}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  resumeText: event.target.value
                }))
              }
              placeholder="Paste the raw resume text here."
            />
          </label>

          <label className="field">
            <span>Or upload resume file</span>
            <input
              type="file"
              accept=".txt,.md,.pdf,.docx"
              onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)}
            />
            <small>
              Supported: `.txt`, `.md`, `.pdf`, `.docx`
              {resumeFile ? ` | Selected: ${resumeFile.name}` : ""}
            </small>
          </label>

          <label className="field">
            <span>Job description</span>
            <textarea
              value={formState.jobDescription}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  jobDescription: event.target.value
                }))
              }
              placeholder="Paste the full job description here."
            />
          </label>

          {error ? <p className="error-banner">{error}</p> : null}

          <div className="form-actions">
            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? "Generating..." : "Generate tailored documents"}
            </button>
            <button
              type="button"
              className="ghost-button"
              onClick={() => {
                setFormState(initialState);
                setResumeFile(null);
                setResult(null);
                setError(null);
                window.localStorage.removeItem(STORAGE_KEY);
              }}
            >
              Reset
            </button>
          </div>
        </form>

        <section className="panel results-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Output Studio</p>
              <h2>Tailored documents</h2>
            </div>
            {result ? (
              <span className="hint-chip">
                {result.metadata.mode === "ai" ? result.metadata.usedModel : "Fallback mode"}
              </span>
            ) : null}
          </div>

          {!result ? (
            <div className="empty-state">
              <h3>Nothing generated yet</h3>
              <p>
                Start with the demo content or paste a real resume and job description to
                generate the first tailored draft.
              </p>
            </div>
          ) : (
            <div className="results-stack">
              <div className="keyword-panel">
                <div>
                  <span className="keyword-label">Matched keywords</span>
                  <div className="keyword-list">
                    {result.metadata.keywordCoverage.matched.length > 0 ? (
                      result.metadata.keywordCoverage.matched.map((keyword) => (
                        <span className="keyword-chip" key={keyword}>
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <span className="muted-copy">No direct matches found yet.</span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="keyword-label">Missing keywords</span>
                  <div className="keyword-list">
                    {result.metadata.keywordCoverage.missing.length > 0 ? (
                      result.metadata.keywordCoverage.missing.map((keyword) => (
                        <span className="keyword-chip keyword-chip-muted" key={keyword}>
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <span className="muted-copy">Strong alignment already.</span>
                    )}
                  </div>
                </div>
              </div>

              <ResultCard
                title="ATS-friendly resume"
                description="Single-column draft you can keep editing before export."
                value={result.atsResume}
                onChange={(value) => updateResult("atsResume", value)}
                onCopy={() => copyText("ATS resume", result.atsResume)}
              />

              <ResultCard
                title="Tailored summary"
                description="Sharper positioning for this application."
                value={result.tailoredSummary}
                onChange={(value) => updateResult("tailoredSummary", value)}
                onCopy={() => copyText("Tailored summary", result.tailoredSummary)}
              />

              <ResultCard
                title="Improved bullets"
                description="Tighter bullets that stay close to the original facts."
                value={result.improvedBullets.join("\n")}
                onChange={(value) =>
                  updateResult(
                    "improvedBullets",
                    value
                      .split("\n")
                      .map((item) => item.trim())
                      .filter(Boolean)
                  )
                }
                onCopy={() => copyText("Improved bullets", result.improvedBullets.join("\n"))}
              />

              <ResultCard
                title="Cover letter draft"
                description="A fast first draft you can personalize before sending."
                value={result.coverLetter}
                onChange={(value) => updateResult("coverLetter", value)}
                onCopy={() => copyText("Cover letter", result.coverLetter)}
              />

              <article className="result-card">
                <div className="result-card-header">
                  <div>
                    <h3>Suggested edits</h3>
                    <p>Useful follow-up improvements before you send the application.</p>
                  </div>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => copyText("Suggested edits", result.suggestedEdits.join("\n"))}
                  >
                    Copy
                  </button>
                </div>
                <ul className="suggestion-list">
                  {result.suggestedEdits.map((edit) => (
                    <li key={edit}>{edit}</li>
                  ))}
                </ul>
              </article>
            </div>
          )}

          {copiedLabel ? <p className="copy-toast">{copiedLabel} copied.</p> : null}
        </section>
      </section>
    </main>
  );
}
