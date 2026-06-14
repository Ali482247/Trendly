import * as z from "zod";

export const registrationCodeVerificationStepSchema = z.object({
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

export type RegistrationCodeVerificationStepValues = z.infer<
  typeof registrationCodeVerificationStepSchema
>;
