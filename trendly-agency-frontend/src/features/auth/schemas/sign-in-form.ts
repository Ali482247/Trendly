import * as z from "zod";

export const signInFormSchema = z.object({
  emailOrPhone: z.string().trim().min(1, "Email or phone number is required."),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean(),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;
