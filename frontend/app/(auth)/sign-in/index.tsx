import SignInWithGoogle from "@/components/auth/SignInWithGoogle";
import { supabase } from "@/lib/supabase";
import { signInFormSchema, signInFormType } from "@/types/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SignInScreen = () => {
  const router = useRouter();
  const form = useForm<signInFormType>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(signInFormSchema),
  });
  const { handleSubmit, formState, control, setError, reset } = form;
  const { errors, isSubmitting } = formState;
  const onSubmit = async (data: signInFormType): Promise<void> => {
    console.log(data);
    const { data: signInResponse, error } =
      await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
    console.log(error?.cause);
    if (error) {
      setError("root", { message: error.message });

      return;
    }
    console.log(signInResponse);

    reset();
    router.replace("/");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign In</Text>
      {errors.root && (
        <Text style={styles.errorText}>{errors.root.message}</Text>
      )}
      <View>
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

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit(onSubmit)}
        >
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>
      </View>
      <SignInWithGoogle />

      <Text
        style={styles.switchText}
        onPress={() => router.replace("/sign-up")}
      >
        Don’t have an account? <Text style={styles.link}>Sign Up</Text>
      </Text>
    </View>
  );
};

export default SignInScreen;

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