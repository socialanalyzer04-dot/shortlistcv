export type DispositionType = "shortlist" | "interview" | "reject";

export interface CandidateAnalysis {
  candidateName: string | null;
  email: string | null;
  matchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  recommendedNextStep: DispositionType;
}

export interface AnalyzeApiResponse {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  jobDescription?: string;
  recruiterNotes?: string;
  analysis: CandidateAnalysis;
  meta: {
    fileName: string;
    totalPages: number;
    extractedCharCount: number;
  };
}

export interface ScreeningRecord extends AnalyzeApiResponse {
  id: string;
  createdAt: string;
  updatedAt: string;
  jobDescription: string;
  recruiterNotes: string;
}

export interface BatchFailure {
  fileName: string;
  error: string;
  status: number;
}
