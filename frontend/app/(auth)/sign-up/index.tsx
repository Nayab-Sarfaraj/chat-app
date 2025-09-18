import SignInWithGoogle from "@/components/auth/SignInWithGoogle";
import useSignUp from "@/hooks/useSignUp";
import { supabase } from "@/lib/supabase";
import { signUpFormSchema, signUpFormType } from "@/types/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SignUpScreen = () => {
  const router = useRouter();
  const {registerUser}=useSignUp()
  const form = useForm<signUpFormType>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(signUpFormSchema),
  });
  const { handleSubmit, formState, control, setError, reset } = form;
  const { errors, isSubmitting } = formState;
  const onSubmit = async (data: signUpFormType): Promise<void> => {
   

    const { data: signUpResponse, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });
    const { session } = signUpResponse;
    
    if (error) {
      Alert.alert("Error", error.message);

      return;
    }
    if (!session) {
      Alert.alert("Please check your inbox for email verification!");
    }
    
    const supabaseId=signUpResponse.user?.id ?? ""
    await registerUser({name:data.name,email:data.email,supabaseId:supabaseId})
    reset();
    router.push("/sign-in");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>
      {errors.root && (
        <Text style={styles.errorText}>{errors.root.message}</Text>
      )}
      <View>
          <Controller
          name="name"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Name"
              placeholderTextColor="#999"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.email && (
          <Text style={styles.errorText}>{errors.name?.message}</Text>
        )}
        <Controller
          name="email"
          control={control}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.email && (
          <Text style={styles.errorText}>{errors.email.message}</Text>
        )}

        <Controller
          control={control}
          name="password"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Password"
              secureTextEntry
              placeholderTextColor="#999"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.password && (
          <Text style={styles.errorText}>{errors.password.message}</Text>
        )}

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onBlur, onChange, value } }) => (
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              secureTextEntry
              placeholderTextColor="#999"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
          )}
        />
        {errors.confirmPassword && (
          <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
        >
          <Text style={styles.buttonText}>Sign Up</Text>
        </TouchableOpacity>
      </View>
      <SignInWithGoogle />

      <Text
        style={styles.switchText}
        onPress={() => router.replace("/sign-in")}
      >
        Don’t have an account? <Text style={styles.link}>Sign In</Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
    color: "#000",
  },
  button: {
    backgroundColor: "#4F46E5",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  switchText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 14,
    color: "#555",
  },
  link: {
    color: "#4F46E5",
    fontWeight: "600",
  },
  errorText: {
    color: "#e63946", // red
    fontSize: 13,
    marginBottom: 8,
    marginLeft: 5,
  },
});
export default SignUpScreen;