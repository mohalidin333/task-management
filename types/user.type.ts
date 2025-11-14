export type User = {
  user_id: string;
  email: string;
  role: "admin" | "creator" | "taker" | string;
  created_at: string;
  firstname : string;
  lastname: string;
};