import { supabase } from "../../config/supabase.js";
import { drawService } from "../draws/draw.service.js";
import { assertNoDbError } from "../../utils/supabase.js";

export const scoreService = {
  async listUserScores(userId: string) {
    const { data, error } = await supabase
      .from("score_entries")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5);

    assertNoDbError(error, "Failed to fetch scores");
    return data ?? [];
  },

  async addScore(userId: string, input: { score: number; playedAt: string }) {
    const { data: inserted, error: insertError } = await supabase
      .from("score_entries")
      .insert({
        user_id: userId,
        score: input.score,
        played_at: input.playedAt
      })
      .select()
      .single();

    assertNoDbError(insertError, "Failed to add score");

    const { data: scores, error: scoresError } = await supabase
      .from("score_entries")
      .select("id")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    assertNoDbError(scoresError, "Failed to load score history");

    const overflow = (scores ?? []).slice(5);
    if (overflow.length > 0) {
      const overflowIds = overflow.map((row) => row.id);
      const { error: deleteError } = await supabase
        .from("score_entries")
        .delete()
        .in("id", overflowIds);

      assertNoDbError(deleteError, "Failed to enforce FIFO score limit");
    }

    await drawService.syncUserToOpenDraws(userId);

    return inserted;
  }
};
