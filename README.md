# AI Resume Tailor

An opinionated MVP for tailoring early-career software-engineer resumes against a target job description.

## What this app does

- Accepts a pasted resume or uploaded file
- Accepts a job description
- Generates:
  - an ATS-friendly resume draft
  - a tailored professional summary
  - improved bullets
  - a cover letter draft
- Falls back to a safe local heuristic engine if no AI key is configured

## Tech stack

- Next.js (App Router)
- TypeScript
- Native server route handlers
- Optional OpenAI Responses API integration

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Copy env values:

```bash
cp .env.example .env.local
```

3. Add your API key if you want AI-powered generations:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4.1-mini
```

4. Start the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Supported resume inputs

- Pasted plain text
- `.txt`
- `.md`
- `.pdf`
- `.docx`

## Git setup

This project is safe to initialize with Git immediately:

```bash
git init
git add .
git commit -m "Initial MVP scaffold"
```

A sample GitHub Actions workflow is included under `.github/workflows/ci.yml`.

## Product notes

- The current UX is optimized for freshers and early-career software engineers.
- The server keeps a truthfulness-first stance: no fabricated employers, tools, or metrics.
- If the AI request fails, the app still returns a structured fallback result.
