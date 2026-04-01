import { NextResponse } from "next/server";
import { z } from "zod";

import { parseResumeFile } from "@/lib/document-parser";
import { tailorResume } from "@/lib/tailor";

export const runtime = "nodejs";

const requestSchema = z.object({
  targetRole: z.string().trim().min(2).max(120),
  experienceLevel: z.enum(["fresher", "early-career", "career-switcher"]),
  resumeText: z.string().trim().min(40),
  jobDescription: z.string().trim().min(60)
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const uploadedFile = formData.get("resumeFile");
    const rawResumeText = formData.get("resumeText");
    const rawTargetRole = formData.get("targetRole");
    const rawExperienceLevel = formData.get("experienceLevel");
    const rawJobDescription = formData.get("jobDescription");

    const uploadedResumeText =
      uploadedFile instanceof File && uploadedFile.size > 0
        ? await parseResumeFile(uploadedFile)
        : "";

    const mergedResumeText = [String(rawResumeText || ""), uploadedResumeText]
      .filter(Boolean)
      .join("\n\n")
      .trim();

    const payload = requestSchema.parse({
      targetRole: String(rawTargetRole || "Software Engineer"),
      experienceLevel: rawExperienceLevel,
      resumeText: mergedResumeText,
      jobDescription: String(rawJobDescription || "")
    });

    const result = await tailorResume(payload);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to tailor the resume.", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: error.issues[0]?.message || "Please provide both resume text and job description."
        },
        { status: 400 }
      );
    }

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Unable to generate tailored documents right now." },
      { status: 500 }
    );
  }
}
