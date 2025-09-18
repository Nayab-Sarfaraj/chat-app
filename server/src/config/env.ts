import "dotenv/config";

export const ENV = {
  PORT: process.env.PORT as string,
  DB_URL: process.env.DB_URL as string,
  SUPABASE_URL: process.env.SUPABASE_URL as string,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY as string,
  SUPABASE_ROLE_KEY: process.env.SUPABASE_ROLE_KEY as string,
} as const;
