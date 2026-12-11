import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { extractText, getDocumentProxy } from "unpdf";
import {
  getSupabaseAdmin,
  mapRowToScreeningRecord,
  type ScreeningRow,
} from "@/lib/supabase";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BatchFailure, CandidateAnalysis, ScreeningRecord } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_BATCH_FILES = 10;
const MAX_RESUME_CHARS = 24_000;

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY environment variable.");
  }
  return new OpenAI({ apiKey });
}

const analysisJsonSchema = {
  type: "json_schema" as const,
  json_schema: {
    name: "candidate_resume_analysis",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: [
        "candidateName",
        "email",
        "matchScore",
        "summary",
        "strengths",
        "gaps",
        "recommendedNextStep",
      ],
      properties: {
        candidateName: {
          type: ["string", "null"],
          description: "Full name of the candidate if found in the resume, else null.",
        },
        email: {
          type: ["string", "null"],
          description: "Candidate email address if found in the resume, else null.",
        },
        matchScore: {
          type: "number",
          description: "Fit score from 0 to 100 based strictly on the job description.",
        },
        summary: {
          type: "string",
          description: "Concise 2-3 sentence assessment of alignment with the role.",
        },
        strengths: {
          type: "array",
          items: { type: "string" },
          description: "Key matching skills, projects, or experience points.",
        },
        gaps: {
          type: "array",
          items: { type: "string" },
          description: "Missing requirements, unclear experience, or potential risks.",
        },
        recommendedNextStep: {
          type: "string",
          enum: ["shortlist", "interview", "reject"],
          description: "Recommended screening disposition.",
        },
      },
    },
  },
};

export async function GET() {
  try {
    const supabaseAuth = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabaseAuth.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const normalizedEmail = user.email.trim().toLowerCase();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("screenings")
      .select("*")
      .eq("user_email", normalizedEmail)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: "Failed to load saved screenings." },
        { status: 500 }
      );
    }

    const screenings = ((data as ScreeningRow[]) || []).map(
      mapRowToScreeningRecord
    );
    return NextResponse.json({ screenings });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch screening history." },
      { status: 500 }
    );
  }
}

async function extractResumeTextFromPdf(file: File): Promise<{
  resumeText: string;
  totalPages: number;
}> {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    throw Object.assign(new Error("Only PDF files are supported."), {
      status: 400,
    });
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
    throw Object.assign(
      new Error("PDF file must be non-empty and under 10 MB."),
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
  const { totalPages, text } = await extractText(pdf, { mergePages: true });

  const resumeText = (Array.isArray(text) ? text.join("\n") : text).trim();
  if (!resumeText) {
    throw Object.assign(
      new Error(
        "No extractable text found in the PDF (scanned image without OCR)."
      ),
      { status: 422 }
    );
  }

  return { resumeText, totalPages };
}

async function scoreResumeWithOpenAI(
  resumeText: string,
  totalPages: number,
  jobDescription: string,
  openai: OpenAI
): Promise<CandidateAnalysis> {
  const truncatedResume = resumeText.slice(0, MAX_RESUME_CHARS);

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.2,
    response_format: analysisJsonSchema,
    messages: [
      {
        role: "system",
        content:
          "You are a precise technical and operational recruiter for ShortlistCV. Evaluate the candidate resume against the job requirements objectively. Never invent credentials or experience not present in the resume text.",
      },
      {
        role: "user",
        content: [
          `JOB REQUIREMENTS:\n${jobDescription.trim()}`,
          `RESUME TEXT (${totalPages} page${totalPages === 1 ? "" : "s"}):\n${truncatedResume}`,
        ].join("\n\n---\n\n"),
      },
    ],
  });

  const message = completion.choices[0]?.message;
  if (message?.refusal) {
    throw Object.assign(
      new Error(`Analysis declined: ${message.refusal}`),
      { status: 422 }
    );
  }

  if (!message?.content) {
    throw Object.assign(new Error("Empty response from OpenAI."), {
      status: 502,
    });
  }

  const analysis = JSON.parse(message.content) as CandidateAnalysis;
  analysis.matchScore = Math.max(
    0,
    Math.min(100, Math.round(analysis.matchScore))
  );

  return analysis;
}

export async function POST(req: NextRequest) {
  try {
    const supabaseAuth = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabaseAuth.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const normalizedEmail = user.email.trim().toLowerCase();
    const formData = await req.formData();
    const jobDescription = formData.get("jobDescription");

    if (typeof jobDescription !== "string" || jobDescription.trim().length < 10) {
      return NextResponse.json(
        { error: "Please provide at least 10 characters of job requirements." },
        { status: 400 }
      );
    }

    const rawFiles = formData.getAll("files");
    const singleFile = formData.get("file");

    const pdfFiles: File[] = rawFiles.filter(
      (item): item is File => item instanceof File
    );

    if (pdfFiles.length === 0 && singleFile instanceof File) {
      pdfFiles.push(singleFile);
    }

    if (pdfFiles.length === 0) {
      return NextResponse.json(
        { error: "Please upload one or more PDF resumes." },
        { status: 400 }
      );
    }

    if (pdfFiles.length > MAX_BATCH_FILES) {
      return NextResponse.json(
        {
          error: `You can upload up to ${MAX_BATCH_FILES} PDF resumes per batch.`,
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const openai = getOpenAIClient();

    await supabase
      .from("credit_wallets")
      .upsert(
        { email: normalizedEmail, credits: 3 },
        { onConflict: "email", ignoreDuplicates: true }
      );

    const { data: walletRow } = await supabase
      .from("credit_wallets")
      .select("credits")
      .eq("email", normalizedEmail)
      .single();

    let latestCredits =
      typeof walletRow?.credits === "number" ? walletRow.credits : 3;

    if (latestCredits <= 0) {
      return NextResponse.json(
        {
          error:
            "Out of screening credits. Click +25 Credits to top up your wallet.",
          remainingCredits: 0,
        },
        { status: 402 }
      );
    }

    const results: ScreeningRecord[] = [];
    const failures: BatchFailure[] = [];

    for (const file of pdfFiles) {
      if (latestCredits <= 0) {
        failures.push({
          fileName: file.name,
          error: "Skipped because screening credits reached 0.",
          status: 402,
        });
        continue;
      }

      let extracted: { resumeText: string; totalPages: number };
      try {
        extracted = await extractResumeTextFromPdf(file);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Invalid or unreadable PDF.";
        const status =
          typeof (err as { status?: unknown })?.status === "number"
            ? (err as { status: number }).status
            : 422;
        failures.push({ fileName: file.name, error: message, status });
        continue;
      }

      const { data: remainingAfterConsume, error: consumeError } =
        await supabase.rpc("consume_screening_credit", {
          p_email: normalizedEmail,
        });

      if (
        consumeError ||
        typeof remainingAfterConsume !== "number" ||
        remainingAfterConsume < 0
      ) {
        latestCredits = 0;
        failures.push({
          fileName: file.name,
          error: "No screening credits remaining.",
          status: 402,
        });
        continue;
      }

      latestCredits = remainingAfterConsume;

      try {
        const analysis = await scoreResumeWithOpenAI(
          extracted.resumeText,
          extracted.totalPages,
          jobDescription.trim(),
          openai
        );

        const { data: insertedRow, error: dbError } = await supabase
          .from("screenings")
          .insert({
            user_email: normalizedEmail,
            file_name: file.name,
            total_pages: extracted.totalPages,
            extracted_char_count: extracted.resumeText.length,
            job_description: jobDescription.trim(),
            candidate_name: analysis.candidateName,
            email: analysis.email,
            match_score: analysis.matchScore,
            summary: analysis.summary,
            strengths: analysis.strengths,
            gaps: analysis.gaps,
            recommended_next_step: analysis.recommendedNextStep,
          })
          .select("*")
          .single();

        if (dbError || !insertedRow) {
          throw new Error("Failed to save screening result to Supabase.");
        }

        results.push(mapRowToScreeningRecord(insertedRow as ScreeningRow));
      } catch (err) {
        const { data: refundedBalance } = await supabase.rpc(
          "refund_screening_credit",
          { p_email: normalizedEmail }
        );
        if (typeof refundedBalance === "number") {
          latestCredits = refundedBalance;
        }

        const message =
          err instanceof Error
            ? `${err.message} (1 credit refunded.)`
            : "Analysis failed (1 credit refunded).";

        failures.push({
          fileName: file.name,
          error: message,
          status: 502,
        });
      }
    }

    results.sort((a, b) => b.analysis.matchScore - a.analysis.matchScore);

    return NextResponse.json({
      results,
      failures,
      remainingCredits: latestCredits,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process resume analysis." },
      { status: 500 }
    );
  }
}
