import { NextRequest, NextResponse } from "next/server";
import {
  getSupabaseAdmin,
  mapRowToScreeningRecord,
  type ScreeningRow,
} from "@/lib/supabase";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const ALLOWED_DISPOSITIONS = new Set(["shortlist", "interview", "reject"]);
const MAX_NOTES_LENGTH = 4000;

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const supabaseAuth = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabaseAuth.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Missing screening ID." },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if ("recommendedNextStep" in body) {
      const nextStep = body.recommendedNextStep;
      if (typeof nextStep !== "string" || !ALLOWED_DISPOSITIONS.has(nextStep)) {
        return NextResponse.json(
          {
            error:
              "Disposition must be one of 'shortlist', 'interview', or 'reject'.",
          },
          { status: 400 }
        );
      }
      updates.recommended_next_step = nextStep;
    }

    if ("recruiterNotes" in body) {
      const notes = body.recruiterNotes;
      if (typeof notes !== "string") {
        return NextResponse.json(
          { error: "Recruiter notes must be a string." },
          { status: 400 }
        );
      }
      if (notes.length > MAX_NOTES_LENGTH) {
        return NextResponse.json(
          { error: `Recruiter notes must be under ${MAX_NOTES_LENGTH} characters.` },
          { status: 400 }
        );
      }
      updates.recruiter_notes = notes;
    }

    if (Object.keys(updates).length === 1) {
      return NextResponse.json(
        { error: "No valid fields provided to update." },
        { status: 400 }
      );
    }

    const normalizedEmail = user.email.trim().toLowerCase();
    const supabase = getSupabaseAdmin();

    const { data: updatedRow, error } = await supabase
      .from("screenings")
      .update(updates)
      .eq("id", id)
      .eq("user_email", normalizedEmail)
      .select("*")
      .single();

    if (error || !updatedRow) {
      return NextResponse.json(
        { error: "Candidate record not found or could not be updated." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      screening: mapRowToScreeningRecord(updatedRow as ScreeningRow),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update candidate disposition and notes." },
      { status: 500 }
    );
  }
}
