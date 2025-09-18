import SafeScreen from "@/components/SafeScreen";
import { supabase } from "@/lib/supabase";
import { useUserStore } from "@/store/user";
import { router, Stack, useRootNavigationState, } from "expo-router";

import { useEffect } from "react";

export default function RootLayout() {
  const rootNavigationState = useRootNavigationState();
  const fetchUserAndSession = useUserStore((state) => state.fetchUserAndSession);
  const setUserAndSession =useUserStore((state)=>state.setUserAndSession)
  const token = useUserStore((state) => state.token);

 
  useEffect(() => {
    fetchUserAndSession();
  }, [fetchUserAndSession]);

  
  useEffect(() => {
    const { data: subscription } = supabase.auth.onAuthStateChange((event,session) => {
      if (event === "SIGNED_OUT") {
        router.replace("/sign-in");
      }
      setUserAndSession(session?.access_token,session?.user)
      
    });

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, []);

  

  return (
    <SafeScreen>
     <Stack screenOptions={{headerShown:false}}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
     </Stack>
    </SafeScreen>
  );
}
