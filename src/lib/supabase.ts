import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { DispositionType, ScreeningRecord } from "@/types";

export interface ScreeningRow {
  id: string;
  user_email?: string | null;
  created_at: string;
  updated_at?: string;
  file_name: string;
  total_pages: number;
  extracted_char_count: number;
  job_description: string;
  candidate_name: string | null;
  email: string | null;
  match_score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  recommended_next_step: DispositionType;
  recruiter_notes?: string | null;
}

let cachedAdminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedAdminClient) return cachedAdminClient;

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase server configuration.");
  }

  cachedAdminClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return cachedAdminClient;
}

export function mapRowToScreeningRecord(row: ScreeningRow): ScreeningRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
    jobDescription: row.job_description,
    recruiterNotes: row.recruiter_notes ?? "",
    analysis: {
      candidateName: row.candidate_name,
      email: row.email,
      matchScore: row.match_score,
      summary: row.summary,
      strengths: Array.isArray(row.strengths) ? row.strengths : [],
      gaps: Array.isArray(row.gaps) ? row.gaps : [],
      recommendedNextStep: row.recommended_next_step,
    },
    meta: {
      fileName: row.file_name,
      totalPages: row.total_pages,
      extractedCharCount: row.extracted_char_count,
    },
  };
}
