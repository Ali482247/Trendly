import * as z from "zod";
import { UserProfileType } from "@/features/auth/types";

export const ACCOUNT_TYPE_VALUES = [
  UserProfileType.LegalEntity,
  UserProfileType.IndividualEntrepreneur,
] as const;

export const registrationContactStepSchema = z
  .object({
    accountType: z.enum(ACCOUNT_TYPE_VALUES, {
      message: "Select an account type.",
    }),
    fullName: z.string().trim().min(1, "Full name is required."),
    emailOrPhone: z.string().trim().min(1, "Email or phone number is required."),
    password: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.password || data.password.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        origin: "string",
        minimum: 8,
        inclusive: true,
        message: "Password must be at least 8 characters.",
        path: ["password"],
      });
    }
    if (!data.confirmPassword || data.confirmPassword.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please confirm your password.",
        path: ["confirmPassword"],
      });
    } else if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match.",
        path: ["confirmPassword"],
      });
    }
  });

export type RegistrationContactStepValues = z.infer<typeof registrationContactStepSchema>;
