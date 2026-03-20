import { supabase } from "../../config/supabase.js";
import { ApiError } from "../../utils/ApiError.js";
import { assertNoDbError } from "../../utils/supabase.js";

export const winnerService = {
  async verifyWinner(userId: string, drawId: string) {
    const { data, error } = await supabase
      .from("draw_results")
      .select(
        `
          id,
          matches_count,
          tier,
          prize_amount,
          matched_numbers,
          score_snapshot,
          calculated_at,
          draw_entries!inner(id, draw_id, user_id, score_snapshot)
        `
      )
      .eq("draw_entries.user_id", userId)
      .eq("draw_entries.draw_id", drawId)
      .maybeSingle();

    assertNoDbError(error, "Failed to verify winner");

    if (!data) {
      throw new ApiError(404, "No winning record found for this user in the selected draw");
    }

    const { data: draw, error: drawError } = await supabase
      .from("monthly_draws")
      .select("id, draw_month, numbers_drawn, executed_at")
      .eq("id", drawId)
      .maybeSingle();

    assertNoDbError(drawError, "Failed to fetch draw");

    return {
      verified: true,
      winner: data,
      draw
    };
  },

  async uploadProof(userId: string, drawResultId: string, proofUrl: string) {
    const { data: existing, error: existingError } = await supabase
      .from("draw_results")
      .select(
        `
          id,
          proof_url,
          verification_status,
          draw_entries!inner(user_id)
        `
      )
      .eq("id", drawResultId)
      .eq("draw_entries.user_id", userId)
      .maybeSingle();

    assertNoDbError(existingError, "Failed to load winning record");

    if (!existing) {
      throw new ApiError(404, "Winning record not found for this user");
    }

    const { data, error } = await supabase
      .from("draw_results")
      .update({
        proof_url: proofUrl,
        verification_status: "pending",
        verified_by: null,
        verified_at: null,
        rejection_reason: null
      })
      .eq("id", drawResultId)
      .select(
        `
          id,
          matches_count,
          tier,
          prize_amount,
          proof_url,
          verification_status,
          verified_by,
          verified_at,
          rejection_reason
        `
      )
      .single();

    assertNoDbError(error, "Failed to upload winner proof");
    return data;
  },

  async listAllWinners(status?: "pending" | "approved" | "rejected") {
    let query = supabase.from("draw_results").select(
      `
        id,
        matches_count,
        tier,
        prize_amount,
        proof_url,
        verification_status,
        verified_by,
        verified_at,
        rejection_reason,
        calculated_at,
        draw_entries!inner(
          draw_id,
          user_id,
          users!inner(id, email, first_name, last_name)
        )
      `
    );

    if (status) {
      query = query.eq("verification_status", status);
    }

    const { data, error } = await query.order("calculated_at", { ascending: false });
    assertNoDbError(error, "Failed to fetch winners");

    return data ?? [];
  },

  async updateWinnerStatus(
    adminUserId: string,
    drawResultId: string,
    status: "approved" | "rejected",
    rejectionReason?: string
  ) {
    const { data: existing, error: existingError } = await supabase
      .from("draw_results")
      .select("id")
      .eq("id", drawResultId)
      .maybeSingle();

    assertNoDbError(existingError, "Failed to load winning record");

    if (!existing) {
      throw new ApiError(404, "Winning record not found");
    }

    const { data, error } = await supabase
      .from("draw_results")
      .update({
        verification_status: status,
        verified_by: adminUserId,
        verified_at: new Date().toISOString(),
        rejection_reason: status === "rejected" ? rejectionReason ?? null : null
      })
      .eq("id", drawResultId)
      .select(
        `
          id,
          matches_count,
          tier,
          prize_amount,
          proof_url,
          verification_status,
          verified_by,
          verified_at,
          rejection_reason
        `
      )
      .single();

    assertNoDbError(error, "Failed to update winner verification status");
    return data;
  }
};
