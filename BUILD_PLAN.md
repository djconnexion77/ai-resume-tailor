# AI Resume Tailor Build Plan

## 1. Best Starting Niche

Start with **software engineers with 0-3 years of experience**, including freshers.

Why this niche is the best first wedge:

- Job descriptions are structured and keyword-heavy.
- Resumes follow familiar patterns, so output quality is easier to control.
- The pain is obvious: applicants want more interviews fast.
- Distribution is straightforward through LinkedIn, Reddit, X, Discord, campus groups, and coding communities.
- You can later expand into product managers and data analysts using the same core engine.

## 2. MVP Promise

User gives:

- Current resume
- Target job description

Tool returns:

- ATS-friendly tailored resume
- Tailored professional summary
- Improved experience bullets
- Cover letter draft

The MVP should optimize for:

- Fast turnaround
- Clean formatting
- Honest rewriting without inventing experience
- Easy export to PDF and DOCX

## 3. What Not To Build First

Skip these in version 1:

- Fancy resume designers
- Multi-language support
- Team accounts
- Interview prep
- Skill gap scoring
- Full job board integrations
- Chrome extension

These can come later. The first goal is proving that users will pay for better application documents.

## 4. Core User Flow

1. User signs in.
2. User uploads resume in PDF or DOCX.
3. User pastes a job description or job post URL.
4. System parses resume and job description.
5. AI extracts target keywords, responsibilities, and skill requirements.
6. AI rewrites resume content while preserving truthful facts.
7. AI generates:
   - ATS-friendly resume text
   - Tailored summary
   - Improved bullets
   - Cover letter draft
8. User edits output in a simple editor.
9. User exports final resume and cover letter.

## 5. Product Strategy

### Positioning

Do not market it as "generic AI resume builder."

Market it as:

**"Get a software-engineer resume tailored to a real job description in minutes."**

That positioning is easier to understand and easier to sell.

### Initial Pricing

The easiest launch offer is:

- Pay per use: INR 99-INR 199 per tailored application
- Monthly plan later: INR 299-INR 499 for frequent users

Subscription sounds attractive, but pay-per-use is often easier for first-time users because the value is immediate and low-risk.

## 6. Recommended MVP Stack

### Frontend

- Next.js
- TypeScript
- Tailwind CSS

### Backend

- Next.js API routes or a small Node service
- PostgreSQL or Supabase for users, resumes, generations, and payments

### AI Layer

- One affordable model for extraction and drafting
- One stronger model only if needed for final polishing

### Auth and Storage

- Clerk or Supabase Auth
- S3, R2, or Supabase Storage for uploaded resumes

### Payments

- Razorpay for India-first launch

### Export

- HTML to PDF for fast MVP
- DOCX export later if users demand it

## 7. Simple System Design

### Main modules

- Resume upload and parsing
- Job description ingestion
- Resume/JD analysis
- Tailoring engine
- Cover letter generator
- Document editor
- Export system
- Billing and usage tracking

### Suggested database tables

- users
- resumes
- job_descriptions
- generations
- generation_versions
- payments
- subscriptions

## 8. AI Workflow

Use a multi-step pipeline instead of one giant prompt.

### Step 1: Parse and normalize

Extract resume sections:

- Name and contact
- Summary
- Skills
- Experience
- Projects
- Education

Extract job description sections:

- Role title
- Must-have skills
- Nice-to-have skills
- Responsibilities
- Domain signals
- Seniority level

### Step 2: Match and gap analysis

Generate:

- Matching keywords already present
- Important missing keywords
- Resume sections that need tailoring

### Step 3: Rewrite safely

Rules:

- Never invent employers, tools, or outcomes
- Rephrase only using user-provided facts
- Improve clarity, specificity, and keyword alignment
- Keep bullets measurable where possible

### Step 4: Produce outputs

Generate:

- Tailored summary
- Rewritten bullets
- ATS-friendly resume version
- Cover letter draft

### Step 5: Human control

Let the user:

- Accept or reject changes
- Edit generated content
- Regenerate only one section

## 9. Prompting Rules

Your prompts should always enforce:

- Truthfulness over persuasion
- No fabricated metrics
- No fabricated skills
- Clear, concise bullet writing
- ATS-safe formatting

Useful product behavior:

- Highlight edits the AI made
- Mark places where user input is needed
- Show which job-description keywords were covered

## 10. ATS-Friendly Output Rules

Keep the generated resume simple:

- Single column
- Standard section headings
- No tables
- No text boxes
- No icons required for meaning
- Standard fonts
- Consistent date formatting

This matters more than "beautiful design" for the first version.

## 11. Fastest Validation Plan

Before building full self-serve software, validate with a concierge workflow.

### Week 1 validation

- Create a landing page with one clear offer
- Collect resumes and job descriptions manually
- Generate outputs yourself using internal prompts
- Deliver results by email or dashboard
- Charge early users manually

If 10-20 users pay or strongly want the result, you have proof worth building on.

## 12. 4-Week Build Roadmap

### Week 1

- Finalize niche and offer
- Build landing page
- Build upload form
- Store resumes and job descriptions
- Create first prompt pipeline

### Week 2

- Add generated outputs
- Build simple editing screen
- Add export to PDF
- Add basic auth

### Week 3

- Add payments
- Add usage limits
- Improve prompt quality
- Add keyword coverage view

### Week 4

- Add onboarding
- Add better templates
- Add analytics
- Launch to niche communities

## 13. Metrics To Track

Track these from day 1:

- Upload to generation rate
- Generation to export rate
- Free to paid conversion
- Repeat usage rate
- Average time to first output
- Interview callback feedback

If users export but do not pay, pricing or trust is the issue.
If users pay but do not return, retention and ongoing use are the issue.

## 14. Biggest Risks

- Poor resume parsing from messy PDFs
- AI inventing achievements
- Generic output that feels copy-pasted
- Weak differentiation from generic chat tools
- Low trust if exports look unprofessional

You reduce risk by focusing on one niche and making outputs feel opinionated, structured, and safe.

## 15. Strongest Go-To-Market Channels

- LinkedIn content for job seekers
- Fresher and engineering Telegram/WhatsApp communities
- Reddit communities for resumes and job search
- Campus ambassador outreach
- Partnerships with placement trainers and bootcamps

## 16. Best Immediate Next Step

Do this first:

1. Pick **software engineers / freshers** as the niche.
2. Build a simple upload form plus generation pipeline.
3. Manually test with 20 real resumes and job descriptions.
4. Improve prompts from those failures.
5. Only then add payments and polish.

## 17. If You Want The Leanest MVP

The absolute lean version is:

- Landing page
- Auth
- Resume upload
- Job description paste
- Generate 4 outputs
- Basic editor
- PDF export
- Razorpay checkout

That is enough to launch.
