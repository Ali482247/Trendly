import * as z from "zod";

export const forgotPasswordEmailSchema = z.object({
  emailOrPhone: z.string().trim().min(1, "Email or phone number is required."),
});

export type ForgotPasswordEmailValues = z.infer<typeof forgotPasswordEmailSchema>;

export const forgotPasswordCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Verification code is required.",
        });
        return;
      }
      if (!/^\d{6}$/.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter the 6-digit code.",
        });
      }
    }),
});

export type ForgotPasswordCodeValues = z.infer<typeof forgotPasswordCodeSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: z.string(),
    confirmNewPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (!data.newPassword || data.newPassword.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        origin: "string",
        minimum: 8,
        inclusive: true,
        message: "Password must be at least 8 characters.",
        path: ["newPassword"],
      });
    }
    if (!data.confirmNewPassword || data.confirmNewPassword.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please confirm your password.",
        path: ["confirmNewPassword"],
      });
    } else if (data.newPassword !== data.confirmNewPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match.",
        path: ["confirmNewPassword"],
      });
    }
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
