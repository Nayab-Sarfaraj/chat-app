import z from "zod";
export const signInFormSchema = z.object({
  email: z.email("Please enter a valid email"),
  password: z.string().min(6, "Password must be 6 character long"),
});
export type signInFormType = z.infer<typeof signInFormSchema>;

export const signUpFormSchema = z
  .object({
    name:z.string().min(3,"Name should be at least 3 character long"),
    email: z.email("Please enter a valid email"),
    password: z.string().min(6, "Password must be 6 character long"),
    confirmPassword: z
      .string({ error: "Confirm password must be 6 character long" })
      .min(6, "Confirm password must be 6 character long"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
export type signUpFormType = z.infer<typeof signUpFormSchema>;