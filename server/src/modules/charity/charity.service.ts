import { supabase } from "../../config/supabase.js";
import { ApiError } from "../../utils/ApiError.js";
import { assertNoDbError } from "../../utils/supabase.js";

export const charityService = {
  async listCharities() {
    const { data, error } = await supabase
      .from("charities")
      .select("*")
      .eq("is_active", true)
      .order("name");

    assertNoDbError(error, "Failed to fetch charities");
    return data ?? [];
  },

  async upsertPreference(userId: string, input: { charityId: string; contributionPercent: number }) {
    const { data: charity, error: charityError } = await supabase
      .from("charities")
      .select("id")
      .eq("id", input.charityId)
      .eq("is_active", true)
      .maybeSingle();

    assertNoDbError(charityError, "Failed to fetch charity");

    if (!charity) {
      throw new ApiError(404, "Charity not found");
    }

    const { data, error } = await supabase
      .from("charity_preferences")
      .upsert(
        {
          user_id: userId,
          charity_id: input.charityId,
          contribution_percent: input.contributionPercent
        },
        { onConflict: "user_id" }
      )
      .select()
      .single();

    assertNoDbError(error, "Failed to save charity preference");
    return data;
  },

  async getPreference(userId: string) {
    const { data, error } = await supabase
      .from("charity_preferences")
      .select("*, charities(*)")
      .eq("user_id", userId)
      .maybeSingle();

    assertNoDbError(error, "Failed to fetch charity preference");
    return data;
  }
};
