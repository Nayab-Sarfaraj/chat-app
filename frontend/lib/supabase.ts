import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";
export const supabase = createClient(
  "https://eparjavyfbqguwxyeebo.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwYXJqYXZ5ZmJxZ3V3eHllZWJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYxMjc5NjUsImV4cCI6MjA3MTcwMzk2NX0.dls7Xtt2Xn9pLaMzSyi2It1J09uPJghE-H0C9Gf8Q9s",
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);