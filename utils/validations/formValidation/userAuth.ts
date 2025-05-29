import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  first_name: z.string(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  last_name: z.string(),
  company_name: z.string(),
  email: z.string().email("Invalid email address"),
  role: z.string().default("job_provider"),
  phone_number: z
    .string()
    .regex(/^\d+$/, { message: "Phone number should contain only digits" }),
});

export const loginWithPhoneSchema = z.object({
  phone_number: z.number(),
});

export const verifyOtp = z.object({
  otp: z.number().max(6).min(6),
});

type UserLoginWithPhoneCredentials = z.infer<typeof loginWithPhoneSchema>;
type UserLoginCredentials = z.infer<typeof loginSchema>;
type UserRegisterCredentials = z.infer<typeof registerSchema>;
type VerifyOtp = z.infer<typeof verifyOtp>;

export type {
  UserLoginCredentials,
  UserRegisterCredentials,
  UserLoginWithPhoneCredentials,
  VerifyOtp,
};
