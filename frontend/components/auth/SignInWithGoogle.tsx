import useSignUp from "@/hooks/useSignUp";
import { supabase } from "@/lib/supabase";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes
} from "@react-native-google-signin/google-signin";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity
} from "react-native";
const SignInWithGoogle = () => {
  const {registerUser}=useSignUp()
  const [state, setState] = useState<object | null>(null);
  const [userInfo, setUserInfo] = useState<object | null>(null);
  const [user, setUser] = useState<object | null>(null);
  const getCurrentUser = async () => {
    // const currentUser = GoogleSignin.getCurrentUser();
    // if (!currentUser) setUserInfo(currentUser);

    const { data, error } = await supabase.auth.getUser();
    if (error) {
      setUserInfo(null);

      console.log(error);
    }
    setUser(data.user?.user_metadata ?? null);
  };

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        "1073968709743-veggfbo1kfkd3iul62kcej6tub56inlc.apps.googleusercontent.com",
        iosClientId:"1073968709743-a94in8dc355su2locj0fh5g006bs8sl5.apps.googleusercontent.com"
    });
  }, []);

  const handleGoogleSignIn = async () => {
    try {
        console.log("called")
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();

      if (isSuccessResponse(response)) {
        const { data, error } = await supabase.auth.signInWithIdToken({
          token: response.data?.idToken ?? "",
          provider: "google",
        });
        if (error) return console.log(error);
        setState({ userInfo: response.data });
        await registerUser({email:response.data.user.email,name:response.data.user.name || "",supabaseId:data.user.id,avatar:response.data.user.photo || ""})
        router.replace("/")
        
      } else {
        // sign in was cancelled by user
        Alert.alert("Error", "sign in was cancelled by user");
      }
    } catch (error) {
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.IN_PROGRESS:
            Alert.alert("Error", "operation (eg. sign in) already in progress");
            // operation (eg. sign in) already in progress
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            // Android only, play services not available or outdated
            Alert.alert(
              "Error",
              "Android only, play services not available or outdated"
            );
            break;
          default:
          // some other error happened
          console.log(error)
          Alert.alert("dssd")
        }
      } else {
        // an error that's not related to google sign in occurred
        Alert.alert(
          "Error",
          "an error that's not related to google sign in occurred"
        );
      }
    }
  };
  const handleLogout = async () => {
    try {
      await GoogleSignin.signOut();

      await supabase.auth.signOut();
      setState({ user: null });
      setUserInfo(null);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Error while log out");
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handleGoogleSignIn}>
      <FontAwesome5 name="google" size={20} style={styles.logo} />
      <Text style={styles.text}>Sign in with Google</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    elevation: 2,
    marginVertical: 15,
  },
  logo: {
    marginRight: 10,
  },
  text: {
    fontSize: 16,
    color: "#000",
    fontWeight: "500",
  },
});
export default SignInWithGoogle;