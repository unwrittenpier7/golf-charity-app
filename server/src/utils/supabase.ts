import { PostgrestError } from "@supabase/supabase-js";
import { ApiError } from "./ApiError.js";

export const assertNoDbError = (error: PostgrestError | null, message = "Database request failed") => {
  if (error) {
    throw new ApiError(500, message, error);
  }
};
