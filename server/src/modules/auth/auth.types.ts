export type JwtPayload = {
  id: string;
  role: "user" | "admin";
};

export type UserRecord = {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role: "user" | "admin";
  is_active: boolean;
};
