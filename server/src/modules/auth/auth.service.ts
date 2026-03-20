import bcrypt from "bcryptjs";
import { supabase } from "../../config/supabase.js";
import { ApiError } from "../../utils/ApiError.js";
import { assertNoDbError } from "../../utils/supabase.js";
import { signToken } from "../../services/token.service.js";
import { UserRecord } from "./auth.types.js";

export const authService = {
  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    const { data: existing, error: existingError } = await supabase
      .from("users")
      .select("id")
      .eq("email", input.email.toLowerCase())
      .maybeSingle();

    assertNoDbError(existingError, "Failed to check existing user");

    if (existing) {
      throw new ApiError(409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const { data, error } = await supabase
      .from("users")
      .insert({
        email: input.email.toLowerCase(),
        password_hash: passwordHash,
        first_name: input.firstName,
        last_name: input.lastName,
        role: "user",
        is_active: true
      })
      .select("id, email, first_name, last_name, role, is_active")
      .single();

    assertNoDbError(error, "Failed to create user");
    const user = data as Pick<UserRecord, "id" | "role"> | null;

    if (!user) {
      throw new ApiError(500, "Failed to create user");
    }

    const token = signToken({
      id: user.id,
      role: user.role
    });

    return {
      token,
      user: {
        id: user.id,
        role: user.role
      }
    };
  },

  async login(email: string, password: string) {
    const { data, error } = await supabase
      .from("users")
      .select("id, email, password_hash, first_name, last_name, role, is_active")
      .eq("email", email.toLowerCase())
      .maybeSingle();

    const user = data as UserRecord | null;

    assertNoDbError(error, "Failed to fetch user");

    if (!user || !user.is_active) {
      throw new ApiError(401, "Invalid credentials");
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      throw new ApiError(401, "Invalid credentials");
    }

    const token = signToken({
      id: user.id,
      role: user.role
    });

    return {
      token,
      user: {
        id: user.id,
        role: user.role
      }
    };
  }
};
